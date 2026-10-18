"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  TASK_TYPES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TypeBadge,
  PriorityBadge,
  StatusBadge,
} from "./TaskTypes";
import {
  Search,
  X,
  Check,
  Lock,
  Link2,
  CheckSquare,
  Square,
  Filter,
  Loader2,
  Sparkles,
  Clock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Layers,
} from "lucide-react";

export interface TaskItem {
  id: string;
  key: string;
  title: string;
  status: string;
  priority: string;
  type: string;
  assignee_id?: string | null;
  assignee_name?: string | null;
  assignee_avatar?: string | null;
  due_date?: string | null;
  description?: string | null;
}

interface TaskSelectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  mode?: "single" | "multi";
  selectedTaskIds?: string[];
  selectedTaskId?: string | null;
  excludeTaskIds?: string[];
  initialTasks?: any[];
  onSelectTasks?: (tasks: any[]) => void;
  onSelectTask?: (task: any) => void;
}

export function TaskSelectModal({
  open,
  onOpenChange,
  title = "Chọn Công Việc Tiên Quyết",
  description = "Chọn công việc cần phải hoàn thành trước khi thực hiện hoặc hoàn thành task này",
  mode = "single",
  selectedTaskIds = [],
  selectedTaskId = null,
  excludeTaskIds = [],
  initialTasks = [],
  onSelectTasks,
  onSelectTask,
}: TaskSelectModalProps) {
  const [tasks, setTasks] = useState<any[]>(initialTasks);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<"all" | "incomplete" | "todo" | "in_progress" | "in_review" | "done">("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Selection states
  const [tempSelectedIds, setTempSelectedIds] = useState<string[]>([]);
  const [tempSingleId, setTempSingleId] = useState<string | null>(null);

  // Sync initial selections when modal opens
  useEffect(() => {
    if (open) {
      setSearch("");
      setStatusTab("all");
      setTypeFilter("all");

      if (mode === "multi") {
        setTempSelectedIds([...selectedTaskIds]);
      } else {
        setTempSingleId(selectedTaskId || null);
      }

      // Fetch fresh tasks list from API to ensure we have all tasks
      setLoading(true);
      fetch("/api/tasks?all=true")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data.tasks)) {
            setTasks(data.tasks);
          } else if (initialTasks.length > 0) {
            setTasks(initialTasks);
          }
        })
        .catch((err) => {
          console.error("Error fetching tasks for selector:", err);
          if (initialTasks.length > 0) setTasks(initialTasks);
        })
        .finally(() => setLoading(false));
    }
  }, [open]);

  // Status counts for tab badges
  const statusCounts = useMemo(() => {
    const validTasks = tasks.filter((t) => !excludeTaskIds.includes(t.id));
    return {
      all: validTasks.length,
      incomplete: validTasks.filter((t) => t.status !== "done").length,
      todo: validTasks.filter((t) => t.status === "todo").length,
      in_progress: validTasks.filter((t) => t.status === "in_progress").length,
      in_review: validTasks.filter((t) => t.status === "in_review").length,
      done: validTasks.filter((t) => t.status === "done").length,
    };
  }, [tasks, excludeTaskIds]);

  // Filter tasks based on search, tab, type, and exclude list
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // Exclude self and specified IDs
      if (excludeTaskIds.includes(t.id)) return false;

      // Status filter
      if (statusTab === "incomplete" && t.status === "done") return false;
      if (statusTab === "todo" && t.status !== "todo") return false;
      if (statusTab === "in_progress" && t.status !== "in_progress") return false;
      if (statusTab === "in_review" && t.status !== "in_review") return false;
      if (statusTab === "done" && t.status !== "done") return false;

      // Type filter
      if (typeFilter !== "all" && t.type !== typeFilter) return false;

      // Search query
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        t.key?.toLowerCase().includes(q) ||
        t.title?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q)
      );
    });
  }, [tasks, excludeTaskIds, statusTab, typeFilter, search]);

  const handleToggleTask = (task: any) => {
    if (mode === "single") {
      setTempSingleId(task.id);
    } else {
      setTempSelectedIds((prev) =>
        prev.includes(task.id) ? prev.filter((id) => id !== task.id) : [...prev, task.id]
      );
    }
  };

  const handleConfirm = () => {
    if (mode === "single") {
      const selectedObj = tasks.find((t) => t.id === tempSingleId) || null;
      if (onSelectTask && selectedObj) {
        onSelectTask(selectedObj);
      }
    } else {
      const selectedObjs = tasks.filter((t) => tempSelectedIds.includes(t.id));
      if (onSelectTasks) {
        onSelectTasks(selectedObjs);
      }
    }
    onOpenChange(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={() => onOpenChange(false)}
      />

      {/* Modal Dialog Content */}
      <div className="relative w-full max-w-3xl max-h-[88vh] rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden z-[210] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/70 dark:bg-zinc-900/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-xs">
              <Lock className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  {title}
                </h3>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
                  {mode === "multi" ? "Chọn nhiều" : "Chọn 1 task"}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="size-8 rounded-full hover:bg-zinc-200/60 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 space-y-3 shrink-0 bg-white dark:bg-zinc-900">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm theo mã task (KOMO-...), tiêu đề hoặc nội dung..."
              className="pl-9 pr-9 h-10 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700"
              autoFocus
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Quick Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => setStatusTab("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                statusTab === "all"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
              }`}
            >
              <span>Tất cả</span>
              <span className="text-[10px] opacity-80">({statusCounts.all})</span>
            </button>

            <button
              type="button"
              onClick={() => setStatusTab("incomplete")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                statusTab === "incomplete"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-900/60 hover:bg-amber-100"
              }`}
              title="Những công việc chưa hoàn thành sẽ chặn task này nếu liên kết"
            >
              <Lock className="size-3" />
              <span>Chưa xong (Sẽ chặn)</span>
              <span className="text-[10px] opacity-80">({statusCounts.incomplete})</span>
            </button>

            <button
              type="button"
              onClick={() => setStatusTab("todo")}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center gap-1 ${
                statusTab === "todo"
                  ? "bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900"
                  : "bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200"
              }`}
            >
              <span>Cần làm</span>
              <span className="text-[10px] opacity-75">({statusCounts.todo})</span>
            </button>

            <button
              type="button"
              onClick={() => setStatusTab("in_progress")}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center gap-1 ${
                statusTab === "in_progress"
                  ? "bg-blue-700 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200"
              }`}
            >
              <span>Đang làm</span>
              <span className="text-[10px] opacity-75">({statusCounts.in_progress})</span>
            </button>

            <button
              type="button"
              onClick={() => setStatusTab("done")}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center gap-1 ${
                statusTab === "done"
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200"
              }`}
            >
              <span>Đã hoàn thành</span>
              <span className="text-[10px] opacity-75">({statusCounts.done})</span>
            </button>
          </div>
        </div>

        {/* Scrollable Tasks List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 text-zinc-500">
              <Loader2 className="size-7 animate-spin text-blue-600 mb-2" />
              <p className="text-xs">Đang tải danh sách công việc...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="text-center py-12 px-4 space-y-2">
              <div className="size-12 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
                <Search className="size-6" />
              </div>
              <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Không tìm thấy công việc nào phù hợp
              </p>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                {search
                  ? `Không có kết quả nào khớp với từ khóa "${search}". Vui lòng thử tìm với từ khóa khác.`
                  : "Không có công việc nào trong danh mục này."}
              </p>
            </div>
          ) : (
            filteredTasks.map((t) => {
              const isSelected =
                mode === "single"
                  ? tempSingleId === t.id
                  : tempSelectedIds.includes(t.id);

              return (
                <div
                  key={t.id}
                  onClick={() => handleToggleTask(t)}
                  onDoubleClick={() => {
                    if (mode === "single") {
                      setTempSingleId(t.id);
                      if (onSelectTask) onSelectTask(t);
                      onOpenChange(false);
                    }
                  }}
                  className={`group flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/80 dark:bg-blue-950/40 ring-2 ring-blue-500/20 shadow-xs"
                      : "border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50/80 dark:hover:bg-zinc-850"
                  }`}
                >
                  {/* Left: Checkbox & Task Key & Info */}
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Select indicator */}
                    <div
                      className={`size-5 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-blue-600 text-white"
                          : "border border-zinc-300 dark:border-zinc-600 group-hover:border-blue-500"
                      }`}
                    >
                      {isSelected && <Check className="size-3.5 stroke-[3]" />}
                    </div>

                    <TypeBadge type={t.type} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-xs text-blue-600 dark:text-blue-400 shrink-0">
                          {t.key}
                        </span>
                        <span className="font-semibold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                          {t.title}
                        </span>
                      </div>

                      {t.description && (
                        <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                          {t.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Badges & Assignee */}
                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={t.priority} />
                    <StatusBadge status={t.status} />

                    {t.assignee_name && (
                      <div
                        className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-zinc-200 dark:border-zinc-800"
                        title={`Người phụ trách: ${t.assignee_name}`}
                      >
                        <Avatar className="size-6 border border-zinc-200 dark:border-zinc-700">
                          <AvatarImage src={t.assignee_avatar || undefined} />
                          <AvatarFallback className="text-[9px]">
                            {t.assignee_name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-[11px] text-zinc-500 max-w-[100px] truncate">
                          {t.assignee_name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 flex items-center justify-between shrink-0">
          <div className="text-xs text-zinc-500">
            {mode === "multi" ? (
              <span>
                Đã chọn:{" "}
                <strong className="text-blue-600 dark:text-blue-400 font-bold">
                  {tempSelectedIds.length}
                </strong>{" "}
                công việc tiên quyết
              </span>
            ) : (
              <span>
                {tempSingleId ? (
                  <span className="text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1">
                    <CheckCircle2 className="size-3.5" />
                    <span>
                      Đã chọn task:{" "}
                      <strong>
                        {tasks.find((t) => t.id === tempSingleId)?.key}
                      </strong>
                    </span>
                  </span>
                ) : (
                  "Chưa chọn công việc nào"
                )}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="h-9 text-xs px-4 rounded-xl cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={mode === "single" ? !tempSingleId : false}
              onClick={handleConfirm}
              className="h-9 text-xs px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl gap-1.5 shadow-md shadow-blue-500/20 cursor-pointer"
            >
              <Check className="size-4" />
              <span>
                {mode === "multi"
                  ? `Xác Nhận (${tempSelectedIds.length})`
                  : "Chọn Công Việc Này"}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
