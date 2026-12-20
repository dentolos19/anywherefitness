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

export const Database = Effect.gen(function* () {
  const name = yield* names;
  // A flat directory of SQL files, keyed by file name like the `d1_migrations` rows the `cf` CLI wrote, so the first
  // deploy copies that history instead of applying anything. See decision 0003.
  return yield* Cloudflare.D1.Database("Database", { name: name(), migrations: "./migrations" });
});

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
});

export const App = Cloudflare.Website.Vinext(
  "App",
  Effect.gen(function* () {
    const { stage } = yield* Stack;
    const name = yield* names;
    const production = stage === productionStage;
    return {
      // A new Worker that replaces the `anywherefitness` Worker deployed before Alchemy. Keep this name unused by any
      // other live Worker, since the stack's adopt policy would take it over. See decision 0003.
      name: name("app"),
      main: "./src/server.ts",
      // `Website.Vinext` adds `nodejs_compat`.
      compatibility: { date: "2026-10-01" },
      // Production is served only on its custom domain; other stages use their workers.dev URL.
      domain: production ? domain : undefined,
      workersDev: !production,
      dev: { port: 3000 },
      observability: {
        logs: { enabled: true, invocationLogs: true },
        traces: { enabled: true },
        issues: { enabled: true },
      },
      env: {
        DATABASE: yield* Database,
        BUCKET: yield* Bucket,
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
    const app = yield* App;
    return { url: app.url };
  }).pipe(
    // Takes over the `anywherefitness` D1 database and R2 bucket deployed before Alchemy, keeping their data, instead
    // of failing on the conflict. The App's name matches no live Worker, so it is always created.
    Alchemy.AdoptPolicy.adopt(true),
  ),
);
