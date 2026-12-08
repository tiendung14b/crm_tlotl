"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Plus,
  ExternalLink,
  Trash2,
  Copy,
  Check,
  Loader2,
  Save,
  SlidersHorizontal,
  Link2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  CustomerCustomField,
  CustomerDocumentLink,
  CustomerRecord,
} from "@/lib/db";
import { DOCUMENT_CATEGORIES, sanitizeSafeUrl } from "@/lib/sales-constants";

interface CustomerDocumentsPanelProps {
  customer: CustomerRecord;
  onUpdated: () => void;
}

const QUICK_DOC_PRESETS = [
  { category: "Hợp đồng", label: "Hợp đồng dịch vụ / nguyên tắc" },
  { category: "Thư mời", label: "Thư mời hợp tác / sự kiện" },
  { category: "Báo giá", label: "Bảng báo giá B2B" },
  { category: "Hồ sơ năng lực", label: "Hồ sơ năng lực / Profile" },
];

export function CustomerDocumentsPanel({
  customer,
  onUpdated,
}: CustomerDocumentsPanelProps) {
  const [documents, setDocuments] = useState<CustomerDocumentLink[]>(
    customer.documents || []
  );
  const [customFields, setCustomFields] = useState<CustomerCustomField[]>(
    customer.custom_fields || []
  );

  // Quick-add document form
  const [addingDoc, setAddingDoc] = useState(false);
  const [docCategory, setDocCategory] = useState<string>("Hợp đồng");
  const [docLabel, setDocLabel] = useState("");
  const [docUrl, setDocUrl] = useState("");
  const [docNote, setDocNote] = useState("");

  // Quick-add custom field form
  const [addingField, setAddingField] = useState(false);
  const [fieldKey, setFieldKey] = useState("");
  const [fieldType, setFieldType] = useState<"text" | "url" | "date">("text");
  const [fieldValue, setFieldValue] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setDocuments(customer.documents || []);
    setCustomFields(customer.custom_fields || []);
  }, [customer]);

  const persistChanges = async (
    nextDocs: CustomerDocumentLink[],
    nextFields: CustomerCustomField[]
  ) => {
    try {
      setSaving(true);
      setError("");
      const res = await fetch(`/api/customers/${customer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documents: nextDocs,
          custom_fields: nextFields,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể lưu tài liệu & trường dữ liệu.");
        return false;
      }
      onUpdated();
      return true;
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối khi lưu thay đổi.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docLabel.trim() || !docUrl.trim()) {
      setError("Vui lòng nhập Tên tài liệu và Đường dẫn URL.");
      return;
    }
    const safeUrl = sanitizeSafeUrl(docUrl);
    if (!safeUrl) {
      setError("URL không hợp lệ (chỉ chấp nhận http:// hoặc https://).");
      return;
    }

    const nextDocs: CustomerDocumentLink[] = [
      ...documents,
      {
        id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        category: docCategory,
        label: docLabel.trim(),
        url: safeUrl,
        ...(docNote.trim() ? { note: docNote.trim() } : {}),
        created_at: new Date().toISOString(),
      },
    ];

    const ok = await persistChanges(nextDocs, customFields);
    if (ok) {
      setDocuments(nextDocs);
      setDocLabel("");
      setDocUrl("");
      setDocNote("");
      setAddingDoc(false);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    const nextDocs = documents.filter((d) => d.id !== docId);
    const ok = await persistChanges(nextDocs, customFields);
    if (ok) setDocuments(nextDocs);
  };

  const handleAddCustomField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldKey.trim()) {
      setError("Vui lòng nhập Tên trường dữ liệu.");
      return;
    }
    let normalizedValue = fieldValue.trim();
    if (fieldType === "url" && normalizedValue) {
      const safe = sanitizeSafeUrl(normalizedValue);
      if (!safe) {
        setError("Giá trị URL không hợp lệ.");
        return;
      }
      normalizedValue = safe;
    }

    const nextFields: CustomerCustomField[] = [
      ...customFields,
      {
        id: `cf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        key: fieldKey.trim(),
        type: fieldType,
        value: normalizedValue,
      },
    ];

    const ok = await persistChanges(documents, nextFields);
    if (ok) {
      setCustomFields(nextFields);
      setFieldKey("");
      setFieldValue("");
      setFieldType("text");
      setAddingField(false);
    }
  };

  const handleDeleteCustomField = async (fieldId: string) => {
    const nextFields = customFields.filter((f) => f.id !== fieldId);
    const ok = await persistChanges(documents, nextFields);
    if (ok) setCustomFields(nextFields);
  };

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard might be unavailable in restricted contexts
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Section 1: Dynamic Document Links */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <FileText className="size-4 text-indigo-500" />
              Kho tài liệu & Đường dẫn động ({documents.length})
            </h3>
            <p className="text-xs text-zinc-500">
              Lưu trữ linh hoạt URL hợp đồng, thư mời, báo giá, phụ lục, biên bản nghiệm thu...
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
            onClick={() => {
              setError("");
              setAddingDoc((v) => !v);
            }}
          >
            <Plus className="size-3.5 mr-1.5" />
            Thêm link tài liệu
          </Button>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_DOC_PRESETS.map((preset) => (
            <button
              key={preset.category}
              type="button"
              onClick={() => {
                setDocCategory(preset.category);
                setDocLabel(preset.label);
                setAddingDoc(true);
                setError("");
              }}
              className="text-[11px] px-2.5 py-1 rounded-full bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
            >
              + {preset.category}
            </button>
          ))}
        </div>

        {addingDoc && (
          <form
            onSubmit={handleAddDocument}
            className="p-4 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Loại tài liệu</Label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                >
                  {DOCUMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label className="text-xs">
                  Tên hiển thị <span className="text-rose-500">*</span>
                </Label>
                <Input
                  value={docLabel}
                  onChange={(e) => setDocLabel(e.target.value)}
                  placeholder="VD: Hợp đồng nguyên tắc 2026 - Đã ký"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">
                  Đường dẫn URL <span className="text-rose-500">*</span>
                </Label>
                <Input
                  value={docUrl}
                  onChange={(e) => setDocUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Ghi chú thêm</Label>
                <Input
                  value={docNote}
                  onChange={(e) => setDocNote(e.target.value)}
                  placeholder="VD: Hiệu lực 12 tháng, bản scan PDF..."
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAddingDoc(false)}
                disabled={saving}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={saving}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {saving ? (
                  <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                ) : (
                  <Save className="size-3.5 mr-1.5" />
                )}
                Lưu tài liệu
              </Button>
            </div>
          </form>
        )}

        {documents.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
            Chưa có link hợp đồng, thư mời hay tài liệu nào. Bấm &quot;Thêm link tài liệu&quot; để gắn URL động.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="p-3.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800"
                    >
                      {doc.category}
                    </Badge>
                  </div>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 flex items-center gap-1.5 truncate"
                  >
                    <Link2 className="size-3.5 shrink-0 text-indigo-500" />
                    <span className="truncate">{doc.label}</span>
                    <ExternalLink className="size-3 shrink-0 text-zinc-400" />
                  </a>
                  <p className="text-[11px] text-zinc-400 truncate">{doc.url}</p>
                  {doc.note && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {doc.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    title="Sao chép URL"
                    onClick={() => handleCopy(doc.id, doc.url)}
                  >
                    {copiedId === doc.id ? (
                      <Check className="size-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="size-3.5 text-zinc-400" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    title="Xóa tài liệu"
                    disabled={saving}
                    onClick={() => handleDeleteDocument(doc.id)}
                  >
                    <Trash2 className="size-3.5 text-rose-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Dynamic Custom Fields */}
      <div className="pt-5 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <SlidersHorizontal className="size-4 text-amber-500" />
              Trường dữ liệu mở rộng động ({customFields.length})
            </h3>
            <p className="text-xs text-zinc-500">
              Tự định nghĩa thêm thuộc tính riêng cho doanh nghiệp (vd: Ngày ký HĐ, Hạn mức công nợ, Link Portal...).
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setError("");
              setAddingField((v) => !v);
            }}
          >
            <Plus className="size-3.5 mr-1.5" />
            Thêm trường động
          </Button>
        </div>

        {addingField && (
          <form
            onSubmit={handleAddCustomField}
            className="p-4 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">
                  Tên trường <span className="text-rose-500">*</span>
                </Label>
                <Input
                  value={fieldKey}
                  onChange={(e) => setFieldKey(e.target.value)}
                  placeholder="VD: Ngày hết hạn HĐ"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Kiểu dữ liệu</Label>
                <select
                  value={fieldType}
                  onChange={(e) =>
                    setFieldType(e.target.value as "text" | "url" | "date")
                  }
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                >
                  <option value="text">Văn bản / Số</option>
                  <option value="url">Đường dẫn URL</option>
                  <option value="date">Ngày tháng</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Giá trị</Label>
                <Input
                  type={fieldType === "date" ? "date" : "text"}
                  value={fieldValue}
                  onChange={(e) => setFieldValue(e.target.value)}
                  placeholder={
                    fieldType === "url" ? "https://..." : "Nhập giá trị..."
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAddingField(false)}
                disabled={saving}
              >
                Hủy
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? (
                  <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                ) : (
                  <Save className="size-3.5 mr-1.5" />
                )}
                Lưu trường
              </Button>
            </div>
          </form>
        )}

        {customFields.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
            Chưa có trường dữ liệu mở rộng nào.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {customFields.map((cf) => (
              <div
                key={cf.id}
                className="p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-zinc-400">
                    {cf.key}
                  </div>
                  {cf.type === "url" && cf.value ? (
                    <a
                      href={cf.value}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 truncate max-w-full"
                    >
                      <span className="truncate">{cf.value}</span>
                      <ExternalLink className="size-3 shrink-0" />
                    </a>
                  ) : (
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {cf.value || "—"}
                    </div>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={saving}
                  onClick={() => handleDeleteCustomField(cf.id)}
                  title="Xóa trường"
                >
                  <Trash2 className="size-3.5 text-rose-500" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
