export type CronField = {
  values: number[];
  any: boolean;
  source: string;
};

export type CronParse =
  | { ok: true; expression: string; fields: CronField[] }
  | { ok: false; error: string; field: number };

type Rule = {
  label: string;
  min: number;
  max: number;
  names?: Record<string, number>;
  normalize?: (value: number) => number;
};

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

const DAYS: Record<string, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

const DOW_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH_LONG = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const RULES: Rule[] = [
  { label: "minute", min: 0, max: 59 },
  { label: "hour", min: 0, max: 23 },
  { label: "day of month", min: 1, max: 31 },
  { label: "month", min: 1, max: 12, names: MONTHS },
  { label: "day of week", min: 0, max: 7, names: DAYS, normalize: (value) => value % 7 },
];

function atom(source: string, rule: Rule): number {
  if (/^\d+$/.test(source)) {
    const value = Number(source);
    if (value < rule.min || value > rule.max) {
      throw new Error(`${rule.label} must be ${rule.min}–${rule.max}`);
    }
    return rule.normalize ? rule.normalize(value) : value;
  }
  const name = rule.names?.[source.toLowerCase()];
  if (name === undefined) throw new Error(`Unknown ${rule.label} name "${source}"`);
  return rule.normalize ? rule.normalize(name) : name;
}

function parseField(source: string, rule: Rule, index: number): CronField {
  const values = new Set<number>();
  let any = false;

  for (const item of source.split(",")) {
    if (!item) throw new Error(`Empty ${rule.label} value`);
    const pieces = item.split("/");
    if (pieces.length > 2) throw new Error(`Bad ${rule.label} step "${item}"`);
    const base = pieces[0] ?? "";
    const step = pieces[1] === undefined ? 1 : Number(pieces[1]);
    if (!Number.isInteger(step) || step < 1) {
      throw new Error(`The ${rule.label} step must be a positive whole number`);
    }

    let lo: number;
    let hi: number;
    if (base === "*") {
      lo = rule.min;
      hi = rule.max;
      if (step === 1) any = true;
    } else if (base.includes("-")) {
      const range = base.split("-");
      if (range.length !== 2 || !range[0] || !range[1]) {
        throw new Error(`Bad ${rule.label} range "${base}"`);
      }
      lo = atom(range[0], rule);
      hi = atom(range[1], rule);
    } else {
      lo = atom(base, rule);
      hi = lo;
    }

    if (lo > hi) throw new Error(`The ${rule.label} range is reversed`);
    for (let value = lo; value <= hi; value += step) values.add(value);
  }

  if (rule.max === 7 && values.has(7)) {
    values.delete(7);
    values.add(0);
  }
  const maxValues = rule.max - rule.min + (rule.max === 7 ? 0 : 1);
  if (values.size >= maxValues) any = true;

  if (!values.size) throw new Error(`No ${rule.label} values`);
  return { values: [...values].sort((a, b) => a - b), any, source };
}

export function parseCron(source: string): CronParse {
  const expression = source.trim().replace(/\s+/g, " ");
  if (!expression) return { ok: false, error: "Enter a five-field cron expression", field: 0 };
  const parts = expression.split(" ");
  if (parts.length !== 5) {
    return { ok: false, error: "A cron expression has five fields", field: 0 };
  }

  const fields: CronField[] = [];
  for (let index = 0; index < 5; index += 1) {
    try {
      fields.push(parseField(parts[index] ?? "*", RULES[index] as Rule, index));
    } catch (cause) {
      return {
        ok: false,
        error: cause instanceof Error ? cause.message : "Bad cron expression",
        field: index,
      };
    }
  }
  return { ok: true, expression, fields };
}

function list(values: number[], name?: (value: number) => string): string {
  const labels = values.map((value) => (name ? name(value) : String(value)));
  if (labels.length === 1) return labels[0] as string;
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

function hourText(field: CronField): string {
  if (field.any) return "";
  if (field.values.length === 1) return `during hour ${field.values[0]}`;
  return `during hours ${list(field.values)}`;
}

function timeText(minute: CronField, hour: CronField): string {
  if (minute.any && hour.any) return "Every minute";
  if (minute.any) return `Every minute ${hourText(hour)}`;
  if (minute.source.startsWith("*/") && hour.any) {
    return `Every ${minute.source.slice(2)} minutes`;
  }
  if (minute.values.length === 1 && hour.values.length === 1) {
    return `At ${String(hour.values[0]).padStart(2, "0")}:${String(minute.values[0]).padStart(2, "0")}`;
  }
  if (minute.source.startsWith("*/")) {
    return `Every ${minute.source.slice(2)} minutes ${hourText(hour)}`;
  }
  if (minute.values.length === 1) {
    return hour.any
      ? `At minute ${minute.values[0]} past every hour`
      : `At minute ${minute.values[0]} ${hourText(hour)}`;
  }
  return hour.any
    ? `At minutes ${list(minute.values)} past every hour`
    : `At minutes ${list(minute.values)} ${hourText(hour)}`;
}

function dayText(dom: CronField, dow: CronField): string {
  const domPart = dom.any
    ? ""
    : `on day${dom.values.length === 1 ? "" : "s"} ${list(dom.values)} of the month`;
  const dowPart = dow.any
    ? ""
    : dow.values.length === 5 && dow.values.every((value, index) => value === index + 1)
      ? "on weekdays"
      : dow.values.length === 2 && dow.values[0] === 0 && dow.values[1] === 6
        ? "on weekends"
        : `on ${list(dow.values, (value) => DOW_LONG[value] ?? String(value))}`;
  if (domPart && dowPart) return `${domPart} or ${dowPart}`;
  return domPart || dowPart;
}

export function describeCron(expression: string): string {
  const parsed = parseCron(expression);
  if (!parsed.ok) return parsed.error;
  const [minute, hour, dom, month, dow] = parsed.fields as [
    CronField,
    CronField,
    CronField,
    CronField,
    CronField,
  ];
  const parts = [timeText(minute, hour), dayText(dom, dow)];
  if (!month.any) parts.push(`in ${list(month.values, (value) => MONTH_LONG[value] ?? String(value))}`);
  return parts.filter(Boolean).join(" ");
}

function dayMatches(dom: CronField, dow: CronField, date: Date): boolean {
  const domHit = dom.any || dom.values.includes(date.getDate());
  const dowHit = dow.any || dow.values.includes(date.getDay());
  if (dom.any && dow.any) return true;
  if (dom.any) return dowHit;
  if (dow.any) return domHit;
  return domHit || dowHit;
}

export function nextRuns(expression: string, count = 5, from = new Date()): Date[] {
  const parsed = parseCron(expression);
  if (!parsed.ok) return [];
  const [minute, hour, dom, month, dow] = parsed.fields as [
    CronField,
    CronField,
    CronField,
    CronField,
    CronField,
  ];
  const out: Date[] = [];
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const last = new Date(start);
  last.setFullYear(last.getFullYear() + 5);

  while (start <= last && out.length < count) {
    if (month.any || month.values.includes(start.getMonth() + 1)) {
      if (dayMatches(dom, dow, start)) {
        for (const h of hour.values) {
          for (const m of minute.values) {
            const run = new Date(start.getFullYear(), start.getMonth(), start.getDate(), h, m);
            if (run > from && out.length < count) out.push(run);
          }
        }
      }
    }
    start.setDate(start.getDate() + 1);
  }
  return out;
}
