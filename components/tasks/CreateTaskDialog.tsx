"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TASK_TYPES, TASK_PRIORITIES, TASK_STATUSES } from "./TaskTypes";
import {
  PlusCircle,
  Loader2,
  Image as ImageIcon,
  X,
  Plus,
  Calendar,
  Clock,
  Sparkles,
  CloudUpload,
  AlertCircle,
  HelpCircle,
  FileText,
  Bug,
  Bookmark,
  CheckSquare,
  Check,
  Lock,
  Link2,
} from "lucide-react";
import { AssigneeCardTrigger } from "@/components/users/UserSelectModal";
import { TaskSelectModal } from "./TaskSelectModal";

interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskCreated: (task: any) => void;
  users: any[];
  allTasks?: any[];
  defaultStatus?: string;
}

export function CreateTaskDialog({
  open,
  onOpenChange,
  onTaskCreated,
  users,
  allTasks = [],
  defaultStatus = "todo",
}: CreateTaskDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<string>("task");
  const [status, setStatus] = useState<string>(defaultStatus);
  const [priority, setPriority] = useState<string>("medium");
  const [assigneeId, setAssigneeId] = useState<string>("none");
  const [estimatedHours, setEstimatedHours] = useState<string>("4");
  const [dueDate, setDueDate] = useState<string>("");
  const [selectedDepIds, setSelectedDepIds] = useState<string[]>([]);
  const [taskSelectModalOpen, setTaskSelectModalOpen] = useState(false);

  // Drag and Drop & Pending images state
  const [isDragging, setIsDragging] = useState(false);
  const [pendingImages, setPendingImages] = useState<
    { id: string; file: File; preview: string }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync default status when dialog opens
  useEffect(() => {
    if (open) {
      setStatus(defaultStatus);
      setError(null);
    }
  }, [open, defaultStatus]);

  // Ctrl + V Paste listener inside dialog
  useEffect(() => {
    if (!open) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.indexOf("image") !== -1) {
          const file = item.getAsFile();
          if (!file) continue;

          const preview = URL.createObjectURL(file);
          const id = `new-pending-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          setPendingImages((prev) => [...prev, { id, file, preview }]);
          e.preventDefault();
          break;
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [open]);

  // Keyboard shortcut: Ctrl + Enter to submit
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleSubmit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const addFilesToPending = (files: FileList | File[]) => {
    const newItems: { id: string; file: File; preview: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) continue;
      const preview = URL.createObjectURL(file);
      const id = `new-pending-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      newItems.push({ id, file, preview });
    }
    setPendingImages((prev) => [...prev, ...newItems]);
  };

  const handleSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    addFilesToPending(files);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemovePendingImage = (id: string) => {
    setPendingImages((prev) => {
      const found = prev.find((p) => p.id === id);
      if (found) URL.revokeObjectURL(found.preview);
      return prev.filter((p) => p.id !== id);
    });
  };

  // Quick Description Templates
  const applyTemplate = (templateType: "bug" | "story" | "checklist") => {
    let templateText = "";
    if (templateType === "bug") {
      templateText = `### 1. Tóm tắt lỗi\n\n### 2. Các bước tái hiện (Steps to Reproduce)\n1. \n2. \n3. \n\n### 3. Kết quả thực tế vs Kết quả mong đợi\n- Thực tế: \n- Mong đợi: \n`;
    } else if (templateType === "story") {
      templateText = `### Là một (User):\n### Tôi muốn:\n### Để:\n\n### Tiêu chí nghiệm thu (Acceptance Criteria):\n- [ ] Tiêu chí 1\n- [ ] Tiêu chí 2\n`;
    } else if (templateType === "checklist") {
      templateText = `### Danh sách việc cần làm:\n- [ ] Bước 1: Khởi tạo cấu trúc & giao diện\n- [ ] Bước 2: Tích hợp API xử lý dữ liệu\n- [ ] Bước 3: Kiểm thử và hoàn thiện\n`;
    }

    if (!description.trim()) {
      setDescription(templateText);
    } else {
      setDescription((prev) => `${prev.trim()}\n\n${templateText}`);
    }
  };

  // Quick Date Helpers
  const setQuickDate = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    const dateStr = d.toISOString().split("T")[0];
    setDueDate(dateStr);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      setError("Vui lòng nhập tóm tắt/tiêu đề công việc");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Upload any pending images to Cloudinary only now (conserves cloud quota)
      const uploadedImageUrls: string[] = [];
      if (pendingImages.length > 0) {
        for (const item of pendingImages) {
          const formData = new FormData();
          formData.append("file", item.file);
          formData.append("folder", "tasks");

          const res = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          const data = await res.json();
          if (res.ok && data.url) {
            uploadedImageUrls.push(data.url);
          } else {
            throw new Error(data.error || "Tải ảnh đính kèm thất bại");
          }
        }
      }

      // 2. Create the task in Turso DB
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          type,
          status,
          priority,
          assignee_id: assigneeId === "none" ? null : assigneeId,
          estimated_hours: parseFloat(estimatedHours) || 0,
          due_date: dueDate || null,
          images: uploadedImageUrls,
          depends_on_task_ids: selectedDepIds,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onTaskCreated(data.task);
        onOpenChange(false);

        // Reset form
        setTitle("");
        setDescription("");
        setType("task");
        setStatus(defaultStatus);
        setPriority("medium");
        setAssigneeId("none");
        setEstimatedHours("4");
        setDueDate("");
        setSelectedDepIds([]);
        pendingImages.forEach((p) => URL.revokeObjectURL(p.preview));
        setPendingImages([]);
      } else {
        setError(data.error || "Không thể tạo công việc");
      }
    } catch (err: any) {
      setError(err.message || "Lỗi máy chủ khi gửi yêu cầu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl md:max-w-4xl lg:max-w-5xl w-[96vw] p-0 overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-200/90 dark:border-zinc-850 shadow-2xl rounded-3xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-2xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-xs">
              <Sparkles className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <span>Tạo Công Việc Mới</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-semibold">
                  Jira Flow
                </span>
              </DialogTitle>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Thêm thẻ công việc trực tiếp vào dự án Komoberi CRM
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="size-8 rounded-full hover:bg-zinc-200/60 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 flex items-center justify-center transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 text-xs space-y-6"
        >
          {error && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 text-xs rounded-xl animate-in fade-in">
              <AlertCircle className="size-4 shrink-0" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {/* Issue Type Selector Cards */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <span>Loại công việc (Issue Type)</span>
              <span className="text-red-500">*</span>
            </Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {Object.entries(TASK_TYPES).map(([k, v]) => {
                const Icon = v.icon;
                const isSelected = type === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setType(k)}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 transition-all cursor-pointer text-left relative overflow-hidden ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/80 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 shadow-sm ring-2 ring-blue-500/20"
                        : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl ${v.color} shadow-2xs shrink-0`}
                    >
                      <Icon className="size-4 text-white" />
                    </div>
                    <div className="truncate flex-1">
                      <div className="font-bold text-xs leading-tight">
                        {v.label}
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {k === "task"
                          ? "Việc cần làm"
                          : k === "bug"
                          ? "Lỗi phát sinh"
                          : k === "story"
                          ? "Tính năng mới"
                          : "Dự án lớn"}
                      </div>
                    </div>
                    {isSelected && (
                      <div className="size-4 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Check className="size-2.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Responsive Layout for Main Fields */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Left Column: Title, Description, Image Upload (7 cols) */}
            <div className="md:col-span-7 space-y-5">
              {/* Summary / Title */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center justify-between">
                  <span>
                    Tiêu đề công việc (Summary){" "}
                    <span className="text-red-500">*</span>
                  </span>
                  <span className="text-[11px] text-zinc-400 font-normal">
                    Ngắn gọn & rõ ràng
                  </span>
                </Label>
                <Input
                  placeholder="Ví dụ: Tích hợp cổng thanh toán VNPay, Fix lỗi hiển thị avatar trên Safari..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-10 text-xs rounded-xl bg-zinc-50/60 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 font-medium focus:bg-white dark:focus:bg-zinc-900"
                  required
                  autoFocus
                />
              </div>

              {/* Description + Quick Templates */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Mô tả chi tiết & Tiêu chí nghiệm thu (Description)
                  </Label>
                  <span className="text-[11px] text-zinc-400">Tùy chọn</span>
                </div>

                {/* Quick Templates Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 pb-1">
                  <span className="text-[11px] text-zinc-400">Chèn mẫu nhanh:</span>
                  <button
                    type="button"
                    onClick={() => applyTemplate("bug")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/60 hover:bg-rose-100 transition-colors text-[11px] font-medium cursor-pointer"
                  >
                    <Bug className="size-3" />
                    <span>Mẫu Báo Lỗi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate("story")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-900/60 hover:bg-emerald-100 transition-colors text-[11px] font-medium cursor-pointer"
                  >
                    <Bookmark className="size-3" />
                    <span>Mẫu User Story</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate("checklist")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-900/60 hover:bg-blue-100 transition-colors text-[11px] font-medium cursor-pointer"
                  >
                    <CheckSquare className="size-3" />
                    <span>Mẫu Checklist</span>
                  </button>
                </div>

                <Textarea
                  placeholder="Mô tả bối cảnh, các bước thực hiện hoặc tiêu chuẩn nghiệm thu (Acceptance Criteria)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  className="resize-none rounded-xl bg-zinc-50/60 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 leading-relaxed text-xs focus:bg-white dark:focus:bg-zinc-900 font-mono"
                />
              </div>

              {/* Attachments & Drag-and-Drop Dropzone */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <ImageIcon className="size-4 text-blue-600" />
                    <span>Ảnh đính kèm ({pendingImages.length})</span>
                  </Label>
                  <span className="text-[11px] text-zinc-400">
                    Hỗ trợ <strong>Ctrl + V</strong> dán ảnh trực tiếp
                  </span>
                </div>

                {/* Dropzone with HTML5 Drag & Drop */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files) {
                      addFilesToPending(e.dataTransfer.files);
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center group flex flex-col items-center justify-center gap-1.5 ${
                    isDragging
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40 ring-4 ring-blue-500/20 scale-[1.01]"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-blue-400 dark:hover:border-blue-500/60 bg-zinc-50/50 dark:bg-zinc-900/30"
                  }`}
                >
                  <div className="size-8 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <CloudUpload className="size-4" />
                  </div>
                  <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    Kéo thả ảnh vào đây, hoặc click để chọn file
                  </div>
                  <p className="text-[10px] text-zinc-400">
                    Chỉ tải lên Cloudinary khi bạn bấm "Tạo Công Việc" để tiết kiệm dung lượng
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleSelectFiles}
                  className="hidden"
                />

                {/* Previews Thumbnails */}
                {pendingImages.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {pendingImages.map((item) => (
                      <div
                        key={item.id}
                        className="relative group size-16 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 shadow-2xs"
                      >
                        <img
                          src={item.preview}
                          alt="Pending attach"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemovePendingImage(item.id);
                          }}
                          className="absolute top-1 right-1 size-5 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer"
                          title="Xóa ảnh này"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Metadata & Planning Attributes (5 cols) */}
            <div className="md:col-span-5 space-y-4 bg-zinc-50/70 dark:bg-zinc-900/60 p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
              <div className="font-bold text-xs text-zinc-800 dark:text-zinc-200 uppercase tracking-wider pb-1 border-b border-zinc-200/60 dark:border-zinc-800">
                Thuộc Tính & Kế Hoạch
              </div>

              {/* Priority Chips */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Độ ưu tiên (Priority)
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(TASK_PRIORITIES).map(([k, v]) => {
                    const Icon = v.icon;
                    const isSelected = priority === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setPriority(k)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? `${v.bg} border-current ring-1 ring-current shadow-xs`
                            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-600 dark:text-zinc-400 bg-white dark:bg-zinc-900"
                        }`}
                      >
                        <Icon className={`size-3.5 ${v.color}`} />
                        <span>{v.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Assignee - Opens dedicated UserSelectModal */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Người thực hiện (Assignee)
                </Label>
                <AssigneeCardTrigger
                  users={users}
                  selectedUserId={assigneeId}
                  onSelect={(id) => setAssigneeId(id || "none")}
                />
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Trạng thái ban đầu
                </Label>
                <Select
                  value={status}
                  onValueChange={(val) => val && setStatus(val)}
                >
                  <SelectTrigger className="h-10 bg-white dark:bg-zinc-900">
                    <span>
                      {TASK_STATUSES[status as keyof typeof TASK_STATUSES]?.label ||
                        status}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TASK_STATUSES).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Due Date with Quick Presets */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-zinc-400" />
                    <span>Hạn chót (Due Date)</span>
                  </Label>
                  {dueDate && (
                    <button
                      type="button"
                      onClick={() => setDueDate("")}
                      className="text-[10px] text-zinc-400 hover:text-red-500 cursor-pointer"
                    >
                      Xóa hạn
                    </button>
                  )}
                </div>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-9 rounded-xl bg-white dark:bg-zinc-900"
                />
                <div className="flex items-center gap-1 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setQuickDate(0)}
                    className="px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-300 text-[10px] font-medium cursor-pointer"
                  >
                    Hôm nay
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(1)}
                    className="px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-300 text-[10px] font-medium cursor-pointer"
                  >
                    Ngày mai
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(7)}
                    className="px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-300 text-[10px] font-medium cursor-pointer"
                  >
                    +1 tuần
                  </button>
                </div>
              </div>

              {/* Estimated Hours with Quick Presets */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <Clock className="size-3.5 text-zinc-400" />
                  <span>Ước tính thời gian (Giờ)</span>
                </Label>
                <Input
                  type="number"
                  step="0.5"
                  min="0"
                  placeholder="4"
                  value={estimatedHours}
                  onChange={(e) => setEstimatedHours(e.target.value)}
                  className="h-9 rounded-xl bg-white dark:bg-zinc-900"
                />
                <div className="flex items-center gap-1 pt-0.5">
                  {["1", "2", "4", "8", "16"].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setEstimatedHours(h)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors ${
                        estimatedHours === h
                          ? "bg-blue-600 text-white"
                          : "bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-300"
                      }`}
                    >
                      {h}h
                    </button>
                  ))}
                </div>
              </div>

              {/* Prerequisite Tasks (Blocked By) */}
              <div className="space-y-2 pt-1 border-t border-zinc-200/60 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <Lock className="size-3.5 text-amber-500" />
                    <span>Công việc tiên quyết (Phụ thuộc vào)</span>
                  </Label>
                  <span className="text-[11px] text-zinc-400">Tùy chọn</span>
                </div>

                {/* Button trigger to open TaskSelectModal */}
                <button
                  type="button"
                  onClick={() => setTaskSelectModalOpen(true)}
                  className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-blue-500 dark:hover:border-blue-500 bg-white dark:bg-zinc-900 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 text-xs transition-colors cursor-pointer group text-left"
                >
                  <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300 min-w-0">
                    <div className="size-6 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Plus className="size-3.5" />
                    </div>
                    <span className="font-medium truncate">
                      {selectedDepIds.length === 0
                        ? "Bấm để mở danh sách chọn task..."
                        : `Đã chọn ${selectedDepIds.length} task (bấm để thêm / sửa)`}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 group-hover:underline shrink-0">
                    Duyệt task
                  </span>
                </button>

                {selectedDepIds.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {selectedDepIds.map((depId) => {
                      const found = allTasks.find((t: any) => t.id === depId);
                      if (!found) return null;
                      return (
                        <div
                          key={depId}
                          className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-xs shadow-2xs"
                        >
                          <div className="flex items-center gap-1.5 min-w-0 flex-1 mr-2">
                            <span className="font-mono font-bold text-blue-600 dark:text-blue-400 shrink-0">
                              {found.key}
                            </span>
                            <span className="truncate text-zinc-700 dark:text-zinc-300">
                              {found.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                                found.status === "done"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                  : "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                              }`}
                            >
                              {TASK_STATUSES[found.status as keyof typeof TASK_STATUSES]?.label || found.status}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedDepIds((prev) => prev.filter((id) => id !== depId))}
                              className="p-1 text-zinc-400 hover:text-red-500 rounded transition-colors"
                              title="Bỏ chọn"
                            >
                              <X className="size-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Sticky Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/50 flex items-center justify-between shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-zinc-400">
            <HelpCircle className="size-3.5" />
            <span>
              Mẹo: Nhấn <strong>Ctrl + Enter</strong> để tạo nhanh
            </span>
          </div>
          <div className="flex items-center gap-2.5 ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="h-9 text-xs px-4 rounded-xl cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => handleSubmit()}
              disabled={loading}
              className="h-9 text-xs px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl gap-2 shadow-md shadow-blue-500/20 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Đang khởi tạo...</span>
                </>
              ) : (
                <>
                  <PlusCircle className="size-4" />
                  <span>Tạo Công Việc</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Task Selection Modal */}
        <TaskSelectModal
          open={taskSelectModalOpen}
          onOpenChange={setTaskSelectModalOpen}
          mode="multi"
          title="Chọn Công Việc Tiên Quyết (Phụ Thuộc Vào)"
          description="Tìm kiếm và chọn các task cần hoàn thành trước khi task mới này được thực hiện"
          selectedTaskIds={selectedDepIds}
          initialTasks={allTasks}
          onSelectTasks={(selectedTasks) => {
            setSelectedDepIds(selectedTasks.map((t) => t.id));
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
