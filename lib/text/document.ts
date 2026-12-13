export type DocFormat = "markdown" | "html" | "text";

export const docFormats: { value: DocFormat; label: string }[] = [
  { value: "markdown", label: "Markdown" },
  { value: "html", label: "HTML" },
  { value: "text", label: "Plain text" },
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url: string): string {
  const value = url.trim();
  if (/^(https?:|mailto:|#|\/|\.{0,2}\/)/i.test(value)) return escapeHtml(value);
  return "#";
}

function inline(text: string): string {
  let html = escapeHtml(text);
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(
    /!\[([^\]]*)\]\(([^)\s]+)\)/g,
    (_, alt: string, src: string) => `<img src="${safeUrl(src)}" alt="${alt}">`,
  );
  html = html.replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (_, label: string, href: string) =>
      `<a href="${safeUrl(href)}" rel="noreferrer noopener">${label}</a>`,
  );
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  html = html.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  return html;
}

export function markdownToHtml(text: string): string {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let paragraph: string[] = [];
  let list: "ul" | "ol" | null = null;
  let listItems: string[] = [];
  let quote: string[] = [];
  let code: string[] | null = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    out.push(`<p>${inline(paragraph.join(" "))}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (!list) return;
    out.push(`<${list}>${listItems.join("")}</${list}>`);
    list = null;
    listItems = [];
  };
  const flushQuote = () => {
    if (!quote.length) return;
    out.push(
      `<blockquote>${quote.map((line) => `<p>${inline(line)}</p>`).join("")}</blockquote>`,
    );
    quote = [];
  };

  for (const line of lines) {
    if (line.startsWith("```")) {
      flushParagraph();
      flushList();
      flushQuote();
      if (code) {
        out.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
        code = null;
      } else {
        code = [];
      }
      continue;
    }
    if (code) {
      code.push(line);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      flushList();
      flushQuote();
      continue;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      flushQuote();
      const level = heading[1]!.length;
      out.push(`<h${level}>${inline(heading[2]!)}</h${level}>`);
      continue;
    }
    if (/^(?:---|\*\*\*|___)\s*$/.test(line)) {
      flushParagraph();
      flushList();
      flushQuote();
      out.push("<hr>");
      continue;
    }
    const quoted = /^>\s?(.*)$/.exec(line);
    if (quoted) {
      flushParagraph();
      flushList();
      quote.push(quoted[1]!);
      continue;
    }
    flushQuote();
    const unordered = /^\s*[-*+]\s+(.*)$/.exec(line);
    const ordered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (unordered || ordered) {
      flushParagraph();
      const kind = unordered ? "ul" : "ol";
      if (list && list !== kind) flushList();
      list = kind;
      listItems.push(`<li>${inline((unordered ?? ordered)![1]!)}</li>`);
      continue;
    }
    flushList();
    paragraph.push(line.trim());
  }
  if (code) {
    out.push(`<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`);
  }
  flushParagraph();
  flushList();
  flushQuote();
  return out.join("\n");
}

export function textToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

export function sanitizeHtml(html: string): string {
  if (typeof document === "undefined") {
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/\son\w+\s*=\s*"[^"]*"/gi, "");
  }
  const parsed = new DOMParser().parseFromString(html, "text/html");
  parsed
    .querySelectorAll("script,style,iframe,object,embed,link,meta")
    .forEach((node) => node.remove());
  parsed.body.querySelectorAll("*").forEach((element) => {
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim();
      if (
        name.startsWith("on") ||
        ((name === "href" || name === "src" || name === "xlink:href") &&
          /^\s*javascript:/i.test(value))
      ) {
        element.removeAttribute(attribute.name);
      }
    }
  });
  return parsed.body.innerHTML;
}

export function htmlToText(html: string): string {
  if (typeof document === "undefined") {
    return html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  const parsed = new DOMParser().parseFromString(html, "text/html");
  parsed.querySelectorAll("script,style,noscript").forEach((node) => node.remove());
  parsed.body.querySelectorAll("br").forEach((node) => node.replaceWith("\n"));
  parsed.body
    .querySelectorAll("p,div,li,h1,h2,h3,h4,h5,h6,blockquote,pre,tr")
    .forEach((node) => node.append("\n"));
  return (parsed.body.textContent ?? "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function htmlToMarkdown(html: string): string {
  if (typeof document === "undefined") return htmlToText(html);
  const parsed = new DOMParser().parseFromString(html, "text/html");

  const serialize = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue ?? "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const element = node as HTMLElement;
    const tag = element.tagName.toLowerCase();
    const children = Array.from(element.childNodes).map(serialize).join("");
    if (/^h[1-6]$/.test(tag)) {
      return `\n${"#".repeat(Number(tag[1]))} ${children.trim()}\n\n`;
    }
    if (tag === "p") return `${children.trim()}\n\n`;
    if (tag === "br") return "\n";
    if (tag === "strong" || tag === "b") return `**${children.trim()}**`;
    if (tag === "em" || tag === "i") return `*${children.trim()}*`;
    if (tag === "code") return `\`${children}\``;
    if (tag === "pre") return `\n\`\`\`\n${element.textContent ?? ""}\n\`\`\`\n\n`;
    if (tag === "a") {
      const href = element.getAttribute("href") ?? "";
      return `[${children.trim()}](${href})`;
    }
    if (tag === "img") {
      return `![${element.getAttribute("alt") ?? ""}](${element.getAttribute("src") ?? ""})`;
    }
    if (tag === "blockquote") {
      return `\n${children
        .trim()
        .split("\n")
        .map((line) => `> ${line}`)
        .join("\n")}\n\n`;
    }
    if (tag === "hr") return "\n---\n\n";
    if (tag === "ul" || tag === "ol") {
      const items = Array.from(element.children)
        .filter((child) => child.tagName.toLowerCase() === "li")
        .map((child, index) => {
          const marker = tag === "ol" ? `${index + 1}.` : "-";
          return `${marker} ${serialize(child).trim()}`;
        });
      return `\n${items.join("\n")}\n\n`;
    }
    if (tag === "li") return children;
    return children;
  };

  return serialize(parsed.body)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function standaloneDocument(body: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
body { font-family: system-ui, sans-serif; line-height: 1.6; max-width: 46rem; margin: 2rem auto; padding: 0 1rem; color: #1a1a1a; }
pre { overflow: auto; padding: 1rem; background: #f4f4f5; }
code { font-family: ui-monospace, monospace; }
blockquote { margin-left: 0; padding-left: 1rem; border-left: 3px solid #d4d4d8; color: #52525b; }
img { max-width: 100%; }
</style>
</head>
<body>
${body}
</body>
</html>`;
}

export function convertDocument(
  text: string,
  from: DocFormat,
  to: DocFormat,
  standalone: boolean,
): string {
  const html =
    from === "markdown"
      ? markdownToHtml(text)
      : from === "html"
        ? sanitizeHtml(text)
        : textToHtml(text);
  if (to === "html") return standalone ? standaloneDocument(html) : sanitizeHtml(html);
  if (to === "markdown") {
    return from === "markdown" ? text : htmlToMarkdown(html);
  }
  return from === "text" ? text : htmlToText(html);
}

export function detectDocFormat(name: string): DocFormat {
  const lower = name.toLowerCase();
  if (lower.endsWith(".html") || lower.endsWith(".htm")) return "html";
  if (lower.endsWith(".md") || lower.endsWith(".markdown")) return "markdown";
  return "text";
}
