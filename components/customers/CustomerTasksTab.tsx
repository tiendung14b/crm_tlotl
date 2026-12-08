"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Plus,
  Calendar,
  Clock,
  Trash2,
  ExternalLink,
  X,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SalesOwner, Task } from "@/lib/db";
import { formatDateVi } from "@/lib/sales-constants";

interface CustomerTasksTabProps {
  customerId: string;
  tasks: Task[];
  owners: SalesOwner[];
  openCreateTrigger?: number;
  onChanged: () => void;
}

const STATUS_OPTIONS = [
  { id: "todo", label: "Cần làm (To Do)" },
  { id: "in_progress", label: "Đang thực hiện" },
  { id: "in_review", label: "Đang review" },
  { id: "done", label: "Hoàn thành" },
] as const;

const PRIORITY_META: Record<string, { label: string; cls: string }> = {
  highest: {
    label: "Rất cao",
    cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
  },
  high: {
    label: "Cao",
    cls: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800",
  },
  medium: {
    label: "Trung bình",
    cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
  },
  low: {
    label: "Thấp",
    cls: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
  },
  lowest: {
    label: "Rất thấp",
    cls: "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700",
  },
};

export function CustomerTasksTab({
  customerId,
  tasks,
  owners,
  openCreateTrigger = 0,
  onChanged,
}: CustomerTasksTabProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"task" | "story" | "bug" | "epic">("task");
  const [priority, setPriority] = useState<
    "lowest" | "low" | "medium" | "high" | "highest"
  >("medium");
  const [status, setStatus] = useState<
    "todo" | "in_progress" | "in_review" | "done"
  >("todo");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [estimatedHours, setEstimatedHours] = useState("2");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const openCreateModal = () => {
    setTitle("");
    setDescription("");
    setType("task");
    setPriority("medium");
    setStatus("todo");
    setAssigneeId(owners[0]?.id || "");
    setDueDate("");
    setEstimatedHours("2");
    setError("");
    setModalOpen(true);
  };

  useEffect(() => {
    if (openCreateTrigger > 0) {
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateTrigger]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Tiêu đề công việc không được để trống.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          type,
          priority,
          status,
          assignee_id: assigneeId || null,
          customer_id: customerId,
          due_date: dueDate || null,
          estimated_hours: Number(estimatedHours) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tạo công việc.");
        return;
      }
      setModalOpen(false);
      onChanged();
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  };

  const handlePatchTask = async (
    taskId: string,
    patch: Record<string, string | null>
  ) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        onChanged();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTask) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/tasks/${deletingTask.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeletingTask(null);
        onChanged();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const filtered =
    statusFilter === "all"
      ? tasks
      : tasks.filter((t) => t.status === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Công việc gắn với KH ({filtered.length})
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
          >
            <option value="all">Tất cả trạng thái</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>
          <Link
            href="/tasks"
            className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            Mở bảng Jira Tasks
            <ExternalLink className="size-3" />
          </Link>
        </div>

        <Button
          type="button"
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white"
          onClick={openCreateModal}
        >
          <Plus className="size-3.5 mr-1.5" />
          Giao Task mới
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          Chưa có công việc nào gắn với khách hàng này. Bấm &quot;Giao Task mới&quot; để tạo và phân công nhân sự (đồng bộ trực tiếp với bảng Task Jira).
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((task) => {
            const pMeta =
              PRIORITY_META[task.priority] || PRIORITY_META.medium;
            const isDone = task.status === "done";

            return (
              <div
                key={task.id}
                className="p-3.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-zinc-400">
                      {task.key}
                    </span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${pMeta.cls}`}
                    >
                      {pMeta.label}
                    </Badge>
                    <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                      {task.type}
                    </span>
                  </div>
                  <h4
                    className={`text-sm font-semibold ${
                      isDone
                        ? "line-through text-zinc-400"
                        : "text-zinc-900 dark:text-zinc-100"
                    }`}
                  >
                    {task.title}
                  </h4>
                  {task.description && (
                    <p className="text-xs text-zinc-500 line-clamp-2">
                      {task.description}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-400 pt-0.5">
                    {task.due_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="size-3" />
                        Hạn: {formatDateVi(task.due_date)}
                      </span>
                    )}
                    {task.estimated_hours > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        {task.estimated_hours}h
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1.5">
                    {task.assignee_avatar && (
                      <Avatar className="size-5">
                        <AvatarImage src={task.assignee_avatar} />
                        <AvatarFallback className="text-[9px]">
                          {(task.assignee_name || "U").slice(0, 1)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <select
                      value={task.assignee_id || ""}
                      onChange={(e) =>
                        handlePatchTask(task.id, {
                          assignee_id: e.target.value || null,
                        })
                      }
                      className="h-7 rounded-md border border-input bg-background px-2 text-[11px] outline-none max-w-[140px]"
                      title="Nhân viên thực hiện"
                    >
                      <option value="">Chưa gán</option>
                      {owners.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <select
                    value={task.status}
                    onChange={(e) =>
                      handlePatchTask(task.id, { status: e.target.value })
                    }
                    className="h-7 rounded-md border border-input bg-background px-2 text-[11px] outline-none"
                    title="Trạng thái công việc"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    title="Xóa công việc"
                    onClick={() => setDeletingTask(task)}
                  >
                    <Trash2 className="size-3.5 text-rose-500" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Task Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => !saving && setModalOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative z-[210] w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <CheckSquare className="size-4 text-blue-600" />
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  Giao Task cho hồ sơ khách hàng
                </h3>
              </div>
              <button
                type="button"
                onClick={() => !saving && setModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <Label>
                  Tiêu đề công việc <span className="text-rose-500">*</span>
                </Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Soạn thảo hợp đồng dịch vụ năm 2026 cho công ty ABC"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Loại công việc</Label>
                  <select
                    value={type}
                    onChange={(e) =>
                      setType(
                        e.target.value as "task" | "story" | "bug" | "epic"
                      )
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    <option value="task">Task</option>
                    <option value="story">Story</option>
                    <option value="bug">Bug / Sự cố</option>
                    <option value="epic">Epic</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Độ ưu tiên</Label>
                  <select
                    value={priority}
                    onChange={(e) =>
                      setPriority(
                        e.target.value as
                          | "lowest"
                          | "low"
                          | "medium"
                          | "high"
                          | "highest"
                      )
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    <option value="highest">Rất cao</option>
                    <option value="high">Cao</option>
                    <option value="medium">Trung bình</option>
                    <option value="low">Thấp</option>
                    <option value="lowest">Rất thấp</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Trạng thái</Label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(
                        e.target.value as
                          | "todo"
                          | "in_progress"
                          | "in_review"
                          | "done"
                      )
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Nhân viên thực hiện</Label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    <option value="">-- Chưa phân công --</option>
                    {owners.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Hạn hoàn thành</Label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Ước lượng (giờ)</Label>
                  <Input
                    type="number"
                    min={0}
                    step={0.5}
                    value={estimatedHours}
                    onChange={(e) => setEstimatedHours(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Mô tả chi tiết</Label>
                <Textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Yêu cầu cụ thể, tài liệu đính kèm hoặc đầu mối liên hệ..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {saving && <Loader2 className="size-4 mr-1.5 animate-spin" />}
                  Tạo công việc
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onOpenChange={(open) => !open && setDeletingTask(null)}
        title="Xóa công việc?"
        description={
          <span>
            Bạn có chắc muốn xóa công việc{" "}
            <strong>
              {deletingTask?.key} - {deletingTask?.title}
            </strong>
            ?
          </span>
        }
        confirmText="Xóa công việc"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
