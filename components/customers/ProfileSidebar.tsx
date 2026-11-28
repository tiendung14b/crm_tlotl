"use client";

import React from "react";
import {
  Phone,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  MessageCircle,
  StickyNote,
  Calendar,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CustomerRecord } from "@/lib/db";
import {
  CUSTOMER_STATUS_MAP,
  formatDateVi,
  formatRelativeInteraction,
} from "@/lib/sales-constants";

interface ProfileSidebarProps {
  customer: CustomerRecord;
  onEdit: () => void;
  onDelete: () => void;
  onOpenEmail: () => void;
  onQuickLogType: (type: "note" | "call" | "zalo") => void;
}

export function ProfileSidebar({
  customer,
  onEdit,
  onDelete,
  onOpenEmail,
  onQuickLogType,
}: ProfileSidebarProps) {
  const statusMeta =
    CUSTOMER_STATUS_MAP[customer.status] || CUSTOMER_STATUS_MAP.new;
  const tags = (customer.travel_preferences || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <Card className="p-5 space-y-5 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800">
      {/* Avatar & Name */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-lg flex items-center justify-center shrink-0">
            {customer.full_name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-zinc-400">
              {customer.code} · Khách hàng B2C
            </div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 truncate">
              {customer.full_name}
            </h2>
            <Badge
              variant="outline"
              className={`mt-1 text-[11px] font-medium ${statusMeta.badgeClass}`}
            >
              <span
                className={`size-1.5 rounded-full mr-1.5 ${statusMeta.dotClass}`}
              />
              {statusMeta.label}
            </Badge>
          </div>
        </div>
      </div>

      {/* Quick Interaction Buttons */}
      <div className="grid grid-cols-4 gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-col h-auto py-2 gap-1 text-[11px]"
          onClick={() => onQuickLogType("note")}
        >
          <StickyNote className="size-3.5 text-amber-500" />
          Ghi chú
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-col h-auto py-2 gap-1 text-[11px]"
          onClick={() => onQuickLogType("call")}
        >
          <Phone className="size-3.5 text-blue-500" />
          Gọi điện
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-col h-auto py-2 gap-1 text-[11px]"
          onClick={() => onQuickLogType("zalo")}
        >
          <MessageCircle className="size-3.5 text-sky-500" />
          Zalo
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-col h-auto py-2 gap-1 text-[11px]"
          onClick={onOpenEmail}
        >
          <Mail className="size-3.5 text-emerald-500" />
          Email
        </Button>
      </div>

      {/* Contact Info */}
      <div className="space-y-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Thông tin liên hệ
        </h3>

        <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
          <Phone className="size-3.5 text-zinc-400 shrink-0" />
          <span className="font-medium">{customer.phone}</span>
        </div>

        <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
          <Mail className="size-3.5 text-zinc-400 shrink-0" />
          <span className="truncate">{customer.email || "Chưa có email"}</span>
        </div>

        <div className="flex items-start gap-2.5 text-zinc-700 dark:text-zinc-300">
          <MapPin className="size-3.5 text-zinc-400 shrink-0 mt-0.5" />
          <span>
            {[customer.address, customer.city].filter(Boolean).join(", ") ||
              "Chưa cập nhật địa chỉ"}
          </span>
        </div>

        <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
          <Calendar className="size-3.5 text-zinc-400 shrink-0" />
          <span>
            Tương tác gần nhất:{" "}
            <strong>{formatRelativeInteraction(customer.last_interaction_at)}</strong>
          </span>
        </div>
      </div>

      {/* Travel Preferences */}
      <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
          <Sparkles className="size-3 text-amber-500" />
          Sở thích du lịch
        </h3>
        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-zinc-400">Chưa ghi nhận sở thích</p>
        )}
      </div>

      {/* Owner & Source */}
      <div className="space-y-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-zinc-500 flex items-center gap-1.5">
            <UserCheck className="size-3.5" />
            Phụ trách
          </span>
          {customer.owner_name ? (
            <div className="flex items-center gap-1.5 font-medium text-zinc-800 dark:text-zinc-200">
              <Avatar className="size-5">
                <AvatarImage src={customer.owner_avatar || undefined} />
                <AvatarFallback className="text-[10px]">
                  {customer.owner_name.slice(0, 1)}
                </AvatarFallback>
              </Avatar>
              <span>{customer.owner_name}</span>
            </div>
          ) : (
            <span className="text-zinc-400">Chưa gán</span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-zinc-500">Nguồn khách</span>
          <span className="font-medium text-zinc-800 dark:text-zinc-200">
            {customer.source}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-zinc-500">Ngày tạo</span>
          <span className="text-zinc-600 dark:text-zinc-400">
            {formatDateVi(customer.created_at)}
          </span>
        </div>
      </div>

      {/* Notes */}
      {customer.notes && (
        <div className="space-y-1.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Ghi chú chung
          </h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-300 whitespace-pre-line leading-relaxed bg-zinc-50 dark:bg-zinc-950/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800">
            {customer.notes}
          </p>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={onEdit}
        >
          <Pencil className="size-3.5 mr-1.5" />
          Chỉnh sửa
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 border-rose-200 dark:border-rose-900"
          onClick={onDelete}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </Card>
  );
}
