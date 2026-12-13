"use client";

import { useState } from "react";
import { CopyButton, Field, Stats } from "@/components/ui";
import {
  DEFAULT_RECIPE,
  formatAmount,
  scaleRecipe,
} from "@/lib/calc/recipe";
import { downloadText } from "@/lib/utils";

export default function RecipeTable() {
  const [text, setText] = useState(DEFAULT_RECIPE);
  const [original, setOriginal] = useState(4);
  const [desired, setDesired] = useState(6);
  const factor = original > 0 ? desired / original : 1;
  const rows = scaleRecipe(text.split("\n"), factor);
  const output = rows
    .map(({ ingredient, scaled }) =>
      ingredient.amount === null
        ? scaled
        : `${scaled}${ingredient.name ? ` ${ingredient.name}` : ""}`,
    )
    .join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <Field label="Ingredients" hint="one per line, amount first">
        <textarea
          className="field min-h-40 resize-y font-mono text-[13px] leading-relaxed"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="Ingredients"
          spellCheck={false}
        />
      </Field>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Original servings">
          <input
            type="number"
            min={1}
            className="field"
            value={original}
            onChange={(event) =>
              setOriginal(Math.max(1, Number(event.target.value) || 1))
            }
            aria-label="Original servings"
          />
        </Field>
        <Field label="New servings">
          <input
            type="number"
            min={1}
            className="field"
            value={desired}
            onChange={(event) =>
              setDesired(Math.max(1, Number(event.target.value) || 1))
            }
            aria-label="New servings"
          />
        </Field>
      </div>

      <p className="mt-5 text-xs text-muted sm:hidden">the table scrolls sideways. swipe to see every column.</p>
      <div className="mt-1 overflow-x-auto rounded-xl border border-line sm:mt-5">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-panel-2">
              <th className="px-3 py-2 font-medium text-muted">Ingredient</th>
              <th className="px-3 py-2 text-right font-medium text-muted">Original</th>
              <th className="px-3 py-2 text-right font-medium text-muted">Scaled</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ ingredient, scaled }, index) => (
              <tr key={`${ingredient.raw}-${index}`} className="border-b border-line/70 last:border-0">
                <td className="px-3 py-2 text-ink/90">{ingredient.name || ingredient.raw}</td>
                <td className="px-3 py-2 text-right font-mono text-xs text-muted">
                  {ingredient.amount === null
                    ? "to taste"
                    : `${formatAmount(ingredient.amount)}${ingredient.unit ? ` ${ingredient.unit}` : ""}`}
                </td>
                <td className="px-3 py-2 text-right font-mono text-xs text-ink">
                  {scaled}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? (
          <p className="px-4 py-6 text-center text-sm text-muted">
            Add an ingredient line to see the scaled table.
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Stats
          items={[
            { label: "ingredients", value: String(rows.length) },
            { label: "servings", value: `${original} → ${desired}` },
          ]}
        />
        <div className="ml-auto flex flex-wrap gap-2">
          <CopyButton value={output} label="Copy list" />
          <button
            type="button"
            className="btn"
            disabled={!output}
            onClick={() => downloadText(output, "scaled-recipe.txt")}
          >
            Download
          </button>
        </div>
      </div>

    </div>
  );
}
