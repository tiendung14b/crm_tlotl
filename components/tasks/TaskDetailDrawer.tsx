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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TASK_TYPES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TypeBadge,
  PriorityBadge,
  StatusBadge,
} from "./TaskTypes";
import {
  Calendar,
  Clock,
  MessageSquare,
  Trash2,
  Send,
  Loader2,
  Image as ImageIcon,
  Plus,
  X,
  ExternalLink,
  ZoomIn,
  CloudUpload,
  Check,
  AlertCircle,
  Lock,
  Link2,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthContext";
import { AssigneeCardTrigger } from "@/components/users/UserSelectModal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { BlockedTaskModal } from "./BlockedTaskModal";
import { TaskSelectModal } from "./TaskSelectModal";

interface TaskDetailDrawerProps {
  taskId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskUpdated: (updatedTask: any) => void;
  onTaskDeleted: (taskId: string) => void;
  users: any[];
  allTasks?: any[];
  onSelectTask?: (taskId: string) => void;
}

export function TaskDetailDrawer({
  taskId,
  open,
  onOpenChange,
  onTaskUpdated,
  onTaskDeleted,
  users,
  allTasks = [],
  onSelectTask,
}: TaskDetailDrawerProps) {
  const { user } = useAuth();
  const [task, setTask] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Dependency linking state
  const [taskSelectModalOpen, setTaskSelectModalOpen] = useState(false);
  const [isAddingDep, setIsAddingDep] = useState(false);
  const [isRemovingDepId, setIsRemovingDepId] = useState<string | null>(null);
  const [blockedModalState, setBlockedModalState] = useState<{
    open: boolean;
    taskKey: string;
    taskTitle: string;
    targetStatus: string;
    blockingTasks: any[];
  }>({
    open: false,
    taskKey: "",
    taskTitle: "",
    targetStatus: "",
    blockingTasks: [],
  });

  // Comments state
  const [newComment, setNewComment] = useState("");
  const [commentFile, setCommentFile] = useState<File | null>(null);
  const [commentPreview, setCommentPreview] = useState<string | null>(null);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const commentFileInputRef = useRef<HTMLInputElement>(null);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const commentFormRef = useRef<HTMLFormElement>(null);

  // Title & description editing
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState("");
  const [editingDesc, setEditingDesc] = useState(false);
  const [descValue, setDescValue] = useState("");
  const [savingField, setSavingField] = useState(false);

  // Task Images state (Pending until user clicks "Lưu ảnh")
  const [pendingTaskImages, setPendingTaskImages] = useState<
    { id: string; file: File; preview: string }[]
  >([]);
  const [savingPendingImages, setSavingPendingImages] = useState(false);
  const taskFileInputRef = useRef<HTMLInputElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Ctrl + V Paste listener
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

          // Check if focus is on comment input or within comment form
          const isCommentFocused =
            document.activeElement === commentInputRef.current ||
            Boolean(commentFormRef.current?.contains(document.activeElement));

          if (isCommentFocused) {
            setCommentFile(file);
            setCommentPreview(URL.createObjectURL(file));
          } else {
            // Add to pending task images (won't upload until user clicks Save)
            const preview = URL.createObjectURL(file);
            const id = `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            setPendingTaskImages((prev) => [...prev, { id, file, preview }]);
          }

          e.preventDefault();
          break;
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [open]);

  useEffect(() => {
    if (open && taskId) {
      setLoading(true);
      fetch(`/api/tasks/${taskId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.task) {
            setTask(data.task);
            setTitleValue(data.task.title);
            setDescValue(data.task.description || "");
            setComments(data.comments || []);
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [open, taskId]);

  if (!open) return null;

  const updateField = async (field: string, value: any) => {
    if (!task) return;

    // Client-side quick blocker validation when user tries to transition to in_progress or done
    if (field === "status" && value !== "todo" && task.isBlocked && task.blockingTasks?.length > 0) {
      setBlockedModalState({
        open: true,
        taskKey: task.key,
        taskTitle: task.title,
        targetStatus: value,
        blockingTasks: task.blockingTasks,
      });
      return;
    }

    setSavingField(true);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      const data = await res.json();
      if (res.ok) {
        let updated = { ...task, [field]: value };
        if (field === "assignee_id") {
          const found = users.find((u) => u.id === value);
          updated.assignee_name = found?.name || null;
          updated.assignee_avatar = found?.avatar || null;
          updated.assignee_role = found?.role || null;
        }
        setTask(updated);
        onTaskUpdated(updated);
      } else {
        if (data.blockingTasks) {
          setBlockedModalState({
            open: true,
            taskKey: task.key,
            taskTitle: task.title,
            targetStatus: value,
            blockingTasks: data.blockingTasks,
          });
        } else {
          alert(data.error || "Không thể cập nhật công việc");
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingField(false);
    }
  };

  const handleAddSelectedTasks = async (selectedTasks: any[]) => {
    if (!selectedTasks || selectedTasks.length === 0 || !task) return;
    setIsAddingDep(true);
    try {
      for (const t of selectedTasks) {
        await fetch(`/api/tasks/${task.id}/dependencies`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dependsOnTaskId: t.id }),
        });
      }
      const updatedRes = await fetch(`/api/tasks/${task.id}`);
      const updatedData = await updatedRes.json();
      if (updatedData.task) {
        setTask(updatedData.task);
        onTaskUpdated(updatedData.task);
      }
    } catch (err: any) {
      alert(err.message || "Lỗi khi thêm liên kết công việc");
    } finally {
      setIsAddingDep(false);
    }
  };

  const handleRemoveDependency = async (depId: string, dependsOnTaskId: string) => {
    if (!task) return;
    setIsRemovingDepId(depId);
    try {
      const res = await fetch(`/api/tasks/${task.id}/dependencies?dependencyId=${depId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        const updatedRes = await fetch(`/api/tasks/${task.id}`);
        const updatedData = await updatedRes.json();
        if (updatedData.task) {
          setTask(updatedData.task);
          onTaskUpdated(updatedData.task);
        }
      } else {
        alert(data.error || "Không thể xóa liên kết");
      }
    } catch (err: any) {
      alert(err.message || "Lỗi khi xóa liên kết");
    } finally {
      setIsRemovingDepId(null);
    }
  };

  const handleSaveTitle = async () => {
    if (!titleValue.trim()) return;
    await updateField("title", titleValue.trim());
    setEditingTitle(false);
  };

  const handleSaveDesc = async () => {
    await updateField("description", descValue.trim());
    setEditingDesc(false);
  };

  // Add files to pending list (NOT uploading yet)
  const handleSelectTaskImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newItems: { id: string; file: File; preview: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const preview = URL.createObjectURL(file);
      const id = `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      newItems.push({ id, file, preview });
    }
    setPendingTaskImages((prev) => [...prev, ...newItems]);
    if (taskFileInputRef.current) taskFileInputRef.current.value = "";
  };

  // Save pending images to Cloudinary and update task
  const handleSavePendingTaskImages = async () => {
    if (pendingTaskImages.length === 0 || !task) return;

    setSavingPendingImages(true);
    try {
      const uploadedUrls: string[] = [];
      for (const item of pendingTaskImages) {
        const formData = new FormData();
        formData.append("file", item.file);
        formData.append("folder", "tasks");

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (res.ok && data.url) {
          uploadedUrls.push(data.url);
        } else {
          throw new Error(data.error || "Tải ảnh lên Cloudinary thất bại");
        }
      }

      const currentImages = Array.isArray(task.images) ? task.images : [];
      const updatedImages = [...currentImages, ...uploadedUrls];
      await updateField("images", updatedImages);

      // Clean up local preview URLs
      pendingTaskImages.forEach((p) => URL.revokeObjectURL(p.preview));
      setPendingTaskImages([]);
    } catch (err: any) {
      alert(err.message || "Lỗi khi lưu ảnh");
    } finally {
      setSavingPendingImages(false);
    }
  };

  const handleCancelPendingTaskImages = () => {
    pendingTaskImages.forEach((p) => URL.revokeObjectURL(p.preview));
    setPendingTaskImages([]);
  };

  const handleRemovePendingTaskImage = (id: string) => {
    setPendingTaskImages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleRemoveTaskImage = async (index: number) => {
    if (!task) return;
    const currentImages = Array.isArray(task.images) ? task.images : [];
    const updatedImages = currentImages.filter((_: any, i: number) => i !== index);
    await updateField("images", updatedImages);
  };

  // Select image for comment (NOT uploading yet)
  const handleSelectCommentImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCommentFile(file);
    setCommentPreview(URL.createObjectURL(file));
    if (commentFileInputRef.current) commentFileInputRef.current.value = "";
  };

  const handleRemoveCommentImage = () => {
    if (commentPreview) URL.revokeObjectURL(commentPreview);
    setCommentFile(null);
    setCommentPreview(null);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newComment.trim() && !commentFile) || !task) return;

    setCommentSubmitting(true);
    try {
      let uploadedUrl: string | null = null;
      if (commentFile) {
        const formData = new FormData();
        formData.append("file", commentFile);
        formData.append("folder", "comments");

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (uploadRes.ok && uploadData.url) {
          uploadedUrl = uploadData.url;
        } else {
          throw new Error(uploadData.error || "Tải ảnh bình luận thất bại");
        }
      }

      const res = await fetch(`/api/tasks/${task.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: newComment.trim(),
          image_url: uploadedUrl,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setComments((prev) => [...prev, data.comment]);
        setNewComment("");
        handleRemoveCommentImage();
      }
    } catch (err: any) {
      alert(err.message || "Lỗi gửi bình luận");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!task) return;
    setDeleteConfirmOpen(true);
  };

  const executeDelete = async () => {
    if (!task) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      if (res.ok) {
        setDeleteConfirmOpen(false);
        onTaskDeleted(task.id);
        onOpenChange(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const taskImages = Array.isArray(task?.images) ? task.images : [];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-4xl md:max-w-5xl lg:max-w-6xl w-[95vw] max-w-[1200px] max-h-[92vh] overflow-y-auto bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 md:p-8">
          {loading || !task ? (
            <div className="flex flex-col items-center justify-center p-16 text-zinc-500">
              <Loader2 className="h-8 w-8 animate-spin mb-3 text-blue-600" />
              <p className="text-sm">Đang tải chi tiết công việc từ Turso DB...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header: Key & Actions */}
              <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
                <div className="flex items-center gap-3">
                  <TypeBadge type={task.type} />
                  <span className="font-mono font-bold text-base text-blue-600 dark:text-blue-400">
                    {task.key}
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700">|</span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    Tạo lúc {new Date(task.created_at).toLocaleDateString("vi-VN")}
                  </span>
                </div>

                <div className="flex items-center gap-2 pr-8">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDelete}
                    className="h-8 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40"
                    title="Xóa công việc"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    Xóa Task
                  </Button>
                </div>
              </div>

              {/* Title */}
              <div className="space-y-1">
                {editingTitle ? (
                  <div className="flex items-center gap-2">
                    <Input
                      value={titleValue}
                      onChange={(e) => setTitleValue(e.target.value)}
                      className="font-bold text-lg h-10"
                      autoFocus
                    />
                    <Button size="sm" onClick={handleSaveTitle} className="h-10 px-4">
                      Lưu
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setTitleValue(task.title);
                        setEditingTitle(false);
                      }}
                      className="h-10"
                    >
                      Hủy
                    </Button>
                  </div>
                ) : (
                  <h2
                    onClick={() => setEditingTitle(true)}
                    className="text-xl font-bold text-zinc-900 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 p-2 -ml-2 rounded-lg cursor-pointer transition-colors leading-snug"
                    title="Bấm để chỉnh sửa tiêu đề"
                  >
                    {task.title}
                  </h2>
                )}
              </div>

              {/* Blocker Warning Banner */}
              {task.isBlocked && (
                <div className="flex items-start gap-3 p-3.5 bg-amber-500/10 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-700/60 rounded-xl text-amber-900 dark:text-amber-200 animate-in fade-in">
                  <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-bold flex items-center gap-2">
                      <span>Công việc đang bị CHẶN</span>
                      <Badge className="bg-amber-600 text-white text-[10px] py-0 px-1.5 h-4">
                        {task.blockingTasks?.length || 0} việc chưa hoàn thành
                      </Badge>
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      Bạn không thể chuyển công việc này sang trạng thái <strong>Đang thực hiện</strong> hoặc <strong>Hoàn thành</strong> cho đến khi tất cả các công việc tiên quyết hoàn thành xong.
                    </p>
                  </div>
                </div>
              )}

              {/* Layout: Main content & Side properties */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Description, Attachments & Comments */}
                <div className="lg:col-span-8 space-y-6 min-w-0">
                  {/* Description */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
                      Mô Tả Chi Tiết
                    </span>
                    {editingDesc ? (
                      <div className="space-y-2">
                        <Textarea
                          value={descValue}
                          onChange={(e) => setDescValue(e.target.value)}
                          rows={5}
                          className="text-xs resize-none leading-relaxed"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleSaveDesc} className="h-8 text-xs px-3">
                            Lưu mô tả
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setDescValue(task.description || "");
                              setEditingDesc(false);
                            }}
                            className="h-8 text-xs"
                          >
                            Hủy
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => setEditingDesc(true)}
                        className="p-4 min-h-[90px] rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 bg-zinc-50/60 dark:bg-zinc-900/40 text-xs text-zinc-800 dark:text-zinc-200 cursor-pointer whitespace-pre-wrap leading-relaxed transition-colors"
                        title="Bấm để chỉnh sửa mô tả"
                      >
                        {task.description || (
                          <span className="text-zinc-400 italic">
                            Chưa có mô tả chi tiết. Bấm vào đây để bổ sung thông tin...
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Task Image Attachments (Cloudinary) */}
                  <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                          Ảnh Đính Kèm ({taskImages.length + pendingTaskImages.length})
                        </span>
                        {pendingTaskImages.length > 0 && (
                          <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 text-[10px] py-0 px-1.5 h-4">
                            {pendingTaskImages.length} chờ lưu
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => taskFileInputRef.current?.click()}
                          className="h-7 text-xs font-medium gap-1.5"
                          title="Chọn ảnh từ máy tính hoặc nhấn Ctrl + V để dán nhanh"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Chọn ảnh</span>
                        </Button>
                        <input
                          ref={taskFileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleSelectTaskImages}
                          className="hidden"
                        />
                      </div>
                    </div>

                    {/* Pending images notice & Save button */}
                    {pendingTaskImages.length > 0 && (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 animate-in fade-in">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                          <span className="text-[11px] font-medium">
                            Có {pendingTaskImages.length} ảnh mới chưa lưu. Nhấn nút để tải lên Cloudinary.
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleCancelPendingTaskImages}
                            disabled={savingPendingImages}
                            className="h-6 px-2 text-[11px] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900"
                          >
                            Hủy
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={handleSavePendingTaskImages}
                            disabled={savingPendingImages}
                            className="h-6 px-2.5 text-[11px] bg-blue-600 hover:bg-blue-700 text-white font-medium gap-1 shadow-xs"
                          >
                            {savingPendingImages ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CloudUpload className="h-3 w-3" />
                            )}
                            <span>Lưu ảnh ({pendingTaskImages.length})</span>
                          </Button>
                        </div>
                      </div>
                    )}

                    {taskImages.length === 0 && pendingTaskImages.length === 0 ? (
                      <p className="text-xs text-zinc-400 italic py-1">
                        Chưa có ảnh đính kèm nào. Bấm nút Chọn ảnh hoặc nhấn <strong>Ctrl + V</strong> bất kỳ lúc nào để dán ảnh chụp màn hình.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {/* Saved Cloudinary Images */}
                        {taskImages.map((imgUrl: string, idx: number) => (
                          <div
                            key={`saved-${idx}`}
                            className="group relative h-28 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 shadow-2xs"
                          >
                            <img
                              src={imgUrl}
                              alt={`Task image ${idx + 1}`}
                              className="w-full h-full object-cover transition-transform group-hover:scale-105 cursor-pointer"
                              onClick={() => setPreviewImage(imgUrl)}
                            />
                            {/* Hover overlay */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPreviewImage(imgUrl)}
                                className="p-1.5 rounded-full bg-white/80 hover:bg-white text-zinc-900 transition-colors"
                                title="Xem ảnh lớn"
                              >
                                <ZoomIn className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveTaskImage(idx)}
                                className="p-1.5 rounded-full bg-red-600/90 hover:bg-red-600 text-white transition-colors"
                                title="Xóa ảnh"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}

                        {/* Pending Draft Images (Ctrl+V or file selected, not yet on cloud) */}
                        {pendingTaskImages.map((item) => (
                          <div
                            key={item.id}
                            className="group relative h-28 rounded-xl overflow-hidden border-2 border-dashed border-amber-400 dark:border-amber-500/60 bg-amber-50/30 dark:bg-amber-950/20 shadow-2xs"
                          >
                            <img
                              src={item.preview}
                              alt="Pending task upload"
                              className="w-full h-full object-cover transition-transform group-hover:scale-105 cursor-pointer"
                              onClick={() => setPreviewImage(item.preview)}
                            />
                            <div className="absolute top-1.5 left-1.5">
                              <span className="bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs">
                                Chờ lưu
                              </span>
                            </div>
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPreviewImage(item.preview)}
                                className="p-1.5 rounded-full bg-white/80 hover:bg-white text-zinc-900 transition-colors"
                                title="Xem ảnh"
                              >
                                <ZoomIn className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemovePendingTaskImage(item.id)}
                                className="p-1.5 rounded-full bg-red-600/90 hover:bg-red-600 text-white transition-colors"
                                title="Bỏ ảnh này"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Dependencies / Issue Linking Section */}
                  <div className="space-y-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Link2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                          Liên Kết & Phụ Thuộc (Dependencies)
                        </span>
                        {task.dependencies && task.dependencies.length > 0 && (
                          <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 font-mono">
                            {task.dependencies.length}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Prerequisite tasks (Blocked By) */}
                    <div className="space-y-2 bg-zinc-50/70 dark:bg-zinc-900/50 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                          <Lock className="h-3.5 w-3.5 text-amber-500" />
                          <span>Bị chặn bởi (Phụ thuộc vào các việc này):</span>
                        </div>
                        <span className="text-[11px]">
                          {task.dependencies && task.dependencies.filter((d: any) => !d.isCompleted).length > 0 ? (
                            <span className="text-amber-600 dark:text-amber-400 font-medium">
                              {task.dependencies.filter((d: any) => !d.isCompleted).length} việc chưa hoàn thành
                            </span>
                          ) : task.dependencies && task.dependencies.length > 0 ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                              Tất cả đã hoàn thành
                            </span>
                          ) : (
                            <span className="text-zinc-400">Chưa có</span>
                          )}
                        </span>
                      </div>

                      {(!task.dependencies || task.dependencies.length === 0) ? (
                        <p className="text-xs text-zinc-400 italic py-1">
                          Công việc này không bị chặn bởi bất kỳ task nào.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {task.dependencies.map((dep: any) => (
                            <div
                              key={dep.id}
                              className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-xs hover:border-zinc-300 transition-colors"
                            >
                              <div
                                className="flex items-center gap-2 min-w-0 cursor-pointer flex-1 mr-2"
                                onClick={() => onSelectTask && onSelectTask(dep.id)}
                                title="Bấm để mở công việc này"
                              >
                                <TypeBadge type={dep.type} />
                                <span className="font-mono font-bold text-blue-600 dark:text-blue-400 shrink-0">
                                  {dep.key}
                                </span>
                                <span className="text-zinc-700 dark:text-zinc-300 truncate font-medium">
                                  {dep.title}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <StatusBadge status={dep.status} />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDependency(dep.dependency_id, dep.id)}
                                  disabled={isRemovingDepId === dep.dependency_id}
                                  className="p-1 rounded text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                                  title="Xóa liên kết"
                                >
                                  {isRemovingDepId === dep.dependency_id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <X className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add Dependency Trigger Button */}
                      <div className="pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isAddingDep}
                          onClick={() => setTaskSelectModalOpen(true)}
                          className="w-full h-8 text-xs font-semibold gap-1.5 border-dashed border-blue-400 text-blue-600 dark:text-blue-400 hover:bg-blue-50/80 dark:hover:bg-blue-950/40 cursor-pointer"
                        >
                          {isAddingDep ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                          <span>Mở Danh Sách Để Chọn Task Tiên Quyết</span>
                        </Button>
                      </div>
                    </div>

                    {/* Tasks that this task blocks */}
                    {task.blocks && task.blocks.length > 0 && (
                      <div className="space-y-2 bg-zinc-50/70 dark:bg-zinc-900/50 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                            <ArrowRight className="h-3.5 w-3.5 text-blue-500" />
                            <span>Đang chặn các công việc (Chờ công việc này hoàn thành):</span>
                          </div>
                          <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 font-mono">
                            {task.blocks.length}
                          </Badge>
                        </div>
                        <div className="space-y-1.5">
                          {task.blocks.map((blk: any) => (
                            <div
                              key={blk.id}
                              className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-xs"
                            >
                              <div
                                className="flex items-center gap-2 min-w-0 cursor-pointer flex-1 mr-2"
                                onClick={() => onSelectTask && onSelectTask(blk.id)}
                                title="Bấm để mở công việc này"
                              >
                                <TypeBadge type={blk.type} />
                                <span className="font-mono font-bold text-blue-600 dark:text-blue-400 shrink-0">
                                  {blk.key}
                                </span>
                                <span className="text-zinc-700 dark:text-zinc-300 truncate font-medium">
                                  {blk.title}
                                </span>
                              </div>
                              <StatusBadge status={blk.status} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Activity & Comments */}
                  <div className="space-y-3.5 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                        Bình Luận & Thảo Luận ({comments.length})
                      </span>
                    </div>

                    {/* Comment Input */}
                    <form ref={commentFormRef} onSubmit={handleAddComment} className="space-y-2">
                      <div className="flex gap-2.5 items-start">
                        <Avatar className="h-8 w-8 mt-0.5 shrink-0 border border-zinc-200 dark:border-zinc-700">
                          <AvatarImage src={user?.avatar || undefined} />
                          <AvatarFallback>{(user?.name || "AD").slice(0, 2)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                          <div className="flex gap-2">
                            <Input
                              ref={commentInputRef}
                              placeholder="Viết bình luận... (nhấn Ctrl + V để dán nhanh ảnh)"
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              className="h-10 text-xs"
                            />
                            {/* Attach image button for comment */}
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => commentFileInputRef.current?.click()}
                              className="h-10 px-3 text-zinc-500 hover:text-blue-600 shrink-0"
                              title="Đính kèm ảnh vào bình luận (hoặc Ctrl+V khi gõ)"
                            >
                              <ImageIcon className="h-4 w-4" />
                            </Button>
                            <input
                              ref={commentFileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleSelectCommentImage}
                              className="hidden"
                            />

                            <Button
                              type="submit"
                              disabled={commentSubmitting || (!newComment.trim() && !commentFile)}
                              className="h-10 px-4 text-xs bg-blue-600 hover:bg-blue-700 text-white shrink-0 gap-1.5"
                            >
                              {commentSubmitting ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <>
                                  <Send className="h-3.5 w-3.5" />
                                  <span>Gửi</span>
                                </>
                              )}
                            </Button>
                          </div>

                          {/* Image preview for comment */}
                          {commentPreview && (
                            <div className="relative inline-block border border-blue-300 dark:border-blue-700 rounded-lg overflow-hidden group">
                              <img
                                src={commentPreview}
                                alt="Comment attachment preview"
                                className="h-20 w-auto object-cover rounded-lg"
                              />
                              <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1 rounded">
                                Sẽ upload khi gửi
                              </div>
                              <button
                                type="button"
                                onClick={handleRemoveCommentImage}
                                className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-black"
                                title="Bỏ ảnh"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </form>

                    {/* Comment List */}
                    <div className="space-y-3 mt-4">
                      {comments.length === 0 ? (
                        <p className="text-xs text-zinc-400 italic py-2">
                          Chưa có bình luận nào cho công việc này.
                        </p>
                      ) : (
                        comments.map((c) => (
                          <div
                            key={c.id}
                            className="p-3.5 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-200/80 dark:border-zinc-800 flex gap-3"
                          >
                            <Avatar className="h-7 w-7 shrink-0 border border-zinc-200 dark:border-zinc-700">
                              <AvatarImage src={c.user_avatar || undefined} />
                              <AvatarFallback>{c.user_name?.slice(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                                  {c.user_name}
                                </span>
                                {c.user_role && (
                                  <Badge variant="outline" className="text-[9px] py-0 px-1 uppercase">
                                    {c.user_role}
                                  </Badge>
                                )}
                                <span className="text-[10px] text-zinc-400">
                                  {new Date(c.created_at).toLocaleString("vi-VN")}
                                </span>
                              </div>

                              {c.content && (
                                <p className="text-xs text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed">
                                  {c.content}
                                </p>
                              )}

                              {c.image_url && (
                                <div className="pt-1">
                                  <img
                                    src={c.image_url}
                                    alt="Comment attachment"
                                    onClick={() => setPreviewImage(c.image_url)}
                                    className="max-h-48 max-w-sm rounded-lg object-cover border border-zinc-200 dark:border-zinc-700 cursor-pointer hover:opacity-95 transition-opacity"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: Properties panel */}
                <div className="lg:col-span-4 space-y-4 p-5 rounded-xl bg-zinc-50/80 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-xs min-w-[280px]">
                  {/* Status */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
                      Trạng Thái
                    </span>
                    <Select
                      value={task.status}
                      onValueChange={(val) => val && updateField("status", val)}
                    >
                      <SelectTrigger className="w-full h-9 bg-white dark:bg-zinc-900 justify-between px-3">
                        <StatusBadge status={task.status} />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(TASK_STATUSES).map(([k, v]) => (
                          <SelectItem key={k} value={k}>
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  k === "done"
                                    ? "bg-emerald-500"
                                    : k === "in_progress"
                                    ? "bg-blue-500"
                                    : k === "in_review"
                                    ? "bg-purple-500"
                                    : "bg-zinc-400"
                                }`}
                              />
                              <span>{v.label}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Assignee - Dedicated Modal Trigger */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
                      Người Thực Hiện
                    </span>
                    <AssigneeCardTrigger
                      users={users}
                      selectedUserId={task.assignee_id}
                      onSelect={(userId) => updateField("assignee_id", userId)}
                    />
                  </div>

                  {/* Priority */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
                      Độ Ưu Tiên
                    </span>
                    <Select
                      value={task.priority}
                      onValueChange={(val) => val && updateField("priority", val)}
                    >
                      <SelectTrigger className="w-full h-9 bg-white dark:bg-zinc-900 justify-between px-3">
                        <PriorityBadge priority={task.priority} />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(TASK_PRIORITIES).map(([k, v]) => {
                          const Icon = v.icon;
                          return (
                            <SelectItem key={k} value={k}>
                              <div className="flex items-center gap-2">
                                <Icon className={`h-3.5 w-3.5 ${v.color}`} />
                                <span>{v.label}</span>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Issue Type */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
                      Loại Task
                    </span>
                    <Select
                      value={task.type}
                      onValueChange={(val) => val && updateField("type", val)}
                    >
                      <SelectTrigger className="w-full h-9 bg-white dark:bg-zinc-900 justify-between px-3">
                        <TypeBadge type={task.type} />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(TASK_TYPES).map(([k, v]) => {
                          const Icon = v.icon;
                          return (
                            <SelectItem key={k} value={k}>
                              <div className="flex items-center gap-2">
                                <Icon className={`h-3.5 w-3.5 ${v.textColor}`} />
                                <span>{v.label}</span>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Estimated Hours */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-zinc-400" />
                      Ước Tính (Giờ)
                    </span>
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      value={task.estimated_hours || 0}
                      onChange={(e) => updateField("estimated_hours", parseFloat(e.target.value) || 0)}
                      className="w-full h-9 bg-white dark:bg-zinc-900 text-xs px-3"
                    />
                  </div>

                  {/* Due Date */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                      Hạn Chót (Due date)
                    </span>
                    <Input
                      type="date"
                      value={task.due_date ? task.due_date.slice(0, 10) : ""}
                      onChange={(e) => updateField("due_date", e.target.value || null)}
                      className="w-full h-9 bg-white dark:bg-zinc-900 text-xs px-3"
                    />
                  </div>

                  {/* Reporter */}
                  <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                    <span>Người tạo:</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      {task.reporter_name || "Quản Trị Viên (Admin)"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Lightbox / Image Preview Modal */}
      {previewImage && (
        <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
          <DialogContent className="sm:max-w-4xl p-2 bg-black/90 border-zinc-800 text-white flex flex-col items-center justify-center">
            <div className="relative w-full max-h-[85vh] flex items-center justify-center p-2">
              <img
                src={previewImage}
                alt="Enlarged preview"
                className="max-h-[80vh] max-w-full object-contain rounded-lg shadow-2xl"
              />
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="absolute top-2 right-2 p-2 rounded-full bg-black/70 hover:bg-black text-white transition-colors"
                title="Đóng xem ảnh"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Popup */}
      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title={`Xác nhận xóa công việc ${task?.key}`}
        description={
          <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <p>
              Bạn có chắc chắn muốn xóa vĩnh viễn công việc{" "}
              <strong className="text-zinc-900 dark:text-zinc-100 font-semibold font-mono">
                {task?.key}
              </strong>
              {task?.title ? ` - "${task.title}"` : ""}?
            </p>
            <p className="text-zinc-500 dark:text-zinc-400">
              Hành động này sẽ xóa hoàn toàn công việc cùng các bình luận và tệp đính kèm liên quan. Dữ liệu không thể khôi phục sau khi xóa.
            </p>
          </div>
        }
        confirmText="Xóa vĩnh viễn"
        cancelText="Hủy bỏ"
        variant="danger"
        loading={isDeleting}
        onConfirm={executeDelete}
      />

      {/* Blocked Task Modal when status transition is rejected */}
      <BlockedTaskModal
        open={blockedModalState.open}
        onOpenChange={(open) => setBlockedModalState((prev) => ({ ...prev, open }))}
        taskKey={blockedModalState.taskKey}
        taskTitle={blockedModalState.taskTitle}
        targetStatus={blockedModalState.targetStatus}
        blockingTasks={blockedModalState.blockingTasks}
        onOpenBlockingTask={(blockerId) => {
          setBlockedModalState((prev) => ({ ...prev, open: false }));
          if (onSelectTask) {
            onSelectTask(blockerId);
          }
        }}
      />

      {/* Prerequisite Task Select Modal */}
      <TaskSelectModal
        open={taskSelectModalOpen}
        onOpenChange={setTaskSelectModalOpen}
        title="Thêm Công Việc Tiên Quyết"
        description={`Chọn các công việc bắt buộc phải hoàn thành trước khi ${task?.key} có thể thực hiện hoặc hoàn thành`}
        mode="multi"
        excludeTaskIds={[task?.id, ...(task?.dependencies || []).map((d: any) => d.id)]}
        initialTasks={allTasks}
        onSelectTasks={handleAddSelectedTasks}
      />
    </>
  );
}
