export type TypeScriptOptions = {
  root: string;
  mode: "interface" | "type";
  exported: boolean;
  readonly: boolean;
};

type Field = { key: string; shape: Shape; optional: boolean };

type Shape =
  | { kind: "primitive"; name: string }
  | { kind: "array"; item: Shape }
  | { kind: "object"; fields: Field[] }
  | { kind: "union"; options: Shape[] };

function shapeOf(value: unknown): Shape {
  if (value === null) return { kind: "primitive", name: "null" };
  if (Array.isArray(value)) {
    const items = value.map(shapeOf);
    return {
      kind: "array",
      item: items.length ? items.reduce(mergeShapes) : { kind: "primitive", name: "unknown" },
    };
  }
  if (typeof value === "string") return { kind: "primitive", name: "string" };
  if (typeof value === "number") return { kind: "primitive", name: "number" };
  if (typeof value === "boolean") return { kind: "primitive", name: "boolean" };
  if (typeof value === "object") {
    return {
      kind: "object",
      fields: Object.entries(value as Record<string, unknown>).map(([key, child]) => ({
        key,
        shape: shapeOf(child),
        optional: false,
      })),
    };
  }
  return { kind: "primitive", name: "unknown" };
}

function union(options: Shape[]): Shape {
  const flat = options.flatMap((option) => (option.kind === "union" ? option.options : [option]));
  const unique: Shape[] = [];
  for (const option of flat) {
    if (!unique.some((item) => sameShape(item, option))) unique.push(option);
  }
  return unique.length === 1 ? unique[0] : { kind: "union", options: unique };
}

function mergeShapes(a: Shape, b: Shape): Shape {
  if (a.kind === "primitive" && b.kind === "primitive" && a.name === b.name) return a;
  if (a.kind === "array" && b.kind === "array") {
    return { kind: "array", item: mergeShapes(a.item, b.item) };
  }
  if (a.kind === "object" && b.kind === "object") {
    const fields = a.fields.map((field) => {
      const other = b.fields.find((item) => item.key === field.key);
      return other
        ? {
            key: field.key,
            shape: mergeShapes(field.shape, other.shape),
            optional: field.optional || other.optional,
          }
        : { ...field, optional: true };
    });
    for (const field of b.fields) {
      if (!a.fields.some((item) => item.key === field.key)) fields.push({ ...field, optional: true });
    }
    return { kind: "object", fields };
  }
  return union([a, b]);
}

function sameShape(a: Shape, b: Shape): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === "primitive" && b.kind === "primitive") return a.name === b.name;
  if (a.kind === "array" && b.kind === "array") return sameShape(a.item, b.item);
  if (a.kind === "union" && b.kind === "union") {
    return (
      a.options.length === b.options.length &&
      a.options.every((option) => b.options.some((item) => sameShape(option, item)))
    );
  }
  if (a.kind === "object" && b.kind === "object") {
    return (
      a.fields.length === b.fields.length &&
      a.fields.every((field) => {
        const other = b.fields.find((item) => item.key === field.key);
        return Boolean(other) && other!.optional === field.optional && sameShape(field.shape, other!.shape);
      })
    );
  }
  return false;
}

function pascal(text: string): string {
  const parts = text.replace(/[^A-Za-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
  const name = parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  const clean = name || "Item";
  return /^[0-9]/.test(clean) ? `Item${clean}` : clean;
}

function singular(text: string): string {
  if (/ies$/i.test(text)) return text.replace(/ies$/i, "y");
  if (/[^s]s$/i.test(text)) return text.slice(0, -1);
  return text;
}

function propertyName(key: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
}

export function jsonToTypes(input: string, options: TypeScriptOptions): { code: string; count: number } {
  const value = JSON.parse(input) as unknown;
  const outputs: { name: string; body: string }[] = [];
  const used = new Set<string>();

  function nameFor(hint: string): string {
    const base = pascal(hint);
    let name = base;
    let index = 2;
    while (used.has(name)) name = `${base}${index++}`;
    used.add(name);
    return name;
  }

  function typeText(shape: Shape, hint: string): string {
    if (shape.kind === "primitive") return shape.name;
    if (shape.kind === "union") {
      return shape.options.map((option) => typeText(option, hint)).join(" | ");
    }
    if (shape.kind === "array") {
      const item = typeText(shape.item, singular(hint));
      return shape.item.kind === "union" ? `(${item})[]` : `${item}[]`;
    }
    const name = nameFor(hint);
    const slot = outputs.length;
    outputs.push({ name, body: "" });
    const lines = shape.fields.map((field) => {
      const type = typeText(field.shape, `${name}${pascal(field.key)}`);
      const prefix = options.readonly ? "readonly " : "";
      return `  ${prefix}${propertyName(field.key)}${field.optional ? "?" : ""}: ${type};`;
    });
    outputs[slot].body = lines.join("\n");
    return name;
  }

  const rootName = typeText(shapeOf(value), options.root || "Root");
  const prefix = options.exported ? "export " : "";
  const declarations = outputs.map((item) => {
    if (item.name === rootName && options.mode === "type") {
      return `${prefix}type ${item.name} = {\n${item.body}\n};`;
    }
    return `${prefix}interface ${item.name} {\n${item.body}\n}`;
  });

  return { code: declarations.join("\n\n"), count: outputs.length };
}
