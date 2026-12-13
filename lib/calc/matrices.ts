export type Matrix = number[][];

const MAX_SIZE = 8;

export function parseMatrix(text: string): Matrix | null {
  const rows = text
    .split(/\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(/[\s,]+/).filter(Boolean).map(Number));

  if (!rows.length || rows.length > MAX_SIZE) return null;
  const width = rows[0].length;
  if (!width || width > MAX_SIZE) return null;
  if (rows.some((row) => row.length !== width || row.some((value) => !Number.isFinite(value)))) {
    return null;
  }
  return rows;
}

export function matrixText(matrix: Matrix): string {
  const width = Math.max(...matrix.flat().map((value) => format(value).length));
  return matrix
    .map((row) => row.map((value) => format(value).padStart(width)).join("  "))
    .join("\n");
}

export function sameSize(a: Matrix, b: Matrix): boolean {
  return a.length === b.length && a[0].length === b[0].length;
}

export function add(a: Matrix, b: Matrix): Matrix {
  return a.map((row, index) => row.map((value, column) => value + b[index][column]));
}

export function subtract(a: Matrix, b: Matrix): Matrix {
  return a.map((row, index) => row.map((value, column) => value - b[index][column]));
}

export function multiply(a: Matrix, b: Matrix): Matrix | null {
  if (a[0].length !== b.length) return null;
  return a.map((row) =>
    b[0].map((_, column) =>
      row.reduce((total, value, index) => total + value * b[index][column], 0),
    ),
  );
}

export function transpose(a: Matrix): Matrix {
  return a[0].map((_, column) => a.map((row) => row[column]));
}

export function determinant(a: Matrix): number | null {
  if (a.length !== a[0].length) return null;
  const size = a.length;
  const work = a.map((row) => [...row]);
  let result = 1;

  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(work[row][column]) > Math.abs(work[pivot][column])) pivot = row;
    }
    if (Math.abs(work[pivot][column]) < 1e-12) return 0;
    if (pivot !== column) {
      [work[pivot], work[column]] = [work[column], work[pivot]];
      result *= -1;
    }
    result *= work[column][column];
    for (let row = column + 1; row < size; row += 1) {
      const factor = work[row][column] / work[column][column];
      for (let index = column; index < size; index += 1) {
        work[row][index] -= factor * work[column][index];
      }
    }
  }

  return Math.abs(result) < 1e-12 ? 0 : result;
}

export function inverse(a: Matrix): Matrix | null {
  if (a.length !== a[0].length) return null;
  const size = a.length;
  const work = a.map((row, index) => [
    ...row,
    ...Array.from({ length: size }, (_, column) => (column === index ? 1 : 0)),
  ]);

  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(work[row][column]) > Math.abs(work[pivot][column])) pivot = row;
    }
    if (Math.abs(work[pivot][column]) < 1e-12) return null;
    [work[pivot], work[column]] = [work[column], work[pivot]];

    const divisor = work[column][column];
    for (let index = 0; index < size * 2; index += 1) work[column][index] /= divisor;

    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = work[row][column];
      for (let index = 0; index < size * 2; index += 1) {
        work[row][index] -= factor * work[column][index];
      }
    }
  }

  return work.map((row) => row.slice(size));
}

function format(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (Object.is(value, -0)) value = 0;
  const rounded = Math.round(value * 1e6) / 1e6;
  return String(rounded);
}
