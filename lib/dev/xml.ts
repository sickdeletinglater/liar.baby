export type XmlResult = { output: string; error: string };

function parserError(doc: Document): string {
  const node = doc.querySelector("parsererror");
  if (!node) return "";
  const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
  const spot = text.match(/(?:line|Line)[^\d]{0,4}(\d+)[^\d]{1,12}(\d+)/);
  if (spot) return `This XML is not well formed (line ${spot[1]}, column ${spot[2]}).`;
  return text.slice(0, 220) || "This XML is not well formed.";
}

function parse(text: string): { doc?: Document; error: string } {
  if (!text.trim()) return { error: "" };
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const error = parserError(doc);
  return error ? { error } : { doc, error: "" };
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttribute(value: string): string {
  return escapeText(value).replace(/"/g, "&quot;");
}

function attributesOf(element: Element): string {
  return Array.from(element.attributes)
    .map((attribute) => ` ${attribute.name}="${escapeAttribute(attribute.value)}"`)
    .join("");
}

function hasTextOnly(element: Element): boolean {
  return Array.from(element.childNodes).every(
    (node) =>
      node.nodeType !== 1 &&
      node.nodeType !== 7 &&
      !(node.nodeType === 3 && (node.nodeValue ?? "").trim() === ""),
  ) && Array.from(element.childNodes).some((node) => node.nodeType !== 3);
}

function inlineContent(element: Element, keepWhitespace: boolean): string {
  return Array.from(element.childNodes)
    .map((node) => {
      if (node.nodeType === 3) {
        const raw = node.nodeValue ?? "";
        return escapeText(keepWhitespace ? raw : raw.trim());
      }
      if (node.nodeType === 4) return `<![CDATA[${node.nodeValue ?? ""}]]>`;
      return "";
    })
    .join("");
}

function writeNode(node: Node, depth: number, pad: string, keep: boolean, out: string[]): void {
  if (node.nodeType === 3) {
    const raw = node.nodeValue ?? "";
    const text = keep ? raw : raw.trim();
    if (text) out.push(pad.repeat(depth) + escapeText(text));
    return;
  }

  if (node.nodeType === 4) {
    out.push(`${pad.repeat(depth)}<![CDATA[${node.nodeValue ?? ""}]]>`);
    return;
  }

  if (node.nodeType === 8) {
    out.push(`${pad.repeat(depth)}<!--${node.nodeValue ?? ""}-->`);
    return;
  }

  if (node.nodeType === 7) {
    out.push(`${pad.repeat(depth)}<?${node.nodeName} ${node.nodeValue ?? ""}?>`.replace(" ?>", "?>"));
    return;
  }

  if (node.nodeType !== 1) {
    out.push(`${pad.repeat(depth)}<!${node.nodeName}>`);
    return;
  }

  const element = node as Element;
  const open = `<${element.tagName}${attributesOf(element)}`;
  const children = Array.from(element.childNodes).filter(
    (child) => child.nodeType !== 3 || (child.nodeValue ?? "").trim() !== "" || keep,
  );

  if (!children.length) {
    out.push(`${pad.repeat(depth)}${open} />`);
    return;
  }

  if (hasTextOnly(element)) {
    out.push(`${pad.repeat(depth)}${open}>${inlineContent(element, keep)}</${element.tagName}>`);
    return;
  }

  out.push(`${pad.repeat(depth)}${open}>`);
  for (const child of children) writeNode(child, depth + 1, pad, keep, out);
  out.push(`${pad.repeat(depth)}</${element.tagName}>`);
}

export function formatXml(text: string, indent: number, keepWhitespace: boolean): XmlResult {
  const { doc, error } = parse(text);
  if (error) return { output: "", error };
  if (!doc) return { output: "", error: "" };

  const out: string[] = [];
  const pad = " ".repeat(indent);
  const root = doc.documentElement;
  if (!root) return { output: "", error: "There is no root element." };
  if (!/^<\?xml/i.test(text.trim())) out.push('<?xml version="1.0" encoding="UTF-8"?>');
  writeNode(root, 0, pad, keepWhitespace, out);
  return { output: `${out.join("\n")}\n`, error: "" };
}

function minifyNode(node: Node, out: string[]): void {
  if (node.nodeType === 3) {
    const text = (node.nodeValue ?? "").replace(/\s+/g, " ");
    if (text.trim()) out.push(escapeText(text));
    return;
  }
  if (node.nodeType === 4) {
    out.push(`<![CDATA[${node.nodeValue ?? ""}]]>`);
    return;
  }
  if (node.nodeType === 8) return;
  if (node.nodeType !== 1) {
    out.push(`<!${node.nodeName}>`);
    return;
  }

  const element = node as Element;
  const open = `<${element.tagName}${attributesOf(element)}`;
  const children = Array.from(element.childNodes).filter(
    (child) => child.nodeType !== 3 || (child.nodeValue ?? "").trim() !== "",
  );
  if (!children.length) {
    out.push(`${open} />`);
    return;
  }
  out.push(`${open}>`);
  for (const child of children) minifyNode(child, out);
  out.push(`</${element.tagName}>`);
}

export function minifyXml(text: string): XmlResult {
  const { doc, error } = parse(text);
  if (error) return { output: "", error };
  if (!doc) return { output: "", error: "" };
  const root = doc.documentElement;
  if (!root) return { output: "", error: "There is no root element." };
  const out: string[] = [];
  const declaration = /^<\?xml[^>]*\?>/i.exec(text.trim());
  if (declaration) out.push(declaration[0]);
  minifyNode(root, out);
  return { output: out.join(""), error: "" };
}
