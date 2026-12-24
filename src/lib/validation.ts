import { type Goal, type Workout } from "#/lib/types";

const MAX_LIST_ITEMS = 500;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasFields = (value: Record<string, unknown>, type: "number" | "string", fields: string[]) =>
  fields.every((field) => value[field] === undefined || value[field] === null || typeof value[field] === type);

export const isGoals = (value: unknown): value is Goal[] =>
  Array.isArray(value) &&
  value.length <= MAX_LIST_ITEMS &&
  value.every(
    (item) =>
      isRecord(item) &&
      typeof item.title === "string" &&
      hasFields(item, "string", ["completed", "description", "due"]),
  );

const hasCounts = (value: Record<string, unknown>, fields: string[]) =>
  fields.every(
    (field) =>
      value[field] === undefined ||
      value[field] === null ||
      (typeof value[field] === "number" && Number.isInteger(value[field]) && value[field] >= 0),
  );

export const isWorkouts = (value: unknown): value is Workout[] =>
  Array.isArray(value) &&
  value.length <= MAX_LIST_ITEMS &&
  value.every(
    (item) =>
      isRecord(item) &&
      typeof item.name === "string" &&
      hasFields(item, "string", ["category", "endTime", "notes", "startTime"]) &&
      hasCounts(item, ["reps", "sets"]),
  );
