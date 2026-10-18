"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "./TaskTypes";
import { Lock, CheckCircle2, ExternalLink } from "lucide-react";

interface BlockedTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskTitle?: string;
  taskKey?: string;
  targetStatus?: string;
  blockingTasks: Array<{
    id: string;
    key: string;
    title: string;
    status: string;
    type?: string;
  }>;
  onOpenBlockingTask?: (taskId: string) => void;
}

export function BlockedTaskModal({
  open,
  onOpenChange,
  taskTitle,
  taskKey,
  targetStatus,
  blockingTasks = [],
  onOpenBlockingTask,
}: BlockedTaskModalProps) {
  const statusLabels: Record<string, string> = {
    in_progress: "Đang thực hiện",
    in_review: "Đang review",
    done: "Hoàn thành",
  };

  const targetLabel = targetStatus ? statusLabels[targetStatus] || targetStatus : "trạng thái này";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-xl">
        <DialogHeader className="space-y-2">
          <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <Lock className="h-5 w-5" />
          </div>
          <DialogTitle className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <span>Không thể thực hiện hoặc hoàn thành</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {taskKey && <strong className="text-blue-600 dark:text-blue-400 font-mono">{taskKey} </strong>}
            {taskTitle && <span className="font-semibold text-zinc-800 dark:text-zinc-200">"{taskTitle}" </span>}
            không thể chuyển sang <strong>{targetLabel}</strong> vì đang bị chặn bởi các công việc tiên quyết chưa ở trạng thái <strong>Hoàn thành (Done)</strong>:
          </DialogDescription>
        </DialogHeader>

        {/* Blocking Tasks List */}
        <div className="space-y-2 my-2 max-h-56 overflow-y-auto pr-1">
          {blockingTasks.map((b) => (
            <div
              key={b.id}
              onClick={() => {
                if (onOpenBlockingTask) {
                  onOpenBlockingTask(b.id);
                  onOpenChange(false);
                }
              }}
              className="p-2.5 rounded-lg border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 flex items-center justify-between gap-2.5 hover:border-amber-400 dark:hover:border-amber-700 transition-colors cursor-pointer group"
              title="Nhấn để mở chi tiết công việc này"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 shrink-0">
                  {b.key}
                </span>
                <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {b.title}
                </span>
              </div>
              <div className="shrink-0 flex items-center gap-1.5">
                <StatusBadge status={b.status} />
                {onOpenBlockingTask && (
                  <ExternalLink className="h-3 w-3 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-800/60 text-[11px] text-zinc-500 dark:text-zinc-400 flex items-start gap-2">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
          <span>
            Vui lòng hoàn thành tất cả công việc tiên quyết trên trước để mở khóa công việc này.
          </span>
        </div>

        <DialogFooter className="mt-3">
          <Button
            type="button"
            onClick={() => onOpenChange(false)}
            className="w-full h-8 text-xs bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:text-zinc-900 font-medium cursor-pointer"
          >
            Đã hiểu
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
