import { expect, test } from "bun:test";

import { formatDate, formatDateTime } from "#/lib/format";

test("dates keep their calendar day, and text that is not a date stays as written", () => {
  expect(formatDate("2027-02-01")).toBe("Feb 1, 2027");
  expect(formatDate("soon")).toBe("soon");
  expect(formatDateTime("2026-12-23T03:05:00")).toMatch(/^Dec 23, 2026\D+3:05\sAM$/);
});
