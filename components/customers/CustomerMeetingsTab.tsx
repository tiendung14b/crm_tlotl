"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  Users,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  CheckCircle2,
  X,
  Loader2,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  CustomerMeetingRecord,
  DealRecord,
  SalesOwner,
} from "@/lib/db";
import {
  formatDateTimeVi,
  MEETING_STATUS_MAP,
  MEETING_STATUSES,
  MEETING_TYPE_MAP,
  MEETING_TYPES,
  MeetingStatusId,
  MeetingTypeId,
} from "@/lib/sales-constants";

interface CustomerMeetingsTabProps {
  customerId: string;
  meetings: CustomerMeetingRecord[];
  deals: DealRecord[];
  owners: SalesOwner[];
  openCreateTrigger?: number;
  onChanged: () => void;
}

export function CustomerMeetingsTab({
  customerId,
  meetings,
  deals,
  owners,
  openCreateTrigger = 0,
  onChanged,
}: CustomerMeetingsTabProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] =
    useState<CustomerMeetingRecord | null>(null);
  const [deletingMeeting, setDeletingMeeting] =
    useState<CustomerMeetingRecord | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [meetingType, setMeetingType] = useState<MeetingTypeId>("online");
  const [scheduledAt, setScheduledAt] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("60");
  const [location, setLocation] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [attendees, setAttendees] = useState("");
  const [agenda, setAgenda] = useState("");
  const [summary, setSummary] = useState("");
  const [nextSteps, setNextSteps] = useState("");
  const [status, setStatus] = useState<MeetingStatusId>("scheduled");
  const [ownerId, setOwnerId] = useState("");
  const [dealId, setDealId] = useState("");

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const openCreateModal = () => {
    setEditingMeeting(null);
    setTitle("");
    setMeetingType("online");
    const defaultDt = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16);
    setScheduledAt(defaultDt);
    setDurationMinutes("60");
    setLocation("");
    setMeetingUrl("");
    setAttendees("");
    setAgenda("");
    setSummary("");
    setNextSteps("");
    setStatus("scheduled");
    setOwnerId(owners[0]?.id || "");
    setDealId("");
    setError("");
    setModalOpen(true);
  };

  useEffect(() => {
    if (openCreateTrigger > 0) {
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateTrigger]);

  const openEditModal = (m: CustomerMeetingRecord) => {
    setEditingMeeting(m);
    setTitle(m.title || "");
    setMeetingType((m.meeting_type as MeetingTypeId) || "online");
    setScheduledAt(
      m.scheduled_at ? String(m.scheduled_at).slice(0, 16) : ""
    );
    setDurationMinutes(String(m.duration_minutes || 60));
    setLocation(m.location || "");
    setMeetingUrl(m.meeting_url || "");
    setAttendees(m.attendees || "");
    setAgenda(m.agenda || "");
    setSummary(m.summary || "");
    setNextSteps(m.next_steps || "");
    setStatus((m.status as MeetingStatusId) || "scheduled");
    setOwnerId(m.owner_id || "");
    setDealId(m.deal_id || "");
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !scheduledAt.trim()) {
      setError("Vui lòng nhập Tiêu đề cuộc họp và Thời gian.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      const payload = {
        title: title.trim(),
        meeting_type: meetingType,
        scheduled_at: scheduledAt,
        duration_minutes: Number(durationMinutes) || 60,
        location: location.trim() || null,
        meeting_url: meetingUrl.trim() || null,
        attendees: attendees.trim() || null,
        agenda: agenda.trim() || null,
        summary: summary.trim() || null,
        next_steps: nextSteps.trim() || null,
        status,
        owner_id: ownerId || null,
        deal_id: dealId || null,
      };

      const url = editingMeeting
        ? `/api/customers/${customerId}/meetings/${editingMeeting.id}`
        : `/api/customers/${customerId}/meetings`;
      const method = editingMeeting ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu cuộc họp.");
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

  const handleQuickStatus = async (
    m: CustomerMeetingRecord,
    nextStatus: MeetingStatusId
  ) => {
    try {
      const res = await fetch(
        `/api/customers/${customerId}/meetings/${m.id}`,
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
    if (!deletingMeeting) return;
    try {
      setDeleting(true);
      const res = await fetch(
        `/api/customers/${customerId}/meetings/${deletingMeeting.id}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setDeletingMeeting(null);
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
      ? meetings
      : meetings.filter((m) => m.status === statusFilter);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Cuộc họp ({filtered.length})
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
          >
            <option value="all">Tất cả trạng thái</option>
            {MEETING_STATUSES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          size="sm"
          className="bg-purple-600 hover:bg-purple-700 text-white"
          onClick={openCreateModal}
        >
          <Plus className="size-3.5 mr-1.5" />
          Tạo cuộc họp mới
        </Button>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          Chưa có cuộc họp nào. Bấm &quot;Tạo cuộc họp mới&quot; để lên lịch họp và ghi nhận biên bản với đối tác.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => {
            const stMeta =
              MEETING_STATUS_MAP[m.status as MeetingStatusId] ||
              MEETING_STATUS_MAP.scheduled;
            const typeMeta =
              MEETING_TYPE_MAP[m.meeting_type as MeetingTypeId] ||
              MEETING_TYPE_MAP.online;

            return (
              <div
                key={m.id}
                className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={`text-[11px] ${stMeta.badgeClass}`}
                      >
                        {stMeta.label}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        {m.meeting_type === "online" ? (
                          <Video className="size-3 text-blue-500" />
                        ) : m.meeting_type === "phone" ? (
                          <Phone className="size-3 text-emerald-500" />
                        ) : (
                          <MapPin className="size-3 text-amber-500" />
                        )}
                        {typeMeta.label}
                      </span>
                      {m.deal_code && (
                        <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                          {m.deal_code}
                        </span>
                      )}
                    </div>
                    <h4 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                      {m.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {m.status !== "completed" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 text-[11px] text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-900"
                        onClick={() => handleQuickStatus(m, "completed")}
                      >
                        <CheckCircle2 className="size-3 mr-1" />
                        Hoàn thành
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title="Chỉnh sửa"
                      onClick={() => openEditModal(m)}
                    >
                      <Pencil className="size-3.5 text-blue-600" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      title="Xóa"
                      onClick={() => setDeletingMeeting(m)}
                    >
                      <Trash2 className="size-3.5 text-rose-500" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-zinc-400" />
                    {formatDateTimeVi(m.scheduled_at)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3.5 text-zinc-400" />
                    {m.duration_minutes} phút
                  </span>
                  {m.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-zinc-400" />
                      {m.location}
                    </span>
                  )}
                  {m.meeting_url && (
                    <a
                      href={m.meeting_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      <Video className="size-3.5" />
                      Link phòng họp
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>

                {m.attendees && (
                  <div className="text-xs text-zinc-500 flex items-center gap-1.5">
                    <Users className="size-3.5 text-zinc-400 shrink-0" />
                    <span>Thành phần: {m.attendees}</span>
                  </div>
                )}

                {m.agenda && (
                  <div className="text-xs bg-zinc-50 dark:bg-zinc-950/50 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                      Nội dung (Agenda):{" "}
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-400 whitespace-pre-line">
                      {m.agenda}
                    </span>
                  </div>
                )}

                {(m.summary || m.next_steps) && (
                  <div className="text-xs bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-200/60 dark:border-emerald-900/60 space-y-1">
                    {m.summary && (
                      <div>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                          Biên bản / Kết quả:{" "}
                        </span>
                        <span className="text-zinc-700 dark:text-zinc-300 whitespace-pre-line">
                          {m.summary}
                        </span>
                      </div>
                    )}
                    {m.next_steps && (
                      <div>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                          Bước tiếp theo:{" "}
                        </span>
                        <span className="text-zinc-700 dark:text-zinc-300">
                          {m.next_steps}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {m.owner_name && (
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 pt-1">
                    <span>Phụ trách:</span>
                    <Avatar className="size-4">
                      <AvatarImage src={m.owner_avatar || undefined} />
                      <AvatarFallback className="text-[9px]">
                        {m.owner_name.slice(0, 1)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-zinc-600 dark:text-zinc-300 font-medium">
                      {m.owner_name}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Form */}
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
                {editingMeeting ? "Cập nhật cuộc họp" : "Lên lịch cuộc họp mới"}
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
                    Tiêu đề cuộc họp <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="VD: Họp thống nhất hợp đồng & lịch trình đoàn 120 khách"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Hình thức</Label>
                  <select
                    value={meetingType}
                    onChange={(e) =>
                      setMeetingType(e.target.value as MeetingTypeId)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    {MEETING_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Trạng thái</Label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as MeetingStatusId)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    {MEETING_STATUSES.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>
                    Thời gian diễn ra <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Thời lượng (phút)</Label>
                  <Input
                    type="number"
                    min={15}
                    max={480}
                    step={15}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Nhân viên phụ trách</Label>
                  <select
                    value={ownerId}
                    onChange={(e) => setOwnerId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    <option value="">-- Chọn nhân viên --</option>
                    {owners.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label>Gắn với Cơ hội / Deal</Label>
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

                <div className="space-y-1.5">
                  <Label>Địa điểm (nếu gặp trực tiếp)</Label>
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="VD: Văn phòng đối tác - Tầng 12"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Link họp trực tuyến (URL)</Label>
                  <Input
                    value={meetingUrl}
                    onChange={(e) => setMeetingUrl(e.target.value)}
                    placeholder="https://meet.google.com/..."
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Thành phần tham dự</Label>
                  <Input
                    value={attendees}
                    onChange={(e) => setAttendees(e.target.value)}
                    placeholder="VD: Anh Minh (GĐ Công ty ABC), Chị Lan (Sales), Tùng (PM)"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Chương trình họp (Agenda)</Label>
                  <Textarea
                    rows={2}
                    value={agenda}
                    onChange={(e) => setAgenda(e.target.value)}
                    placeholder="Các đầu mục cần trao đổi..."
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Biên bản / Kết quả cuộc họp</Label>
                  <Textarea
                    rows={2}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Ghi nhận các nội dung đã chốt..."
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Bước tiếp theo (Next steps)</Label>
                  <Input
                    value={nextSteps}
                    onChange={(e) => setNextSteps(e.target.value)}
                    placeholder="VD: Gửi dự thảo hợp đồng trước 17h ngày mai"
                  />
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
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {saving && <Loader2 className="size-4 mr-1.5 animate-spin" />}
                  {editingMeeting ? "Lưu cập nhật" : "Tạo cuộc họp"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingMeeting)}
        onOpenChange={(open) => !open && setDeletingMeeting(null)}
        title="Xóa cuộc họp?"
        description={
          <span>
            Bạn có chắc muốn xóa cuộc họp{" "}
            <strong>{deletingMeeting?.title}</strong>?
          </span>
        }
        confirmText="Xóa cuộc họp"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
