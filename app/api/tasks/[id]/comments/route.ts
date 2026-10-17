import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: taskId } = await params;
    const currentUser = await getCurrentUser();
    const body = await req.json();
    const { content, image_url = null } = body;

    if ((!content || !content.trim()) && !image_url) {
      return NextResponse.json({ error: "Nội dung bình luận hoặc ảnh không được để trống" }, { status: 400 });
    }

    const commentId = `cmt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const userId = currentUser?.id || null;

    await db.execute({
      sql: `
        INSERT INTO task_comments (id, task_id, user_id, content, image_url)
        VALUES (?, ?, ?, ?, ?)
      `,
      args: [commentId, taskId, userId, content?.trim() || "", image_url || null],
    });

    const newComment = {
      id: commentId,
      task_id: taskId,
      user_id: userId,
      content: content?.trim() || "",
      image_url: image_url || null,
      created_at: new Date().toISOString(),
      user_name: currentUser?.name || "Người dùng",
      user_avatar: currentUser?.avatar || null,
      user_role: currentUser?.role || null,
    };

    return NextResponse.json({ success: true, comment: newComment });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
