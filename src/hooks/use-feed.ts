import { useAction } from "#/hooks/use-action";
import { useResource } from "#/hooks/use-resource";
import { type Page } from "#/lib/client";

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
