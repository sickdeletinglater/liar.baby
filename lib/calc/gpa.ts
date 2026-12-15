export type GradeScale = "four" | "four-three";

export type Grade = { grade: string; points: number };

const COMMON: Grade[] = [
  { grade: "A", points: 4 },
  { grade: "A-", points: 3.7 },
  { grade: "B+", points: 3.3 },
  { grade: "B", points: 3 },
  { grade: "B-", points: 2.7 },
  { grade: "C+", points: 2.3 },
  { grade: "C", points: 2 },
  { grade: "C-", points: 1.7 },
  { grade: "D+", points: 1.3 },
  { grade: "D", points: 1 },
  { grade: "D-", points: 0.7 },
  { grade: "F", points: 0 },
];

export const GRADES: Record<GradeScale, Grade[]> = {
  four: [{ grade: "A+", points: 4 }, ...COMMON],
  "four-three": [{ grade: "A+", points: 4.3 }, ...COMMON],
};

export type Course = { id: number; name: string; grade: string; credits: string };

export function pointsFor(grade: string, scale: GradeScale): number | null {
  const found = GRADES[scale].find((item) => item.grade === grade);
  return found ? found.points : null;
}

export type GpaTotals = {
  credits: number;
  points: number;
  gpa: number | null;
  counted: number;
};

export function computeGpa(courses: Course[], scale: GradeScale): GpaTotals {
  let credits = 0;
  let points = 0;
  let counted = 0;

  for (const course of courses) {
    const credit = Number(course.credits);
    const grade = pointsFor(course.grade, scale);
    if (!Number.isFinite(credit) || credit <= 0 || grade === null) continue;
    credits += credit;
    points += grade * credit;
    counted += 1;
  }

  return { credits, points, gpa: credits > 0 ? points / credits : null, counted };
}

/** Average grade points a student must hold to hit a target GPA over the next credits. */
export function neededAverage(
  points: number,
  credits: number,
  target: number,
  remainingCredits: number,
): number | null {
  if (remainingCredits <= 0 || !Number.isFinite(target)) return null;
  return (target * (credits + remainingCredits) - points) / remainingCredits;
}

export function gradeNameFor(points: number, scale: GradeScale): string {
  const list = GRADES[scale];
  let best = list[0];
  for (const item of list) {
    if (Math.abs(item.points - points) < Math.abs(best.points - points)) best = item;
  }
  return best.grade;
}

export function formatGpa(value: number | null): string {
  return value === null || !Number.isFinite(value) ? "—" : value.toFixed(2);
}
