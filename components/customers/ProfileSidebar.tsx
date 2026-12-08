"use client";

import React from "react";
import {
  Phone,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  StickyNote,
  Calendar,
  Sparkles,
  UserCheck,
  Building2,
  Globe,
  FileText,
  ExternalLink,
  User,
  Briefcase,
  SlidersHorizontal,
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
  getCustomerDisplayName,
} from "@/lib/sales-constants";

interface ProfileSidebarProps {
  customer: CustomerRecord;
  onEdit: () => void;
  onDelete: () => void;
  onOpenEmail: () => void;
  onQuickLogType: (type: "note" | "call" | "zalo" | "meeting") => void;
  onOpenDocumentsTab?: () => void;
}

export function ProfileSidebar({
  customer,
  onEdit,
  onDelete,
  onOpenEmail,
  onQuickLogType,
  onOpenDocumentsTab,
}: ProfileSidebarProps) {
  const statusMeta =
    CUSTOMER_STATUS_MAP[customer.status] || CUSTOMER_STATUS_MAP.new;
  const isB2B = customer.customer_type === "b2b";
  const displayName = getCustomerDisplayName(customer);

  const tags = (customer.travel_preferences || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const docs = customer.documents || [];
  const customFields = customer.custom_fields || [];

  return (
    <Card className="p-5 space-y-5 bg-white dark:bg-zinc-900 border-zinc-200/80 dark:border-zinc-800">
      {/* Avatar & Name */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`size-12 rounded-2xl text-white font-bold text-lg flex items-center justify-center shrink-0 ${
              isB2B
                ? "bg-gradient-to-br from-indigo-600 to-purple-600"
                : "bg-gradient-to-br from-blue-600 to-indigo-600"
            }`}
          >
            {isB2B ? (
              <Building2 className="size-6" />
            ) : (
              displayName.slice(0, 1).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-zinc-400">
              {customer.code} · {isB2B ? "Khách hàng B2B" : "Khách hàng B2C"}
            </div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 truncate">
              {displayName}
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
          onClick={() => onQuickLogType("meeting")}
        >
          <Calendar className="size-3.5 text-purple-500" />
          Cuộc họp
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

      {/* B2B Company & Representative Info */}
      {isB2B && (
        <div className="space-y-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Thông tin doanh nghiệp
          </h3>

          {customer.representative_name && (
            <div className="flex items-start gap-2.5 text-zinc-700 dark:text-zinc-300">
              <User className="size-3.5 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">
                  {customer.representative_name}
                </span>
                {customer.representative_title && (
                  <span className="block text-[11px] text-zinc-500">
                    {customer.representative_title}
                  </span>
                )}
              </div>
            </div>
          )}

          {customer.tax_code && (
            <div className="flex items-center justify-between text-zinc-700 dark:text-zinc-300">
              <span className="text-zinc-500">Mã số thuế</span>
              <span className="font-mono font-medium">{customer.tax_code}</span>
            </div>
          )}

          {customer.industry && (
            <div className="flex items-center justify-between text-zinc-700 dark:text-zinc-300">
              <span className="text-zinc-500 flex items-center gap-1">
                <Briefcase className="size-3" />
                Lĩnh vực
              </span>
              <span className="font-medium text-right">{customer.industry}</span>
            </div>
          )}

          {customer.company_size && (
            <div className="flex items-center justify-between text-zinc-700 dark:text-zinc-300">
              <span className="text-zinc-500">Quy mô</span>
              <span className="font-medium">{customer.company_size}</span>
            </div>
          )}

          {customer.website && (
            <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
              <Globe className="size-3.5 text-zinc-400 shrink-0" />
              <a
                href={customer.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline truncate inline-flex items-center gap-1"
              >
                <span className="truncate">{customer.website}</span>
                <ExternalLink className="size-3 shrink-0" />
              </a>
            </div>
          )}
        </div>
      )}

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
            <strong>
              {formatRelativeInteraction(customer.last_interaction_at)}
            </strong>
          </span>
        </div>
      </div>

      {/* Dynamic Document Links Preview */}
      {docs.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <FileText className="size-3 text-indigo-500" />
              Tài liệu & Hợp đồng ({docs.length})
            </h3>
            {onOpenDocumentsTab && (
              <button
                type="button"
                onClick={onOpenDocumentsTab}
                className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
              >
                Quản lý
              </button>
            )}
          </div>
          <div className="space-y-1.5">
            {docs.slice(0, 4).map((doc) => (
              <a
                key={doc.id}
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 hover:border-indigo-400 transition-colors"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 block">
                    {doc.category}
                  </span>
                  <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate block">
                    {doc.label}
                  </span>
                </div>
                <ExternalLink className="size-3.5 text-zinc-400 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Dynamic Custom Fields Preview */}
      {customFields.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <SlidersHorizontal className="size-3 text-amber-500" />
            Thuộc tính mở rộng
          </h3>
          <div className="space-y-1.5">
            {customFields.map((cf) => (
              <div
                key={cf.id}
                className="flex items-center justify-between gap-2"
              >
                <span className="text-zinc-500 truncate">{cf.key}</span>
                {cf.type === "url" && cf.value ? (
                  <a
                    href={cf.value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline truncate max-w-[160px]"
                  >
                    Mở liên kết
                  </a>
                ) : (
                  <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate max-w-[160px]">
                    {cf.value || "—"}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Travel Preferences / Service Needs */}
      <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
          <Sparkles className="size-3 text-amber-500" />
          {isB2B ? "Nhu cầu dịch vụ" : "Sở thích du lịch"}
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
          <p className="text-xs text-zinc-400">Chưa ghi nhận nhu cầu</p>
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
