"use client";

import { useMemo, useRef, useState } from "react";
import { CopyButton, Stats } from "@/components/ui";
import { downloadText } from "@/lib/utils";

type Command = {
  label: string;
  title: string;
  run: () => void;
};

export default function TextEditor() {
  const editor = useRef<HTMLDivElement | null>(null);
  const [html, setHtml] = useState("");
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return {
      words,
      characters: text.length,
      reading: words ? Math.max(1, Math.ceil(words / 200)) : 0,
    };
  }, [text]);

  function sync() {
    const node = editor.current;
    if (!node) return;
    setHtml(node.innerHTML);
    setText(node.innerText);
  }

  function command(name: string, value?: string) {
    const node = editor.current;
    if (!node) return;
    node.focus();
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(name, false, value);
    sync();
  }

  const commands: Command[] = [
    { label: "B", title: "Bold", run: () => command("bold") },
    { label: "I", title: "Italic", run: () => command("italic") },
    { label: "U", title: "Underline", run: () => command("underline") },
    { label: "S", title: "Strikethrough", run: () => command("strikeThrough") },
    { label: "H1", title: "Heading 1", run: () => command("formatBlock", "<h1>") },
    { label: "H2", title: "Heading 2", run: () => command("formatBlock", "<h2>") },
    { label: "P", title: "Paragraph", run: () => command("formatBlock", "<p>") },
    { label: "• List", title: "Bulleted list", run: () => command("insertUnorderedList") },
    { label: "1. List", title: "Numbered list", run: () => command("insertOrderedList") },
    { label: "Quote", title: "Blockquote", run: () => command("formatBlock", "<blockquote>") },
    {
      label: "Link",
      title: "Add a link",
      run: () => {
        const url = window.prompt("Link URL", "https://");
        if (url) command("createLink", url);
      },
    },
    { label: "Clear format", title: "Clear formatting", run: () => command("removeFormat") },
    { label: "Undo", title: "Undo", run: () => command("undo") },
    { label: "Redo", title: "Redo", run: () => command("redo") },
  ];

  const documentHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Document</title>
</head>
<body>
${html}
</body>
</html>`;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Rich text</span>
        <Stats
          items={[
            { label: "words", value: String(stats.words) },
            { label: "characters", value: String(stats.characters) },
            { label: "reading", value: `${stats.reading} min` },
          ]}
        />
      </div>

      <div
        className="mt-3 flex flex-wrap gap-1.5 rounded-xl border border-line bg-bg p-2"
        role="toolbar"
        aria-label="Text formatting"
      >
        {commands.map((item) => (
          <button
            key={item.title}
            type="button"
            title={item.title}
            aria-label={item.title}
            className="btn px-2 py-1 font-mono text-[11px]"
            onMouseDown={(event) => event.preventDefault()}
            onClick={item.run}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        ref={editor}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Rich text editor"
        aria-multiline="true"
        spellCheck
        onInput={sync}
        className="mt-3 min-h-72 rounded-xl border border-line bg-bg p-4 text-sm leading-relaxed text-ink outline-none [&:empty]:before:text-muted [&:empty]:before:content-['Start_typing…'] [&_a]:text-accent [&_a]:underline [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-accent/50 [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_h1]:mb-3 [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => downloadText(documentHtml, "document.html", "text/html")}
          disabled={!html}
        >
          Download HTML
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => downloadText(text, "document.txt")}
          disabled={!text}
        >
          Download text
        </button>
        <CopyButton value={html} label="Copy HTML" />
        <CopyButton value={text} label="Copy text" />
        <button
          type="button"
          className="btn ml-auto"
          onClick={() => {
            if (editor.current) editor.current.innerHTML = "";
            setHtml("");
            setText("");
            editor.current?.focus();
          }}
          disabled={!html}
        >
          Clear
        </button>
      </div>

      <details className="mt-4 rounded-xl border border-line bg-bg">
        <summary className="cursor-pointer px-3 py-2 text-xs text-muted">HTML output</summary>
        <pre className="max-h-64 overflow-auto border-t border-line p-3 font-mono text-[11px] leading-relaxed text-ink/80">
          {html || "No content yet."}
        </pre>
      </details>

    </div>
  );
}
