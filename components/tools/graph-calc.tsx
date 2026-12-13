"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { compile } from "mathjs";
import { Check, Field, Note, Stats } from "@/components/ui";
import { formatNumber, parseNumber } from "@/lib/calc/core";

type Curve = { id: number; expression: string; color: string };

const COLORS = ["#a855f7", "#38bdf8", "#f472b6", "#facc15"];
const EXAMPLES = ["sin(x)", "x^2", "1/x", "e^x", "log(x)", "abs(x)"];

function niceStep(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  const value = raw / power;
  const step = value <= 1 ? 1 : value <= 2 ? 2 : value <= 5 ? 5 : 10;
  return step * power;
}

export default function GraphCalc() {
  const [curves, setCurves] = useState<Curve[]>([
    { id: 1, expression: "sin(x)", color: COLORS[0]! },
  ]);
  const [xMinText, setXMinText] = useState("-10");
  const [xMaxText, setXMaxText] = useState("10");
  const [yMinText, setYMinText] = useState("-10");
  const [yMaxText, setYMaxText] = useState("10");
  const [showTable, setShowTable] = useState(false);
  const [error, setError] = useState("");
  const nextId = useRef(2);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const range = useMemo(() => {
    const xMin = parseNumber(xMinText);
    const xMax = parseNumber(xMaxText);
    const yMin = parseNumber(yMinText);
    const yMax = parseNumber(yMaxText);
    if (
      xMin === undefined ||
      xMax === undefined ||
      yMin === undefined ||
      yMax === undefined ||
      xMin >= xMax ||
      yMin >= yMax
    ) {
      return { valid: false, xMin: -10, xMax: 10, yMin: -10, yMax: 10 };
    }
    return { valid: true, xMin, xMax, yMin, yMax };
  }, [xMinText, xMaxText, yMinText, yMaxText]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!range.valid) {
      setError("The minimum must be less than the maximum on both axes.");
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const width = 760;
    const height = 420;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#0b0714";
    ctx.fillRect(0, 0, width, height);

    const { xMin, xMax, yMin, yMax } = range;
    const toX = (x: number) => ((x - xMin) / (xMax - xMin)) * width;
    const toY = (y: number) => height - ((y - yMin) / (yMax - yMin)) * height;

    const xStep = niceStep((xMax - xMin) / 8);
    const yStep = niceStep((yMax - yMin) / 6);
    ctx.font = "10px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep) {
      const px = toX(x);
      ctx.strokeStyle = "rgba(167,155,189,0.10)";
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
      ctx.fillStyle = "rgba(167,155,189,0.75)";
      ctx.fillText(formatNumber(Number(x.toPrecision(6)), 5), px, Math.min(height - 14, toY(0) + 5));
    }

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) {
      const py = toY(y);
      ctx.strokeStyle = "rgba(167,155,189,0.10)";
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
      ctx.fillStyle = "rgba(167,155,189,0.75)";
      ctx.fillText(formatNumber(Number(y.toPrecision(6)), 5), Math.min(width - 5, toX(0) - 5), py);
    }

    ctx.strokeStyle = "rgba(245,242,251,0.35)";
    ctx.lineWidth = 1;
    if (xMin <= 0 && xMax >= 0) {
      const px = toX(0);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
      ctx.stroke();
    }
    if (yMin <= 0 && yMax >= 0) {
      const py = toY(0);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
      ctx.stroke();
    }

    let nextError = "";
    type CompiledCurve = Curve & { evaluate: (x: number) => number };
    const compiled: CompiledCurve[] = [];

    for (const curve of curves) {
      if (!curve.expression.trim()) continue;
      try {
        const evaluator = compile(curve.expression);
        compiled.push({
          ...curve,
          evaluate: (x) => {
            const value: unknown = evaluator.evaluate({ x });
            return typeof value === "number" ? value : NaN;
          },
        });
      } catch {
        nextError = `"${curve.expression}" is not a valid function of x.`;
      }
    }

    for (const curve of compiled) {
      ctx.strokeStyle = curve.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      let started = false;
      for (let px = 0; px <= width; px += 1) {
        const x = xMin + (px / width) * (xMax - xMin);
        let y: number;
        try {
          y = curve.evaluate(x);
          if (!Number.isFinite(y)) {
            started = false;
            continue;
          }
        } catch {
          started = false;
          continue;
        }
        const py = toY(y);
        if (py < -height * 2 || py > height * 3) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }

    setError(nextError);
  }, [curves, range]);

  const table = useMemo(() => {
    if (!showTable || !curves[0]?.expression.trim()) return [];
    try {
      const evaluator = compile(curves[0].expression);
      return [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((x) => {
        let value = "—";
        try {
          const result: unknown = evaluator.evaluate({ x });
          if (typeof result === "number" && Number.isFinite(result)) {
            value = formatNumber(result, 8);
          }
        } catch {
          value = "—";
        }
        return { x, value };
      });
    } catch {
      return [];
    }
  }, [curves, showTable]);

  function updateCurve(id: number, expression: string) {
    setCurves((current) =>
      current.map((curve) => (curve.id === id ? { ...curve, expression } : curve)),
    );
  }

  function zoom(factor: number) {
    const xCenter = (range.xMin + range.xMax) / 2;
    const yCenter = (range.yMin + range.yMax) / 2;
    const xHalf = ((range.xMax - range.xMin) / 2) * factor;
    const yHalf = ((range.yMax - range.yMin) / 2) * factor;
    setXMinText(formatNumber(xCenter - xHalf));
    setXMaxText(formatNumber(xCenter + xHalf));
    setYMinText(formatNumber(yCenter - yHalf));
    setYMaxText(formatNumber(yCenter + yHalf));
  }

  function reset() {
    setCurves([{ id: 1, expression: "sin(x)", color: COLORS[0]! }]);
    setXMinText("-10");
    setXMaxText("10");
    setYMinText("-10");
    setYMaxText("10");
    setError("");
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="space-y-2">
        {curves.map((curve, index) => (
          <div key={curve.id} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: curve.color }}
            />
            <input
              className="field font-mono text-sm"
              value={curve.expression}
              onChange={(event) => updateCurve(curve.id, event.target.value)}
              placeholder="sin(x)"
              aria-label={`Function ${index + 1}`}
              spellCheck={false}
            />
            {curves.length > 1 ? (
              <button
                type="button"
                className="btn btn-ghost shrink-0 px-2 py-1 text-xs"
                onClick={() => setCurves((current) => current.filter((item) => item.id !== curve.id))}
                aria-label={`Remove function ${index + 1}`}
              >
                ×
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-ghost px-2 py-1 text-[11px]"
          disabled={curves.length >= 4}
          onClick={() => {
            const id = nextId.current;
            nextId.current += 1;
            setCurves((current) => [
              ...current,
              { id, expression: "", color: COLORS[current.length % COLORS.length]! },
            ]);
          }}
        >
          + Add function
        </button>
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            className="rounded-lg border border-line bg-bg px-2 py-1 font-mono text-[11px] text-muted transition-colors hover:border-accent/40 hover:text-ink"
            onClick={() => {
              setCurves((current) =>
                current.map((curve, index) =>
                  index === 0 ? { ...curve, expression: example } : curve,
                ),
              );
            }}
          >
            {example}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="X min">
          <input className="field font-mono text-xs" value={xMinText} onChange={(event) => setXMinText(event.target.value)} aria-label="X minimum" />
        </Field>
        <Field label="X max">
          <input className="field font-mono text-xs" value={xMaxText} onChange={(event) => setXMaxText(event.target.value)} aria-label="X maximum" />
        </Field>
        <Field label="Y min">
          <input className="field font-mono text-xs" value={yMinText} onChange={(event) => setYMinText(event.target.value)} aria-label="Y minimum" />
        </Field>
        <Field label="Y max">
          <input className="field font-mono text-xs" value={yMaxText} onChange={(event) => setYMaxText(event.target.value)} aria-label="Y maximum" />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" className="btn px-2 py-1 text-xs" onClick={() => zoom(0.5)}>
          Zoom in
        </button>
        <button type="button" className="btn px-2 py-1 text-xs" onClick={() => zoom(2)}>
          Zoom out
        </button>
        <button type="button" className="btn px-2 py-1 text-xs" onClick={reset}>
          Reset
        </button>
        <div className="ml-auto">
          <Check label="Table" checked={showTable} onChange={setShowTable} />
        </div>
      </div>

      {error ? (
        <div className="mt-4">
          <Note>{error}</Note>
        </div>
      ) : null}

      <canvas
        ref={canvasRef}
        className="mt-4 w-full rounded-xl border border-line bg-bg"
        style={{ aspectRatio: "760 / 420" }}
        aria-label="Function graph"
      />

      {showTable ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-line">
          <div className="grid grid-cols-2 border-b border-line bg-panel px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-muted">
            <span>x</span>
            <span className="text-right">f(x)</span>
          </div>
          <div className="max-h-56 overflow-auto">
            {table.map((row) => (
              <div key={row.x} className="grid grid-cols-2 border-b border-line/60 px-3 py-1.5 font-mono text-xs last:border-0">
                <span className="text-muted">{row.x}</span>
                <span className="text-right text-ink/90">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Stats
          items={[
            { label: "functions", value: String(curves.length) },
            { label: "x range", value: `${formatNumber(range.xMin)} … ${formatNumber(range.xMax)}` },
            { label: "y range", value: `${formatNumber(range.yMin)} … ${formatNumber(range.yMax)}` },
          ]}
        />
        <span className="text-[11px] text-muted">use x as the variable</span>
      </div>
    </div>
  );
}
