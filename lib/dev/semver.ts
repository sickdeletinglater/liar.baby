type Version = { major: number; minor: number; patch: number; prerelease: string[] };

function parse(value: string): Version | null {
  const match = value
    .trim()
    .match(/^v?(\d+)(?:\.(\d+|\*|x))?(?:\.(\d+|\*|x))?(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/i);
  if (!match) return null;
  const minor = match[2] && !/^[*x]$/i.test(match[2]) ? Number(match[2]) : 0;
  const patch = match[3] && !/^[*x]$/i.test(match[3]) ? Number(match[3]) : 0;
  return { major: Number(match[1]), minor, patch, prerelease: match[4] ? match[4].split(".") : [] };
}

export function compareVersions(a: string, b: string): number | null {
  const left = parse(a);
  const right = parse(b);
  if (!left || !right) return null;
  return compare(left, right);
}

function compare(a: Version, b: Version): number {
  for (const key of ["major", "minor", "patch"] as const) {
    if (a[key] !== b[key]) return a[key] < b[key] ? -1 : 1;
  }
  if (!a.prerelease.length && !b.prerelease.length) return 0;
  if (!a.prerelease.length) return 1;
  if (!b.prerelease.length) return -1;
  const length = Math.max(a.prerelease.length, b.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    const left = a.prerelease[index];
    const right = b.prerelease[index];
    if (left === undefined) return -1;
    if (right === undefined) return 1;
    if (left === right) continue;
    const leftNumber = /^\d+$/.test(left);
    const rightNumber = /^\d+$/.test(right);
    if (leftNumber && rightNumber) return Number(left) < Number(right) ? -1 : 1;
    if (leftNumber !== rightNumber) return leftNumber ? -1 : 1;
    return left < right ? -1 : 1;
  }
  return 0;
}

function bump(version: Version, part: "major" | "minor"): Version {
  return part === "major"
    ? { major: version.major + 1, minor: 0, patch: 0, prerelease: [] }
    : { major: version.major, minor: version.minor + 1, patch: 0, prerelease: [] };
}

function testToken(version: Version, token: string): boolean {
  if (!token || token === "*" || /^[xX]$/.test(token)) return true;
  const match = token.match(/^(>=|<=|>|<|=|\^|~)?v?(\d+)(?:\.(\d+|\*|x))?(?:\.(\d+|\*|x))?(?:-[0-9A-Za-z.-]+)?$/i);
  if (!match) return false;

  const operator = match[1] ?? "=";
  const minorWild = !match[3] || /^[*x]$/i.test(match[3]);
  const patchWild = !match[4] || /^[*x]$/i.test(match[4]);
  const low: Version = {
    major: Number(match[2]),
    minor: minorWild ? 0 : Number(match[3]),
    patch: patchWild ? 0 : Number(match[4]),
    prerelease: [],
  };
  const order = compare(version, low);

  if (minorWild || patchWild) {
    if (operator === ">" || operator === "<" || operator === ">=" || operator === "<=") {
      if (operator === ">=") return order >= 0;
      if (operator === "<=") return order <= 0;
      if (operator === ">") return order > 0;
      return order < 0;
    }
    const high = minorWild ? bump(low, "major") : bump(low, "minor");
    return order >= 0 && compare(version, high) < 0;
  }

  switch (operator) {
    case ">=":
      return order >= 0;
    case "<=":
      return order <= 0;
    case ">":
      return order > 0;
    case "<":
      return order < 0;
    case "^": {
      const high =
        low.major > 0
          ? bump(low, "major")
          : low.minor > 0
            ? bump(low, "minor")
            : { major: 0, minor: 0, patch: low.patch + 1, prerelease: [] };
      return order >= 0 && compare(version, high) < 0;
    }
    case "~":
      return order >= 0 && compare(version, bump(low, "minor")) < 0;
    default:
      return order === 0;
  }
}

export function satisfiesVersion(version: string, range: string): boolean | null {
  const parsed = parse(version);
  if (!parsed) return null;
  const sets = range
    .split("||")
    .map((set) => set.trim())
    .filter(Boolean);
  if (!sets.length) return null;

  return sets.some((set) => {
    const hyphen = set.match(/^(\S+)\s+-\s+(\S+)$/);
    if (hyphen) {
      const low = parse(hyphen[1]);
      const high = parse(hyphen[2]);
      if (!low || !high) return false;
      return compare(parsed, low) >= 0 && compare(parsed, high) <= 0;
    }
    return set.split(/\s+/).every((token) => testToken(parsed, token));
  });
}
