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
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        city TEXT,
        address TEXT,
        source TEXT NOT NULL DEFAULT 'Facebook',
        status TEXT NOT NULL DEFAULT 'new',
        travel_preferences TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        owner_id TEXT,
        last_interaction_at TEXT NOT NULL DEFAULT (datetime('now')),
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
      );
    `);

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

    await db.execute(`CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_customers_owner ON customers(owner_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_deals_customer ON deals(customer_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_deals_owner ON deals(owner_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_sales_act_customer ON sales_activities(customer_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_sales_act_deal ON sales_activities(deal_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_deal_tasks_deal ON deal_tasks(deal_id);`);

    // Seed sample B2C customers & travel deals only if customers table is empty
    const custCountRes = await db.execute("SELECT COUNT(*) as count FROM customers");
    const custCount = Number(custCountRes.rows[0]?.count || 0);

    if (custCount === 0) {
      const usersRes = await db.execute("SELECT id FROM users WHERE status = 'active'");
      const existingUserIds = new Set(usersRes.rows.map((r) => String(r.id)));
      const pickOwner = (preferredId: string) =>
        existingUserIds.has(preferredId)
          ? preferredId
          : existingUserIds.values().next().value || null;

      const ownerAdmin = pickOwner("usr_admin");
      const ownerTung = pickOwner("usr_tung");
      const ownerHoa = pickOwner("usr_hoa");

      const now = Date.now();
      const daysAgoIso = (d: number) =>
        new Date(now - d * 24 * 60 * 60 * 1000).toISOString();
      const daysLaterDate = (d: number) =>
        new Date(now + d * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

      const sampleCustomers = [
        {
          id: "cust_b2c_01",
          code: "KH-001",
          full_name: "Nguyễn Minh Anh",
          phone: "0912 345 678",
          email: "minhanh.nguyen@gmail.com",
          city: "Hà Nội",
          address: "Quận Cầu Giấy, Hà Nội",
          source: "Facebook",
          status: "vip",
          travel_preferences: "Gia đình, Du thuyền Hạ Long, Nghỉ dưỡng 5 sao",
          notes: "Khách đã đi tour Hạ Long cùng gia đình năm trước, thích phòng view biển và ăn hải sản.",
          owner_id: ownerTung,
          last_interaction_at: daysAgoIso(1),
        },
        {
          id: "cust_b2c_02",
          code: "KH-002",
          full_name: "Trần Hoàng Nam",
          phone: "0987 654 321",
          email: "namtran.arch@gmail.com",
          city: "TP. Hồ Chí Minh",
          address: "Quận 3, TP. HCM",
          source: "Zalo",
          status: "consulting",
          travel_preferences: "Cặp đôi, City Tour Hà Nội, Ẩm thực địa phương",
          notes: "Hỏi lịch trình Hà Nội - Hạ Long 3N2Đ dịp cuối tháng.",
          owner_id: ownerAdmin,
          last_interaction_at: daysAgoIso(2),
        },
        {
          id: "cust_b2c_03",
          code: "KH-003",
          full_name: "Lê Thu Hà",
          phone: "0904 112 233",
          email: "thuha.le@yahoo.com",
          city: "Hải Phòng",
          address: "Quận Ngô Quyền, Hải Phòng",
          source: "Giới thiệu",
          status: "booked",
          travel_preferences: "Nhóm bạn, Check-in, City Tour Hà Nội",
          notes: "Đặt tour City Tour Hà Nội 1 ngày cho nhóm 6 người bạn.",
          owner_id: ownerTung,
          last_interaction_at: daysAgoIso(0),
        },
        {
          id: "cust_b2c_04",
          code: "KH-004",
          full_name: "Phạm Đức Huy",
          phone: "0936 778 899",
          email: "huypham92@gmail.com",
          city: "Hà Nội",
          address: "Quận Hai Bà Trưng, Hà Nội",
          source: "Website",
          status: "new",
          travel_preferences: "Gia đình, Cát Bà, Nghỉ dưỡng 5 sao",
          notes: "Để lại form tư vấn trên website Komoberi cho gia đình 4 người.",
          owner_id: ownerHoa,
          last_interaction_at: daysAgoIso(3),
        },
        {
          id: "cust_b2c_05",
          code: "KH-005",
          full_name: "Vũ Thảo Linh",
          phone: "0971 223 445",
          email: "thaolinh.vu@gmail.com",
          city: "Đà Nẵng",
          address: "Quận Hải Châu, Đà Nẵng",
          source: "Hotline",
          status: "consulting",
          travel_preferences: "Cặp đôi, Du thuyền Hạ Long, Check-in",
          notes: "Quan tâm du thuyền 2N1Đ tuyến vịnh Lan Hạ, ngân sách linh hoạt.",
          owner_id: ownerAdmin,
          last_interaction_at: daysAgoIso(9),
        },
        {
          id: "cust_b2c_06",
          code: "KH-006",
          full_name: "Đặng Quốc Bảo",
          phone: "0909 887 665",
          email: "baodang.biz@gmail.com",
          city: "Quảng Ninh",
          address: "TP. Hạ Long, Quảng Ninh",
          source: "Giới thiệu",
          status: "vip",
          travel_preferences: "Gia đình, Ninh Bình, Ẩm thực địa phương",
          notes: "Khách quen hay đặt xe riêng + hướng dẫn viên cho gia đình đi cuối tuần.",
          owner_id: ownerHoa,
          last_interaction_at: daysAgoIso(4),
        },
      ];

      for (const c of sampleCustomers) {
        await db.execute({
          sql: `
            INSERT INTO customers (id, code, full_name, phone, email, city, address, source, status, travel_preferences, notes, owner_id, last_interaction_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
          args: [
            c.id,
            c.code,
            c.full_name,
            c.phone,
            c.email,
            c.city,
            c.address,
            c.source,
            c.status,
            c.travel_preferences,
            c.notes,
            c.owner_id,
            c.last_interaction_at,
          ],
        });
      }

      const dealCountRes = await db.execute("SELECT COUNT(*) as count FROM deals");
      if (Number(dealCountRes.rows[0]?.count || 0) === 0) {
        const sampleDeals = [
          {
            id: "deal_b2c_101",
            code: "DL-101",
            title: "Tour Cát Bà - Vịnh Lan Hạ 2N1Đ (Gia đình 4 người)",
            customer_id: "cust_b2c_04",
            stage: "new",
            probability: 10,
            value_vnd: 14800000,
            destination: "Cát Bà",
            travel_date: daysLaterDate(25),
            pax_count: 4,
            expected_close_date: daysLaterDate(7),
            owner_id: ownerHoa,
            notes: "Khách yêu cầu khách sạn gần biển và xe đưa đón từ Hà Nội.",
            lost_reason: "",
            order_index: 0,
            last_interaction_at: daysAgoIso(2),
          },
          {
            id: "deal_b2c_102",
            code: "DL-102",
            title: "Du thuyền Hạ Long 2N1Đ tuyến Vịnh Lan Hạ (Cặp đôi)",
            customer_id: "cust_b2c_05",
            stage: "consulting",
            probability: 25,
            value_vnd: 11500000,
            destination: "Quảng Ninh - Hạ Long",
            travel_date: daysLaterDate(18),
            pax_count: 2,
            expected_close_date: daysLaterDate(5),
            owner_id: ownerAdmin,
            notes: "Cần gọi lại chốt hạng cabin ban công riêng.",
            lost_reason: "",
            order_index: 0,
            last_interaction_at: daysAgoIso(9),
          },
          {
            id: "deal_b2c_103",
            code: "DL-103",
            title: "Combo Hà Nội - Hạ Long 3N2Đ (Cặp đôi)",
            customer_id: "cust_b2c_02",
            stage: "quoted",
            probability: 50,
            value_vnd: 18500000,
            destination: "Quảng Ninh - Hạ Long",
            travel_date: daysLaterDate(20),
            pax_count: 2,
            expected_close_date: daysLaterDate(4),
            owner_id: ownerAdmin,
            notes: "Đã gửi 2 phương án lịch trình tối ưu theo khung giờ và báo giá chi tiết qua Zalo.",
            lost_reason: "",
            order_index: 0,
            last_interaction_at: daysAgoIso(1),
          },
          {
            id: "deal_b2c_104",
            code: "DL-104",
            title: "Tour Du thuyền Hạ Long 5 sao (Gia đình 5 người)",
            customer_id: "cust_b2c_01",
            stage: "negotiating",
            probability: 80,
            value_vnd: 28900000,
            destination: "Quảng Ninh - Hạ Long",
            travel_date: daysLaterDate(14),
            pax_count: 5,
            expected_close_date: daysLaterDate(2),
            owner_id: ownerTung,
            notes: "Khách đã chốt lịch trình, đang chờ chuyển khoản đặt cọc 50%.",
            lost_reason: "",
            order_index: 0,
            last_interaction_at: daysAgoIso(1),
          },
          {
            id: "deal_b2c_105",
            code: "DL-105",
            title: "City Tour Hà Nội & Ẩm thực Phố Cổ 1 ngày (Nhóm 6 bạn)",
            customer_id: "cust_b2c_03",
            stage: "won",
            probability: 100,
            value_vnd: 9600000,
            destination: "Hà Nội",
            travel_date: daysLaterDate(10),
            pax_count: 6,
            expected_close_date: daysLaterDate(0),
            owner_id: ownerTung,
            notes: "Đã thanh toán đủ 100% và xuất phiếu xác nhận tour.",
            lost_reason: "",
            order_index: 0,
            last_interaction_at: daysAgoIso(0),
          },
          {
            id: "deal_b2c_106",
            code: "DL-106",
            title: "Tour Ninh Bình Tràng An - Hang Múa 2N1Đ (Gia đình)",
            customer_id: "cust_b2c_06",
            stage: "won",
            probability: 100,
            value_vnd: 16200000,
            destination: "Ninh Bình",
            travel_date: daysLaterDate(-5),
            pax_count: 4,
            expected_close_date: daysLaterDate(-10),
            owner_id: ownerHoa,
            notes: "Hoàn thành chuyến đi tốt đẹp, khách đánh giá 5 sao.",
            lost_reason: "",
            order_index: 1,
            last_interaction_at: daysAgoIso(4),
          },
          {
            id: "deal_b2c_107",
            code: "DL-107",
            title: "Tour Sapa 3N2Đ Lễ Quốc Khánh (Khách lẻ)",
            customer_id: "cust_b2c_02",
            stage: "lost",
            probability: 0,
            value_vnd: 12000000,
            destination: "Sapa",
            travel_date: daysLaterDate(-12),
            pax_count: 2,
            expected_close_date: daysLaterDate(-15),
            owner_id: ownerAdmin,
            notes: "Khách chuyển hướng đi Hạ Long - Hà Nội thay vì Sapa.",
            lost_reason: "Khách đổi điểm đến sang Hạ Long",
            order_index: 0,
            last_interaction_at: daysAgoIso(12),
          },
        ];

        for (const d of sampleDeals) {
          await db.execute({
            sql: `
              INSERT INTO deals (id, code, title, customer_id, stage, probability, value_vnd, destination, travel_date, pax_count, expected_close_date, owner_id, notes, lost_reason, order_index, last_interaction_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
            args: [
              d.id,
              d.code,
              d.title,
              d.customer_id,
              d.stage,
              d.probability,
              d.value_vnd,
              d.destination,
              d.travel_date,
              d.pax_count,
              d.expected_close_date,
              d.owner_id,
              d.notes,
              d.lost_reason,
              d.order_index,
              d.last_interaction_at,
            ],
          });
        }

        const sampleActivities = [
          {
            id: "act_seed_1",
            customer_id: "cust_b2c_01",
            deal_id: "deal_b2c_104",
            user_id: ownerTung,
            activity_type: "zalo",
            title: "Gửi lịch trình & báo giá du thuyền 5 sao",
            content: "Đã gửi file lịch trình 2N1Đ kèm thực đơn hải sản cho chị Minh Anh qua Zalo.",
            created_at: daysAgoIso(1),
          },
          {
            id: "act_seed_2",
            customer_id: "cust_b2c_01",
            deal_id: "deal_b2c_104",
            user_id: ownerTung,
            activity_type: "stage_change",
            title: "Chuyển giai đoạn: Đã gửi báo giá → Thương lượng / Cọc",
            content: "Chị Minh Anh đồng ý phương án cabin gia đình, hẹn chuyển cọc trong 2 ngày.",
            created_at: daysAgoIso(1),
          },
          {
            id: "act_seed_3",
            customer_id: "cust_b2c_02",
            deal_id: "deal_b2c_103",
            user_id: ownerAdmin,
            activity_type: "call",
            title: "Gọi tư vấn combo Hà Nội - Hạ Long 3N2Đ",
            content: "Anh Nam ưu tiên khách sạn khu Phố Cổ ngày đầu và du thuyền ngày 2.",
            created_at: daysAgoIso(2),
          },
          {
            id: "act_seed_4",
            customer_id: "cust_b2c_03",
            deal_id: "deal_b2c_105",
            user_id: ownerTung,
            activity_type: "email",
            title: "Gửi xác nhận booking & voucher City Tour Hà Nội",
            content: "Đã gửi email xác nhận lịch đón tại Phố Cổ lúc 08:30 sáng cho nhóm 6 khách.",
            created_at: daysAgoIso(0),
          },
          {
            id: "act_seed_5",
            customer_id: "cust_b2c_05",
            deal_id: "deal_b2c_102",
            user_id: ownerAdmin,
            activity_type: "note",
            title: "Khách quan tâm du thuyền Vịnh Lan Hạ",
            content: "Cần follow-up lại với chị Thảo Linh về lịch bay từ Đà Nẵng ra Cát Bi.",
            created_at: daysAgoIso(9),
          },
        ];

        for (const a of sampleActivities) {
          await db.execute({
            sql: `
              INSERT INTO sales_activities (id, customer_id, deal_id, user_id, activity_type, title, content, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
            args: [
              a.id,
              a.customer_id,
              a.deal_id,
              a.user_id,
              a.activity_type,
              a.title,
              a.content,
              a.created_at,
            ],
          });
        }

        const sampleDealTasks = [
          {
            id: "dt_seed_1",
            deal_id: "deal_b2c_104",
            title: "Giữ chỗ 2 cabin Connecting trên du thuyền",
            due_date: daysLaterDate(1),
            completed: 1,
          },
          {
            id: "dt_seed_2",
            deal_id: "deal_b2c_104",
            title: "Xác nhận chuyển khoản đặt cọc 50% từ chị Minh Anh",
            due_date: daysLaterDate(2),
            completed: 0,
          },
          {
            id: "dt_seed_3",
            deal_id: "deal_b2c_103",
            title: "Gọi lại anh Nam chốt phương án khách sạn Phố Cổ",
            due_date: daysLaterDate(2),
            completed: 0,
          },
          {
            id: "dt_seed_4",
            deal_id: "deal_b2c_102",
            title: "Follow-up lại chị Thảo Linh gửi ưu đãi sớm",
            due_date: daysLaterDate(1),
            completed: 0,
          },
        ];

        for (const t of sampleDealTasks) {
          await db.execute({
            sql: `
              INSERT INTO deal_tasks (id, deal_id, title, due_date, completed)
              VALUES (?, ?, ?, ?, ?)
            `,
            args: [t.id, t.deal_id, t.title, t.due_date, t.completed],
          });
        }
      }
    }
  })().catch((err) => {
    salesTablesReadyPromise = null;
    throw err;
  });

  return salesTablesReadyPromise;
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
  await ensureSalesTables();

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
