"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddLeadModal({ isOpen, onClose }: AddLeadModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px] bg-white dark:bg-zinc-950 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle className="text-xl">Thêm Lead Mới</DialogTitle>
          <DialogDescription>
            Nhập thông tin cơ bản của khách hàng tiềm năng.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="firstName">Tên</Label>
              <Input id="firstName" placeholder="Nguyễn Văn" className="dark:bg-zinc-900 dark:border-zinc-800" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lastName">Họ</Label>
              <Input id="lastName" placeholder="A" className="dark:bg-zinc-900 dark:border-zinc-800" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="company">Công ty</Label>
            <Input id="company" placeholder="Công ty TNHH ABC" className="dark:bg-zinc-900 dark:border-zinc-800" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="email@example.com" className="dark:bg-zinc-900 dark:border-zinc-800" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phone">Số điện thoại</Label>
              <Input id="phone" type="tel" placeholder="09xx xxx xxx" className="dark:bg-zinc-900 dark:border-zinc-800" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Nguồn Lead</Label>
            <Select defaultValue="manual">
              <SelectTrigger className="dark:bg-zinc-900 dark:border-zinc-800">
                <SelectValue placeholder="Chọn nguồn" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">Nhập tay</SelectItem>
                <SelectItem value="event">Sự kiện / Hội thảo</SelectItem>
                <SelectItem value="referral">Giới thiệu</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="dark:border-zinc-800 dark:hover:bg-zinc-900">Hủy</Button>
          <Button type="submit" onClick={onClose} className="bg-blue-600 hover:bg-blue-700 text-white">Lưu Lead</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface ConvertLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadId: string | null;
}

export function ConvertLeadModal({ isOpen, onClose, leadId }: ConvertLeadModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] bg-white dark:bg-zinc-950 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle className="text-xl">Chuyển đổi Lead thành Deal</DialogTitle>
          <DialogDescription>
            Đánh giá cơ hội theo mô hình BANT trước khi chuyển đổi Lead {leadId}.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6 py-4">
          <div className="grid gap-2 p-4 border border-blue-100 bg-blue-50/50 dark:border-blue-900/30 dark:bg-blue-950/20 rounded-lg">
            <Label className="text-blue-800 dark:text-blue-400 font-semibold flex items-center gap-2">
              B - Budget (Ngân sách)
            </Label>
            <div className="flex gap-4 items-center">
              <Input type="number" placeholder="Ví dụ: 50,000,000" className="bg-white dark:bg-zinc-900 dark:border-zinc-800" />
              <Select defaultValue="vnd">
                <SelectTrigger className="w-[100px] bg-white dark:bg-zinc-900 dark:border-zinc-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vnd">VND</SelectItem>
                  <SelectItem value="usd">USD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2 p-4 border border-emerald-100 bg-emerald-50/50 dark:border-emerald-900/30 dark:bg-emerald-950/20 rounded-lg">
            <Label className="text-emerald-800 dark:text-emerald-400 font-semibold flex items-center gap-2">
              A - Authority (Thẩm quyền)
            </Label>
            <Select defaultValue="decision_maker">
              <SelectTrigger className="bg-white dark:bg-zinc-900 dark:border-zinc-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="decision_maker">Người ra quyết định (Decision Maker)</SelectItem>
                <SelectItem value="influencer">Người ảnh hưởng (Influencer)</SelectItem>
                <SelectItem value="end_user">Người dùng cuối (End User)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2 p-4 border border-violet-100 bg-violet-50/50 dark:border-violet-900/30 dark:bg-violet-950/20 rounded-lg">
            <Label className="text-violet-800 dark:text-violet-400 font-semibold flex items-center gap-2">
              N - Need (Nhu cầu)
            </Label>
            <Textarea 
              placeholder="Mô tả tóm tắt nỗi đau (pain point) và nhu cầu của khách hàng..." 
              className="bg-white dark:bg-zinc-900 dark:border-zinc-800 resize-none h-20"
            />
          </div>

          <div className="grid gap-2 p-4 border border-amber-100 bg-amber-50/50 dark:border-amber-900/30 dark:bg-amber-950/20 rounded-lg">
            <Label className="text-amber-800 dark:text-amber-400 font-semibold flex items-center gap-2">
              T - Timeline (Thời gian)
            </Label>
            <Select defaultValue="q3">
              <SelectTrigger className="bg-white dark:bg-zinc-900 dark:border-zinc-800">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="immediate">Ngay lập tức (&lt; 1 tháng)</SelectItem>
                <SelectItem value="q3">Trong quý này (1-3 tháng)</SelectItem>
                <SelectItem value="future">Tương lai (&gt; 3 tháng)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="dark:border-zinc-800 dark:hover:bg-zinc-900">Hủy</Button>
          <Button type="submit" onClick={onClose} className="bg-blue-600 hover:bg-blue-700 text-white">Chốt & Tạo Deal</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
