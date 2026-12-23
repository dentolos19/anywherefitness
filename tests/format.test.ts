import { expect, test } from "bun:test";

import { formatCount, formatDate, formatDateTime, formatTimeRange, isPast } from "#/lib/format";

test("dates keep their calendar day, and text that is not a date stays as written", () => {
  expect(formatDate("2027-02-01")).toBe("Feb 1, 2027");
  expect(formatDate("soon")).toBe("soon");
  expect(formatDateTime("2026-12-23T03:05:00")).toMatch(/^Dec 23, 2026\D+3:05\sAM$/);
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
