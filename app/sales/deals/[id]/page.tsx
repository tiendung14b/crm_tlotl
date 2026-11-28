"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  MapPin,
  Users,
  Phone,
  Mail,
  Plus,
  Send,
  Loader2,
  StickyNote,
  MessageCircle,
  ArrowRightLeft,
  UserCheck,
  ExternalLink,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DealFormModal,
  SimpleCustomerOption,
} from "@/components/deals/DealFormModal";
import {
  DealRecord,
  DealTaskRecord,
  SalesActivityRecord,
  SalesOwner,
} from "@/lib/db";
import {
  ACTIVITY_TYPES,
  DEAL_STAGE_MAP,
  DEAL_STAGES,
  DealStageId,
  formatDateTimeVi,
  formatDateVi,
  formatRelativeInteraction,
  formatVND,
} from "@/lib/sales-constants";

const actIconMap: Record<string, React.ReactNode> = {
  note: <StickyNote className="size-3.5 text-amber-500" />,
  call: <Phone className="size-3.5 text-blue-500" />,
  zalo: <MessageCircle className="size-3.5 text-sky-500" />,
  email: <Mail className="size-3.5 text-emerald-500" />,
  meeting: <Users className="size-3.5 text-purple-500" />,
  stage_change: <ArrowRightLeft className="size-3.5 text-indigo-500" />,
};

