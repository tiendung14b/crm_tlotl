"use client";

import React from "react";
import {
  TASK_TYPES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TypeBadge,
  PriorityBadge,
  StatusBadge,
} from "./TaskTypes";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Clock, ExternalLink, Trash2, Lock } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface ListViewProps {
  tasks: any[];
  onTaskClick: (task: any) => void;
  onStatusChange: (taskId: string, newStatus: string) => void;
  onDeleteTask: (taskId: string) => void;
  users: any[];
  loadingMore?: boolean;
}

export function ListView({
  tasks,
  onTaskClick,
  onStatusChange,
  onDeleteTask,
  users,
  loadingMore = false,
}: ListViewProps) {
  const [taskToDelete, setTaskToDelete] = React.useState<any | null>(null);
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-center">
        <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          Không tìm thấy công việc nào phù hợp
        </p>
        <p className="text-xs text-zinc-400 mt-1">
          Hãy thử đổi bộ lọc hoặc tạo công việc mới để bắt đầu.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/80 text-zinc-500 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4 w-32">Mã & Loại</th>
              <th className="py-3 px-4">Tiêu Đề Công Việc</th>
              <th className="py-3 px-4 w-40">Trạng Thái</th>
              <th className="py-3 px-4 w-32">Ưu Tiên</th>
              <th className="py-3 px-4 w-44">Người Thực Hiện</th>
              <th className="py-3 px-4 w-28">Hạn Chót</th>
              <th className="py-3 px-4 w-16 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {tasks.map((task) => {
              const typeMeta = (TASK_TYPES as any)[task.type] || TASK_TYPES.task;
              const TypeIcon = typeMeta.icon;

              return (
                <tr
                  key={task.id}
                  onClick={() => onTaskClick(task)}
                  className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 cursor-pointer transition-colors group"
                >
                  {/* Key & Type */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`p-1 rounded ${typeMeta.color}`} title={typeMeta.label}>
                        <TypeIcon className="h-3 w-3 stroke-[2.5]" />
                      </span>
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                        {task.key}
                      </span>
                    </div>
                  </td>

                  {/* Title & Description preview */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 line-clamp-1 transition-colors">
                        {task.title}
                      </div>
                      {task.isBlocked && (
                        <span
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 shrink-0"
                          title={`Bị chặn bởi: ${task.blockingTasks?.map((b: any) => `${b.key} (${b.status})`).join(", ")}`}
                        >
                          <Lock className="h-2.5 w-2.5 text-amber-600 dark:text-amber-400" />
                          <span>Bị chặn</span>
                        </span>
                      )}
                    </div>
                    {task.description && (
                      <div className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                        {task.description}
                      </div>
                    )}
                  </td>

                  {/* Status Dropdown */}
                  <td
                    className="py-3 px-4 whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Select
                      value={task.status}
                      onValueChange={(val) => val && onStatusChange(task.id, val)}
                    >
                      <SelectTrigger className="h-7 text-xs font-medium w-36">
                        <span>{TASK_STATUSES[task.status as keyof typeof TASK_STATUSES]?.label || task.status}</span>
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(TASK_STATUSES).map(([k, v]) => (
                          <SelectItem key={k} value={k}>
                            {v.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>

                  {/* Priority */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <PriorityBadge priority={task.priority} />
                  </td>

                  {/* Assignee */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6 border border-zinc-200 dark:border-zinc-700">
                        <AvatarImage src={task.assignee_avatar || undefined} />
                        <AvatarFallback className="text-[10px]">
                          {(task.assignee_name || "?").slice(0, 1)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {task.assignee_name || <span className="text-zinc-400 italic">Chưa giao</span>}
                      </span>
                    </div>
                  </td>

                  {/* Due Date */}
                  <td className="py-3 px-4 whitespace-nowrap text-zinc-500">
                    {task.due_date ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                        <Calendar className="h-3 w-3" />
                        {new Date(task.due_date).toLocaleDateString("vi-VN")}
                      </span>
                    ) : (
                      <span className="text-zinc-300 dark:text-zinc-600">-</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td
                    className="py-3 px-4 whitespace-nowrap text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onTaskClick(task)}
                        className="p-1 rounded text-zinc-400 hover:text-blue-600 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        title="Xem chi tiết"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setTaskToDelete(task)}
                        className="p-1 rounded text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                        title="Xóa công việc"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {/* Skeleton rows while loading more */}
            {loadingMore &&
              [1, 2].map((i) => (
                <tr key={`loading-skeleton-${i}`} className="animate-pulse bg-zinc-50/50 dark:bg-zinc-800/20 border-b border-zinc-100 dark:border-zinc-800">
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-16 bg-blue-200/50 dark:bg-blue-900/40 rounded" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-48 bg-zinc-200/80 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-6 w-24 bg-zinc-200/60 dark:bg-zinc-800 rounded-md" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-4 w-20 bg-zinc-200/60 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="size-6 bg-zinc-200/70 dark:bg-zinc-800 rounded-full" />
                      <div className="h-3 w-16 bg-zinc-200/70 dark:bg-zinc-800 rounded" />
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="h-3 w-16 bg-zinc-200/50 dark:bg-zinc-800 rounded" />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="h-4 w-8 bg-zinc-200/50 dark:bg-zinc-800 rounded ml-auto" />
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Delete Task Confirmation Popup */}
      <ConfirmDialog
        open={!!taskToDelete}
        onOpenChange={(open) => !open && setTaskToDelete(null)}
        title={`Xác nhận xóa công việc ${taskToDelete?.key || ""}`}
        description={
          <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <p>
              Bạn có chắc chắn muốn xóa công việc{" "}
              <strong className="text-zinc-900 dark:text-zinc-100 font-semibold font-mono">
                {taskToDelete?.key}
              </strong>
              {taskToDelete?.title ? ` - "${taskToDelete.title}"` : ""}?
            </p>
            <p className="text-zinc-500 dark:text-zinc-400">
              Công việc này sẽ bị xóa vĩnh viễn khỏi danh sách và cơ sở dữ liệu.
            </p>
          </div>
        }
        confirmText="Xóa công việc"
        cancelText="Hủy bỏ"
        variant="danger"
        onConfirm={() => {
          if (taskToDelete) {
            onDeleteTask(taskToDelete.id);
            setTaskToDelete(null);
          }
        }}
      />
    </div>
  );
}
