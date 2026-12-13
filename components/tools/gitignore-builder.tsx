"use client";

import { useMemo, useState } from "react";
import { CopyButton, Stats } from "@/components/ui";
import { buildGitignore, GITIGNORE_PRESETS } from "@/lib/dev/gitignore";
import { downloadText } from "@/lib/utils";

const DEFAULT = ["node", "nextjs", "macos", "windows", "vscode", "env"];

export default function GitignoreBuilder() {
  const [selected, setSelected] = useState<string[]>(DEFAULT);

  const output = useMemo(() => buildGitignore(selected), [selected]);

  function toggle(id: string, on: boolean) {
    setSelected((current) => (on ? [...current, id] : current.filter((item) => item !== id)));
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="label">Presets</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            onClick={() => setSelected(GITIGNORE_PRESETS.map((preset) => preset.id))}
          >
            Select all
          </button>
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            disabled={!selected.length}
            onClick={() => setSelected([])}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {GITIGNORE_PRESETS.map((preset) => (
          <label
            key={preset.id}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2 text-sm text-ink/90"
          >
            <input
              type="checkbox"
              className="h-4 w-4 cursor-pointer rounded border border-line bg-panel accent-[var(--color-accent)]"
              checked={selected.includes(preset.id)}
              onChange={(event) => toggle(preset.id, event.target.checked)}
            />
            {preset.label}
          </label>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        <span className="label">.gitignore</span>
        <div className="flex gap-2">
          <CopyButton value={output} label="Copy" />
          <button
            type="button"
            className="btn px-2.5 py-1 text-xs"
            disabled={!output}
            onClick={() => downloadText(output, ".gitignore")}
          >
            Download
          </button>
        </div>
      </div>

      <pre className="mt-2 min-h-64 max-h-[28rem] overflow-auto whitespace-pre rounded-xl border border-line bg-bg p-3 font-mono text-xs leading-relaxed text-ink/90">
        {output || "Pick one or more presets."}
      </pre>

      <div className="mt-4">
        <Stats
          items={[
            { label: "presets", value: String(selected.length) },
            { label: "lines", value: String(output ? output.split("\n").length : 0) },
          ]}
        />
      </div>
    </div>
  );
}
