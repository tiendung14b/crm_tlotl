"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Clock,
  X,
  Loader2,
  Link2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  CustomerComplaintRecord,
  CustomerDocumentLink,
  DealRecord,
  SalesOwner,
} from "@/lib/db";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_CATEGORY_MAP,
  COMPLAINT_CHANNELS,
  COMPLAINT_SEVERITIES,
  COMPLAINT_SEVERITY_MAP,
  COMPLAINT_STATUS_MAP,
  COMPLAINT_STATUSES,
  ComplaintCategoryId,
  ComplaintSeverityId,
  ComplaintStatusId,
  formatDateVi,
} from "@/lib/sales-constants";

interface CustomerComplaintsTabProps {
  customerId: string;
  complaints: CustomerComplaintRecord[];
  deals: DealRecord[];
  owners: SalesOwner[];
  openCreateTrigger?: number;
  onChanged: () => void;
}

export function CustomerComplaintsTab({
  customerId,
  complaints,
  deals,
  owners,
  openCreateTrigger = 0,
  onChanged,
}: CustomerComplaintsTabProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingComplaint, setEditingComplaint] =
    useState<CustomerComplaintRecord | null>(null);
  const [deletingComplaint, setDeletingComplaint] =
    useState<CustomerComplaintRecord | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ComplaintCategoryId>("service");
  const [severity, setSeverity] = useState<ComplaintSeverityId>("medium");
  const [status, setStatus] = useState<ComplaintStatusId>("open");
  const [channel, setChannel] = useState("email");
  const [reportedBy, setReportedBy] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dealId, setDealId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [resolution, setResolution] = useState("");
  const [evidenceUrls, setEvidenceUrls] = useState<CustomerDocumentLink[]>([]);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const openCreateModal = () => {
    setEditingComplaint(null);
    setTitle("");
    setDescription("");
    setCategory("service");
    setSeverity("medium");
    setStatus("open");
    setChannel("email");
    setReportedBy("");
    setAssigneeId(owners[0]?.id || "");
    setDealId("");
    setDueDate("");
    setResolution("");
    setEvidenceUrls([]);
    setError("");
    setModalOpen(true);
  };

  useEffect(() => {
    if (openCreateTrigger > 0) {
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateTrigger]);

  const openEditModal = (cp: CustomerComplaintRecord) => {
    setEditingComplaint(cp);
    setTitle(cp.title || "");
    setDescription(cp.description || "");
    setCategory((cp.category as ComplaintCategoryId) || "service");
    setSeverity((cp.severity as ComplaintSeverityId) || "medium");
    setStatus((cp.status as ComplaintStatusId) || "open");
    setChannel(cp.channel || "email");
    setReportedBy(cp.reported_by || "");
    setAssigneeId(cp.assignee_id || "");
    setDealId(cp.deal_id || "");
    setDueDate(cp.due_date || "");
    setResolution(cp.resolution || "");
    setEvidenceUrls(cp.evidence_urls || []);
    setError("");
    setModalOpen(true);
  };

  const addEvidenceRow = () => {
    setEvidenceUrls((prev) => [
      ...prev,
      {
        id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        category: "Chứng từ",
        label: "",
        url: "",
      },
    ]);
  };

  const updateEvidenceRow = (
    idx: number,
    patch: Partial<CustomerDocumentLink>
  ) => {
    setEvidenceUrls((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const removeEvidenceRow = (idx: number) => {
    setEvidenceUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Vui lòng nhập Tiêu đề phiếu khiếu nại.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        category,
        severity,
        status,
        channel,
        reported_by: reportedBy.trim() || null,
        assignee_id: assigneeId || null,
        deal_id: dealId || null,
        due_date: dueDate || null,
        resolution: resolution.trim() || null,
        evidence_urls: evidenceUrls.filter(
          (ev) => ev.label.trim() || ev.url.trim()
        ),
      };

      const url = editingComplaint
        ? `/api/customers/${customerId}/complaints/${editingComplaint.id}`
        : `/api/customers/${customerId}/complaints`;
      const method = editingComplaint ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu phiếu khiếu nại.");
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

  const handleQuickStatusChange = async (
    cp: CustomerComplaintRecord,
    nextStatus: ComplaintStatusId
  ) => {
    try {
      const res = await fetch(
        `/api/customers/${customerId}/complaints/${cp.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      if (res.ok) {
        onChanged();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingComplaint) return;
    try {
      setDeleting(true);
      const res = await fetch(
        `/api/customers/${customerId}/complaints/${deletingComplaint.id}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setDeletingComplaint(null);
        onChanged();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = complaints.filter((cp) => {
    if (statusFilter !== "all" && cp.status !== statusFilter) return false;
    if (severityFilter !== "all" && cp.severity !== severityFilter)
      return false;
    return true;
  });

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Phiếu khiếu nại ({filtered.length})
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
          >
            <option value="all">Tất cả trạng thái</option>
            {COMPLAINT_STATUSES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
          >
            <option value="all">Tất cả mức độ</option>
            {COMPLAINT_SEVERITIES.map((sv) => (
              <option key={sv.id} value={sv.id}>
                {sv.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          size="sm"
          className="bg-rose-600 hover:bg-rose-700 text-white"
          onClick={openCreateModal}
        >
          <Plus className="size-3.5 mr-1.5" />
          Tạo phiếu khiếu nại
        </Button>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          Chưa có phiếu khiếu nại nào. Nếu có phản ánh từ đối tác, hãy tạo phiếu để gán người xử lý & theo dõi SLA.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((cp) => {
            const stMeta =
              COMPLAINT_STATUS_MAP[cp.status] || COMPLAINT_STATUS_MAP.open;
            const svMeta =
              COMPLAINT_SEVERITY_MAP[cp.severity] ||
              COMPLAINT_SEVERITY_MAP.medium;
            const catLabel =
              COMPLAINT_CATEGORY_MAP[cp.category as ComplaintCategoryId]
                ?.label || cp.category;
            const isClosed =
              cp.status === "resolved" || cp.status === "closed";
            const isOverdue =
              !isClosed && Boolean(cp.due_date && cp.due_date < todayIso);

            return (
              <div
                key={cp.id}
                className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono text-zinc-400">
                        {cp.code}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[11px] ${svMeta.badgeClass}`}
                      >
                        Mức độ: {svMeta.label}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-[11px] ${stMeta.badgeClass}`}
                      >
                        {stMeta.label}
                      </Badge>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        {catLabel}
                      </span>
                      {isOverdue && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-rose-600 font-semibold">
                          <AlertTriangle className="size-3" />
                          Quá hạn SLA
                        </span>
                      )}
                    </div>
                    <h4 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                      {cp.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <select
                      value={cp.status}
                      onChange={(e) =>
                        handleQuickStatusChange(
                          cp,
                          e.target.value as ComplaintStatusId
                        )
                      }
                      className="h-7 rounded-md border border-input bg-background px-2 text-[11px] outline-none"
                    >
                      {COMPLAINT_STATUSES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title="Chỉnh sửa"
                      onClick={() => openEditModal(cp)}
                    >
                      <Pencil className="size-3.5 text-blue-600" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title="Xóa"
                      onClick={() => setDeletingComplaint(cp)}
                    >
                      <Trash2 className="size-3.5 text-rose-500" />
                    </Button>
                  </div>
                </div>

                {cp.description && (
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 whitespace-pre-line">
                    {cp.description}
                  </p>
                )}

                {cp.resolution && (
                  <div className="text-xs bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-200/60 dark:border-emerald-900/60">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                      Phương án xử lý:{" "}
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300 whitespace-pre-line">
                      {cp.resolution}
                    </span>
                  </div>
                )}

                {cp.evidence_urls && cp.evidence_urls.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {cp.evidence_urls.map((ev) => (
                      <a
                        key={ev.id}
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <Link2 className="size-3" />
                        {ev.label || ev.url}
                        <ExternalLink className="size-2.5" />
                      </a>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-500 pt-1">
                  {cp.assignee_name && (
                    <span className="inline-flex items-center gap-1.5">
                      <span>Xử lý:</span>
                      <Avatar className="size-4">
                        <AvatarImage src={cp.assignee_avatar || undefined} />
                        <AvatarFallback className="text-[9px]">
                          {cp.assignee_name.slice(0, 1)}
                        </AvatarFallback>
                      </Avatar>
                      <strong className="text-zinc-700 dark:text-zinc-300">
                        {cp.assignee_name}
                      </strong>
                    </span>
                  )}
                  {cp.reported_by && (
                    <span>Người phản ánh: {cp.reported_by}</span>
                  )}
                  {cp.due_date && (
                    <span
                      className={`inline-flex items-center gap-1 ${
                        isOverdue ? "text-rose-600 font-semibold" : ""
                      }`}
                    >
                      <Clock className="size-3" />
                      Hạn SLA: {formatDateVi(cp.due_date)}
                    </span>
                  )}
                  {cp.deal_code && (
                    <span className="font-mono text-indigo-500">
                      Deal: {cp.deal_code}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => !saving && setModalOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative z-[210] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                {editingComplaint
                  ? `Cập nhật khiếu nại ${editingComplaint.code}`
                  : "Tạo phiếu khiếu nại mới"}
              </h3>
              <button
                type="button"
                onClick={() => !saving && setModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label>
                    Tiêu đề khiếu nại <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Chậm xuất hóa đơn VAT đợt thanh toán lần 1"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Phân loại</Label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ComplaintCategoryId)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    {COMPLAINT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Mức độ nghiêm trọng</Label>
                  <select
                    value={severity}
                    onChange={(e) =>
                      setSeverity(e.target.value as ComplaintSeverityId)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    {COMPLAINT_SEVERITIES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Trạng thái xử lý</Label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as ComplaintStatusId)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    {COMPLAINT_STATUSES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Kênh tiếp nhận</Label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    {COMPLAINT_CHANNELS.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Nhân viên phụ trách xử lý</Label>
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
                  <Label>Hạn xử lý (SLA)</Label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Người phản ánh phía đối tác</Label>
                  <Input
                    value={reportedBy}
                    onChange={(e) => setReportedBy(e.target.value)}
                    placeholder="VD: Chị Hương - Kế toán"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Cơ hội / Deal liên quan</Label>
                  <select
                    value={dealId}
                    onChange={(e) => setDealId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    <option value="">-- Không gắn Deal --</option>
                    {deals.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.code} · {d.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Mô tả chi tiết vấn đề</Label>
                  <Textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Chi tiết sự việc, thời điểm phát sinh, yêu cầu từ khách hàng..."
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Hướng xử lý / Kết quả khắc phục</Label>
                  <Textarea
                    rows={2}
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                    placeholder="Ghi nhận biện pháp xử lý hoặc cam kết với khách hàng..."
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <Label>Link chứng từ / ảnh đối chứng (URL động)</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={addEvidenceRow}
                    >
                      <Plus className="size-3 mr-1" />
                      Thêm link
                    </Button>
                  </div>
                  {evidenceUrls.map((ev, idx) => (
                    <div
                      key={ev.id}
                      className="grid grid-cols-12 gap-2 items-center"
                    >
                      <Input
                        className="col-span-5"
                        value={ev.label}
                        onChange={(e) =>
                          updateEvidenceRow(idx, { label: e.target.value })
                        }
                        placeholder="Tên chứng từ..."
                      />
                      <Input
                        className="col-span-6"
                        value={ev.url}
                        onChange={(e) =>
                          updateEvidenceRow(idx, { url: e.target.value })
                        }
                        placeholder="https://..."
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="col-span-1"
                        onClick={() => removeEvidenceRow(idx)}
                      >
                        <Trash2 className="size-3.5 text-rose-500" />
                      </Button>
                    </div>
                  ))}
                </div>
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
                  className="bg-rose-600 hover:bg-rose-700 text-white"
                >
                  {saving && <Loader2 className="size-4 mr-1.5 animate-spin" />}
                  {editingComplaint ? "Lưu thay đổi" : "Tạo khiếu nại"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingComplaint)}
        onOpenChange={(open) => !open && setDeletingComplaint(null)}
        title="Xóa phiếu khiếu nại?"
        description={
          <span>
            Bạn có chắc muốn xóa phiếu{" "}
            <strong>
              {deletingComplaint?.code} - {deletingComplaint?.title}
            </strong>
            ?
          </span>
        }
        confirmText="Xóa phiếu"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