export default function DealDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const dealId = params?.id || "";

  const [deal, setDeal] = useState<DealRecord | null>(null);
  const [activities, setActivities] = useState<SalesActivityRecord[]>([]);
  const [tasks, setTasks] = useState<DealTaskRecord[]>([]);
  const [owners, setOwners] = useState<SalesOwner[]>([]);
  const [customers, setCustomers] = useState<SimpleCustomerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modals & Stage Actions
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updatingStage, setUpdatingStage] = useState(false);
  const [lostModalOpen, setLostModalOpen] = useState(false);
  const [lostReasonInput, setLostReasonInput] = useState("");

  // New Task Form
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDue, setNewTaskDue] = useState("");
  const [addingTask, setAddingTask] = useState(false);

  // New Activity Form
  const [actType, setActType] = useState<string>("note");
  const [actTitle, setActTitle] = useState("");
  const [actContent, setActContent] = useState("");
  const [addingAct, setAddingAct] = useState(false);

  const fetchDealDetail = useCallback(async () => {
    if (!dealId) return;
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`/api/deals/${dealId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tải chi tiết cơ hội.");
        return;
      }
      setDeal(data.deal);
      setActivities(data.activities || []);
      setTasks(data.tasks || []);
      setOwners(data.owners || []);
      setCustomers(data.customers || []);
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }, [dealId]);

  useEffect(() => {
    fetchDealDetail();
  }, [fetchDealDetail]);

  const handleChangeStage = async (
    nextStage: DealStageId,
    lostReason?: string
  ) => {
    if (!deal || deal.stage === nextStage) return;
    try {
      setUpdatingStage(true);
      const res = await fetch(`/api/deals/${deal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: nextStage,
          lost_reason: lostReason ?? deal.lost_reason,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Không thể cập nhật giai đoạn.");
        return;
      }
      await fetchDealDetail();
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối khi chuyển giai đoạn.");
    } finally {
      setUpdatingStage(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal || !newTaskTitle.trim()) return;
    try {
      setAddingTask(true);
      const res = await fetch(`/api/deals/${deal.id}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTaskTitle.trim(),
          due_date: newTaskDue || null,
        }),
      });
      if (res.ok) {
        setNewTaskTitle("");
        setNewTaskDue("");
        await fetchDealDetail();
      }
    } finally {
      setAddingTask(false);
    }
  };

  const handleToggleTask = async (task: DealTaskRecord) => {
    if (!deal) return;
    const nextCompleted = task.completed ? 0 : 1;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, completed: nextCompleted } : t))
    );
    await fetch(`/api/deals/${deal.id}/tasks`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId: task.id, completed: Boolean(nextCompleted) }),
    });
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!deal) return;
    await fetch(`/api/deals/${deal.id}/tasks?taskId=${encodeURIComponent(taskId)}`, {
      method: "DELETE",
    });
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal || (!actTitle.trim() && !actContent.trim())) return;
    try {
      setAddingAct(true);
      const res = await fetch(`/api/deals/${deal.id}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity_type: actType,
          title: actTitle.trim(),
          content: actContent.trim(),
        }),
      });
      if (res.ok) {
        setActTitle("");
        setActContent("");
        await fetchDealDetail();
      }
    } finally {
      setAddingAct(false);
    }
  };

  const handleDeleteDeal = async () => {
    if (!deal) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/deals/${deal.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Không thể xóa cơ hội.");
        return;
      }
      router.push("/sales/deals");
    } finally {
      setDeleting(false);
    }
  };

  const currentStageMeta = deal
    ? DEAL_STAGE_MAP[deal.stage] || DEAL_STAGE_MAP.new
    : DEAL_STAGE_MAP.new;

  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />

      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto space-y-6">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/sales/deals")}
              >
                <ArrowLeft className="size-4 mr-1.5" />
                Pipeline Deals
              </Button>
              {deal && (
                <span className="text-xs text-zinc-400 font-mono">
                  / {deal.code}
                </span>
              )}
            </div>

            {deal && (
              <div className="flex flex-wrap items-center gap-2">
                {deal.stage !== "won" && (
                  <Button
                    size="sm"
                    disabled={updatingStage}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => handleChangeStage("won")}
                  >
                    <CheckCircle2 className="size-4 mr-1.5" />
                    Chốt Won
                  </Button>
                )}
                {deal.stage !== "lost" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={updatingStage}
                    className="text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/40"
                    onClick={() => {
                      setLostReasonInput(deal.lost_reason || "");
                      setLostModalOpen(true);
                    }}
                  >
                    <XCircle className="size-4 mr-1.5" />
                    Đánh dấu Lost
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditOpen(true)}
                >
                  <Pencil className="size-4 mr-1.5" />
                  Chỉnh sửa
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-rose-600 hover:bg-rose-50"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-zinc-400">
              Đang tải thông tin cơ hội...
            </div>
          ) : error || !deal ? (
            <Card className="p-8 text-center space-y-3">
              <p className="text-sm text-rose-600 font-medium">
                {error || "Không tìm thấy cơ hội này."}
              </p>
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/sales/deals")}
                >
                  Quay lại Pipeline
                </Button>
              </div>
            </Card>
          ) : (
            <>
              {/* Title & Stage Progress */}
              <Card className="p-5 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        {deal.code}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-xs font-medium ${currentStageMeta.badgeClass}`}
                      >
                        {currentStageMeta.title} · {deal.probability}%
                      </Badge>
                    </div>
                    <h1 className="text-xl md:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                      {deal.title}
                    </h1>
                  </div>

                  <div className="text-left md:text-right">
                    <div className="text-xs text-zinc-500">Giá trị dự kiến</div>
                    <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      {formatVND(deal.value_vnd)}
                    </div>
                  </div>
                </div>

                {/* Clickable Pipeline Steps */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2">
                  {DEAL_STAGES.map((st) => {
                    const isCurrent = deal.stage === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        disabled={updatingStage}
                        onClick={() => {
                          if (st.id === "lost") {
                            setLostReasonInput(deal.lost_reason || "");
                            setLostModalOpen(true);
                          } else {
                            handleChangeStage(st.id);
                          }
                        }}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border text-left transition-all ${
                          isCurrent
                            ? `${st.badgeClass} ring-2 ring-offset-1 ring-blue-500/40 font-semibold`
                            : "bg-zinc-50 dark:bg-zinc-950/50 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className={`size-2 rounded-full ${st.dotClass}`} />
                          <span className="truncate">{st.shortTitle}</span>
                        </div>
                        <div className="text-[10px] opacity-75 mt-0.5">
                          {st.probability}%
                        </div>
                      </button>
                    );
                  })}
                </div>
              </Card>

              {/* Main 2-Column Workspace */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Deal Specs & Linked B2C Customer */}
                <div className="lg:col-span-4 space-y-5">
                  {/* Tour Info */}
                  <Card className="p-5 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 space-y-4">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Thông tin gói tour & Cơ hội
                    </h2>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <MapPin className="size-3.5" />
                          Điểm đến
                        </span>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {deal.destination || "Chưa xác định"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <Users className="size-3.5" />
                          Số lượng khách
                        </span>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {deal.pax_count} khách
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <Calendar className="size-3.5" />
                          Ngày khởi hành
                        </span>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {formatDateVi(deal.travel_date)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <Calendar className="size-3.5" />
                          Ngày chốt dự kiến
                        </span>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {formatDateVi(deal.expected_close_date)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <UserCheck className="size-3.5" />
                          Sale phụ trách
                        </span>
                        {deal.owner_name ? (
                          <div className="flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
                            <Avatar className="size-5">
                              <AvatarImage src={deal.owner_avatar || undefined} />
                              <AvatarFallback className="text-[10px]">
                                {deal.owner_name.slice(0, 1)}
                              </AvatarFallback>
                            </Avatar>
                            <span>{deal.owner_name}</span>
                          </div>
                        ) : (
                          <span className="text-zinc-400">Chưa gán</span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">Tương tác gần nhất</span>
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {formatRelativeInteraction(deal.last_interaction_at)}
                        </span>
                      </div>
                    </div>

                    {deal.stage === "lost" && deal.lost_reason && (
                      <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                        <strong>Lý do thất bại:</strong> {deal.lost_reason}
                      </div>
                    )}

                    {deal.notes && (
                      <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          Ghi chú cơ hội
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300 whitespace-pre-line leading-relaxed bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg">
                          {deal.notes}
                        </p>
                      </div>
                    )}
                  </Card>

                  {/* Linked Customer Card */}
                  <Card className="p-5 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 space-y-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Khách hàng B2C liên kết
                    </h2>

                    {deal.customer_id && deal.customer_name ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="size-10 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold text-sm flex items-center justify-center">
                            {deal.customer_name.slice(0, 1).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-mono text-zinc-400">
                              {deal.customer_code}
                            </div>
                            <div className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                              {deal.customer_name}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                          {deal.customer_phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="size-3.5 text-zinc-400" />
                              <span>{deal.customer_phone}</span>
                            </div>
                          )}
                          {deal.customer_email && (
                            <div className="flex items-center gap-2">
                              <Mail className="size-3.5 text-zinc-400" />
                              <span className="truncate">{deal.customer_email}</span>
                            </div>
                          )}
                        </div>

                        <Link
                          href={`/sales/customers/${deal.customer_id}`}
                          className="inline-flex items-center justify-center w-full h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors gap-1.5"
                        >
                          Xem hồ sơ 360° khách hàng
                          <ExternalLink className="size-3" />
                        </Link>
                      </div>
                    ) : (
                      <div className="text-xs text-zinc-400 space-y-2">
                        <p>Cơ hội này chưa được liên kết với khách hàng B2C nào.</p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditOpen(true)}
                        >
                          Gắn khách hàng ngay
                        </Button>
                      </div>
                    )}
                  </Card>
                </div>

                {/* Right: Checklist Tasks & Activity Timeline */}
                <div className="lg:col-span-8 space-y-6">
                  {/* Checklist Tasks */}
                  <Card className="p-5 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          Đầu việc cần làm ({tasks.filter((t) => t.completed).length}/
                          {tasks.length})
                        </h2>
                        <p className="text-xs text-zinc-500">
                          Checklist giữ chỗ, gửi lịch trình, xác nhận đặt cọc...
                        </p>
                      </div>
                    </div>

                    <form
                      onSubmit={handleAddTask}
                      className="flex flex-col sm:flex-row gap-2"
                    >
                      <Input
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="Thêm đầu việc mới (vd: Gửi báo giá chi tiết qua Zalo)..."
                        className="flex-1"
                      />
                      <Input
                        type="date"
                        value={newTaskDue}
                        onChange={(e) => setNewTaskDue(e.target.value)}
                        className="sm:w-40"
                      />
                      <Button
                        type="submit"
                        size="sm"
                        disabled={addingTask || !newTaskTitle.trim()}
                        className="h-9 bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        {addingTask ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <>
                            <Plus className="size-4 mr-1" />
                            Thêm
                          </>
                        )}
                      </Button>
                    </form>

                    {tasks.length === 0 ? (
                      <div className="py-6 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                        Chưa có đầu việc nào cho cơ hội này.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {tasks.map((t) => (
                          <div
                            key={t.id}
                            className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/40"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Checkbox
                                checked={Boolean(t.completed)}
                                onCheckedChange={() => handleToggleTask(t)}
                              />
                              <div className="min-w-0">
                                <div
                                  className={`text-sm ${
                                    t.completed
                                      ? "line-through text-zinc-400"
                                      : "text-zinc-800 dark:text-zinc-200 font-medium"
                                  }`}
                                >
                                  {t.title}
                                </div>
                                {t.due_date && (
                                  <div className="text-[11px] text-zinc-400">
                                    Hạn: {formatDateVi(t.due_date)}
                                  </div>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteTask(t.id)}
                              className="p-1 text-zinc-400 hover:text-rose-500 transition-colors"
                              title="Xóa đầu việc"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>

                  {/* Activity & Notes */}
                  <Card className="p-5 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800 space-y-4">
                    <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Lịch sử trao đổi & Ghi chú ({activities.length})
                    </h2>

                    <form
                      onSubmit={handleAddActivity}
                      className="p-4 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        {ACTIVITY_TYPES.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setActType(t.id)}
                            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                              actType === t.id
                                ? "bg-blue-600 text-white"
                                : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800"
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      <Input
                        value={actTitle}
                        onChange={(e) => setActTitle(e.target.value)}
                        placeholder="Tiêu đề ngắn (vd: Khách yêu cầu đổi sang cabin tầng 2)..."
                        className="bg-white dark:bg-zinc-900"
                      />

                      <Textarea
                        rows={2}
                        value={actContent}
                        onChange={(e) => setActContent(e.target.value)}
                        placeholder="Nội dung chi tiết..."
                        className="bg-white dark:bg-zinc-900"
                      />

                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          size="sm"
                          disabled={addingAct || (!actTitle.trim() && !actContent.trim())}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          {addingAct ? (
                            <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                          ) : (
                            <Send className="size-3.5 mr-1.5" />
                          )}
                          Ghi nhận hoạt động
                        </Button>
                      </div>
                    </form>

                    {activities.length === 0 ? (
                      <div className="py-8 text-center text-xs text-zinc-400">
                        Chưa có hoạt động nào được ghi nhận.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {activities.map((act) => (
                          <div
                            key={act.id}
                            className="flex gap-3 p-3.5 rounded-xl border border-zinc-200/70 dark:border-zinc-800"
                          >
                            <div className="size-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 mt-0.5">
                              {actIconMap[act.activity_type] || actIconMap.note}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                  {act.title}
                                </h4>
                                <span className="text-[11px] text-zinc-400">
                                  {formatDateTimeVi(act.created_at)}
                                </span>
                              </div>
                              {act.content && (
                                <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 whitespace-pre-line">
                                  {act.content}
                                </p>
                              )}
                              {act.user_name && (
                                <div className="flex items-center gap-1.5 mt-2 text-[11px] text-zinc-400">
                                  <Avatar className="size-4">
                                    <AvatarImage src={act.user_avatar || undefined} />
                                    <AvatarFallback className="text-[9px]">
                                      {act.user_name.slice(0, 1)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span>{act.user_name}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Lost Reason Modal */}
      {lostModalOpen && deal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setLostModalOpen(false)}
          />
          <div className="relative z-[210] w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
              Đánh dấu Cơ hội Thất bại (Lost)
            </h3>
            <p className="text-xs text-zinc-500">
              Nhập lý do ngắn gọn để rút kinh nghiệm cho các lần tư vấn sau:
            </p>
            <Textarea
              rows={3}
              value={lostReasonInput}
              onChange={(e) => setLostReasonInput(e.target.value)}
              placeholder="VD: Giá cao hơn ngân sách / Khách đổi kế hoạch..."
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLostModalOpen(false)}
              >
                Hủy
              </Button>
              <Button
                size="sm"
                className="bg-rose-600 hover:bg-rose-700 text-white"
                onClick={async () => {
                  setLostModalOpen(false);
                  await handleChangeStage("lost", lostReasonInput);
                }}
              >
                Xác nhận Lost
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit & Delete Modals */}
      {deal && (
        <>
          <DealFormModal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            deal={deal}
            customers={customers}
            owners={owners}
            onSaved={() => fetchDealDetail()}
          />

          <ConfirmDialog
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            title="Xóa cơ hội (Deal)?"
            description={
              <span>
                Bạn có chắc muốn xóa cơ hội <strong>{deal.title}</strong> (
                {deal.code})? Hành động này không thể hoàn tác.
              </span>
            }
            confirmText="Xóa cơ hội"
            loading={deleting}
            onConfirm={handleDeleteDeal}
          />
        </>
      )}
    </div>
  );
}
