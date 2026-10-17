import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL || "libsql://komoberi-crm-tiendung14b.aws-ap-northeast-1.turso.io";
const authToken = process.env.TURSO_AUTH_TOKEN || "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTIyNjIzNjIsImlkIjoiMDFhMTQzZmYtNjMwMS03MTk0LWFhMjItYTY0MGM4NDNkMDEzIiwia2lkIjoidGc1eGpzeWtfU0dWNG1XQ2tKMU1CdzJFUnBNTFBmWUowbTFLM0Itc3hnWSIsInJpZCI6Ijc0OTQxZWRmLTZiNzAtNDFkZC1iNzVmLTQyZjhjZDU3ZmI2YiJ9.E8NeEAgL0AaNzUpRG9G5zmGTJt2-xZUHhgSjl2z5jlye9UVQHxtLjAPSUu4PpwywjZGAzJgqabTS0g4ciER5CQ";

export const db = createClient({ url, authToken });

export interface User {
  id: string;
  username: string;
  password_hash?: string;
  name: string;
  email: string | null;
  role: "admin" | "manager" | "member";
  avatar: string | null;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  key: string;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "in_review" | "done";
  priority: "lowest" | "low" | "medium" | "high" | "highest";
  type: "task" | "bug" | "story" | "epic";
  assignee_id: string | null;
  reporter_id: string | null;
  due_date: string | null;
  estimated_hours: number;
  order_index: number;
  created_at: string;
  updated_at: string;
  assignee_name?: string | null;
  assignee_avatar?: string | null;
  assignee_role?: string | null;
  reporter_name?: string | null;
  reporter_avatar?: string | null;
}

export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string | null;
  content: string;
  created_at: string;
  user_name?: string | null;
  user_avatar?: string | null;
  user_role?: string | null;
}
