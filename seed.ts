import { initDb } from "./lib/db/schema";

async function run() {
  await initDb();
}

run();
