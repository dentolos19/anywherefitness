import { expect, test } from "bun:test";

import { findExercises, getExerciseUrl } from "#/lib/exercises";
import {
  formatCount,
  formatDate,
  formatDateTime,
  formatGoals,
  formatTimeRange,
  isPast,
  toDateValue,
} from "#/lib/format";

test("dates keep their calendar day, and text that is not a date stays as written", () => {
  expect(formatDate("2027-02-01")).toBe("Feb 1, 2027");
  expect(formatDate("soon")).toBe("soon");
  expect(toDateValue(new Date("2026-02-03T23:30"))).toBe("2026-02-03");
});

test("a recent time names its day", () => {
  const now = new Date("2027-01-01T00:10");
  expect(formatDateTime("2027-01-01T00:05", now)).toMatch(/^Today, 12:05\sAM$/);
  expect(formatDateTime("2026-12-31T03:05", now)).toMatch(/^Yesterday, 3:05\sAM$/);
  expect(formatDateTime("2026-12-30T03:05", now)).toMatch(/^Dec 30, 2026\D+3:05\sAM$/);
  expect(formatDateTime("soon", now)).toBe("soon");
});

test("goals are summed up by what is left to do", () => {
  const now = new Date("2026-12-23T18:00");
  const late = { due: "2026-12-22", title: "Run" };
  const done = { ...late, completed: "2026-12-23" };
  expect(formatGoals([], now)).toBe("None yet");
  expect(formatGoals([done], now)).toBe("All completed");
  expect(formatGoals([done, { title: "Swim" }], now)).toBe("1 to go");
  expect(formatGoals([done, late, { due: "2026-12-23", title: "Swim" }], now)).toBe("2 to go, 1 past due");
});

test("exercises are found by name or muscle group", () => {
  const names = (query: string) => findExercises(query).flatMap((group) => group.exercises.map(({ name }) => name));
  expect(names(" squat ")).toEqual(["Regular Squats", "Sumo Squats"]);
  expect(names("abs")).toEqual(["Plank", "Sit-Ups"]);
  expect(names("rowing machine")).toEqual([]);
  expect(names("")).toHaveLength(21);
  expect(getExerciseUrl("Plank")).toStartWith("https://");
  expect(getExerciseUrl("My Own")).toBeUndefined();
});

test("a goal is overdue only once its day has ended", () => {
  const now = new Date("2026-12-23T18:00");
  expect(isPast("2026-12-22", now)).toBe(true);
  expect(isPast("2026-12-23", now)).toBe(false);
  expect(isPast("2026-12-24", now)).toBe(false);
  expect(isPast("soon", now)).toBe(false);
});

test("a workout shows only the sets, reps, and times that were entered", () => {
  expect(formatCount(4, 8)).toBe("4 × 8");
  expect(formatCount(1, 0)).toBe("1 set");
  expect(formatCount(null, 12)).toBe("12 reps");
  expect(formatCount(0, 0)).toBe("");
  expect(formatTimeRange("18:30", "18:50")).toMatch(/^6:30\sPM to 6:50\sPM$/);
  expect(formatTimeRange("06:05", "")).toMatch(/^from 6:05\sAM$/);
  expect(formatTimeRange(null, "later")).toBe("until later");
  expect(formatTimeRange()).toBe("");
});
