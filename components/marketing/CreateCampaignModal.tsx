"use client";

import React, { useState } from "react";
import { X, Calendar as CalendarIcon, Target, DollarSign, Activity } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface CreateCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateCampaignModal({ isOpen, onClose }: CreateCampaignModalProps) {
  const [channel, setChannel] = React.useState("facebook");
  const [status, setStatus] = React.useState("draft");

  const CHANNEL_LABELS: Record<string, string> = {
    facebook: "Facebook Ads",
    google: "Google Ads",
    email: "Email Marketing",
    seo: "SEO & Content",
    landing: "Landing Page",
  };

  const STATUS_LABELS: Record<string, string> = {
    draft: "Nháp (Draft)",
    active: "Đang chạy (Active)",
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-zinc-50 dark:bg-zinc-950 border dark:border-zinc-800">
        <DialogHeader className="px-6 py-4 border-b dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            Tạo Chiến Dịch Mới
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 py-6 overflow-y-auto max-h-[60vh] space-y-6">
          {/* Tên chiến dịch */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Tên chiến dịch <span className="text-red-500">*</span></label>
            <Input placeholder="VD: Khuyến mãi Q4 2026..." className="bg-white dark:bg-zinc-900" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Kênh (Channel) */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Kênh tiếp thị</label>
              <Select value={channel} onValueChange={(val) => val && setChannel(val)}>
                <SelectTrigger className="bg-white dark:bg-zinc-900">
                  <span>{CHANNEL_LABELS[channel] || channel}</span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="facebook">Facebook Ads</SelectItem>
                  <SelectItem value="google">Google Ads</SelectItem>
                  <SelectItem value="email">Email Marketing</SelectItem>
                  <SelectItem value="seo">SEO & Content</SelectItem>
                  <SelectItem value="landing">Landing Page</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Trạng thái */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Trạng thái</label>
              <Select value={status} onValueChange={(val) => val && setStatus(val)}>
                <SelectTrigger className="bg-white dark:bg-zinc-900">
                  <span>{STATUS_LABELS[status] || status}</span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Nháp (Draft)</SelectItem>
                  <SelectItem value="active">Đang chạy (Active)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Thời gian */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Ngày bắt đầu</label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <Input type="date" className="pl-9 bg-white dark:bg-zinc-900" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Ngày kết thúc</label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <Input type="date" className="pl-9 bg-white dark:bg-zinc-900" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Ngân sách */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Ngân sách dự kiến (VND)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <Input type="number" placeholder="0" className="pl-9 bg-white dark:bg-zinc-900" />
              </div>
            </div>
            {/* KPI Leads */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Mục tiêu (Số Leads)</label>
              <div className="relative">
                <Target className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <Input type="number" placeholder="0" className="pl-9 bg-white dark:bg-zinc-900" />
              </div>
            </div>
          </div>

          {/* Mô tả */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Mô tả mục tiêu chiến dịch</label>
            <Textarea placeholder="Viết mô tả..." className="bg-white dark:bg-zinc-900 resize-none h-24" />
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t dark:border-zinc-800 bg-white dark:bg-zinc-900 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Hủy bỏ</Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">Tạo Chiến Dịch</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
