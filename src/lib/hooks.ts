import { useEffect, useState } from "react";

import { type Page } from "#/lib/database";

/** Loads data when a view opens. `data` stays undefined until it arrives. */
export function useResource<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);

  const reload = () => {
    setFailed(false);
    load().then(setData, () => setFailed(true));
  };
  // Callers pass a new function on every render, so only a retry loads again.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reload, []);

  return { data, failed, reload, setData };
}

/** Loads a list page by page, from new to old, and applies the visitor's own changes to it. */
export function useFeed<T extends { id: string }>(load: (last?: T) => Promise<Page<T>>) {
  const { data, failed, reload, setData } = useResource(() => load());
  const older = useAction();

  return {
    add: (item: T) => setData((page) => ({ items: [item, ...(page?.items ?? [])], more: page?.more ?? false })),
    failed,
    items: data?.items,
    loadOlder: () =>
      older.run(async () => {
        const next = await load(data?.items.at(-1));
        setData((page) => ({ items: [...(page?.items ?? []), ...next.items], more: next.more }));
      }),
    more: data?.more ?? false,
    older,
    reload,
    remove: (id: string) => setData((page) => page && { ...page, items: page.items.filter((item) => item.id !== id) }),
  };
}

/** Tracks a write: whether it is pending, and the message to show when it fails. */
export function useAction() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    setError("");
    setPending(true);
    try {
      await action();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong. Try again.");
    }
    setPending(false);
  };

  return { error, pending, run, setError };
}
