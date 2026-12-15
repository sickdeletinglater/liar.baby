type Schema = Record<string, unknown>;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URI = /^[a-z][a-z0-9+.-]*:\/\/\S+$/i;
const DATE_TIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export type Inferred = { schema: Schema; text: string; definitions: string[] };

function stringSchema(value: string): Schema {
  const schema: Schema = { type: "string" };
  if (DATE_TIME.test(value)) return { ...schema, format: "date-time" };
  if (DATE.test(value)) return { ...schema, format: "date" };
  if (EMAIL.test(value)) return { ...schema, format: "email" };
  if (URI.test(value)) return { ...schema, format: "uri" };
  return schema;
}

function build(value: unknown): Schema {
  if (value === null) return { type: "null" };
  if (Array.isArray(value)) {
    if (!value.length) return { type: "array", items: {} };
    return { type: "array", items: merge(value.map(build)) };
  }
  switch (typeof value) {
    case "string":
      return stringSchema(value);
    case "number":
      return Number.isInteger(value) ? { type: "integer" } : { type: "number" };
    case "boolean":
      return { type: "boolean" };
    case "object": {
      const entries = Object.entries(value as Record<string, unknown>);
      if (!entries.length) return { type: "object", properties: {} };
      const properties: Record<string, Schema> = {};
      for (const [name, child] of entries) properties[name] = build(child);
      return { type: "object", properties, required: entries.map(([name]) => name) };
    }
    default:
      return {};
  }
}

function merge(list: Schema[]): Schema {
  const unique: Schema[] = [];
  for (const item of list) {
    if (!unique.some((seen) => JSON.stringify(seen) === JSON.stringify(item))) unique.push(item);
  }
  if (unique.length === 1) return unique[0];

  const objects = unique.filter(
    (item) => item.type === "object" && item.properties && typeof item.properties === "object",
  );
  if (objects.length === unique.length) {
    const properties: Record<string, Schema> = {};
    const requiredSets: Set<string>[] = [];
    for (const item of objects) {
      const own = item.properties as Record<string, Schema>;
      for (const [key, child] of Object.entries(own)) {
        properties[key] = properties[key] ? merge([properties[key], child]) : child;
      }
      requiredSets.push(new Set((item.required as string[] | undefined) ?? []));
    }
    const required = Object.keys(properties).filter((key) => requiredSets.every((set) => set.has(key)));
    const merged: Schema = { type: "object", properties };
    if (required.length) merged.required = required;
    return merged;
  }

  const types = new Set(unique.map((item) => String(item.type ?? "unknown")));
  if (types.size === 1 && !types.has("object")) return { type: unique[0].type as string };
  return { anyOf: unique };
}

function isCandidate(node: Schema): boolean {
  if (node.type !== "object") return false;
  const properties = node.properties as Record<string, Schema> | undefined;
  return !!properties && Object.keys(properties).length >= 2;
}

function walk(node: Schema, path: string[], visit: (node: Schema, path: string[]) => void): void {
  visit(node, path);
  if (node.type === "object" && node.properties) {
    for (const [name, child] of Object.entries(node.properties as Record<string, Schema>)) {
      walk(child, [...path, name], visit);
    }
  } else if (node.type === "array" && node.items) {
    walk(node.items as Schema, [...path, "Item"], visit);
  }
}

function pascal(name: string): string {
  const words = name
    .replace(/[^A-Za-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  if (!words.length) return "Item";
  return words.map((word) => word[0].toUpperCase() + word.slice(1)).join("");
}

export function inferSchema(value: unknown, title = "Root"): Inferred {
  const root = build(value);
  const counts = new Map<string, number>();
  const paths = new Map<string, string[]>();

  walk(root, [], (node, path) => {
    if (!isCandidate(node)) return;
    const key = JSON.stringify(node);
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (!paths.has(key)) paths.set(key, path);
  });

  const definitions: Record<string, Schema> = {};
  const refs = new Map<string, string>();
  const taken = new Set<string>();

  for (const [key, count] of counts) {
    if (count < 2) continue;
    const path = paths.get(key) ?? [];
    const base = pascal(path[path.length - 1] ?? title);
    let name = base;
    let index = 2;
    while (taken.has(name)) {
      name = `${base}${index}`;
      index += 1;
    }
    taken.add(name);
    definitions[name] = JSON.parse(key) as Schema;
    refs.set(key, name);
  }

  function replaceDeep(node: Schema, isRoot: boolean): Schema {
    const key = JSON.stringify(node);
    if (!isRoot && refs.has(key)) return { $ref: `#/definitions/${refs.get(key)}` };
    if (node.type === "object" && node.properties) {
      const properties: Record<string, Schema> = {};
      for (const [name, child] of Object.entries(node.properties as Record<string, Schema>)) {
        properties[name] = replaceDeep(child, false);
      }
      return { ...node, properties };
    }
    if (node.type === "array" && node.items) {
      return { ...node, items: replaceDeep(node.items as Schema, false) };
    }
    return node;
  }

  const body = replaceDeep(root, true);
  const schema: Schema = {
    $schema: "https://json-schema.org/draft-07/schema#",
    title,
    ...(Object.keys(definitions).length ? { definitions } : {}),
    ...body,
  };

  return {
    schema,
    text: `${JSON.stringify(schema, null, 2)}\n`,
    definitions: Object.keys(definitions),
  };
}

export function sampleJson(): string {
  return JSON.stringify(
    {
      id: 1,
      name: "Ada Lovelace",
      email: "ada@example.com",
      active: true,
      score: 98.5,
      joined: "2024-03-01T09:30:00Z",
      tags: ["maths", "engine"],
      address: { street: "12 St James's Square", city: "London", postcode: "SW1Y 4LB" },
      billing: { street: "12 St James's Square", city: "London", postcode: "SW1Y 4LB" },
    },
    null,
    2,
  );
}
