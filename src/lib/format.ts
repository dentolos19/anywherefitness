import { type Goal } from "#/lib/types";

/** Formats a stored timestamp, such as "Today, 11:05 AM", "Yesterday, 11:05 AM", or "Dec 21, 2026, 11:05 AM". */
export function formatDateTime(value: string, now = new Date()) {
  const date = new Date(value);
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const day = [now, yesterday].findIndex((item) => item.toDateString() === date.toDateString());
  const time = { dateStyle: undefined, timeStyle: "short" } as const;
  return day === -1
    ? format(date, value, { timeStyle: "short" })
    : `${["Today", "Yesterday"][day]}, ${format(date, value, time)}`;
}

/** Returns a date in the visitor's own calendar as it is stored, such as "2026-12-23". */
export const toDateValue = (date = new Date()) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");

/** Formats a date without a time, such as "2026-12-23", in the visitor's own calendar day. */
export const formatDate = (value: string) => format(new Date(`${value}T00:00`), value);

const format = (date: Date, fallback: string, options?: Intl.DateTimeFormatOptions) =>
  Number.isNaN(date.getTime()) ? fallback : date.toLocaleString("en-US", { dateStyle: "medium", ...options });

/** Tells whether a date such as "2026-12-23" is before today in the visitor's calendar. */
export const isPast = (value: string, now = new Date()) => new Date(`${value}T23:59:59.999`) < now;

/** Sums up a list of goals, such as "2 to go, 1 past due". */
export function formatGoals(goals: Goal[], now = new Date()) {
  if (goals.length === 0) return "None yet";
  const open = goals.filter((goal) => !goal.completed);
  if (open.length === 0) return "All completed";
  const late = open.filter((goal) => goal.due && isPast(goal.due, now)).length;
  return `${open.length} to go${late > 0 ? `, ${late} past due` : ""}`;
}

/** Formats what a workout asks for, such as "4 × 8", "4 sets", or "8 reps". Zero means it was left empty. */
export function formatCount(sets?: number | null, reps?: number | null) {
  if (sets && reps) return `${sets} × ${reps}`;
  if (sets) return `${sets} ${sets === 1 ? "set" : "sets"}`;
  return reps ? `${reps} ${reps === 1 ? "rep" : "reps"}` : "";
}

/** Formats the times of a workout, such as "6:30 PM to 6:50 PM". Either can be missing. */
export function formatTimeRange(start?: string | null, end?: string | null) {
  if (start && end) return `${formatTime(start)} to ${formatTime(end)}`;
  if (start) return `from ${formatTime(start)}`;
  return end ? `until ${formatTime(end)}` : "";
}

const formatTime = (value: string) =>
  format(new Date(`2000-01-01T${value}`), value, { dateStyle: undefined, timeStyle: "short" });
