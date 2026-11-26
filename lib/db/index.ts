import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL || "";
const authToken = process.env.TURSO_AUTH_TOKEN || "";

if (!url && process.env.NODE_ENV !== "test") {
  console.warn("⚠️ TURSO_DATABASE_URL chưa được thiết lập trong biến môi trường.");
}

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

export interface Location {
  id: string;
  name: string;
  original_name?: string | null;
  url?: string | null;
  description?: string | null;
  location_type: string;
  open_hours?: string | null;
  close_hours?: string | null;
  address?: string | null;
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  image_url?: string | null;
  gallery?: string | null; // JSON string
  ticket_price?: string | null;
  contact_phone?: string | null;
  website?: string | null;
  status: "active" | "draft" | "archived";
  rating_avg: number;
  review_count: number;
  created_at: string;
  updated_at: string;
}

export interface LocationReview {
  id: string;
  location_id: string;
  author?: string | null;
  country?: string | null;
  contributions?: string | null;
  group_type?: string | null;
  rating: number;
  date?: string | null;
  title?: string | null;
  content?: string | null;
  created_at: string;
}

export interface SurveyResponseRecord {
  id: string;
  survey_version: string;
  respondent_name: string | null;
  respondent_role: string;
  years_experience: string;
  customer_segment: string | null;
  regions: string; // JSON array string
  payload_json: string; // Full JSON response payload
  user_agent: string | null;
  created_at: string;
}

