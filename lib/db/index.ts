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
  customer_id?: string | null;
  due_date: string | null;
  estimated_hours: number;
  order_index: number;
  images?: string[];
  created_at: string;
  updated_at: string;
  assignee_name?: string | null;
  assignee_avatar?: string | null;
  assignee_role?: string | null;
  reporter_name?: string | null;
  reporter_avatar?: string | null;
  customer_code?: string | null;
  customer_name?: string | null;
  customer_type?: "b2c" | "b2b" | null;
  company_name?: string | null;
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

export interface SalesOwner {
  id: string;
  name: string;
  avatar: string | null;
  role: string;
}

export interface CustomerDocumentLink {
  id: string;
  label: string;
  category: string;
  url: string;
  note?: string;
  created_at?: string;
}

export interface CustomerCustomField {
  id: string;
  key: string;
  value: string;
  type: "text" | "url" | "date";
}

export interface CustomerRecord {
  id: string;
  code: string;
  customer_type: "b2c" | "b2b";
  full_name: string;
  company_name: string | null;
  representative_name: string | null;
  representative_title: string | null;
  tax_code: string | null;
  industry: string | null;
  company_size: string | null;
  website: string | null;
  phone: string;
  email: string | null;
  city: string | null;
  address: string | null;
  source: string;
  status: "new" | "consulting" | "booked" | "vip" | "inactive";
  travel_preferences: string;
  notes: string;
  documents: CustomerDocumentLink[];
  custom_fields: CustomerCustomField[];
  documents_json?: string;
  custom_fields_json?: string;
  owner_id: string | null;
  last_interaction_at: string;
  created_at: string;
  updated_at: string;
  owner_name?: string | null;
  owner_avatar?: string | null;
  deals_count?: number;
  open_deals_count?: number;
  total_won_value?: number;
  total_pipeline_value?: number;
  meetings_count?: number;
  open_complaints_count?: number;
  open_tasks_count?: number;
}

export interface CustomerMeetingRecord {
  id: string;
  customer_id: string;
  deal_id: string | null;
  title: string;
  meeting_type: "online" | "offline" | "phone";
  scheduled_at: string;
  duration_minutes: number;
  location: string | null;
  meeting_url: string | null;
  attendees: string | null;
  agenda: string | null;
  summary: string | null;
  next_steps: string | null;
  status: "scheduled" | "completed" | "cancelled" | "rescheduled";
  owner_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  owner_name?: string | null;
  owner_avatar?: string | null;
  deal_title?: string | null;
  deal_code?: string | null;
}

export interface CustomerComplaintRecord {
  id: string;
  code: string;
  customer_id: string;
  deal_id: string | null;
  title: string;
  description: string | null;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "investigating" | "waiting_customer" | "resolved" | "closed";
  assignee_id: string | null;
  reported_by: string | null;
  channel: string;
  due_date: string | null;
  resolution: string | null;
  evidence_urls: CustomerDocumentLink[];
  resolved_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  assignee_name?: string | null;
  assignee_avatar?: string | null;
  deal_title?: string | null;
  deal_code?: string | null;
}

export interface DealRecord {
  id: string;
  code: string;
  title: string;
  customer_id: string | null;
  stage: "new" | "consulting" | "quoted" | "negotiating" | "won" | "lost";
  probability: number;
  value_vnd: number;
  destination: string;
  travel_date: string | null;
  pax_count: number;
  expected_close_date: string | null;
  owner_id: string | null;
  notes: string;
  lost_reason: string;
  order_index: number;
  last_interaction_at: string;
  created_at: string;
  updated_at: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_email?: string | null;
  customer_code?: string | null;
  customer_type?: "b2c" | "b2b" | null;
  company_name?: string | null;
  owner_name?: string | null;
  owner_avatar?: string | null;
}

export interface SalesActivityRecord {
  id: string;
  customer_id: string | null;
  deal_id: string | null;
  user_id: string | null;
  activity_type: "note" | "call" | "zalo" | "email" | "meeting" | "stage_change";
  title: string;
  content: string;
  created_at: string;
  user_name?: string | null;
  user_avatar?: string | null;
  deal_title?: string | null;
  deal_code?: string | null;
}

export interface DealTaskRecord {
  id: string;
  deal_id: string;
  title: string;
  due_date: string | null;
  completed: number;
  created_at: string;
}


