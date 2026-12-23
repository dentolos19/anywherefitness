import { and, desc, eq, lt, or } from "drizzle-orm";
import { type SQLiteColumn } from "drizzle-orm/sqlite-core";

const PAGE_SIZE = 20;

type Columns = { created: SQLiteColumn; id: SQLiteColumn };

/**
 * Orders a list from new to old and starts it after the `before` parameter, the `<created>,<id>` of the last item the
 * client has. Two records can share a time, so the ID decides between them. Reads one more record than a page holds,
 * which `createPage` turns into `more`.
 */
export function getPageQuery(request: Request, { created, id }: Columns) {
  const [time, last] = new URL(request.url).searchParams.get("before")?.split(",") ?? [];
  return {
    limit: PAGE_SIZE + 1,
    orderBy: [desc(created), desc(id)],
    where: time && last ? or(lt(created, time), and(eq(created, time), lt(id, last))) : undefined,
  };
}

export const createPage = <T>(items: T[]) => ({ items: items.slice(0, PAGE_SIZE), more: items.length > PAGE_SIZE });
