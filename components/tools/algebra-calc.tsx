"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import {
  EXAMPLES,
  OPERATIONS,
  SYNTAX,
  computeAlgebra,
  needsVariable,
  type Operation,
} from "@/lib/calc/algebra";

export default function AlgebraCalc() {
  const [operation, setOperation] = useState<Operation>("simplify");
  const [expression, setExpression] = useState("(x+1)^2 - x^2");
  const [variable, setVariable] = useState("x");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const current = OPERATIONS.find((item) => item.id === operation) ?? OPERATIONS[0]!;

  async function run() {
    if (!expression.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const output = await computeAlgebra(operation, expression, variable.trim() || "x");
      setResult(output);
    } catch (cause) {
      setResult("");
      setError(cause instanceof Error ? cause.message : "The expression could not be evaluated.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <Segmented
        label="Operation"
        value={operation}
        onChange={(value) => {
          setOperation(value);
          setResult("");
          setError("");
        }}
        options={OPERATIONS.map((item) => ({ value: item.id, label: item.label }))}
      />

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_130px]">
        <Field label="Expression">
          <input
            className="field font-mono text-sm"
            value={expression}
            onChange={(event) => setExpression(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void run();
            }}
            placeholder="(x+1)^2 - x^2"
            aria-label="Expression"
            spellCheck={false}
          />
        </Field>
        {needsVariable(operation) ? (
          <Field label="Variable" hint="one name">
            <input
              className="field font-mono text-sm"
              value={variable}
              maxLength={12}
              onChange={(event) => setVariable(event.target.value)}
              aria-label="Variable"
              spellCheck={false}
            />
          </Field>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void run()}
          disabled={busy || !expression.trim()}
        >
          {busy ? "Working…" : current.label}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setExpression("");
            setResult("");
            setError("");
          }}
          disabled={!expression}
        >
          Clear
        </button>
        <CopyButton value={result} label="Copy result" />
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <div className="mt-5 rounded-xl border border-line bg-bg p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="label">{current.result}</span>
          <Stats
            items={[
              { label: "operation", value: current.label },
              { label: "variable", value: needsVariable(operation) ? variable || "x" : "—" },
            ]}
          />
        </div>
        <pre className="mt-3 min-h-24 overflow-auto whitespace-pre-wrap break-words font-mono text-lg leading-relaxed text-ink">
          {result || <span className="text-sm text-muted">The result appears here.</span>}
        </pre>
      </div>

      <div className="mt-5">
        <span className="label">Examples</span>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXAMPLES[operation].map((example) => (
            <button
              key={example}
              type="button"
              className="rounded-lg border border-line bg-bg px-2.5 py-1.5 font-mono text-xs text-ink/90 transition-colors hover:border-accent/40 hover:bg-accent/[0.06]"
              onClick={() => {
                setExpression(example);
                setResult("");
                setError("");
              }}
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 border-t border-line pt-4">
        <span className="label">Syntax reference</span>
        <dl className="mt-2 grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
          {SYNTAX.map(([name, syntax]) => (
            <div key={name} className="flex items-baseline justify-between gap-3">
              <dt className="text-muted">{name}</dt>
              <dd className="font-mono text-ink/90">{syntax}</dd>
            </div>
          ))}
        </dl>
      </div>

    </div>
  );
}
