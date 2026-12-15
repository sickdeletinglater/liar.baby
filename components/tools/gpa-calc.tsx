"use client";

import { useMemo, useState } from "react";
import { CopyButton, Field, Note, Segmented, Stats } from "@/components/ui";
import {
  GRADES,
  computeGpa,
  formatGpa,
  gradeNameFor,
  neededAverage,
  pointsFor,
  type Course,
  type GradeScale,
} from "@/lib/calc/gpa";

const SCALES: { value: GradeScale; label: string }[] = [
  { value: "four", label: "4.0 scale" },
  { value: "four-three", label: "4.3 scale" },
];

let nextId = 5;

export default function GpaCalc() {
  const [scale, setScale] = useState<GradeScale>("four");
  const [courses, setCourses] = useState<Course[]>([
    { id: 1, name: "Course 1", grade: "A", credits: "3" },
    { id: 2, name: "Course 2", grade: "B+", credits: "3" },
    { id: 3, name: "Course 3", grade: "B", credits: "4" },
    { id: 4, name: "Course 4", grade: "A-", credits: "3" },
  ]);
  const [target, setTarget] = useState("3.50");
  const [remaining, setRemaining] = useState("12");

  const totals = useMemo(() => computeGpa(courses, scale), [courses, scale]);
  const targetValue = Number(target);
  const remainingCredits = Number(remaining);
  const needed = neededAverage(totals.points, totals.credits, targetValue, remainingCredits);
  const maxPoints = GRADES[scale][0].points;

  const neededNote =
    needed === null
      ? ""
      : needed > maxPoints
        ? `Above the best grade (${maxPoints.toFixed(1)}). The target needs fewer remaining credits.`
        : needed < 0
          ? "The target is already met. Any pass keeps it."
          : `About a ${gradeNameFor(needed, scale)} average over the next ${remainingCredits} credits.`;

  const summary = [
    `GPA: ${formatGpa(totals.gpa)} (${scale === "four" ? "4.0" : "4.3"} scale)`,
    `Credits: ${totals.credits}`,
    `Quality points: ${totals.points.toFixed(2)}`,
    ...(needed !== null ? [`Needed average: ${needed.toFixed(2)}`] : []),
  ].join("\n");

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Grade scale" value={scale} onChange={setScale} options={SCALES} />
        <span className="text-[11px] text-muted">weighted by credits</span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[430px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11px] uppercase tracking-wide text-muted">
              <th className="pb-2 font-medium">Course</th>
              <th className="pb-2 font-medium">Grade</th>
              <th className="pb-2 font-medium">Credits</th>
              <th className="pb-2 text-right font-medium">Points</th>
              <th className="w-8 pb-2" />
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => {
              const points = pointsFor(course.grade, scale);
              const credits = Number(course.credits);
              const quality =
                points !== null && Number.isFinite(credits) && credits > 0 ? points * credits : null;
              return (
                <tr key={course.id} className="border-b border-line/60">
                  <td className="py-1.5 pr-2">
                    <input
                      className="field py-1.5 text-[13px]"
                      value={course.name}
                      onChange={(event) =>
                        setCourses((list) =>
                          list.map((item) =>
                            item.id === course.id ? { ...item, name: event.target.value } : item,
                          ),
                        )
                      }
                      placeholder="Course name"
                      aria-label="Course name"
                    />
                  </td>
                  <td className="py-1.5 pr-2">
                    <select
                      className="field py-1.5 text-[13px]"
                      value={course.grade}
                      onChange={(event) =>
                        setCourses((list) =>
                          list.map((item) =>
                            item.id === course.id ? { ...item, grade: event.target.value } : item,
                          ),
                        )
                      }
                      aria-label={`Grade for ${course.name || "course"}`}
                    >
                      {GRADES[scale].map((item) => (
                        <option key={item.grade} value={item.grade}>
                          {item.grade} · {item.points.toFixed(1)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-1.5 pr-2">
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      className="field w-20 py-1.5 font-mono text-[13px]"
                      value={course.credits}
                      onChange={(event) =>
                        setCourses((list) =>
                          list.map((item) =>
                            item.id === course.id ? { ...item, credits: event.target.value } : item,
                          ),
                        )
                      }
                      aria-label={`Credits for ${course.name || "course"}`}
                    />
                  </td>
                  <td className="py-1.5 text-right font-mono text-xs text-muted">
                    {quality === null ? "—" : quality.toFixed(2)}
                  </td>
                  <td className="py-1.5 text-right">
                    <button
                      type="button"
                      className="btn-ghost px-2 py-1 text-[11px] text-muted"
                      onClick={() =>
                        setCourses((list) =>
                          list.length > 1 ? list.filter((item) => item.id !== course.id) : list,
                        )
                      }
                      aria-label={`Remove ${course.name || "course"}`}
                      disabled={courses.length <= 1}
                    >
                      ×
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn text-[12px]"
          onClick={() =>
            setCourses((list) => [
              ...list,
              { id: (nextId += 1), name: `Course ${list.length + 1}`, grade: "A", credits: "3" },
            ])
          }
          disabled={courses.length >= 30}
        >
          Add course
        </button>
        <button
          type="button"
          className="btn btn-ghost text-[12px]"
          onClick={() =>
            setCourses([
              { id: 1, name: "Course 1", grade: "A", credits: "3" },
              { id: 2, name: "Course 2", grade: "B+", credits: "3" },
              { id: 3, name: "Course 3", grade: "B", credits: "4" },
              { id: 4, name: "Course 4", grade: "A-", credits: "3" },
            ])
          }
        >
          Reset
        </button>
      </div>

      <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted">Weighted GPA</p>
          <p className="mt-1 text-3xl font-semibold text-ink">{formatGpa(totals.gpa)}</p>
          <div className="mt-2">
            <Stats
              items={[
                { label: "credits", value: String(totals.credits) },
                { label: "courses", value: String(totals.counted) },
                { label: "points", value: totals.points.toFixed(2) },
              ]}
            />
          </div>
        </div>
        <CopyButton value={summary} label="Copy result" className="self-end" />
      </div>

      <div className="mt-5 rounded-xl border border-line bg-bg p-4">
        <p className="text-[13px] font-semibold text-ink">Target GPA</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <Field label="Target GPA" hint={`0 to ${maxPoints.toFixed(1)}`}>
            <input
              type="number"
              step={0.01}
              className="field font-mono text-sm"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              aria-label="Target GPA"
            />
          </Field>
          <Field label="Credits left" hint="optional">
            <input
              type="number"
              min={0}
              step={1}
              className="field font-mono text-sm"
              value={remaining}
              onChange={(event) => setRemaining(event.target.value)}
              aria-label="Credits left"
            />
          </Field>
        </div>
        <p className="mt-3 text-sm text-ink">
          {needed === null ? (
            <span className="text-muted">Give a target and at least one credit left.</span>
          ) : (
            <>
              Needed average:{" "}
              <span className="font-mono">{needed < 0 ? "0.00" : needed.toFixed(2)}</span>
              <span className="ml-2 text-[12px] text-muted">{neededNote}</span>
            </>
          )}
        </p>
      </div>

      {Number.isFinite(targetValue) && targetValue > maxPoints ? (
        <div className="mt-3">
          <Note>
            A GPA above {maxPoints.toFixed(1)} is not possible on this scale, even with all A grades.
          </Note>
        </div>
      ) : null}
    </div>
  );
}
