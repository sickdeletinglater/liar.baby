export type Summary = {
  count: number;
  sum: number;
  mean: number;
  median: number;
  mode: number | null;
  variance: number;
  deviation: number;
  min: number;
  max: number;
  range: number;
};

export function summarize(values: number[]): Summary | null {
  const data = values.filter((value) => Number.isFinite(value));
  const count = data.length;
  if (!count) return null;

  const sorted = [...data].sort((a, b) => a - b);
  const sum = data.reduce((total, value) => total + value, 0);
  const mean = sum / count;
  const middle = Math.floor(count / 2);
  const median = count % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;

  const counts = new Map<number, number>();
  for (const value of data) counts.set(value, (counts.get(value) ?? 0) + 1);
  let mode: number | null = null;
  let best = 1;
  for (const [value, hits] of counts) {
    if (hits > best) {
      mode = value;
      best = hits;
    }
  }

  const variance =
    count > 1
      ? data.reduce((total, value) => total + (value - mean) ** 2, 0) / (count - 1)
      : 0;
  const min = sorted[0];
  const max = sorted[count - 1];

  return {
    count,
    sum,
    mean,
    median,
    mode,
    variance,
    deviation: Math.sqrt(variance),
    min,
    max,
    range: max - min,
  };
}

export type Regression = {
  slope: number;
  intercept: number;
  r: number;
};

export function regression(points: { x: number; y: number }[]): Regression | null {
  if (points.length < 2) return null;
  const count = points.length;
  const meanX = points.reduce((total, point) => total + point.x, 0) / count;
  const meanY = points.reduce((total, point) => total + point.y, 0) / count;

  let covariance = 0;
  let varianceX = 0;
  let varianceY = 0;
  for (const point of points) {
    covariance += (point.x - meanX) * (point.y - meanY);
    varianceX += (point.x - meanX) ** 2;
    varianceY += (point.y - meanY) ** 2;
  }
  if (varianceX === 0 || varianceY === 0) return null;

  const slope = covariance / varianceX;
  return {
    slope,
    intercept: meanY - slope * meanX,
    r: covariance / Math.sqrt(varianceX * varianceY),
  };
}

export function parseNumberList(text: string): number[] {
  return text
    .split(/[\s,;]+/)
    .map((part) => Number(part))
    .filter((value) => Number.isFinite(value));
}

export function parsePairs(text: string): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  for (const line of text.split(/\n+/)) {
    const parts = line.split(/[\s,;]+/).filter(Boolean);
    if (parts.length < 2) continue;
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    if (Number.isFinite(x) && Number.isFinite(y)) points.push({ x, y });
  }
  return points;
}
