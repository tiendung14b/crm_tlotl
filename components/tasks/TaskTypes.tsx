"use client";

import React from "react";
import {
  Bookmark,
  CheckSquare,
  Bug,
  Zap,
  ChevronsUp,
  ChevronUp,
  Equal,
  ChevronDown,
  ChevronsDown,
} from "lucide-react";

export const TASK_TYPES = {
  story: {
    label: "Story",
    color: "bg-emerald-500 text-white",
    icon: Bookmark,
    textColor: "text-emerald-600 dark:text-emerald-400",
  },
  task: {
    label: "Task",
    color: "bg-blue-500 text-white",
    icon: CheckSquare,
    textColor: "text-blue-600 dark:text-blue-400",
  },
  bug: {
    label: "Bug",
    color: "bg-rose-500 text-white",
    icon: Bug,
    textColor: "text-rose-600 dark:text-rose-400",
  },
  epic: {
    label: "Epic",
    color: "bg-purple-600 text-white",
    icon: Zap,
    textColor: "text-purple-600 dark:text-purple-400",
  },
} as const;

export const TASK_PRIORITIES = {
  highest: {
    label: "Rất cao",
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900",
    icon: ChevronsUp,
  },
  high: {
    label: "Cao",
    color: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900",
    icon: ChevronUp,
  },
  medium: {
    label: "Trung bình",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900",
    icon: Equal,
  },
  low: {
    label: "Thấp",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900",
    icon: ChevronDown,
  },
  lowest: {
    label: "Rất thấp",
    color: "text-zinc-500 dark:text-zinc-400",
    bg: "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700",
    icon: ChevronsDown,
  },
} as const;

export const TASK_STATUSES = {
  todo: {
    key: "todo",
    label: "Chờ Thực Hiện",
    headerBg: "border-t-zinc-400",
    badge: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700",
  },
  in_progress: {
    key: "in_progress",
    label: "Đang Thực Hiện",
    headerBg: "border-t-blue-500",
    badge: "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800",
  },
  in_review: {
    key: "in_review",
    label: "Đang Review",
    headerBg: "border-t-purple-500",
    badge: "bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800",
  },
  done: {
    key: "done",
    label: "Đã Hoàn Thành",
    headerBg: "border-t-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
} as const;

export function TypeBadge({ type }: { type: string }) {
  const t = (TASK_TYPES as any)[type] || TASK_TYPES.task;
  const Icon = t.icon;
  return (
    <div
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold ${t.color}`}
      title={t.label}
    >
      <Icon className="h-3 w-3 stroke-[2.5]" />
      <span>{t.label}</span>
    </div>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const p = (TASK_PRIORITIES as any)[priority] || TASK_PRIORITIES.medium;
  const Icon = p.icon;
  return (
    <div
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[11px] font-medium ${p.bg} ${p.color}`}
      title={p.label}
    >
      <Icon className="h-3.5 w-3.5 stroke-[2.5]" />
      <span>{p.label}</span>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = (TASK_STATUSES as any)[status] || TASK_STATUSES.todo;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${s.badge}`}>
      {s.label}
    </span>
  );
}
