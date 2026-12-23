type Handler = (context: { params: Record<string, string>; request: Request }) => Promise<Response>;

/** Loads a route's server handlers, so a test can call them with a plain `Request`. */
export async function loadHandlers(path: string) {
  const { Route } = await import(`../src/routes/${path}`);
  return (method: string, request: Request, params: Record<string, string> = {}) =>
    (Route.options.server.handlers as Record<string, Handler>)[method]({ params, request });
}
