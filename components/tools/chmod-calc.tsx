"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Stats } from "@/components/ui";
import { modeFromBits, parseMode, PERMISSION_LABELS } from "@/lib/dev/chmod";

const GROUPS = ["Owner", "Group", "Other"];
const PRESETS = ["644", "755", "600", "700", "775", "777"];

const INITIAL = [true, true, false, true, false, false, true, false, false];

export default function ChmodCalc() {
  const [bits, setBits] = useState<boolean[]>(INITIAL);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");

  const mode = useMemo(() => modeFromBits(bits), [bits]);
  const command = `chmod ${mode.octal} file`;

  function toggle(index: number, value: boolean) {
    setBits((current) => current.map((item, position) => (position === index ? value : item)));
    setTyped("");
    setError("");
  }

  function applyInput(value: string) {
    setTyped(value);
    if (!value.trim()) {
      setError("");
      return;
    }
    const parsed = parseMode(value);
    if (parsed) {
      setBits(parsed.bits);
      setError("");
    } else {
      setError("Use three octal digits such as 755, or nine characters such as rwxr-xr-x.");
    }
  }

  function applyPreset(octal: string) {
    const parsed = parseMode(octal);
    if (parsed) {
      setBits(parsed.bits);
      setTyped(octal);
      setError("");
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-3">
            {GROUPS.map((group, groupIndex) => (
              <div key={group} className="rounded-xl border border-line bg-bg p-3">
                <p className="text-[12px] font-semibold text-ink">{group}</p>
                <div className="mt-2 space-y-1.5">
                  {PERMISSION_LABELS.map((label, offset) => {
                    const index = groupIndex * 3 + offset;
                    return (
                      <label
                        key={label}
                        className="flex cursor-pointer select-none items-center gap-2 text-[12.5px] text-ink/90"
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 cursor-pointer rounded border border-line bg-panel accent-[var(--color-accent)]"
                          checked={bits[index]}
                          onChange={(event) => toggle(index, event.target.checked)}
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
                <p className="mt-2 font-mono text-[11px] text-muted">digit {mode.digits[groupIndex]}</p>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <Field label="Octal or symbolic" hint="type a mode to set the boxes">
              <input
                className="field font-mono text-sm"
                value={typed}
                onChange={(event) => applyInput(event.target.value)}
                placeholder="755 or rwxr-xr-x"
                spellCheck={false}
              />
            </Field>
            {error ? (
              <div className="mt-2">
                <Note>{error}</Note>
              </div>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className="btn px-2.5 py-1 font-mono text-xs"
                onClick={() => applyPreset(preset)}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-line bg-bg p-4">
            <span className="label">Octal</span>
            <p className="mt-1 font-mono text-3xl text-ink">{mode.octal}</p>
            <p className="mt-1 font-mono text-sm text-accent">{mode.symbolic}</p>
          </div>

          <div className="rounded-xl border border-line bg-bg p-4">
            <span className="label">Command</span>
            <div className="mt-1 flex items-center gap-2">
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-ink/90">{command}</code>
              <CopyButton value={command} label="Copy" className="btn-ghost px-2 py-1 text-[11px]" />
            </div>
          </div>

          <Stats
            items={[
              { label: "drwx", value: `d${mode.symbolic}` },
              { label: "files", value: mode.octal },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
