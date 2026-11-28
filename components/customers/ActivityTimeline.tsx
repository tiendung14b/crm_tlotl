"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Phone,
  Mail,
  MessageCircle,
  StickyNote,
  Users,
  ArrowRightLeft,
  Send,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SalesActivityRecord } from "@/lib/db";
import { ACTIVITY_TYPES, formatDateTimeVi } from "@/lib/sales-constants";

interface ActivityTimelineProps {
  customerId: string;
  activities: SalesActivityRecord[];
  selectedType?: "note" | "call" | "zalo" | "email" | "meeting";
  onActivityAdded: () => void;
}

const iconMap: Record<string, React.ReactNode> = {
  note: <StickyNote className="size-3.5 text-amber-500" />,
  call: <Phone className="size-3.5 text-blue-500" />,
  zalo: <MessageCircle className="size-3.5 text-sky-500" />,
  email: <Mail className="size-3.5 text-emerald-500" />,
  meeting: <Users className="size-3.5 text-purple-500" />,
  stage_change: <ArrowRightLeft className="size-3.5 text-indigo-500" />,
};

export function ActivityTimeline({
  customerId,
  activities,
  selectedType = "note",
  onActivityAdded,
}: ActivityTimelineProps) {
  const [activityType, setActivityType] = useState<string>(selectedType);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (selectedType) {
      setActivityType(selectedType);
    }
  }, [selectedType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) {
      setError("Vui lòng nhập tiêu đề hoặc nội dung tương tác.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      const res = await fetch(`/api/customers/${customerId}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity_type: activityType,
          title: title.trim(),
          content: content.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu tương tác.");
        return;
      }
      setTitle("");
      setContent("");
      onActivityAdded();
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối khi lưu tương tác.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredActivities =
    filterType === "all"
      ? activities
      : activities.filter((a) => a.activity_type === filterType);

  return (
    <div className="space-y-5">
      {/* Quick Add Form */}
      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {ACTIVITY_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActivityType(t.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                activityType === t.id
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tiêu đề ngắn (vd: Gọi tư vấn lịch trình Hạ Long 2N1Đ)..."
          className="bg-white dark:bg-zinc-900"
        />

        <Textarea
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Chi tiết cuộc trao đổi, phản hồi của khách hàng..."
          className="bg-white dark:bg-zinc-900"
        />

        {error && <p className="text-xs text-rose-500">{error}</p>}

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            disabled={submitting}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {submitting ? (
              <Loader2 className="size-3.5 mr-1.5 animate-spin" />
            ) : (
              <Send className="size-3.5 mr-1.5" />
            )}
            Lưu tương tác
          </Button>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
          Lịch sử ({filteredActivities.length})
        </span>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs outline-none"
        >
          <option value="all">Tất cả hoạt động</option>
          {ACTIVITY_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
          <option value="stage_change">Chuyển giai đoạn Deal</option>
        </select>
      </div>

      {/* Timeline List */}
      {filteredActivities.length === 0 ? (
        <div className="py-10 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
          Chưa có lịch sử tương tác nào. Hãy ghi lại cuộc gọi, tin nhắn Zalo hoặc ghi chú đầu tiên!
        </div>
      ) : (
        <div className="space-y-3">
          {filteredActivities.map((act) => (
            <div
              key={act.id}
              className="flex gap-3 p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800"
            >
              <div className="size-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 mt-0.5">
                {iconMap[act.activity_type] || iconMap.note}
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
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 whitespace-pre-line leading-relaxed">
                    {act.content}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-zinc-400">
                  {act.user_name && (
                    <span className="inline-flex items-center gap-1.5">
                      <Avatar className="size-4">
                        <AvatarImage src={act.user_avatar || undefined} />
                        <AvatarFallback className="text-[9px]">
                          {act.user_name.slice(0, 1)}
                        </AvatarFallback>
                      </Avatar>
                      {act.user_name}
                    </span>
                  )}
                  {act.deal_id && act.deal_title && (
                    <Link
                      href={`/sales/deals/${act.deal_id}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      Cơ hội: {act.deal_code ? `${act.deal_code} · ` : ""}
                      {act.deal_title}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
