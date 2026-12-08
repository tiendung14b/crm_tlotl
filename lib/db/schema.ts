import { db } from "./index";
import bcrypt from "bcryptjs";

export interface InitDbOptions {
  adminUsername?: string;
  adminPassword?: string;
  adminName?: string;
  adminEmail?: string;
  resetAdminPassword?: boolean;
}

/**
 * Adds a column to an existing table if it is missing, ignoring duplicate-column errors.
 */
async function addColumnIfMissing(table: string, columnDef: string) {
  try {
    await db.execute(`ALTER TABLE ${table} ADD COLUMN ${columnDef}`);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (!message.toLowerCase().includes("duplicate column")) {
      throw err;
    }
  }
}

export async function ensureSystemSettingsTable() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      description TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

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
      value: process.env.CLOUDINARY_FOLDER || "crm_tlotl",
      description: "Thư mục lưu trữ mặc định trên Cloudinary",
    },
  ];

  for (const s of defaultSettings) {
    await db.execute({
      sql: `
        INSERT OR IGNORE INTO system_settings (key, value, description, updated_at)
        VALUES (?, ?, ?, datetime('now'))
      `,
      args: [s.key, s.value, s.description],
    });

    if (s.value) {
      await db.execute({
        sql: `
          UPDATE system_settings
          SET value = ?, updated_at = datetime('now')
          WHERE key = ? AND TRIM(value) = ''
        `,
        args: [s.value, s.key],
      });
    }
  }
}

export async function ensureSurveyTable() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS survey_responses (
      id TEXT PRIMARY KEY,
      survey_version TEXT NOT NULL DEFAULT '2.0',
      respondent_name TEXT,
      respondent_role TEXT NOT NULL,
      years_experience TEXT NOT NULL,
      customer_segment TEXT,
      regions TEXT NOT NULL DEFAULT '[]',
      payload_json TEXT NOT NULL,
      user_agent TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_survey_created_at ON survey_responses(created_at DESC);`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_survey_role ON survey_responses(respondent_role);`);
}

let salesTablesReadyPromise: Promise<void> | null = null;

