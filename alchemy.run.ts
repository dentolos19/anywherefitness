import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import * as Secrets from "alchemy/Secrets";
import { Stack } from "alchemy/Stack";
import { passphraseEncryption } from "alchemy/State/PassphraseEncryption";
import * as Config from "effect/Config";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

const workerName = "anywherefitness";
const productionStage = "production";
const domain = "anywherefitness.dennise.me";

/**
 * Derives every resource name from `workerName`: the app Worker is `anywherefitness-app`, and the database and bucket
 * `anywherefitness`. Production keeps the data resources deployed before Alchemy, so adopting them keeps their data,
 * and every other stage appends its own name, so `anywherefitness-app` becomes `anywherefitness-app-staging`. Names
 * only allow lowercase letters, digits, and hyphens, so `dev_dennise` becomes `dev-dennise`.
 */
const names = Effect.gen(function* () {
  const { stage } = yield* Stack;
  const suffix = stage === productionStage ? "" : `-${stage.toLowerCase().replace(/[^a-z0-9-]+/g, "-")}`;
  return (resource?: string) => `${workerName}${resource ? `-${resource}` : ""}${suffix}`;
});

/** Production holds real data, so Alchemy refuses a plan that would replace or delete its resources. See decision 0004. */
const protectProduction = Alchemy.RemovalPolicy.protect(Effect.map(Stack, ({ stage }) => stage === productionStage));

export const Database = Effect.gen(function* () {
  const name = yield* names;
  // A flat directory of SQL files, keyed by file name like the `d1_migrations` rows the `cf` CLI wrote, so the first
  // deploy copies that history instead of applying anything. See decision 0003.
  return yield* Cloudflare.D1.Database("Database", { name: name(), migrations: "./migrations" });
}).pipe(protectProduction);

export const Bucket = Effect.gen(function* () {
  const name = yield* names;
  return yield* Cloudflare.R2.Bucket("Bucket", {
    name: name(),
    // Cloudflare's default rule on new buckets. Alchemy replaces a bucket's rules with this list, so declaring it
    // keeps the rule on the adopted bucket.
    lifecycleRules: [
      {
        id: "Default Multipart Abort Rule",
        abortMultipartUploadsTransition: { condition: { type: "Age", maxAge: 7 * 24 * 60 * 60 } },
      },
    ],
  });
}).pipe(protectProduction);

export const App = Cloudflare.Website.Vite(
  "App",
  Effect.gen(function* () {
    const { stage } = yield* Stack;
    const name = yield* names;
    const production = stage === productionStage;
    return {
      // A new Worker that replaces the `anywherefitness` Worker deployed before Alchemy. Keep this name unused by any
      // other live Worker, since Alchemy would conflict with it. See decision 0003.
      name: name("app"),
      main: "./src/server.ts",
      compatibility: { date: "2026-10-01", flags: ["nodejs_compat"] },
      // Production is served only on its custom domain; other stages use their workers.dev URL.
      domain: production ? domain : undefined,
      workersDev: !production,
      dev: { port: 3000 },
      observability: {
        enabled: true,
        logs: { enabled: true, invocationLogs: true },
        traces: { enabled: true },
        issues: { enabled: true },
      },
      env: {
        DATABASE: yield* Database,
        BUCKET: yield* Bucket,
        // Throttles login and register per client IP before they hash a password. The namespace is unique per
        // account, so production and the other stages count separately.
        AUTH_LIMIT: Cloudflare.RateLimit("AUTH_LIMIT", {
          namespaceId: production ? 1300 : 1301,
          simple: { limit: 10, period: 60 },
        }),
        // Throttles posts and account changes per user, since each can store a 50 MB file.
        UPLOAD_LIMIT: Cloudflare.RateLimit("UPLOAD_LIMIT", {
          namespaceId: production ? 1302 : 1303,
          simple: { limit: 20, period: 60 },
        }),
      },
    };
  }),
);

export type AppEnv = Cloudflare.InferEnv<typeof App>;

export default Alchemy.Stack(
  "AnywhereFitness",
  {
    providers: Cloudflare.providers(),
    // The app has no secrets, so the stack reads only the process environment: the Cloudflare credentials and
    // `ALCHEMY_PASSWORD`. See decision 0003.
    secrets: Secrets.ProcessEnv(),
    // `alchemy dev` keeps its state on this machine; deployed stages share one store in Cloudflare, a Durable
    // Object Worker named after the app, with secrets in state encrypted by `ALCHEMY_PASSWORD`.
    state:
      process.env.ALCHEMY_DEV === "true"
        ? Alchemy.localState()
        : Cloudflare.state({ workerName: `${workerName}-state` }).pipe(
            Layer.provide(Layer.orDie(passphraseEncryption({ passphrase: Config.Redacted("ALCHEMY_PASSWORD") }))),
          ),
  },
  Effect.gen(function* () {
    const { stage } = yield* Stack;
    // The KV namespace that `Website.Vinext` created for its cache. Production's state still protects it, so a plan that
    // drops it fails. Declared here without `protect`, the first deploy releases it; then delete this line, and the next
    // deploy deletes the empty namespace. See decision 0005.
    if (stage === productionStage) yield* Cloudflare.KV.Namespace("AppIsrCache");
    const app = yield* App.pipe(protectProduction);
    return { url: app.url };
  }),
);
