import { initDb } from "./lib/db/schema";

async function run() {
  await initDb({
    adminUsername: process.env.ADMIN_USERNAME || "admin",
    adminPassword: process.env.ADMIN_PASSWORD,
    adminName: process.env.ADMIN_NAME,
    adminEmail: process.env.ADMIN_EMAIL,
    resetAdminPassword: process.env.RESET_ADMIN_PASSWORD === "true",
  });
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Database setup failed:", err);
    process.exit(1);
  });
