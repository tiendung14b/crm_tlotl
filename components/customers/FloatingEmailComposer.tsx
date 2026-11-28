"use client";

import React, { useEffect, useState } from "react";
import { X, Send, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CustomerRecord } from "@/lib/db";

interface FloatingEmailComposerProps {
  open: boolean;
  onClose: () => void;
  customer: CustomerRecord;
  onSent: () => void;
}

export function FloatingEmailComposer({
  open,
  onClose,
  customer,
  onSent,
}: FloatingEmailComposerProps) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setSubject(`Komoberi Travel - Gửi lịch trình & báo giá cho ${customer.full_name}`);
    setBody(
      `Chào anh/chị ${customer.full_name},\n\nKomoberi Travel xin gửi thông tin tư vấn lịch trình du lịch phù hợp theo nhu cầu của anh/chị.\n\nTrân trọng,`
    );
  }, [open, customer.full_name]);

  if (!open) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) {
      setError("Vui lòng nhập tiêu đề và nội dung email.");
      return;
    }

    try {
      setSending(true);
      setError("");

      const res = await fetch(`/api/customers/${customer.id}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity_type: "email",
          title: `Email: ${subject.trim()}`,
          content: `Tới: ${customer.email || customer.phone}\n\n${body.trim()}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể ghi nhận email.");
        return;
      }

      onSent();
      onClose();
    } catch (err) {
      console.error(err);
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-[180] w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-zinc-900 text-white">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Mail className="size-4 text-emerald-400" />
          <span>Ghi nhận Email tư vấn</span>
        </div>
        <button
          type="button"
          onClick={() => !sending && onClose()}
          className="text-zinc-400 hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>

      <form onSubmit={handleSend} className="p-4 space-y-3">
        <div className="text-xs text-zinc-500">
          Người nhận:{" "}
          <strong className="text-zinc-800 dark:text-zinc-200">
            {customer.full_name} ({customer.email || "Chưa có email"})
          </strong>
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Tiêu đề</Label>
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs">Nội dung</Label>
          <Textarea
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
          />
        </div>

        {error && <p className="text-xs text-rose-500">{error}</p>}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Đóng
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={sending}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {sending ? (
              <Loader2 className="size-3.5 mr-1.5 animate-spin" />
            ) : (
              <Send className="size-3.5 mr-1.5" />
            )}
            Lưu lịch sử Email
          </Button>
        </div>
      </form>
    </div>
  );
}
