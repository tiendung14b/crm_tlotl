"use client";

import React, { useEffect, useState } from "react";
import { X, Loader2, UserPlus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CustomerRecord, SalesOwner } from "@/lib/db";
import {
  CUSTOMER_SOURCES,
  CUSTOMER_STATUSES,
  TRAVEL_PREFERENCE_SUGGESTIONS,
} from "@/lib/sales-constants";

interface CustomerFormModalProps {
  open: boolean;
  onClose: () => void;
  customer?: CustomerRecord | null;
  owners: SalesOwner[];
  onSaved: (customer: CustomerRecord) => void;
}

export function CustomerFormModal({
  open,
  onClose,
  customer,
  owners,
  onSaved,
}: CustomerFormModalProps) {
  const isEdit = Boolean(customer);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [source, setSource] = useState<string>("Facebook");
  const [status, setStatus] = useState<string>("new");
  const [ownerId, setOwnerId] = useState<string>("");
  const [travelPreferences, setTravelPreferences] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (customer) {
      setFullName(customer.full_name || "");
      setPhone(customer.phone || "");
      setEmail(customer.email || "");
      setCity(customer.city || "");
      setAddress(customer.address || "");
      setSource(customer.source || "Facebook");
      setStatus(customer.status || "new");
      setOwnerId(customer.owner_id || "");
      setTravelPreferences(customer.travel_preferences || "");
      setNotes(customer.notes || "");
    } else {
      setFullName("");
      setPhone("");
      setEmail("");
      setCity("Hà Nội");
      setAddress("");
      setSource("Facebook");
      setStatus("new");
      setOwnerId(owners[0]?.id || "");
      setTravelPreferences("");
      setNotes("");
    }
  }, [open, customer, owners]);

  if (!open) return null;

  const togglePreferenceTag = (tag: string) => {
    const current = travelPreferences
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (current.includes(tag)) {
      setTravelPreferences(current.filter((item) => item !== tag).join(", "));
    } else {
      setTravelPreferences([...current, tag].join(", "));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      setError("Vui lòng nhập Họ và tên và Số điện thoại.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        full_name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        city: city.trim() || null,
        address: address.trim() || null,
        source,
        status,
        owner_id: ownerId || null,
        travel_preferences: travelPreferences.trim(),
        notes: notes.trim(),
      };

      const url = isEdit ? `/api/customers/${customer!.id}` : "/api/customers";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Có lỗi xảy ra khi lưu thông tin.");
        return;
      }

      onSaved(data.customer);
      onClose();
    } catch (err) {
      console.error(err);
      setError("Không thể kết nối đến máy chủ.");
    } finally {
      setSaving(false);
    }
  };

  const selectedTags = travelPreferences
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => !saving && onClose()}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-[210] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <UserPlus className="size-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                {isEdit
                  ? `Chỉnh sửa khách hàng ${customer?.code || ""}`
                  : "Thêm khách hàng B2C mới"}
              </h2>
              <p className="text-xs text-zinc-500">
                Thông tin khách du lịch cá nhân / gia đình / nhóm nhỏ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => !saving && onClose()}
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
            <div className="space-y-1.5">
              <Label htmlFor="cust-name">
                Họ và tên <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="cust-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="VD: Nguyễn Minh Anh"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-phone">
                Số điện thoại <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="cust-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="VD: 0912 345 678"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-email">Email</Label>
              <Input
                id="cust-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="khachhang@gmail.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-city">Tỉnh / Thành phố</Label>
              <Input
                id="cust-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="VD: Hà Nội"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-source">Nguồn khách</Label>
              <select
                id="cust-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {CUSTOMER_SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-status">Trạng thái</Label>
              <select
                id="cust-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {CUSTOMER_STATUSES.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cust-owner">Nhân viên phụ trách</Label>
              <select
                id="cust-owner"
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">-- Chưa phân công --</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cust-address">Địa chỉ chi tiết</Label>
              <Input
                id="cust-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Số nhà, quận/huyện..."
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="cust-prefs" className="flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-amber-500" />
                Sở thích & Nhu cầu du lịch (ngăn cách bằng dấu phẩy)
              </Label>
              <Input
                id="cust-prefs"
                value={travelPreferences}
                onChange={(e) => setTravelPreferences(e.target.value)}
                placeholder="VD: Gia đình, Du thuyền Hạ Long, Ẩm thực địa phương"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {TRAVEL_PREFERENCE_SUGGESTIONS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => togglePreferenceTag(tag)}
                      className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                        active
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-blue-400"
                      }`}
                    >
                      {active ? "✓ " : "+ "}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cust-notes">Ghi chú hồ sơ</Label>
              <Textarea
                id="cust-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Lưu ý về ngân sách, độ tuổi đoàn, yêu cầu đặc biệt..."
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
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
              {isEdit ? "Lưu thay đổi" : "Tạo khách hàng"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
