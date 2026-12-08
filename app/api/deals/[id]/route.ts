import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ensureSalesTables } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { DEAL_STAGE_MAP, DealStageId, isValidDealStage } from "@/lib/sales-constants";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id } = await params;

    const dealRes = await db.execute({
      sql: `
        SELECT
          d.*,
          c.full_name as customer_name,
          c.phone as customer_phone,
          c.email as customer_email,
          c.code as customer_code,
          c.customer_type as customer_type,
          c.company_name as company_name,
          u.name as owner_name,
          u.avatar as owner_avatar
        FROM deals d
        LEFT JOIN customers c ON d.customer_id = c.id
        LEFT JOIN users u ON d.owner_id = u.id
        WHERE d.id = ?
        LIMIT 1
      `,
      args: [id],
    });

    if (dealRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy cơ hội" }, { status: 404 });
    }

    const activitiesRes = await db.execute({
      sql: `
        SELECT
          a.*,
          u.name as user_name,
          u.avatar as user_avatar
        FROM sales_activities a
        LEFT JOIN users u ON a.user_id = u.id
        WHERE a.deal_id = ?
        ORDER BY a.created_at DESC
      `,
      args: [id],
    });

    const tasksRes = await db.execute({
      sql: `
        SELECT *
        FROM deal_tasks
        WHERE deal_id = ?
        ORDER BY completed ASC, created_at ASC
      `,
      args: [id],
    });

    const ownersRes = await db.execute(`
      SELECT id, name, avatar, role
      FROM users
      WHERE status = 'active'
      ORDER BY name ASC
    `);

    const customersRes = await db.execute(`
      SELECT id, code, customer_type, full_name, company_name, representative_name, phone, email
      FROM customers
      ORDER BY full_name ASC
    `);

    const d = dealRes.rows[0];
    return NextResponse.json({
      deal: {
        ...d,
        value_vnd: Number(d.value_vnd || 0),
        probability: Number(d.probability || 0),
        pax_count: Number(d.pax_count || 1),
        order_index: Number(d.order_index || 0),
      },
      activities: activitiesRes.rows,
      tasks: tasksRes.rows.map((t) => ({
        ...t,
        completed: Number(t.completed || 0),
      })),
      owners: ownersRes.rows,
      customers: customersRes.rows,
    });
  } catch (error: unknown) {
    console.error("GET /api/deals/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể tải chi tiết cơ hội" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id } = await params;

    const existingRes = await db.execute({
      sql: "SELECT * FROM deals WHERE id = ? LIMIT 1",
      args: [id],
    });
    if (existingRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy cơ hội" }, { status: 404 });
    }

    const existing = existingRes.rows[0];
    const body = await req.json();
    const updates: string[] = [];
    const args: (string | number | null)[] = [];
    const nowIso = new Date().toISOString();

    let nextStage = String(existing.stage) as DealStageId;
    const prevStage = String(existing.stage) as DealStageId;
    let stageChanged = false;

    if (body.title !== undefined) {
      const val = String(body.title).trim();
      if (!val) {
        return NextResponse.json({ error: "Tên cơ hội không được để trống" }, { status: 400 });
      }
      updates.push("title = ?");
      args.push(val);
    }

    if (body.customer_id !== undefined) {
      updates.push("customer_id = ?");
      args.push(body.customer_id ? String(body.customer_id).trim() : null);
    }

    if (body.stage !== undefined) {
      const s = String(body.stage);
      if (!isValidDealStage(s)) {
        return NextResponse.json({ error: "Giai đoạn không hợp lệ" }, { status: 400 });
      }
      nextStage = s;
      if (nextStage !== prevStage) {
        stageChanged = true;
        updates.push("stage = ?");
        args.push(nextStage);
        if (body.probability === undefined) {
          updates.push("probability = ?");
          args.push(DEAL_STAGE_MAP[nextStage].probability);
        }
        updates.push("last_interaction_at = ?");
        args.push(nowIso);
      }
    }

    if (body.probability !== undefined) {
      updates.push("probability = ?");
      args.push(Math.max(0, Math.min(100, Math.round(Number(body.probability || 0)))));
    }

    if (body.value_vnd !== undefined) {
      updates.push("value_vnd = ?");
      args.push(Math.max(0, Math.round(Number(body.value_vnd || 0))));
    }

    if (body.destination !== undefined) {
      updates.push("destination = ?");
      args.push(String(body.destination || "").trim());
    }

    if (body.travel_date !== undefined) {
      updates.push("travel_date = ?");
      args.push(body.travel_date ? String(body.travel_date).trim() : null);
    }

    if (body.pax_count !== undefined) {
      updates.push("pax_count = ?");
      args.push(Math.max(1, Math.round(Number(body.pax_count || 1))));
    }

    if (body.expected_close_date !== undefined) {
      updates.push("expected_close_date = ?");
      args.push(body.expected_close_date ? String(body.expected_close_date).trim() : null);
    }

    if (body.owner_id !== undefined) {
      updates.push("owner_id = ?");
      args.push(body.owner_id ? String(body.owner_id).trim() : null);
    }

    if (body.notes !== undefined) {
      updates.push("notes = ?");
      args.push(String(body.notes || "").trim());
    }

    if (body.lost_reason !== undefined) {
      updates.push("lost_reason = ?");
      args.push(String(body.lost_reason || "").trim());
    }

    if (body.order_index !== undefined) {
      updates.push("order_index = ?");
      args.push(Math.max(0, Math.round(Number(body.order_index || 0))));
    }

    if (updates.length > 0) {
      updates.push("updated_at = ?");
      args.push(nowIso);
      args.push(id);

      await db.execute({
        sql: `UPDATE deals SET ${updates.join(", ")} WHERE id = ?`,
        args,
      });
    }

    const effectiveCustomerId =
      body.customer_id !== undefined
        ? body.customer_id
          ? String(body.customer_id).trim()
          : null
        : existing.customer_id
          ? String(existing.customer_id)
          : null;

    if (stageChanged) {
      const prevLabel = DEAL_STAGE_MAP[prevStage]?.title || prevStage;
      const nextLabel = DEAL_STAGE_MAP[nextStage]?.title || nextStage;
      const reasonNote =
        nextStage === "lost" && body.lost_reason
          ? `Lý do thất bại: ${String(body.lost_reason).trim()}`
          : "";

      const actId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await db.execute({
        sql: `
          INSERT INTO sales_activities (id, customer_id, deal_id, user_id, activity_type, title, content, created_at)
          VALUES (?, ?, ?, ?, 'stage_change', ?, ?, ?)
        `,
        args: [
          actId,
          effectiveCustomerId,
          id,
          user.id,
          `Chuyển giai đoạn: ${prevLabel} → ${nextLabel}`,
          reasonNote,
          nowIso,
        ],
      });

      if (effectiveCustomerId) {
        await db.execute({
          sql: "UPDATE customers SET last_interaction_at = ?, updated_at = ? WHERE id = ?",
          args: [nowIso, nowIso, effectiveCustomerId],
        });

        // Promote customer from new/consulting -> booked when deal is won
        if (nextStage === "won") {
          await db.execute({
            sql: `
              UPDATE customers
              SET status = 'booked', updated_at = ?
              WHERE id = ? AND status IN ('new', 'consulting')
            `,
            args: [nowIso, effectiveCustomerId],
          });
        }
      }
    }

    const updatedRes = await db.execute({
      sql: `
        SELECT
          d.*,
          c.full_name as customer_name,
          c.phone as customer_phone,
          c.email as customer_email,
          c.code as customer_code,
          c.customer_type as customer_type,
          c.company_name as company_name,
          u.name as owner_name,
          u.avatar as owner_avatar
        FROM deals d
        LEFT JOIN customers c ON d.customer_id = c.id
        LEFT JOIN users u ON d.owner_id = u.id
        WHERE d.id = ?
      `,
      args: [id],
    });

    const row = updatedRes.rows[0];
    return NextResponse.json({
      deal: {
        ...row,
        value_vnd: Number(row.value_vnd || 0),
        probability: Number(row.probability || 0),
        pax_count: Number(row.pax_count || 1),
        order_index: Number(row.order_index || 0),
      },
    });
  } catch (error: unknown) {
    console.error("PATCH /api/deals/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật cơ hội" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    await ensureSalesTables();
    const { id } = await params;

    const existingRes = await db.execute({
      sql: "SELECT id FROM deals WHERE id = ? LIMIT 1",
      args: [id],
    });
    if (existingRes.rows.length === 0) {
      return NextResponse.json({ error: "Không tìm thấy cơ hội" }, { status: 404 });
    }

    await db.execute({ sql: "DELETE FROM deal_tasks WHERE deal_id = ?", args: [id] });
    await db.execute({ sql: "DELETE FROM sales_activities WHERE deal_id = ?", args: [id] });
    await db.execute({ sql: "DELETE FROM deals WHERE id = ?", args: [id] });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("DELETE /api/deals/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa cơ hội" },
      { status: 500 }
    );
  }
}
