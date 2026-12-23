/** Formats a stored timestamp, such as "Dec 23, 2026, 11:05 AM". */
export const formatDateTime = (value: string) => format(new Date(value), value, { timeStyle: "short" });

/** Formats a date without a time, such as "2026-12-23", in the visitor's own calendar day. */
export const formatDate = (value: string) => format(new Date(`${value}T00:00`), value);

const format = (date: Date, fallback: string, options?: Intl.DateTimeFormatOptions) =>
  Number.isNaN(date.getTime()) ? fallback : date.toLocaleString("en-US", { dateStyle: "medium", ...options });
