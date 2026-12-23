import server from "@tanstack/react-start/server-entry";

import { preflight, secureResponse } from "#/lib/http.server";

export default {
  ...server,
  fetch: async (...args: Parameters<typeof server.fetch>) =>
    secureResponse(preflight(args[0]) ?? (await server.fetch(...args))),
};
