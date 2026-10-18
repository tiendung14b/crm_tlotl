"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Header } from "@/components/Header";
import { KanbanBoard, ColumnState } from "@/components/tasks/KanbanBoard";
import { ListView } from "@/components/tasks/ListView";
import { CreateTaskDialog } from "@/components/tasks/CreateTaskDialog";
import { TaskDetailDrawer } from "@/components/tasks/TaskDetailDrawer";
import { BlockedTaskModal } from "@/components/tasks/BlockedTaskModal";
import { TASK_TYPES, TASK_PRIORITIES, TASK_STATUSES } from "@/components/tasks/TaskTypes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  KanbanSquare,
  List,
  Plus,
  Search,
  Filter,
  RefreshCw,
  SlidersHorizontal,
  CheckCircle2,
  Clock,
  AlertCircle,
  Database,
  Sparkles,
  Loader2,
  ArrowDown,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthContext";

const STATUS_KEYS = ["todo", "in_progress", "in_review", "done"] as const;
const COLUMN_PAGE_SIZE = 4;

export default function TasksPage() {
  const { user } = useAuth();
  
  const initialColumnsData: Record<string, ColumnState> = {
    todo: { items: [], page: 1, hasMore: false, total: 0, loadingMore: false },
    in_progress: { items: [], page: 1, hasMore: false, total: 0, loadingMore: false },
    in_review: { items: [], page: 1, hasMore: false, total: 0, loadingMore: false },
    done: { items: [], page: 1, hasMore: false, total: 0, loadingMore: false },
  };

  const [columnsData, setColumnsData] = useState<Record<string, ColumnState>>(initialColumnsData);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");

  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    inReview: 0,
    done: 0,
  });

  // Guard refs per column to prevent rapid sequential fetches or infinite loops
  const fetchingColumnsRef = useRef<Record<string, boolean>>({});
  const lastColumnFetchTimeRef = useRef<Record<string, number>>({});

  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [onlyMyTasks, setOnlyMyTasks] = useState(false);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] = useState("todo");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [blockedModalState, setBlockedModalState] = useState<{
    open: boolean;
    taskTitle?: string;
    taskKey?: string;
    targetStatus?: string;
    blockingTasks: any[];
  }>({
    open: false,
    blockingTasks: [],
  });

  // Flattened tasks across all columns (for list view and counting)
  const allLoadedTasks = useMemo(() => {
    return STATUS_KEYS.flatMap((st) => columnsData[st]?.items || []);
  }, [columnsData]);

  // Debounce search input to avoid spamming queries while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Initial fetch for all 4 columns in parallel
  const fetchInitialAllColumns = useCallback(async () => {
    try {
      setLoading(true);

      const buildParams = (status: string) => {
        const params = new URLSearchParams({
          status,
          page: "1",
          limit: String(COLUMN_PAGE_SIZE),
        });

        if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
        if (typeFilter !== "all") params.set("type", typeFilter);
        if (priorityFilter !== "all") params.set("priority", priorityFilter);
        if (onlyMyTasks && user) {
          params.set("assigneeId", user.id);
        } else if (assigneeFilter !== "all") {
          params.set("assigneeId", assigneeFilter);
        }
        return params;
      };

      const results = await Promise.all(
        STATUS_KEYS.map(async (status) => {
          try {
            const res = await fetch(`/api/tasks?${buildParams(status).toString()}`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            return {
              status,
              items: data.tasks || [],
              page: 1,
              hasMore: Boolean(data.pagination?.hasMore),
              total: data.pagination ? data.pagination.total : (data.tasks?.length || 0),
              stats: data.stats,
            };
          } catch (e) {
            console.error(`Failed to fetch column ${status}:`, e);
            return {
              status,
              items: [],
              page: 1,
              hasMore: false,
              total: 0,
              stats: null,
            };
          }
        })
      );

      const nextColumns: Record<string, ColumnState> = {};
      let latestStats: any = null;

      results.forEach((r) => {
        nextColumns[r.status] = {
          items: r.items,
          page: 1,
          hasMore: r.hasMore,
          total: r.total,
          loadingMore: false,
        };
        if (r.stats) {
          latestStats = r.stats;
        }
      });

      setColumnsData(nextColumns);
      if (latestStats) {
        setStats(latestStats);
      }
    } catch (err) {
      console.error("Failed to load initial column tasks:", err);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, typeFilter, priorityFilter, onlyMyTasks, assigneeFilter, user]);

  // Load more tasks on scroll for a specific column independently
  const loadMoreForColumn = useCallback(
    async (statusKey: string) => {
      const currentCol = columnsData[statusKey];
      if (!currentCol) return;

      // Guard 1: Already fetching or column has no more items or still initially loading
      if (
        fetchingColumnsRef.current[statusKey] ||
        currentCol.loadingMore ||
        !currentCol.hasMore ||
        loading
      ) {
        return;
      }

      // Guard 2: Cooldown check (prevent rapid sequential firing > 600ms)
      const now = Date.now();
      const lastFetch = lastColumnFetchTimeRef.current[statusKey] || 0;
      if (now - lastFetch < 600) {
        return;
      }

      try {
        fetchingColumnsRef.current[statusKey] = true;
        setColumnsData((prev) => ({
          ...prev,
          [statusKey]: {
            ...prev[statusKey],
            loadingMore: true,
          },
        }));

        const nextPage = currentCol.page + 1;
        const params = new URLSearchParams({
          status: statusKey,
          page: String(nextPage),
          limit: String(COLUMN_PAGE_SIZE),
        });

        if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
        if (typeFilter !== "all") params.set("type", typeFilter);
        if (priorityFilter !== "all") params.set("priority", priorityFilter);
        if (onlyMyTasks && user) {
          params.set("assigneeId", user.id);
        } else if (assigneeFilter !== "all") {
          params.set("assigneeId", assigneeFilter);
        }

        const res = await fetch(`/api/tasks?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          const newItems = data.tasks || [];
          const hasMore = Boolean(data.pagination?.hasMore);
          const total = data.pagination ? data.pagination.total : currentCol.total;

          setColumnsData((prev) => {
            const col = prev[statusKey] || currentCol;
            const existingIds = new Set(col.items.map((t: any) => t.id));
            const filteredNew = newItems.filter((t: any) => !existingIds.has(t.id));

            return {
              ...prev,
              [statusKey]: {
                ...col,
                items: [...col.items, ...filteredNew],
                page: nextPage,
                hasMore,
                total,
                loadingMore: false,
              },
            };
          });

          if (data.stats) {
            setStats(data.stats);
          }
        } else {
          setColumnsData((prev) => ({
            ...prev,
            [statusKey]: {
              ...prev[statusKey],
              loadingMore: false,
            },
          }));
        }
      } catch (err) {
        console.error(`Failed to load more for column ${statusKey}:`, err);
        setColumnsData((prev) => ({
          ...prev,
          [statusKey]: {
            ...prev[statusKey],
            loadingMore: false,
          },
        }));
      } finally {
        fetchingColumnsRef.current[statusKey] = false;
        lastColumnFetchTimeRef.current[statusKey] = Date.now();
      }
    },
    [columnsData, loading, debouncedSearch, typeFilter, priorityFilter, onlyMyTasks, assigneeFilter, user]
  );

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.users) {
        setUsers(data.users);
      }
    } catch (err) {
      console.error("Failed to load users:", err);
    }
  };

  // Trigger initial fetch when filters change
  useEffect(() => {
    fetchInitialAllColumns();
  }, [fetchInitialAllColumns]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    // Find old status and task
    let oldStatus: string | null = null;
    let targetTask: any = null;

    for (const key of STATUS_KEYS) {
      const found = columnsData[key]?.items.find((t: any) => t.id === taskId);
      if (found) {
        oldStatus = key;
        targetTask = found;
        break;
      }
    }

    if (!oldStatus || oldStatus === newStatus || !targetTask) return;

    // Check if task is blocked and target status is not 'todo'
    if (newStatus !== "todo" && targetTask.isBlocked && targetTask.blockingTasks?.length > 0) {
      setBlockedModalState({
        open: true,
        taskKey: targetTask.key,
        taskTitle: targetTask.title,
        targetStatus: newStatus,
        blockingTasks: targetTask.blockingTasks,
      });
      return;
    }

    const updatedTask = { ...targetTask, status: newStatus };

    // Optimistically update columnsData
    setColumnsData((prev) => {
      const sourceCol = prev[oldStatus!];
      const targetCol = prev[newStatus];

      return {
        ...prev,
        [oldStatus!]: {
          ...sourceCol,
          items: sourceCol.items.filter((t: any) => t.id !== taskId),
          total: Math.max(0, sourceCol.total - 1),
        },
        [newStatus]: {
          ...targetCol,
          items: [updatedTask, ...targetCol.items],
          total: targetCol.total + 1,
        },
      };
    });

    // Update stats counters
    const mapKey = (k: string) =>
      k === "in_progress" ? "inProgress" : k === "in_review" ? "inReview" : k;
    setStats((s: any) => ({
      ...s,
      [mapKey(oldStatus!)]: Math.max(0, s[mapKey(oldStatus!)] - 1),
      [mapKey(newStatus)]: (s[mapKey(newStatus)] || 0) + 1,
    }));

    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const data = await res.json();
        fetchInitialAllColumns();
        if (data.blockingTasks) {
          setBlockedModalState({
            open: true,
            taskKey: targetTask.key,
            taskTitle: targetTask.title,
            targetStatus: newStatus,
            blockingTasks: data.blockingTasks,
          });
        }
      }
    } catch (err) {
      console.error("Failed to update status:", err);
      fetchInitialAllColumns();
    }
  };

  const handleTaskClick = (task: any) => {
    setSelectedTaskId(task.id);
    setDetailDrawerOpen(true);
  };

  const handleQuickCreate = (statusKey: string) => {
    setCreateDefaultStatus(statusKey);
    setCreateModalOpen(true);
  };

  const handleTaskCreated = (newTask: any) => {
    const statusKey = newTask.status || "todo";
    setColumnsData((prev) => {
      const col = prev[statusKey] || {
        items: [],
        page: 1,
        hasMore: false,
        total: 0,
        loadingMore: false,
      };
      return {
        ...prev,
        [statusKey]: {
          ...col,
          items: [newTask, ...col.items],
          total: col.total + 1,
        },
      };
    });
    setStats((s) => ({
      ...s,
      total: s.total + 1,
      todo: statusKey === "todo" ? s.todo + 1 : s.todo,
      inProgress: statusKey === "in_progress" ? s.inProgress + 1 : s.inProgress,
      inReview: statusKey === "in_review" ? s.inReview + 1 : s.inReview,
      done: statusKey === "done" ? s.done + 1 : s.done,
    }));
  };

  const handleTaskUpdated = (updatedTask: any) => {
    setColumnsData((prev) => {
      let oldStatus: string | null = null;
      for (const st of STATUS_KEYS) {
        if (prev[st]?.items.some((t: any) => t.id === updatedTask.id)) {
          oldStatus = st;
          break;
        }
      }

      const newStatus = updatedTask.status;

      if (oldStatus && oldStatus !== newStatus) {
        const sourceCol = prev[oldStatus];
        const targetCol = prev[newStatus];
        return {
          ...prev,
          [oldStatus]: {
            ...sourceCol,
            items: sourceCol.items.filter((t: any) => t.id !== updatedTask.id),
            total: Math.max(0, sourceCol.total - 1),
          },
          [newStatus]: {
            ...targetCol,
            items: [updatedTask, ...targetCol.items],
            total: targetCol.total + 1,
          },
        };
      } else {
        const targetKey = newStatus || oldStatus || "todo";
        const col = prev[targetKey];
        if (!col) return prev;
        return {
          ...prev,
          [targetKey]: {
            ...col,
            items: col.items.map((t: any) => (t.id === updatedTask.id ? { ...t, ...updatedTask } : t)),
          },
        };
      }
    });
  };

  const handleTaskDeleted = (deletedId: string) => {
    let deletedStatus: string | null = null;
    for (const st of STATUS_KEYS) {
      if (columnsData[st]?.items.some((t: any) => t.id === deletedId)) {
        deletedStatus = st;
        break;
      }
    }
    if (!deletedStatus) return;

    setColumnsData((prev) => {
      const col = prev[deletedStatus!];
      return {
        ...prev,
        [deletedStatus!]: {
          ...col,
          items: col.items.filter((t: any) => t.id !== deletedId),
          total: Math.max(0, col.total - 1),
        },
      };
    });

    const mapKey = (k: string) =>
      k === "in_progress" ? "inProgress" : k === "in_review" ? "inReview" : k;
    setStats((s: any) => ({
      ...s,
      total: Math.max(0, s.total - 1),
      [mapKey(deletedStatus!)]: Math.max(0, s[mapKey(deletedStatus!)] - 1),
    }));
  };

  return (
    <div className="flex flex-col h-screen min-w-0 bg-zinc-50/50 dark:bg-zinc-950/50 overflow-hidden">
      <Header />

      <div className="flex-1 flex flex-col px-3 sm:px-6 py-2.5 sm:py-3 w-full min-h-0 overflow-hidden space-y-2.5">
        {/* Top Control Bar: Row 1 (Title + Live DB + Status Summary + Actions) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400">
              Sprint Board
            </span>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Quản Lý Công Việc
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium ml-1">
              <Database className="h-3 w-3" /> Turso Live
            </span>
          </div>

          {/* Sleek inline status badges */}
          <div className="hidden md:flex items-center gap-1.5 text-xs">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xs">
              <span className="text-zinc-400 uppercase text-[10px] font-semibold">Tổng:</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200">{stats.total}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white dark:bg-zinc-900 border-l-2 border-l-zinc-400 border border-zinc-200 dark:border-zinc-800 shadow-2xs">
              <span className="text-zinc-400 uppercase text-[10px] font-semibold">Chờ làm:</span>
              <span className="font-bold text-zinc-700 dark:text-zinc-300">{stats.todo}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white dark:bg-zinc-900 border-l-2 border-l-blue-500 border border-zinc-200 dark:border-zinc-800 shadow-2xs">
              <span className="text-blue-600 dark:text-blue-400 uppercase text-[10px] font-semibold">Đang làm:</span>
              <span className="font-bold text-blue-600 dark:text-blue-400">{stats.inProgress}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white dark:bg-zinc-900 border-l-2 border-l-purple-500 border border-zinc-200 dark:border-zinc-800 shadow-2xs">
              <span className="text-purple-600 dark:text-purple-400 uppercase text-[10px] font-semibold">Review:</span>
              <span className="font-bold text-purple-600 dark:text-purple-400">{stats.inReview}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white dark:bg-zinc-900 border-l-2 border-l-emerald-500 border border-zinc-200 dark:border-zinc-800 shadow-2xs">
              <span className="text-emerald-600 dark:text-emerald-400 uppercase text-[10px] font-semibold">Xong:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{stats.done}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Switcher: Kanban vs List */}
            <div className="flex items-center p-0.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("kanban")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "kanban"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                <KanbanSquare className="h-3.5 w-3.5" />
                <span>Kanban</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "list"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Danh Sách</span>
              </button>
            </div>

            {/* Create Task Button */}
            <Button
              onClick={() => {
                setCreateDefaultStatus("todo");
                setCreateModalOpen(true);
              }}
              className="h-8 px-3 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tạo Task</span>
            </Button>
          </div>
        </div>

        {/* Filter and Search Bar (Compact toolbar) */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xs shrink-0">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
            {/* Search */}
            <div className="relative w-52 max-w-full">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
              <Input
                placeholder="Tìm mã hoặc từ khóa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-7 text-xs bg-zinc-50 dark:bg-zinc-800/60"
              />
            </div>

            {/* Quick Filter: My Tasks */}
            {user && (
              <Button
                variant={onlyMyTasks ? "default" : "outline"}
                size="sm"
                onClick={() => setOnlyMyTasks(!onlyMyTasks)}
                className={`h-7 px-2.5 text-xs font-medium gap-1.5 ${
                  onlyMyTasks ? "bg-blue-600 text-white" : ""
                }`}
              >
                <Avatar className="h-3.5 w-3.5">
                  <AvatarImage src={user.avatar || undefined} />
                  <AvatarFallback className="text-[8px]">{user.name.slice(0, 1)}</AvatarFallback>
                </Avatar>
                Chỉ của tôi
              </Button>
            )}

            {/* Assignee Filter */}
            {!onlyMyTasks && (
              <Select value={assigneeFilter} onValueChange={(val) => val && setAssigneeFilter(val)}>
                <SelectTrigger className="h-7 text-xs w-40 bg-zinc-50 dark:bg-zinc-800/60">
                  <span className="truncate">
                    {assigneeFilter === "all"
                      ? "Tất cả thành viên"
                      : assigneeFilter === "unassigned"
                      ? "Chưa chỉ định"
                      : users.find((u) => u.id === assigneeFilter)?.name || "Người thực hiện"}
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả thành viên</SelectItem>
                  <SelectItem value="unassigned">Chưa chỉ định</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Type Filter */}
            <Select value={typeFilter} onValueChange={(val) => val && setTypeFilter(val)}>
              <SelectTrigger className="h-7 text-xs w-32 bg-zinc-50 dark:bg-zinc-800/60">
                <span>
                  {typeFilter === "all"
                    ? "Mọi loại task"
                    : TASK_TYPES[typeFilter as keyof typeof TASK_TYPES]?.label || "Loại task"}
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Mọi loại task</SelectItem>
                {Object.entries(TASK_TYPES).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Priority Filter */}
            <Select value={priorityFilter} onValueChange={(val) => val && setPriorityFilter(val)}>
              <SelectTrigger className="h-7 text-xs w-32 bg-zinc-50 dark:bg-zinc-800/60">
                <span>
                  {priorityFilter === "all"
                    ? "Mọi ưu tiên"
                    : TASK_PRIORITIES[priorityFilter as keyof typeof TASK_PRIORITIES]?.label || "Ưu tiên"}
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Mọi ưu tiên</SelectItem>
                {Object.entries(TASK_PRIORITIES).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-zinc-400">
              Đã tải <span className="font-semibold text-zinc-700 dark:text-zinc-200">{allLoadedTasks.length}</span> / {stats.total} task
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchInitialAllColumns}
              className="h-7 w-7 p-0 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              title="Làm mới dữ liệu từ Turso"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Board Content (Fills remaining height) */}
        <div className="flex-1 min-h-0 w-full overflow-hidden">
          {viewMode === "kanban" ? (
            <KanbanBoard
              columnsData={columnsData}
              onTaskClick={handleTaskClick}
              onStatusChange={handleStatusChange}
              onQuickCreate={handleQuickCreate}
              onLoadMoreColumn={loadMoreForColumn}
            />
          ) : (
            <div className="h-full overflow-y-auto custom-scrollbar">
              <ListView
                tasks={allLoadedTasks}
                onTaskClick={handleTaskClick}
                onStatusChange={handleStatusChange}
                onDeleteTask={handleTaskDeleted}
                users={users}
              />
              {/* For List View only: Fallback button when more items exist */}
              {allLoadedTasks.length < stats.total && !loading && (
                <div className="flex justify-center pt-3 pb-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => STATUS_KEYS.forEach((k) => loadMoreForColumn(k))}
                    className="h-8 text-xs text-zinc-600 dark:text-zinc-400 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-blue-500 hover:text-blue-600 transition-colors"
                  >
                    <ArrowDown className="h-3.5 w-3.5 mr-1.5" />
                    Tải thêm công việc ({stats.total - allLoadedTasks.length} task còn lại)
                  </Button>
                </div>
              )}
              {/* For List View only: End of list banner */}
              {allLoadedTasks.length >= stats.total && allLoadedTasks.length > 0 && !loading && (
                <div className="py-6 flex flex-col items-center justify-center text-center animate-in fade-in duration-300">
                  <div className="flex items-center gap-3 w-full max-w-md">
                    <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800" />
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[11px] font-medium text-zinc-600 dark:text-zinc-400 shadow-2xs">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span>🎉 Đã lướt hết danh sách công việc</span>
                    </div>
                    <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                  <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1.5">
                    Đang hiển thị toàn bộ {allLoadedTasks.length} công việc trong Sprint hiện tại.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <CreateTaskDialog
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onTaskCreated={handleTaskCreated}
        users={users}
        allTasks={allLoadedTasks}
        defaultStatus={createDefaultStatus}
      />

      <TaskDetailDrawer
        taskId={selectedTaskId}
        open={detailDrawerOpen}
        onOpenChange={setDetailDrawerOpen}
        onTaskUpdated={handleTaskUpdated}
        onTaskDeleted={handleTaskDeleted}
        users={users}
        allTasks={allLoadedTasks}
        onSelectTask={(id) => setSelectedTaskId(id)}
      />

      <BlockedTaskModal
        open={blockedModalState.open}
        onOpenChange={(open) => setBlockedModalState((prev) => ({ ...prev, open }))}
        taskKey={blockedModalState.taskKey}
        taskTitle={blockedModalState.taskTitle}
        targetStatus={blockedModalState.targetStatus}
        blockingTasks={blockedModalState.blockingTasks}
        onOpenBlockingTask={(blockerId) => {
          setSelectedTaskId(blockerId);
          setDetailDrawerOpen(true);
        }}
      />
    </div>
  );
}
