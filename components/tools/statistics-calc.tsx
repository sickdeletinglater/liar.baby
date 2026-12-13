"use client";

import { useState } from "react";
import { CopyButton, Note, Segmented, Stats } from "@/components/ui";
import { parseNumberList, regression, summarize } from "@/lib/calc/stats";

function format(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return String(Number(value.toPrecision(8)));
}

export default function StatisticsCalc() {
  const [mode, setMode] = useState<"single" | "pairs">("single");
  const [values, setValues] = useState("12, 15, 11, 18, 20, 15, 14, 19");
  const [xs, setXs] = useState("1, 2, 3, 4, 5");
  const [ys, setYs] = useState("2.1, 3.9, 6.2, 7.8, 10.1");

  const list = parseNumberList(values);
  const summary = summarize(mode === "single" ? list : parseNumberList(xs));
  const xValues = parseNumberList(xs);
  const yValues = parseNumberList(ys);
  const fit =
    mode === "pairs" && xValues.length === yValues.length && xValues.length >= 2
      ? regression(xValues.map((x, index) => ({ x, y: yValues[index] })))
      : null;

  const copyText = summary
    ? [
        `Count: ${summary.count}`,
        `Mean: ${format(summary.mean)}`,
        `Median: ${format(summary.median)}`,
        `SD: ${format(summary.deviation)}`,
        fit ? `Fit: y = ${format(fit.slope)}x + ${format(fit.intercept)}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  return (
    <div className="card p-5 sm:p-6">
      <Segmented
        label="Input mode"
        value={mode}
        onChange={setMode}
        options={[
          { value: "single", label: "One list" },
          { value: "pairs", label: "X and Y" },
        ]}
      />

      {mode === "single" ? (
        <div className="mt-4 space-y-2">
          <span className="label">Values</span>
          <textarea
            className="field min-h-32 font-mono text-sm"
            value={values}
            onChange={(event) => setValues(event.target.value)}
            placeholder="Separate numbers with a comma, space or new line"
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <span className="label">X values</span>
            <textarea
              className="field min-h-32 font-mono text-sm"
              value={xs}
              onChange={(event) => setXs(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <span className="label">Y values</span>
            <textarea
              className="field min-h-32 font-mono text-sm"
              value={ys}
              onChange={(event) => setYs(event.target.value)}
            />
          </div>
        </div>
      )}

      {summary ? (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <Stats
              items={[
                { label: "count", value: String(summary.count) },
                { label: "mean", value: format(summary.mean) },
                { label: "median", value: format(summary.median) },
                { label: "mode", value: summary.mode === null ? "none" : format(summary.mode) },
                { label: "sd", value: format(summary.deviation) },
                { label: "range", value: format(summary.range) },
              ]}
            />
            <CopyButton value={copyText} label="Copy stats" />
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-4">
            {[
              { label: "sum", value: format(summary.sum) },
              { label: "variance", value: format(summary.variance) },
              { label: "min", value: format(summary.min) },
              { label: "max", value: format(summary.max) },
            ].map((item) => (
              <div key={item.label} className="flex items-baseline justify-between gap-2">
                <dt className="text-muted">{item.label}</dt>
                <dd className="font-mono text-ink/90">{item.value}</dd>
              </div>
            ))}
          </dl>

          {mode === "pairs" ? (
            fit ? (
              <p className="mt-4 rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm text-ink">
                y = {format(fit.slope)}x + {format(fit.intercept)} · r = {format(fit.r)}
              </p>
            ) : (
              <div className="mt-4">
                <Note>Use the same number of X and Y values, with at least two pairs.</Note>
              </div>
            )
          ) : null}
        </>
      ) : (
        <div className="mt-4">
          <Note>Add at least one number to see the statistics.</Note>
        </div>
      )}
    </div>
  );
}
