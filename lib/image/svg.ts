export type OptimiseResult = {
  data: string;
  before: number;
  after: number;
  saved: number;
  percent: number;
  removed: string[];
};

export function looksLikeSvg(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith("<svg") || trimmed.startsWith("<?xml");
}

function removeComments(document: Document): number {
  const comments: Comment[] = [];
  const walker = document.createTreeWalker(document, NodeFilter.SHOW_COMMENT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node instanceof Comment) comments.push(node);
  }
  for (const comment of comments) comment.remove();
  return comments.length;
}

function removeEmptyGroups(root: Element): number {
  let removed = 0;
  let found = true;
  while (found) {
    found = false;
    for (const group of Array.from(root.querySelectorAll("g"))) {
      if (!group.children.length && !(group.textContent ?? "").trim()) {
        group.remove();
        removed += 1;
        found = true;
      }
    }
  }
  return removed;
}

export function optimiseSvg(original: string): OptimiseResult {
  if (!looksLikeSvg(original)) throw new Error("Paste an SVG document first.");
  const document = new DOMParser().parseFromString(original, "image/svg+xml");
  if (document.querySelector("parsererror")) throw new Error("The SVG could not be parsed.");
  const root = document.documentElement;
  if (root.localName !== "svg") throw new Error("The document does not have an svg root.");

  const removed: string[] = [];
  const comments = removeComments(document);
  if (comments) removed.push(`${comments} comment${comments === 1 ? "" : "s"}`);

  const metadata = Array.from(document.querySelectorAll("metadata, script"));
  if (metadata.length) {
    for (const element of metadata) element.remove();
    removed.push(`${metadata.length} metadata or script element${metadata.length === 1 ? "" : "s"}`);
  }

  let dataAttributes = 0;
  for (const element of Array.from(document.querySelectorAll("*"))) {
    for (const attribute of Array.from(element.attributes)) {
      if (attribute.name.startsWith("data-") || attribute.name.startsWith("on")) {
        element.removeAttribute(attribute.name);
        dataAttributes += 1;
      }
    }
  }
  if (dataAttributes) removed.push(`${dataAttributes} data or event attribute${dataAttributes === 1 ? "" : "s"}`);

  const emptyGroups = removeEmptyGroups(root);
  if (emptyGroups) removed.push(`${emptyGroups} empty group${emptyGroups === 1 ? "" : "s"}`);

  if (root.hasAttribute("viewBox") && (root.hasAttribute("width") || root.hasAttribute("height"))) {
    root.removeAttribute("width");
    root.removeAttribute("height");
    removed.push("root dimensions");
  }

  const textNodes: Text[] = [];
  const textWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (textWalker.nextNode()) {
    const node = textWalker.currentNode;
    if (!(node instanceof Text) || node.data.trim()) continue;
    if (node.parentElement?.closest("text, tspan, style, title, desc")) continue;
    textNodes.push(node);
  }
  for (const node of textNodes) node.remove();

  const data = new XMLSerializer().serializeToString(document).trim();
  const before = new Blob([original]).size;
  const after = new Blob([data]).size;
  const saved = before - after;

  return {
    data,
    before,
    after,
    saved,
    percent: before ? Math.round((saved / before) * 100) : 0,
    removed,
  };
}