export async function ensureSalesTables() {
  if (salesTablesReadyPromise) {
    return salesTablesReadyPromise;
  }

  salesTablesReadyPromise = (async () => {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        customer_type TEXT NOT NULL DEFAULT 'b2c',
        full_name TEXT NOT NULL,
        company_name TEXT,
        representative_name TEXT,
        representative_title TEXT,
        tax_code TEXT,
        industry TEXT,
        company_size TEXT,
        website TEXT,
        phone TEXT NOT NULL,
        email TEXT,
        city TEXT,
        address TEXT,
        source TEXT NOT NULL DEFAULT 'Facebook',
        status TEXT NOT NULL DEFAULT 'new',
        travel_preferences TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        documents_json TEXT NOT NULL DEFAULT '[]',
        custom_fields_json TEXT NOT NULL DEFAULT '[]',
        owner_id TEXT,
        last_interaction_at TEXT NOT NULL DEFAULT (datetime('now')),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    await addColumnIfMissing("customers", "customer_type TEXT NOT NULL DEFAULT 'b2c'");
    await addColumnIfMissing("customers", "company_name TEXT");
    await addColumnIfMissing("customers", "representative_name TEXT");
    await addColumnIfMissing("customers", "representative_title TEXT");
    await addColumnIfMissing("customers", "tax_code TEXT");
    await addColumnIfMissing("customers", "industry TEXT");
    await addColumnIfMissing("customers", "company_size TEXT");
    await addColumnIfMissing("customers", "website TEXT");
    await addColumnIfMissing("customers", "documents_json TEXT NOT NULL DEFAULT '[]'");
    await addColumnIfMissing("customers", "custom_fields_json TEXT NOT NULL DEFAULT '[]'");

    await db.execute(`
      CREATE TABLE IF NOT EXISTS deals (
        id TEXT PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        customer_id TEXT,
        stage TEXT NOT NULL DEFAULT 'new',
        probability INTEGER NOT NULL DEFAULT 10,
        value_vnd INTEGER NOT NULL DEFAULT 0,
        destination TEXT DEFAULT '',
        travel_date TEXT,
        pax_count INTEGER DEFAULT 2,
        expected_close_date TEXT,
        owner_id TEXT,
        notes TEXT DEFAULT '',
        lost_reason TEXT DEFAULT '',
        order_index INTEGER NOT NULL DEFAULT 0,
        last_interaction_at TEXT NOT NULL DEFAULT (datetime('now')),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS sales_activities (
        id TEXT PRIMARY KEY,
        customer_id TEXT,
        deal_id TEXT,
        user_id TEXT,
        activity_type TEXT NOT NULL DEFAULT 'note',
        title TEXT NOT NULL,
        content TEXT DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS deal_tasks (
        id TEXT PRIMARY KEY,
        deal_id TEXT NOT NULL,
        title TEXT NOT NULL,
        due_date TEXT,
        completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE CASCADE
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS customer_meetings (
        id TEXT PRIMARY KEY,
        customer_id TEXT NOT NULL,
        deal_id TEXT,
        title TEXT NOT NULL,
        meeting_type TEXT NOT NULL DEFAULT 'online',
        scheduled_at TEXT NOT NULL,
        duration_minutes INTEGER NOT NULL DEFAULT 60,
        location TEXT,
        meeting_url TEXT,
        attendees TEXT,
        agenda TEXT,
        summary TEXT,
        next_steps TEXT,
        status TEXT NOT NULL DEFAULT 'scheduled',
        owner_id TEXT,
        created_by TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE SET NULL,
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS customer_complaints (
        id TEXT PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        customer_id TEXT NOT NULL,
        deal_id TEXT,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT NOT NULL DEFAULT 'service',
        severity TEXT NOT NULL DEFAULT 'medium',
        status TEXT NOT NULL DEFAULT 'open',
        assignee_id TEXT,
        reported_by TEXT,
        channel TEXT NOT NULL DEFAULT 'email',
        due_date TEXT,
        resolution TEXT,
        evidence_urls_json TEXT NOT NULL DEFAULT '[]',
        resolved_at TEXT,
        created_by TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (deal_id) REFERENCES deals(id) ON DELETE SET NULL,
        FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    await db.execute(`CREATE INDEX IF NOT EXISTS idx_customers_type ON customers(customer_type);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_customers_owner ON customers(owner_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_deals_customer ON deals(customer_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_deals_owner ON deals(owner_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_sales_act_customer ON sales_activities(customer_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_sales_act_deal ON sales_activities(deal_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_deal_tasks_deal ON deal_tasks(deal_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_meetings_customer ON customer_meetings(customer_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_meetings_owner ON customer_meetings(owner_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_meetings_scheduled ON customer_meetings(scheduled_at);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_meetings_status ON customer_meetings(status);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_complaints_customer ON customer_complaints(customer_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_complaints_assignee ON customer_complaints(assignee_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_complaints_status ON customer_complaints(status);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_complaints_severity ON customer_complaints(severity);`);

    const tasksTableCheck = await db.execute(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='tasks' LIMIT 1"
    );
    if (tasksTableCheck.rows.length > 0) {
      await addColumnIfMissing("tasks", "customer_id TEXT");
      await db.execute(`CREATE INDEX IF NOT EXISTS idx_tasks_customer_id ON tasks(customer_id);`);
    }
  })().catch((err) => {
    salesTablesReadyPromise = null;
    throw err;
  });

  return salesTablesReadyPromise;
}

export async function initDb(options: InitDbOptions = {}) {
  console.log("Setting up database tables in Turso...");

  // Users table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT,
      role TEXT NOT NULL DEFAULT 'member',
      avatar TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      bio TEXT,
      phone TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  await addColumnIfMissing("users", "bio TEXT");
  await addColumnIfMissing("users", "phone TEXT");

  // Tasks table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      key TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'todo',
      priority TEXT NOT NULL DEFAULT 'medium',
      type TEXT NOT NULL DEFAULT 'task',
      assignee_id TEXT,
      reporter_id TEXT,
      customer_id TEXT,
      due_date TEXT,
      estimated_hours REAL DEFAULT 0,
      order_index INTEGER DEFAULT 0,
      images TEXT DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);
  await addColumnIfMissing("tasks", "images TEXT DEFAULT '[]'");
  await addColumnIfMissing("tasks", "customer_id TEXT");
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_tasks_customer_id ON tasks(customer_id);`);

  // Task comments table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS task_comments (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      user_id TEXT,
      content TEXT NOT NULL,
      image_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);
  await addColumnIfMissing("task_comments", "image_url TEXT");

  // Refresh tokens table for JWT security
  await db.execute(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      revoked_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Task dependencies table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS task_dependencies (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      depends_on_task_id TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      FOREIGN KEY (depends_on_task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      UNIQUE(task_id, depends_on_task_id)
    );
  `);

  await db.execute(`CREATE INDEX IF NOT EXISTS idx_task_deps_task_id ON task_dependencies(task_id);`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_task_deps_depends_on ON task_dependencies(depends_on_task_id);`);

  // Locations table (preserves dataset IDs for AI training model)
  await db.execute(`
    CREATE TABLE IF NOT EXISTS locations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      original_name TEXT,
      url TEXT,
      description TEXT,
      location_type TEXT DEFAULT 'attraction',
      open_hours TEXT,
      close_hours TEXT,
      address TEXT,
      city TEXT,
      latitude REAL,
      longitude REAL,
      image_url TEXT,
      gallery TEXT,
      ticket_price TEXT,
      contact_phone TEXT,
      website TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      rating_avg REAL DEFAULT 0,
      review_count INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  await db.execute(`CREATE INDEX IF NOT EXISTS idx_locations_city ON locations(city);`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_locations_type ON locations(location_type);`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_locations_status ON locations(status);`);

  // Location reviews table (preserves review IDs and links to locations)
  await db.execute(`
    CREATE TABLE IF NOT EXISTS location_reviews (
      id TEXT PRIMARY KEY,
      location_id TEXT NOT NULL,
      author TEXT,
      country TEXT,
      contributions TEXT,
      group_type TEXT,
      rating REAL DEFAULT 5,
      date TEXT,
      title TEXT,
      content TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE
    );
  `);

  await db.execute(`CREATE INDEX IF NOT EXISTS idx_reviews_location_id ON location_reviews(location_id);`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_reviews_rating ON location_reviews(rating);`);

  await ensureSurveyTable();
  await ensureSalesTables();
  await ensureSystemSettingsTable();

  console.log("Tables verified.");

  // Create or update admin user only when adminPassword is explicitly supplied
  if (options.adminPassword && options.adminPassword.trim().length > 0) {
    const username = (options.adminUsername || "admin").trim().toLowerCase();
    const name = options.adminName || "Quản Trị Viên (Admin)";
    const email = options.adminEmail || null;
    const passwordHash = bcrypt.hashSync(options.adminPassword, 10);

    const existingAdmin = await db.execute({
      sql: "SELECT id FROM users WHERE username = ? LIMIT 1",
      args: [username],
    });

    if (existingAdmin.rows.length === 0) {
      const idCheck = await db.execute({
        sql: "SELECT id FROM users WHERE id = 'usr_admin' LIMIT 1",
      });
      const adminId =
        idCheck.rows.length === 0 ? "usr_admin" : `usr_admin_${Date.now()}`;

      console.log(`Creating admin user "${username}"...`);
      await db.execute({
        sql: `
          INSERT INTO users (id, username, password_hash, name, email, role, avatar, status)
          VALUES (?, ?, ?, ?, ?, 'admin', NULL, 'active')
        `,
        args: [adminId, username, passwordHash, name, email],
      });
    } else if (options.resetAdminPassword) {
      console.log(`Updating admin user "${username}" credentials...`);
      await db.execute({
        sql: `
          UPDATE users
          SET password_hash = ?, role = 'admin', status = 'active', updated_at = datetime('now')
          WHERE id = ?
        `,
        args: [passwordHash, String(existingAdmin.rows[0].id)],
      });
    } else {
      console.log(`Admin user "${username}" already exists; skipping password update.`);
    }
  }

  console.log("Database initialized successfully!");
}
