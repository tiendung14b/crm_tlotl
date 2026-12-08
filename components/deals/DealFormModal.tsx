"use client";

import React, { useEffect, useState } from "react";
import { X, Loader2, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { DealRecord, SalesOwner } from "@/lib/db";
import {
  DEAL_STAGE_MAP,
  DEAL_STAGES,
  DealStageId,
  TRAVEL_DESTINATIONS,
} from "@/lib/sales-constants";

export interface SimpleCustomerOption {
  id: string;
  code: string;
  full_name: string;
  customer_type?: "b2c" | "b2b" | null;
  company_name?: string | null;
  phone: string;
  email?: string | null;
}

interface DealFormModalProps {
  open: boolean;
  onClose: () => void;
  deal?: DealRecord | null;
  customers: SimpleCustomerOption[];
  owners: SalesOwner[];
  defaultCustomerId?: string | null;
  defaultStage?: DealStageId;
  onSaved: (deal: DealRecord) => void;
}

export function DealFormModal({
  open,
  onClose,
  deal,
  customers,
  owners,
  defaultCustomerId,
  defaultStage = "new",
  onSaved,
}: DealFormModalProps) {
  const isEdit = Boolean(deal);

  const [title, setTitle] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [stage, setStage] = useState<DealStageId>("new");
  const [probability, setProbability] = useState<number>(10);
  const [valueVnd, setValueVnd] = useState<string>("0");
  const [destination, setDestination] = useState<string>("Quảng Ninh - Hạ Long");
  const [paxCount, setPaxCount] = useState<string>("2");
  const [travelDate, setTravelDate] = useState("");
  const [expectedCloseDate, setExpectedCloseDate] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [notes, setNotes] = useState("");
  const [lostReason, setLostReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (deal) {
      setTitle(deal.title || "");
      setCustomerId(deal.customer_id || "");
      setStage(deal.stage || "new");
      setProbability(Number(deal.probability ?? DEAL_STAGE_MAP[deal.stage].probability));
      setValueVnd(String(deal.value_vnd ?? 0));
      setDestination(deal.destination || "Quảng Ninh - Hạ Long");
      setPaxCount(String(deal.pax_count ?? 2));
      setTravelDate(deal.travel_date || "");
      setExpectedCloseDate(deal.expected_close_date || "");
      setOwnerId(deal.owner_id || "");
      setNotes(deal.notes || "");
      setLostReason(deal.lost_reason || "");
    } else {
      setTitle("");
      setCustomerId(defaultCustomerId || customers[0]?.id || "");
      setStage(defaultStage);
      setProbability(DEAL_STAGE_MAP[defaultStage].probability);
      setValueVnd("15000000");
      setDestination("Quảng Ninh - Hạ Long");
      setPaxCount("2");
      setTravelDate("");
      setExpectedCloseDate(
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
      );
      setOwnerId(owners[0]?.id || "");
      setNotes("");
      setLostReason("");
    }
  }, [open, deal, customers, owners, defaultCustomerId, defaultStage]);

  if (!open) return null;

  const handleStageChange = (nextStage: DealStageId) => {
    setStage(nextStage);
    setProbability(DEAL_STAGE_MAP[nextStage].probability);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Vui lòng nhập Tên cơ hội / Tour.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        title: title.trim(),
        customer_id: customerId || null,
        stage,
        probability: Number(probability) || 0,
        value_vnd: Math.max(0, Number(valueVnd) || 0),
        destination: destination.trim(),
        pax_count: Math.max(1, Number(paxCount) || 1),
        travel_date: travelDate || null,
        expected_close_date: expectedCloseDate || null,
        owner_id: ownerId || null,
        notes: notes.trim(),
        lost_reason: stage === "lost" ? lostReason.trim() : "",
      };

      const url = isEdit ? `/api/deals/${deal!.id}` : "/api/deals";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Có lỗi xảy ra khi lưu cơ hội.");
        return;
      }

      onSaved(data.deal);
      onClose();
    } catch (err) {
      console.error(err);
      setError("Không thể kết nối đến máy chủ.");
    } finally {
      setSaving(false);
    }
  };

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
            <div className="size-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Briefcase className="size-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                {isEdit ? `Chỉnh sửa cơ hội ${deal?.code || ""}` : "Tạo Cơ hội / Deal mới"}
              </h2>
              <p className="text-xs text-zinc-500">
                Quản lý báo giá và tiến độ chốt khách hàng (B2C & B2B)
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
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="deal-title">
                Tên cơ hội / Gói tour <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="deal-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Tour Hạ Long 2N1Đ Du thuyền 5 sao - Gia đình 4 người"
                required
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="deal-customer">Khách hàng liên kết</Label>
              <select
                id="deal-customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">-- Chọn khách hàng --</option>
                {customers.map((c) => {
                  const isB2B = c.customer_type === "b2b";
                  const label = isB2B
                    ? `[B2B] ${c.company_name || c.full_name}`
                    : c.full_name;
                  return (
                    <option key={c.id} value={c.id}>
                      {c.code} - {label} ({c.phone})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deal-stage">Giai đoạn Pipeline</Label>
              <select
                id="deal-stage"
                value={stage}
                onChange={(e) => handleStageChange(e.target.value as DealStageId)}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {DEAL_STAGES.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.title} ({st.probability}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deal-value">Giá trị dự kiến (VNĐ)</Label>
              <Input
                id="deal-value"
                type="number"
                min={0}
                step={100000}
                value={valueVnd}
                onChange={(e) => setValueVnd(e.target.value)}
                placeholder="15000000"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deal-dest">Điểm đến chính</Label>
              <select
                id="deal-dest"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {TRAVEL_DESTINATIONS.map((dest) => (
                  <option key={dest} value={dest}>
                    {dest}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deal-pax">Số lượng khách (pax)</Label>
              <Input
                id="deal-pax"
                type="number"
                min={1}
                value={paxCount}
                onChange={(e) => setPaxCount(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deal-travel-date">Ngày khởi hành dự kiến</Label>
              <Input
                id="deal-travel-date"
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deal-close-date">Ngày chốt dự kiến</Label>
              <Input
                id="deal-close-date"
                type="date"
                value={expectedCloseDate}
                onChange={(e) => setExpectedCloseDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deal-prob">Xác suất chốt (%)</Label>
              <Input
                id="deal-prob"
                type="number"
                min={0}
                max={100}
                value={probability}
                onChange={(e) => setProbability(Number(e.target.value || 0))}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deal-owner">Sale phụ trách</Label>
              <select
                id="deal-owner"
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

            {stage === "lost" && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="deal-lost-reason">Lý do thất bại (Lost)</Label>
                <Input
                  id="deal-lost-reason"
                  value={lostReason}
                  onChange={(e) => setLostReason(e.target.value)}
                  placeholder="VD: Khách chọn đối thủ khác / Hoãn lịch trình..."
                />
              </div>
            )}

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="deal-notes">Ghi chú cơ hội</Label>
              <Textarea
                id="deal-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Yêu cầu khách sạn, xe đưa đón, lưu ý báo giá..."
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
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {saving && <Loader2 className="size-4 mr-1.5 animate-spin" />}
              {isEdit ? "Lưu cơ hội" : "Tạo cơ hội"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
