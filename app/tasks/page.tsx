"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";
import { ListView } from "@/components/tasks/ListView";
import { CreateTaskDialog } from "@/components/tasks/CreateTaskDialog";
import { TaskDetailDrawer } from "@/components/tasks/TaskDetailDrawer";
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
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthContext";

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");

  // Filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [onlyMyTasks, setOnlyMyTasks] = useState(false);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] = useState("todo");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/tasks");
      const data = await res.json();
      if (data.tasks) {
        setTasks(data.tasks);
      }
    } catch (err) {
      console.error("Failed to load tasks:", err);
    } finally {
      setLoading(false);
    }
  };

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

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, []);

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (err) {
      console.error("Failed to update status:", err);
      fetchTasks();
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
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleTaskUpdated = (updatedTask: any) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === updatedTask.id ? { ...t, ...updatedTask } : t))
    );
  };

  const handleTaskDeleted = (deletedId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== deletedId));
  };

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(q);
        const matchesKey = t.key.toLowerCase().includes(q);
        const matchesDesc = (t.description || "").toLowerCase().includes(q);
        if (!matchesTitle && !matchesKey && !matchesDesc) return false;
      }

      if (typeFilter !== "all" && t.type !== typeFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;

      if (onlyMyTasks && user) {
        if (t.assignee_id !== user.id) return false;
      } else if (assigneeFilter !== "all") {
        if (assigneeFilter === "unassigned") {
          if (t.assignee_id) return false;
        } else if (t.assignee_id !== assigneeFilter) {
          return false;
        }
      }

      return true;
    });
  }, [tasks, search, typeFilter, priorityFilter, assigneeFilter, onlyMyTasks, user]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === "todo").length,
      inProgress: tasks.filter((t) => t.status === "in_progress").length,
      inReview: tasks.filter((t) => t.status === "in_review").length,
      done: tasks.filter((t) => t.status === "done").length,
    };
  }, [tasks]);

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-screen bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />

      <div className="flex-1 p-6 md:p-8 max-w-[1550px] w-full mx-auto space-y-6">
        {/* Page Top Title & Jira Project Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400">
                Jira Sprint Board
              </span>
              <span className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                <Database className="h-3 w-3" /> Turso LibSQL Live
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Quản Lý Công Việc & Nhiệm Vụ (Tasks)
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Không gian quản lý tiến độ chuẩn Jira với chế độ Kanban kéo thả và bảng danh sách chi tiết.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* View Switcher: Kanban vs List */}
            <div className="flex items-center p-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("kanban")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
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
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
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
              className="h-9 px-3.5 text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold gap-1.5 shadow-xs"
            >
              <Plus className="h-4 w-4" />
              <span>Tạo Công Việc</span>
            </Button>
          </div>
        </div>

        {/* Sprint Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xs">
            <p className="text-[11px] font-medium text-zinc-500 uppercase">Tổng cộng</p>
            <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{stats.total}</p>
          </div>
          <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xs border-l-4 border-l-zinc-400">
            <p className="text-[11px] font-medium text-zinc-500 uppercase">Chờ làm</p>
            <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">{stats.todo}</p>
          </div>
          <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xs border-l-4 border-l-blue-500">
            <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 uppercase">Đang thực hiện</p>
            <p className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-0.5">{stats.inProgress}</p>
          </div>
          <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xs border-l-4 border-l-purple-500">
            <p className="text-[11px] font-medium text-purple-600 dark:text-purple-400 uppercase">Đang review</p>
            <p className="text-xl font-bold text-purple-600 dark:text-purple-400 mt-0.5">{stats.inReview}</p>
          </div>
          <div className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-xl shadow-2xs border-l-4 border-l-emerald-500">
            <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 uppercase">Hoàn thành</p>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{stats.done}</p>
          </div>
        </div>

        {/* Filter and Search Bar (Jira standard controls) */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xs">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
            {/* Search */}
            <div className="relative w-64 max-w-full">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
              <Input
                placeholder="Tìm mã (KOMO-1) hoặc từ khóa..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-8 text-xs bg-zinc-50 dark:bg-zinc-800/60"
              />
            </div>

            {/* Quick Filter: My Tasks */}
            {user && (
              <Button
                variant={onlyMyTasks ? "default" : "outline"}
                size="sm"
                onClick={() => setOnlyMyTasks(!onlyMyTasks)}
                className={`h-8 text-xs font-medium gap-1.5 ${
                  onlyMyTasks ? "bg-blue-600 text-white" : ""
                }`}
              >
                <Avatar className="h-4 w-4">
                  <AvatarImage src={user.avatar || undefined} />
                  <AvatarFallback className="text-[8px]">{user.name.slice(0, 1)}</AvatarFallback>
                </Avatar>
                Chỉ của tôi
              </Button>
            )}

            {/* Assignee Filter */}
            {!onlyMyTasks && (
              <Select value={assigneeFilter} onValueChange={(val) => val && setAssigneeFilter(val)}>
                <SelectTrigger className="h-8 text-xs w-44 bg-zinc-50 dark:bg-zinc-800/60">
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
              <SelectTrigger className="h-8 text-xs w-36 bg-zinc-50 dark:bg-zinc-800/60">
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
              <SelectTrigger className="h-8 text-xs w-36 bg-zinc-50 dark:bg-zinc-800/60">
                <span>
                  {priorityFilter === "all"
                    ? "Mọi độ ưu tiên"
                    : TASK_PRIORITIES[priorityFilter as keyof typeof TASK_PRIORITIES]?.label || "Độ ưu tiên"}
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Mọi độ ưu tiên</SelectItem>
                {Object.entries(TASK_PRIORITIES).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">
              Hiển thị <span className="font-semibold text-zinc-700 dark:text-zinc-200">{filteredTasks.length}</span> / {tasks.length} task
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchTasks}
              className="h-8 w-8 p-0 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              title="Làm mới dữ liệu từ Turso"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Board Content */}
        {viewMode === "kanban" ? (
          <KanbanBoard
            tasks={filteredTasks}
            onTaskClick={handleTaskClick}
            onStatusChange={handleStatusChange}
            onQuickCreate={handleQuickCreate}
          />
        ) : (
          <ListView
            tasks={filteredTasks}
            onTaskClick={handleTaskClick}
            onStatusChange={handleStatusChange}
            onDeleteTask={handleTaskDeleted}
            users={users}
          />
        )}
      </div>

      {/* Dialogs */}
      <CreateTaskDialog
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onTaskCreated={handleTaskCreated}
        users={users}
        defaultStatus={createDefaultStatus}
      />

      <TaskDetailDrawer
        taskId={selectedTaskId}
        open={detailDrawerOpen}
        onOpenChange={setDetailDrawerOpen}
        onTaskUpdated={handleTaskUpdated}
        onTaskDeleted={handleTaskDeleted}
        users={users}
      />
    </div>
  );
}
