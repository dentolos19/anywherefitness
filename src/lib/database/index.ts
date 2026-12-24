import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";

export function getDatabase() {
  return drizzle(env.DATABASE);
}

export function getBucket() {
  return env.BUCKET;
}
