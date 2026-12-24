import groups from "#/data/workouts.json";

export type ExerciseGroup = (typeof groups)[number];

/** Finds exercises by their name or muscle group, and keeps the groups they belong to. */
export function findExercises(query: string): ExerciseGroup[] {
  const text = query.trim().toLowerCase();
  if (!text) return groups;
  return groups
    .map((group) =>
      group.name.toLowerCase().includes(text)
        ? group
        : { ...group, exercises: group.exercises.filter(({ name }) => name.toLowerCase().includes(text)) },
    )
    .filter((group) => group.exercises.length > 0);
}

/** Returns the video of an exercise from the list. A workout with a name of its own has none. */
export const getExerciseUrl = (name: string) =>
  groups.flatMap((group) => group.exercises).find((exercise) => exercise.name === name)?.url;
