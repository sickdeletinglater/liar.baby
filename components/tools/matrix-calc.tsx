"use client";

import { useState } from "react";
import { CopyButton, Note, Stats } from "@/components/ui";
import {
  add,
  determinant,
  inverse,
  matrixText,
  multiply,
  parseMatrix,
  sameSize,
  subtract,
  transpose,
} from "@/lib/calc/matrices";

type Operation = "add" | "subtract" | "multiply" | "transpose" | "determinant" | "inverse";

const OPERATIONS: { value: Operation; label: string }[] = [
  { value: "add", label: "A + B" },
  { value: "subtract", label: "A − B" },
  { value: "multiply", label: "A × B" },
  { value: "transpose", label: "Transpose A" },
  { value: "determinant", label: "Determinant A" },
  { value: "inverse", label: "Inverse A" },
];

export default function MatrixCalc() {
  const [a, setA] = useState("1 2\n3 4");
  const [b, setB] = useState("5 6\n7 8");
  const [operation, setOperation] = useState<Operation>("multiply");

  const left = parseMatrix(a);
  const right = parseMatrix(b);
  const usesB = operation === "add" || operation === "subtract" || operation === "multiply";

  let result = "";
  let error = "";

  if (!left) {
    error = "Matrix A needs at least one row, the same number of columns in each row, and at most 8 by 8.";
  } else if (usesB && !right) {
    error = "Matrix B needs at least one row, the same number of columns in each row, and at most 8 by 8.";
  } else if (operation === "add" || operation === "subtract") {
    if (!sameSize(left, right!)) error = "A and B must have the same size.";
    else result = matrixText(operation === "add" ? add(left, right!) : subtract(left, right!));
  } else if (operation === "multiply") {
    const product = multiply(left, right!);
    if (!product) error = "The columns of A must match the rows of B.";
    else result = matrixText(product);
  } else if (operation === "transpose") {
    result = matrixText(transpose(left));
  } else if (operation === "determinant") {
    const value = determinant(left);
    if (value === null) error = "The determinant needs a square matrix.";
    else result = String(Math.round(value * 1e6) / 1e6);
  } else {
    const value = inverse(left);
    if (!value) error = "The inverse needs a square matrix with a non-zero determinant.";
    else result = matrixText(value);
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <span className="label">Matrix A</span>
          <textarea
            className="field min-h-28 font-mono text-sm"
            value={a}
            onChange={(event) => setA(event.target.value)}
            placeholder="One row per line, values by space or comma"
          />
        </div>
        <div className="space-y-2">
          <span className="label">Matrix B</span>
          <textarea
            className={`field min-h-28 font-mono text-sm ${usesB ? "" : "opacity-40"}`}
            value={b}
            onChange={(event) => setB(event.target.value)}
            disabled={!usesB}
          />
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <span className="label">Operation</span>
        <select
          className="field"
          value={operation}
          onChange={(event) => setOperation(event.target.value as Operation)}
        >
          {OPERATIONS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="label">Result</span>
            <CopyButton value={result} className="btn-ghost px-2 py-1 text-[11px]" />
          </div>
          <pre className="mt-1.5 overflow-x-auto rounded-xl border border-line bg-bg px-3 py-2 font-mono text-sm text-ink">
            {result}
          </pre>
        </div>
      )}

      <div className="mt-4 border-t border-line pt-4">
        <Stats
          items={[
            { label: "a", value: left ? `${left.length} × ${left[0].length}` : "—" },
            {
              label: "b",
              value: right ? `${right.length} × ${right[0].length}` : "—",
            },
            { label: "op", value: OPERATIONS.find((item) => item.value === operation)?.label ?? "" },
          ]}
        />
      </div>
    </div>
  );
}
