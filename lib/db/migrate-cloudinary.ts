import { db } from "./index";

export async function migrateCloudinaryAndProfile() {
  console.log("Running migration for Cloudinary settings, Task images, and User profile...");

  // 1. Create system_settings table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      description TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Seed default Cloudinary settings from environment variables if present
  const defaultSettings = [
    {
      key: "cloudinary_cloud_name",
      value: process.env.CLOUDINARY_CLOUD_NAME || "",
      description: "Tên Cloudinary Cloud Name",
    },
    {
      key: "cloudinary_api_key",
      value: process.env.CLOUDINARY_API_KEY || "",
      description: "Cloudinary API Key / Token",
    },
    {
      key: "cloudinary_api_secret",
      value: process.env.CLOUDINARY_API_SECRET || "",
      description: "Cloudinary API Secret",
    },
    {
      key: "cloudinary_folder",
      value: process.env.CLOUDINARY_FOLDER || "komoberi_crm",
      description: "Thư mục lưu trữ mặc định trên Cloudinary",
    },
  ];

  for (const s of defaultSettings) {
    await db.execute({
      sql: `
        INSERT INTO system_settings (key, value, description, updated_at)
        VALUES (?, ?, ?, datetime('now'))
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
      `,
      args: [s.key, s.value, s.description],
    });
  }

  // 2. Add images column to tasks table if not exists
  try {
    await db.execute("ALTER TABLE tasks ADD COLUMN images TEXT DEFAULT '[]'");
    console.log("Added images column to tasks.");
  } catch (err: any) {
    if (!err.message?.includes("duplicate column")) {
      console.log("Note for tasks.images:", err.message);
    }
  }

  // 3. Add image_url column to task_comments table if not exists
  try {
    await db.execute("ALTER TABLE task_comments ADD COLUMN image_url TEXT");
    console.log("Added image_url column to task_comments.");
  } catch (err: any) {
    if (!err.message?.includes("duplicate column")) {
      console.log("Note for task_comments.image_url:", err.message);
    }
  }

  // 4. Add bio and phone to users table if not exists
  try {
    await db.execute("ALTER TABLE users ADD COLUMN bio TEXT");
    console.log("Added bio column to users.");
  } catch (err: any) {
    if (!err.message?.includes("duplicate column")) {
      console.log("Note for users.bio:", err.message);
    }
  }

  try {
    await db.execute("ALTER TABLE users ADD COLUMN phone TEXT");
    console.log("Added phone column to users.");
  } catch (err: any) {
    if (!err.message?.includes("duplicate column")) {
      console.log("Note for users.phone:", err.message);
    }
  }

  console.log("Migration completed successfully!");
}

migrateCloudinaryAndProfile()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
  });
