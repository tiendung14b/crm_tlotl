import { db } from "./index";
import bcrypt from "bcryptjs";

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

export async function initDb() {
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
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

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
      due_date TEXT,
      estimated_hours REAL DEFAULT 0,
      order_index INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);

  // Task comments table
  await db.execute(`
    CREATE TABLE IF NOT EXISTS task_comments (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      user_id TEXT,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);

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

  console.log("Tables verified.");

  // Seed admin user only if it does not already exist
  const adminCheck = await db.execute({
    sql: "SELECT id FROM users WHERE username = ?",
    args: ["admin"],
  });

  if (adminCheck.rows.length === 0) {
    console.log("Seeding initial admin user...");
    const adminPassHash = bcrypt.hashSync("123321", 10);
    await db.execute({
      sql: `
        INSERT INTO users (id, username, password_hash, name, email, role, avatar, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
      `,
      args: [
        "usr_admin",
        "admin",
        adminPassHash,
        "Quản Trị Viên (Admin)",
        "admin@komoberi.vn",
        "admin",
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      ],
    });
  }

  // Seed sample team members
  const sampleUsers = [
    {
      id: "usr_tung",
      username: "tung_pm",
      password: "password123",
      name: "Tùng Nguyễn (PM)",
      email: "tung.nguyen@komoberi.vn",
      role: "manager",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_hoa",
      username: "hoa_dev",
      password: "password123",
      name: "Hoa Trần (Tech Lead)",
      email: "hoa.tran@komoberi.vn",
      role: "member",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    },
    {
      id: "usr_minh",
      username: "minh_qa",
      password: "password123",
      name: "Minh Lê (QA/QC)",
      email: "minh.le@komoberi.vn",
      role: "member",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    },
  ];

  for (const u of sampleUsers) {
    const check = await db.execute({
      sql: "SELECT id FROM users WHERE username = ?",
      args: [u.username],
    });
    if (check.rows.length === 0) {
      const hash = bcrypt.hashSync(u.password, 10);
      await db.execute({
        sql: `
          INSERT INTO users (id, username, password_hash, name, email, role, avatar, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
        `,
        args: [u.id, u.username, hash, u.name, u.email, u.role, u.avatar],
      });
    }
  }

  // Seed initial tasks if table is empty
  const taskCount = await db.execute("SELECT COUNT(*) as count FROM tasks");
  const count = Number(taskCount.rows[0]?.count || 0);

  if (count === 0) {
    console.log("Seeding initial Jira tasks...");
    const sampleTasks = [
      {
        id: "task_1",
        key: "KOMO-1",
        title: "Xây dựng module phân quyền người dùng và bảo mật hệ thống",
        description: "Admin có toàn quyền quản lý nhân viên, phân quyền Admin/Manager/Member và cấu hình bảo mật.",
        status: "in_progress",
        priority: "highest",
        type: "story",
        assignee_id: "usr_admin",
        reporter_id: "usr_admin",
        due_date: "2026-10-25",
        estimated_hours: 16,
        order_index: 0,
      },
      {
        id: "task_2",
        key: "KOMO-2",
        title: "Tích hợp Turso LibSQL Database & Schema migration",
        description: "Cấu hình kết nối cloud Turso database, đồng bộ bảng users, tasks và comments.",
        status: "done",
        priority: "high",
        type: "task",
        assignee_id: "usr_hoa",
        reporter_id: "usr_admin",
        due_date: "2026-10-19",
        estimated_hours: 8,
        order_index: 0,
      },
      {
        id: "task_3",
        key: "KOMO-3",
        title: "Thiết kế bảng Kanban tương tác kéo thả chuẩn Jira",
        description: "Hỗ trợ 4 cột: To Do, In Progress, In Review, Done. Cập nhật tức thời trạng thái vào Turso.",
        status: "in_progress",
        priority: "high",
        type: "story",
        assignee_id: "usr_tung",
        reporter_id: "usr_admin",
        due_date: "2026-10-22",
        estimated_hours: 12,
        order_index: 1,
      },
      {
        id: "task_4",
        key: "KOMO-4",
        title: "Chế độ xem List view với bộ lọc thông minh",
        description: "Hỗ trợ chuyển đổi mượt mà giữa Kanban và List view, lọc theo assignee, priority, type và keyword search.",
        status: "todo",
        priority: "medium",
        type: "task",
        assignee_id: "usr_hoa",
        reporter_id: "usr_tung",
        due_date: "2026-10-28",
        estimated_hours: 6,
        order_index: 0,
      },
      {
        id: "task_5",
        key: "KOMO-5",
        title: "Fix bug crash giao diện kéo thả trên mobile responsive",
        description: "Kiểm tra sự kiện touch trên màn hình điện thoại và tablet khi di chuyển task card.",
        status: "todo",
        priority: "medium",
        type: "bug",
        assignee_id: "usr_minh",
        reporter_id: "usr_admin",
        due_date: "2026-10-30",
        estimated_hours: 4,
        order_index: 1,
      },
      {
        id: "task_6",
        key: "KOMO-6",
        title: "Review mã nguồn & kiểm thử bảo mật API Endpoint",
        description: "Đảm bảo API `/api/users` chỉ cho phép quyền Admin tạo tài khoản cấp thấp hơn.",
        status: "in_review",
        priority: "high",
        type: "task",
        assignee_id: "usr_minh",
        reporter_id: "usr_hoa",
        due_date: "2026-10-21",
        estimated_hours: 5,
        order_index: 0,
      },
    ];

    for (const t of sampleTasks) {
      await db.execute({
        sql: `
          INSERT INTO tasks (id, key, title, description, status, priority, type, assignee_id, reporter_id, due_date, estimated_hours, order_index)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          t.id,
          t.key,
          t.title,
          t.description,
          t.status,
          t.priority,
          t.type,
          t.assignee_id,
          t.reporter_id,
          t.due_date,
          t.estimated_hours,
          t.order_index,
        ],
      });
    }
  }

  console.log("Database initialized successfully!");
}
