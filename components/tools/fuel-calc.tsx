"use client";

import { useState } from "react";
import { CopyButton, Field, Segmented, Stats } from "@/components/ui";
import { CURRENCY_OPTIONS, money, type Currency } from "@/lib/calc/finance";

type Units = "l100" | "mpg" | "kml";

const MILES_TO_KM = 1.609344;
const GALLON_TO_LITRES = 3.785411784;

function num(value: string): number {
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function FuelCalc() {
  const [distance, setDistance] = useState("100");
  const [consumption, setConsumption] = useState("6.5");
  const [units, setUnits] = useState<Units>("l100");
  const [price, setPrice] = useState("1.45");
  const [currency, setCurrency] = useState<Currency>("GBP");

  const km = units === "mpg" ? Math.max(0, num(distance)) * MILES_TO_KM : Math.max(0, num(distance));
  const per = Math.max(0.001, num(consumption));
  const gallons = units === "mpg" ? km / MILES_TO_KM / per : 0;
  const litres = units === "l100" ? (km / 100) * per : units === "kml" ? km / per : gallons * GALLON_TO_LITRES;
  const priceValue = Math.max(0, num(price));
  const cost = units === "mpg" ? gallons * priceValue : litres * priceValue;
  const perHundred = km > 0 ? (cost / km) * 100 : 0;

  const distanceLabel = units === "mpg" ? "miles" : "km";
  const summary = [
    `Fuel used: ${litres.toFixed(2)} L`,
    `Trip cost: ${money(cost, currency)}`,
    `Cost per 100 km: ${money(perHundred, currency)}`,
  ].join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Distance" hint={distanceLabel}>
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={distance}
            onChange={(event) => setDistance(event.target.value)}
          />
        </Field>
        <Field label="Fuel price" hint={units === "mpg" ? "per gallon" : "per litre"}>
          <input
            type="text"
            inputMode="decimal"
            className="field font-mono text-sm"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
        </Field>
        <Field label="Consumption">
          <div className="flex gap-2">
            <input
              type="text"
              inputMode="decimal"
              className="field font-mono text-sm"
              value={consumption}
              onChange={(event) => setConsumption(event.target.value)}
            />
            <select
              className="field w-auto shrink-0"
              value={units}
              onChange={(event) => setUnits(event.target.value as Units)}
              aria-label="Consumption units"
            >
              <option value="l100">L/100 km</option>
              <option value="mpg">mpg</option>
              <option value="kml">km/L</option>
            </select>
          </div>
        </Field>
        <div className="flex items-end pb-1">
          <Segmented
            label="Currency"
            value={currency}
            onChange={setCurrency}
            options={CURRENCY_OPTIONS}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Stats
          items={[
            { label: "fuel", value: `${litres.toFixed(2)} L` },
            { label: "trip", value: money(cost, currency) },
            { label: "per 100 km", value: money(perHundred, currency) },
            { label: units === "mpg" ? "per gallon" : "per litre", value: money(priceValue, currency) },
          ]}
        />
        <CopyButton value={summary} label="Copy summary" />
      </div>
    </div>
  );
}
