"use client";

import { useState } from "react";
import { CopyButton, Field, Segmented, Stats } from "@/components/ui";

function num(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

const ACTIVITIES = [
  { value: "1.2", label: "Desk work, little exercise" },
  { value: "1.375", label: "Light exercise, 1 to 3 days" },
  { value: "1.55", label: "Moderate exercise, 3 to 5 days" },
  { value: "1.725", label: "Hard exercise, 6 to 7 days" },
  { value: "1.9", label: "Athlete or manual work" },
];

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "healthy";
  if (bmi < 30) return "overweight";
  return "obese";
}

export default function BmiCalc() {
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("72");
  const [age, setAge] = useState("30");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [activity, setActivity] = useState("1.375");

  const centimetres = Math.max(50, num(height));
  const kilos = Math.max(1, num(weight));
  const years = Math.max(1, num(age));
  const metres = centimetres / 100;
  const bmi = kilos / (metres * metres);

  const bmr = 10 * kilos + 6.25 * centimetres - 5 * years + (sex === "male" ? 5 : -161);
  const tdee = bmr * Number(activity);

  const summary = [
    `BMI: ${bmi.toFixed(1)} (${bmiCategory(bmi)})`,
    `BMR: ${Math.round(bmr)} kcal`,
    `Maintenance: ${Math.round(tdee)} kcal`,
  ].join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Height" hint="cm">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={height}
            onChange={(event) => setHeight(event.target.value)}
          />
        </Field>
        <Field label="Weight" hint="kg">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
          />
        </Field>
        <Field label="Age" hint="years">
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={age}
            onChange={(event) => setAge(event.target.value)}
          />
        </Field>
        <div className="space-y-2">
          <span className="label">Sex</span>
          <Segmented
            label="Sex"
            value={sex}
            onChange={setSex}
            options={[
              { value: "male", label: "Male" },
              { value: "female", label: "Female" },
            ]}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <span className="label">Activity</span>
          <select
            className="field"
            value={activity}
            onChange={(event) => setActivity(event.target.value)}
          >
            {ACTIVITIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Stats
          items={[
            { label: "bmi", value: bmi.toFixed(1) },
            { label: "range", value: bmiCategory(bmi) },
            { label: "bmr", value: `${Math.round(bmr)} kcal` },
            { label: "maintenance", value: `${Math.round(tdee)} kcal` },
          ]}
        />
        <CopyButton value={summary} label="Copy summary" />
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        {[
          { label: "Lose weight", value: tdee - 500 },
          { label: "Stay the same", value: tdee },
          { label: "Gain weight", value: tdee + 300 },
        ].map((target) => (
          <div key={target.label} className="rounded-xl border border-line bg-bg px-3 py-2">
            <p className="text-[12px] text-muted">{target.label}</p>
            <p className="font-mono text-sm text-ink">{Math.round(target.value)} kcal a day</p>
          </div>
        ))}
      </div>
    </div>
  );
}
