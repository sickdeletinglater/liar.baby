"use client";

import { useMemo, useState } from "react";
import { Field, Note, Stats } from "@/components/ui";
import { compareVersions, satisfiesVersion } from "@/lib/dev/semver";

const EXAMPLES = ["^1.2.0", "~1.2.3", ">=2.0.0 <3.0.0", "1.x", "1.2.3 - 1.5.0", "^1.0.0 || ^2.0.0"];

export default function SemverCompare() {
  const [left, setLeft] = useState("1.2.3");
  const [right, setRight] = useState("1.10.0");
  const [version, setVersion] = useState("1.4.2");
  const [range, setRange] = useState("^1.2.0");

  const order = useMemo(() => compareVersions(left, right), [left, right]);
  const match = useMemo(() => satisfiesVersion(version, range), [version, range]);

  const relation =
    order === null
      ? ""
      : order === 0
        ? `${left.trim()} and ${right.trim()} are the same version.`
        : `${left.trim()} is ${order < 0 ? "lower" : "higher"} than ${right.trim()}.`;

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Version A">
          <input
            className="field font-mono text-sm"
            value={left}
            onChange={(event) => setLeft(event.target.value)}
            placeholder="1.2.3"
            spellCheck={false}
          />
        </Field>
        <Field label="Version B">
          <input
            className="field font-mono text-sm"
            value={right}
            onChange={(event) => setRight(event.target.value)}
            placeholder="1.10.0"
            spellCheck={false}
          />
        </Field>
      </div>

      <div className="mt-4 rounded-xl border border-line bg-bg px-4 py-3">
        {order === null ? (
          <Note>One of the versions is not valid semver. Use major.minor.patch.</Note>
        ) : (
          <p className="text-sm text-ink">
            {relation}
            <span className="ml-2 font-mono text-xs text-muted">compare = {order}</span>
          </p>
        )}
      </div>

      <div className="mt-6 border-t border-line pt-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
          <Field label="Version to test">
            <input
              className="field font-mono text-sm"
              value={version}
              onChange={(event) => setVersion(event.target.value)}
              placeholder="1.4.2"
              spellCheck={false}
            />
          </Field>
          <Field label="Range">
            <input
              className="field font-mono text-sm"
              value={range}
              onChange={(event) => setRange(event.target.value)}
              placeholder="^1.2.0"
              spellCheck={false}
            />
          </Field>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              className="btn px-2.5 py-1 font-mono text-[11px]"
              onClick={() => setRange(example)}
            >
              {example}
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-line bg-bg px-4 py-3">
          {match === null ? (
            <Note>Check the version and the range. An empty range matches nothing.</Note>
          ) : (
            <p className="text-sm text-ink">
              {version.trim()} {match ? "matches" : "does not match"} {range.trim()}
              <span className={`ml-2 font-mono text-xs ${match ? "text-accent" : "text-red-400"}`}>
                {match ? "true" : "false"}
              </span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-4">
        <Stats
          items={[
            { label: "version", value: version.trim() || "—" },
            { label: "range", value: range.trim() || "—" },
          ]}
        />
      </div>
    </div>
  );
}
