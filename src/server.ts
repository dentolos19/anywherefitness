import server from "@tanstack/react-start/server-entry";

import { preflight, withoutStorage } from "#/lib/http.server";

export default {
  ...server,
  fetch: async (...args: Parameters<typeof server.fetch>) =>
    withoutStorage(preflight(args[0]) ?? (await server.fetch(...args))),
};
