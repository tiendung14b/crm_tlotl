import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    await ensureSalesTables();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const type = searchParams.get("type");
    const assigneeId = searchParams.get("assigneeId");
    const customerId = searchParams.get("customerId");
    const search = searchParams.get("search");
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const fetchAll = searchParams.get("all") === "true";

    const page = Math.max(1, parseInt(pageParam || "1", 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(limitParam || "12", 10) || 12));
    const offset = (page - 1) * limit;

    let whereClause = " WHERE 1=1";
    const filterArgs: any[] = [];

    if (status && status !== "all") {
      whereClause += " AND t.status = ?";
      filterArgs.push(status);
    }

    if (priority && priority !== "all") {
      whereClause += " AND t.priority = ?";
      filterArgs.push(priority);
    }

    if (type && type !== "all") {
      whereClause += " AND t.type = ?";
      filterArgs.push(type);
    }

    if (assigneeId && assigneeId !== "all") {
      whereClause += " AND t.assignee_id = ?";
      filterArgs.push(assigneeId);
    }

    if (customerId && customerId !== "all") {
      whereClause += " AND t.customer_id = ?";
      filterArgs.push(customerId);
    }

    if (search && search.trim() !== "") {
      whereClause += " AND (t.title LIKE ? OR t.key LIKE ? OR t.description LIKE ?)";
      const pattern = `%${search.trim()}%`;
      filterArgs.push(pattern, pattern, pattern);
    }

    // 1. Get filtered total count for pagination
    const countSql = `SELECT COUNT(*) as total FROM tasks t ${whereClause}`;
    const countRes = await db.execute({ sql: countSql, args: filterArgs });
    const total = Number(countRes.rows[0]?.total || 0);

    // 2. Get global board stats
    const statsSql = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END) as todo,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'in_review' THEN 1 ELSE 0 END) as in_review,
        SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as done
      FROM tasks
    `;
    const statsRes = await db.execute(statsSql);
    const statsRow = statsRes.rows[0] || {};
    const stats = {
      total: Number(statsRow.total || 0),
      todo: Number(statsRow.todo || 0),
      inProgress: Number(statsRow.in_progress || 0),
      inReview: Number(statsRow.in_review || 0),
      done: Number(statsRow.done || 0),
    };

    // 3. Fetch paginated tasks query
    let query = `
      SELECT 
        t.id,
        t.key,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.type,
        t.assignee_id,
        t.reporter_id,
        t.customer_id,
        t.due_date,
        t.estimated_hours,
        t.order_index,
        t.images,
        t.created_at,
        t.updated_at,
        u.name as assignee_name,
        u.avatar as assignee_avatar,
        u.role as assignee_role,
        r.name as reporter_name,
        r.avatar as reporter_avatar,
        c.code as customer_code,
        c.full_name as customer_name,
        c.customer_type as customer_type,
        c.company_name as company_name
      FROM tasks t
      LEFT JOIN users u ON t.assignee_id = u.id
      LEFT JOIN users r ON t.reporter_id = r.id
      LEFT JOIN customers c ON t.customer_id = c.id
      ${whereClause}
      ORDER BY t.order_index ASC, t.created_at DESC
    `;

    const queryArgs = [...filterArgs];

    if (!fetchAll) {
      query += " LIMIT ? OFFSET ?";
      queryArgs.push(limit, offset);
    }

    const res = await db.execute({ sql: query, args: queryArgs });

    const tasks = res.rows.map((r) => {
      let parsedImages: string[] = [];
      try {
        if (r.images) {
          parsedImages = typeof r.images === "string" ? JSON.parse(r.images) : (r.images as any);
        }
      } catch {
        parsedImages = [];
      }

      return {
        id: String(r.id),
        key: String(r.key),
        title: String(r.title),
        description: r.description ? String(r.description) : "",
        status: String(r.status),
        priority: String(r.priority),
        type: String(r.type),
        assignee_id: r.assignee_id ? String(r.assignee_id) : null,
        reporter_id: r.reporter_id ? String(r.reporter_id) : null,
        customer_id: r.customer_id ? String(r.customer_id) : null,
        due_date: r.due_date ? String(r.due_date) : null,
        estimated_hours: Number(r.estimated_hours || 0),
        order_index: Number(r.order_index || 0),
        images: Array.isArray(parsedImages) ? parsedImages : [],
        created_at: String(r.created_at),
        updated_at: String(r.updated_at),
        assignee_name: r.assignee_name ? String(r.assignee_name) : null,
        assignee_avatar: r.assignee_avatar ? String(r.assignee_avatar) : null,
        assignee_role: r.assignee_role ? String(r.assignee_role) : null,
        reporter_name: r.reporter_name ? String(r.reporter_name) : null,
        reporter_avatar: r.reporter_avatar ? String(r.reporter_avatar) : null,
        customer_code: r.customer_code ? String(r.customer_code) : null,
        customer_name: r.customer_name ? String(r.customer_name) : null,
        customer_type: r.customer_type ? String(r.customer_type) : null,
        company_name: r.company_name ? String(r.company_name) : null,
      };
    });

    const taskIds = tasks.map((t) => t.id);
    let depsByTaskId: Record<string, any[]> = {};

    if (taskIds.length > 0) {
      const placeholders = taskIds.map(() => "?").join(",");
      const depsQuery = await db.execute({
        sql: `
          SELECT d.task_id, b.id, b.key, b.title, b.status
          FROM task_dependencies d
          JOIN tasks b ON d.depends_on_task_id = b.id
          WHERE d.task_id IN (${placeholders})
        `,
        args: taskIds,
      });

      for (const row of depsQuery.rows) {
        const tid = String(row.task_id);
        if (!depsByTaskId[tid]) depsByTaskId[tid] = [];
        depsByTaskId[tid].push({
          id: String(row.id),
          key: String(row.key),
          title: String(row.title),
          status: String(row.status),
          isCompleted: String(row.status) === "done",
        });
      }
    }

    const tasksWithDeps = tasks.map((t) => {
      const deps = depsByTaskId[t.id] || [];
      const blocking = deps.filter((d) => !d.isCompleted);
      return {
        ...t,
        dependencies: deps,
        isBlocked: blocking.length > 0,
        blockingTasks: blocking,
      };
    });

    const totalPages = Math.ceil(total / limit);
    const hasMore = fetchAll ? false : offset + tasks.length < total;

    return NextResponse.json({
      tasks: tasksWithDeps,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore,
      },
      stats,
    });
  } catch (error: any) {
    console.error("Error fetching tasks:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureSalesTables();
    const currentUser = await getCurrentUser();
    const body = await req.json();
    const {
      title,
      description,
      status = "todo",
      priority = "medium",
      type = "task",
      assignee_id = null,
      customer_id = null,
      due_date = null,
      estimated_hours = 0,
      images = [],
      depends_on_task_ids = [],
    } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: "Tiêu đề công việc không được để trống" }, { status: 400 });
    }

    // Check if task is set to in_progress or done when prerequisites are incomplete
    if (status !== "todo" && Array.isArray(depends_on_task_ids) && depends_on_task_ids.length > 0) {
      const placeholders = depends_on_task_ids.map(() => "?").join(",");
      const checkBlockers = await db.execute({
        sql: `SELECT id, key, title, status FROM tasks WHERE id IN (${placeholders}) AND status != 'done'`,
        args: depends_on_task_ids,
      });

      if (checkBlockers.rows.length > 0) {
        const blockingKeys = checkBlockers.rows.map((r) => r.key).join(", ");
        return NextResponse.json(
          {
            error: `Không thể tạo công việc ở trạng thái này vì công việc tiên quyết [${blockingKeys}] chưa hoàn thành.`,
            blockingTasks: checkBlockers.rows,
          },
          { status: 400 }
        );
      }
    }

    // Generate Jira key like KOMO-1, KOMO-2, ...
    const keyRes = await db.execute("SELECT key FROM tasks ORDER BY created_at DESC");
    let maxNum = 0;
    for (const row of keyRes.rows) {
      const match = String(row.key).match(/^KOMO-(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
    const nextKey = `KOMO-${maxNum + 1}`;
    const id = `task_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    // Get max order_index for this status
    const orderRes = await db.execute({
      sql: "SELECT MAX(order_index) as max_order FROM tasks WHERE status = ?",
      args: [status],
    });
    const orderIndex = (Number(orderRes.rows[0]?.max_order || 0)) + 1;

    const reporterId = currentUser?.id || null;
    const customerId = customer_id ? String(customer_id).trim() : null;
    const imagesJson = JSON.stringify(images || []);

    await db.execute({
      sql: `
        INSERT INTO tasks (
          id, key, title, description, status, priority, type, 
          assignee_id, reporter_id, customer_id, due_date, estimated_hours, order_index, images
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        id,
        nextKey,
        title.trim(),
        description?.trim() || null,
        status,
        priority,
        type,
        assignee_id || null,
        reporterId,
        customerId,
        due_date || null,
        Number(estimated_hours) || 0,
        orderIndex,
        imagesJson,
      ],
    });

    if (customerId) {
      const nowIso = new Date().toISOString();
      const actId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await db.execute({
        sql: `
          INSERT INTO sales_activities (id, customer_id, deal_id, user_id, activity_type, title, content, created_at)
          VALUES (?, ?, NULL, ?, 'note', ?, ?, ?)
        `,
        args: [
          actId,
          customerId,
          reporterId,
          `Tạo công việc ${nextKey}: ${title.trim()}`,
          description?.trim() || `Giao task mới gắn với hồ sơ khách hàng.`,
          nowIso,
        ],
      });
      await db.execute({
        sql: "UPDATE customers SET last_interaction_at = ?, updated_at = ? WHERE id = ?",
        args: [nowIso, nowIso, customerId],
      });
    }

    // Insert task dependencies if provided
    if (Array.isArray(depends_on_task_ids) && depends_on_task_ids.length > 0) {
      for (const depTaskId of depends_on_task_ids) {
        if (depTaskId && depTaskId !== id) {
          const depId = `dep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
          await db.execute({
            sql: "INSERT OR IGNORE INTO task_dependencies (id, task_id, depends_on_task_id) VALUES (?, ?, ?)",
            args: [depId, id, depTaskId],
          });
        }
      }
    }

    // Fetch created task with user details
    const createdRes = await db.execute({
      sql: `
        SELECT 
          t.*,
          u.name as assignee_name,
          u.avatar as assignee_avatar,
          u.role as assignee_role,
          r.name as reporter_name,
          r.avatar as reporter_avatar,
          c.code as customer_code,
          c.full_name as customer_name,
          c.customer_type as customer_type,
          c.company_name as company_name
        FROM tasks t
        LEFT JOIN users u ON t.assignee_id = u.id
        LEFT JOIN users r ON t.reporter_id = r.id
        LEFT JOIN customers c ON t.customer_id = c.id
        WHERE t.id = ?
      `,
      args: [id],
    });

    const r = createdRes.rows[0];
    let parsedImages: string[] = [];
    try {
      if (r.images) {
        parsedImages = typeof r.images === "string" ? JSON.parse(r.images) : (r.images as any);
      }
    } catch {
      parsedImages = [];
    }

    const createdTask = {
      id: String(r.id),
      key: String(r.key),
      title: String(r.title),
      description: r.description ? String(r.description) : "",
      status: String(r.status),
      priority: String(r.priority),
      type: String(r.type),
      assignee_id: r.assignee_id ? String(r.assignee_id) : null,
      reporter_id: r.reporter_id ? String(r.reporter_id) : null,
      customer_id: r.customer_id ? String(r.customer_id) : null,
      due_date: r.due_date ? String(r.due_date) : null,
      estimated_hours: Number(r.estimated_hours || 0),
      order_index: Number(r.order_index || 0),
      images: Array.isArray(parsedImages) ? parsedImages : [],
      created_at: String(r.created_at),
      updated_at: String(r.updated_at),
      assignee_name: r.assignee_name ? String(r.assignee_name) : null,
      assignee_avatar: r.assignee_avatar ? String(r.assignee_avatar) : null,
      assignee_role: r.assignee_role ? String(r.assignee_role) : null,
      reporter_name: r.reporter_name ? String(r.reporter_name) : null,
      reporter_avatar: r.reporter_avatar ? String(r.reporter_avatar) : null,
      customer_code: r.customer_code ? String(r.customer_code) : null,
      customer_name: r.customer_name ? String(r.customer_name) : null,
      customer_type: r.customer_type ? String(r.customer_type) : null,
      company_name: r.company_name ? String(r.company_name) : null,
      dependencies: [],
      isBlocked: false,
      blockingTasks: [],
    };

    return NextResponse.json({ success: true, task: createdTask });
  } catch (error: any) {
    console.error("Error creating task:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
