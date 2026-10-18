"use client";

import React, { useState } from "react";
import { TASK_STATUSES, TASK_TYPES, TASK_PRIORITIES } from "./TaskTypes";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  Plus,
  ArrowRight,
  ArrowLeft,
  Image as ImageIcon,
  Loader2,
  CheckCircle2,
  Lock,
} from "lucide-react";

export interface ColumnState {
  items: any[];
  page: number;
  hasMore: boolean;
  total: number;
  loadingMore: boolean;
}

interface KanbanBoardProps {
  columnsData: Record<string, ColumnState>;
  onTaskClick: (task: any) => void;
  onStatusChange: (taskId: string, newStatus: string) => void;
  onQuickCreate: (status: string) => void;
  onLoadMoreColumn: (statusKey: string) => void;
}

export function KanbanBoard({
  columnsData,
  onTaskClick,
  onStatusChange,
  onQuickCreate,
  onLoadMoreColumn,
}: KanbanBoardProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const columns = [
    { ...TASK_STATUSES.todo, accent: "border-t-zinc-400 bg-zinc-500/10" },
    { ...TASK_STATUSES.in_progress, accent: "border-t-blue-500 bg-blue-500/10" },
    { ...TASK_STATUSES.in_review, accent: "border-t-purple-500 bg-purple-500/10" },
    { ...TASK_STATUSES.done, accent: "border-t-emerald-500 bg-emerald-500/10" },
  ];

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData("text/plain", id);
    setDraggedTaskId(id);
  };

  const handleDragOver = (e: React.DragEvent, columnKey: string) => {
    e.preventDefault();
    setDragOverColumn(columnKey);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain") || draggedTaskId;
    setDragOverColumn(null);
    setDraggedTaskId(null);
    if (taskId) {
      onStatusChange(taskId, targetStatus);
    }
  };

  const getNextStatus = (currentStatus: string): string | null => {
    if (currentStatus === "todo") return "in_progress";
    if (currentStatus === "in_progress") return "in_review";
    if (currentStatus === "in_review") return "done";
    return null;
  };

  const getPrevStatus = (currentStatus: string): string | null => {
    if (currentStatus === "done") return "in_review";
    if (currentStatus === "in_review") return "in_progress";
    if (currentStatus === "in_progress") return "todo";
    return null;
  };

  return (
    <div className="flex gap-3.5 overflow-x-auto pb-1.5 h-full w-full min-h-0 custom-scrollbar items-stretch">
      {columns.map((col) => {
        const colData = columnsData[col.key] || {
          items: [],
          page: 1,
          hasMore: false,
          total: 0,
          loadingMore: false,
        };
        const columnTasks = colData.items || [];
        const isOver = dragOverColumn === col.key;

        // Independent scroll listener for this column only
        const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
          const el = e.currentTarget;
          const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;

          // Trigger loadMore ONLY if user has actually scrolled near bottom (within 50px) and not at top
          if (distanceFromBottom <= 50 && el.scrollTop > 10 && colData.hasMore && !colData.loadingMore) {
            onLoadMoreColumn(col.key);
          }
        };

        return (
          <div
            key={col.key}
            onDragOver={(e) => handleDragOver(e, col.key)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.key)}
            className={`flex-1 min-w-[280px] sm:min-w-[295px] xl:min-w-[310px] max-w-[420px] flex flex-col rounded-xl bg-zinc-100/70 dark:bg-zinc-900/50 border border-zinc-200/80 dark:border-zinc-800/80 transition-all h-full min-h-0 overflow-hidden shadow-xs shrink-0 lg:shrink ${
              isOver ? "ring-2 ring-blue-500 bg-blue-50/20 dark:bg-blue-950/20" : ""
            }`}
          >
            {/* Column Header (Fixed/Sticky at top of this column) */}
            <div className={`px-3 py-2 border-t-4 rounded-t-xl ${col.headerBg} border-b border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between shrink-0`}>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                  {col.label}
                </span>
                <Badge
                  variant="secondary"
                  className="h-5 px-1.5 text-[11px] font-bold rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                  title={`Đã tải ${columnTasks.length} / ${colData.total} công việc`}
                >
                  {columnTasks.length}
                  {colData.total > columnTasks.length ? ` / ${colData.total}` : ""}
                </Badge>
              </div>

              <button
                type="button"
                onClick={() => onQuickCreate(col.key)}
                className="p-1 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
                title={`Thêm công việc vào ${col.label}`}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Column's INDEPENDENT Scrollable Container with custom scrollbar */}
            <div
              onScroll={handleScroll}
              className="p-2 flex-1 flex flex-col gap-2 overflow-y-auto min-h-0 custom-scrollbar"
            >
              {columnTasks.length === 0 && !colData.loadingMore ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 border border-dashed border-zinc-300/60 dark:border-zinc-800 rounded-lg text-zinc-400 text-xs">
                  <span>Kéo thả hoặc tạo task mới</span>
                </div>
              ) : (
                columnTasks.map((task) => {
                  const typeMeta = (TASK_TYPES as any)[task.type] || TASK_TYPES.task;
                  const TypeIcon = typeMeta.icon;
                  const priorityMeta = (TASK_PRIORITIES as any)[task.priority] || TASK_PRIORITIES.medium;
                  const PriorityIcon = priorityMeta.icon;
                  const isDragging = draggedTaskId === task.id;

                  const prevStatus = getPrevStatus(task.status);
                  const nextStatus = getNextStatus(task.status);

                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      onClick={() => onTaskClick(task)}
                      className={`group relative p-2.5 rounded-lg border bg-white dark:bg-zinc-900 border-zinc-200/90 dark:border-zinc-800/90 shadow-2xs hover:shadow-md hover:border-blue-400 dark:hover:border-blue-600 cursor-grab active:cursor-grabbing transition-all shrink-0 ${
                        isDragging ? "opacity-40 scale-95" : ""
                      }`}
                    >
                      {/* Top: Issue Type & Key & Priority & Blocked Badge */}
                      <div className="flex items-center justify-between gap-1.5 mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className={`p-0.5 rounded ${typeMeta.color}`} title={typeMeta.label}>
                            <TypeIcon className="h-3 w-3 stroke-[2.5]" />
                          </span>
                          <span className="font-mono text-[11px] font-bold text-zinc-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400">
                            {task.key}
                          </span>
                          {task.isBlocked && (
                            <span
                              className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30"
                              title={`Bị chặn bởi: ${task.blockingTasks?.map((b: any) => `${b.key} (${b.status})`).join(", ")}`}
                            >
                              <Lock className="h-2.5 w-2.5 text-amber-600 dark:text-amber-400" />
                              <span>Bị chặn</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <span
                            className={`p-0.5 rounded ${priorityMeta.color} hover:bg-zinc-100 dark:hover:bg-zinc-800`}
                            title={`Ưu tiên: ${priorityMeta.label}`}
                          >
                            <PriorityIcon className="h-3.5 w-3.5 stroke-[2.5]" />
                          </span>
                        </div>
                      </div>

                      {/* Title */}
                      <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-1.5">
                        {task.title}
                      </h4>

                      {/* Bottom row: hours, due date, assignee, quick move buttons */}
                      <div className="flex items-center justify-between pt-1.5 border-t border-zinc-100 dark:border-zinc-800/80 text-[11px]">
                        <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                          {task.estimated_hours > 0 && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-medium">
                              <Clock className="h-2.5 w-2.5" />
                              {task.estimated_hours}h
                            </span>
                          )}

                          {task.images && task.images.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-blue-600 dark:text-blue-400 font-medium" title={`${task.images.length} ảnh đính kèm`}>
                              <ImageIcon className="h-2.5 w-2.5" />
                              {task.images.length}
                            </span>
                          )}

                          {task.due_date && (
                            <span className="inline-flex items-center gap-1 text-[10px]" title="Hạn chót">
                              <Calendar className="h-2.5 w-2.5" />
                              {new Date(task.due_date).toLocaleDateString("vi-VN", {
                                month: "numeric",
                                day: "numeric",
                              })}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {/* Quick move buttons */}
                          <div
                            className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {prevStatus && (
                              <button
                                type="button"
                                onClick={() => onStatusChange(task.id, prevStatus)}
                                className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700"
                                title="Lùi lại 1 cột"
                              >
                                <ArrowLeft className="h-3 w-3" />
                              </button>
                            )}
                            {nextStatus && (
                              <button
                                type="button"
                                onClick={() => onStatusChange(task.id, nextStatus)}
                                className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-blue-600 hover:text-blue-700"
                                title="Tiến lên 1 cột"
                              >
                                <ArrowRight className="h-3 w-3" />
                              </button>
                            )}
                          </div>

                          {/* Assignee Avatar */}
                          <Avatar
                            className="h-5 w-5 border border-zinc-200 dark:border-zinc-700"
                            title={task.assignee_name ? `Người làm: ${task.assignee_name}` : "Chưa chỉ định"}
                          >
                            <AvatarImage src={task.assignee_avatar || undefined} />
                            <AvatarFallback className="text-[9px] bg-blue-100 text-blue-700">
                              {(task.assignee_name || "?").slice(0, 1).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Skeleton placeholder while THIS column is loading more */}
              {colData.loadingMore && (
                <div className="p-3 rounded-lg border border-dashed border-blue-400/70 dark:border-blue-800/60 bg-blue-50/20 dark:bg-blue-950/20 animate-pulse space-y-2 shrink-0">
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-14 bg-blue-200/60 dark:bg-blue-900/40 rounded" />
                    <div className="flex items-center gap-1 text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                      <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
                      <span>Đang tải...</span>
                    </div>
                  </div>
                  <div className="h-3.5 w-4/5 bg-zinc-200/80 dark:bg-zinc-800 rounded" />
                  <div className="h-2.5 w-1/2 bg-zinc-200/60 dark:bg-zinc-800/60 rounded" />
                </div>
              )}

              {/* Load more button / scroll hint when there are more items */}
              {colData.hasMore && !colData.loadingMore && (
                <button
                  type="button"
                  onClick={() => onLoadMoreColumn(col.key)}
                  className="py-1.5 px-2 text-center text-[10px] text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 border border-dashed border-zinc-200 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/20 dark:hover:bg-blue-950/20 rounded-lg transition-all shrink-0 cursor-pointer"
                  title="Kéo xuống hoặc bấm để tải thêm"
                >
                  ↓ Cuộn để tải thêm ({colData.total - columnTasks.length} task)
                </button>
              )}

              {/* End of column notice */}
              {!colData.hasMore && columnTasks.length > 0 && !colData.loadingMore && (
                <div className="py-2 px-2 text-center text-[10px] text-zinc-400 dark:text-zinc-500 border-t border-dashed border-zinc-200 dark:border-zinc-800 flex items-center justify-center gap-1 shrink-0 mt-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
                  <span>Đã lướt hết ({columnTasks.length} task)</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
