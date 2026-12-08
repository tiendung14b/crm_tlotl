export type CustomerType = "b2c" | "b2b";

export type MeetingTypeId = "online" | "offline" | "phone";

export type MeetingStatusId =
  | "scheduled"
  | "completed"
  | "rescheduled"
  | "cancelled";

export type ComplaintSeverityId = "low" | "medium" | "high" | "critical";

export type ComplaintStatusId =
  | "open"
  | "investigating"
  | "waiting_customer"
  | "resolved"
  | "closed";

export type ComplaintCategoryId =
  | "service"
  | "contract"
  | "billing"
  | "delivery"
  | "support"
  | "other";

export type DealStageId =
  | "new"
  | "consulting"
  | "quoted"
  | "negotiating"
  | "won"
  | "lost";

export type CustomerStatusId =
  | "new"
  | "consulting"
  | "booked"
  | "vip"
  | "inactive";

export type SalesActivityType =
  | "note"
  | "call"
  | "zalo"
  | "email"
  | "meeting"
  | "stage_change";

export interface DealStageMeta {
  id: DealStageId;
  title: string;
  shortTitle: string;
  probability: number;
  badgeClass: string;
  dotClass: string;
  headerBg: string;
}

export const DEAL_STAGES: DealStageMeta[] = [
  {
    id: "new",
    title: "Mới tiếp cận",
    shortTitle: "Mới tiếp cận",
    probability: 10,
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    dotClass: "bg-slate-400",
    headerBg: "border-t-slate-400",
  },
  {
    id: "consulting",
    title: "Tư vấn nhu cầu",
    shortTitle: "Tư vấn",
    probability: 25,
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    dotClass: "bg-blue-500",
    headerBg: "border-t-blue-500",
  },
  {
    id: "quoted",
    title: "Đã gửi báo giá",
    shortTitle: "Báo giá",
    probability: 50,
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    dotClass: "bg-amber-500",
    headerBg: "border-t-amber-500",
  },
  {
    id: "negotiating",
    title: "Thương lượng / Cọc",
    shortTitle: "Thương lượng",
    probability: 80,
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
    dotClass: "bg-purple-500",
    headerBg: "border-t-purple-500",
  },
  {
    id: "won",
    title: "Chốt Won",
    shortTitle: "Won",
    probability: 100,
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    dotClass: "bg-emerald-500",
    headerBg: "border-t-emerald-500",
  },
  {
    id: "lost",
    title: "Thất bại (Lost)",
    shortTitle: "Lost",
    probability: 0,
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    dotClass: "bg-rose-500",
    headerBg: "border-t-rose-500",
  },
];

export const DEAL_STAGE_MAP: Record<DealStageId, DealStageMeta> = DEAL_STAGES.reduce(
  (acc, stage) => {
    acc[stage.id] = stage;
    return acc;
  },
  {} as Record<DealStageId, DealStageMeta>
);

export const CUSTOMER_STATUSES: Array<{
  id: CustomerStatusId;
  label: string;
  badgeClass: string;
  dotClass: string;
}> = [
  {
    id: "new",
    label: "Khách mới",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    dotClass: "bg-slate-400",
  },
  {
    id: "consulting",
    label: "Đang tư vấn",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    dotClass: "bg-blue-500",
  },
  {
    id: "booked",
    label: "Đã đặt tour",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    dotClass: "bg-emerald-500",
  },
  {
    id: "vip",
    label: "Khách VIP",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    id: "inactive",
    label: "Ngừng tương tác",
    badgeClass: "bg-zinc-100 text-zinc-500 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700",
    dotClass: "bg-zinc-400",
  },
];

export const CUSTOMER_STATUS_MAP = CUSTOMER_STATUSES.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<CustomerStatusId, (typeof CUSTOMER_STATUSES)[number]>
);

export const CUSTOMER_SOURCES = [
  "Facebook",
  "Zalo",
  "Website",
  "Giới thiệu",
  "Hotline",
  "Khác",
] as const;

export const B2B_CUSTOMER_SOURCES = [
  "Đối tác giới thiệu",
  "Sự kiện / Hội thảo",
  "Cold Email / Call",
  "Website",
  "LinkedIn",
  "Zalo",
  "Facebook",
  "Khác",
] as const;

export const B2B_INDUSTRIES = [
  "Công nghệ / Phần mềm",
  "Tài chính / Ngân hàng",
  "Bất động sản / Xây dựng",
  "Sản xuất / Thương mại",
  "Du lịch / Khách sạn",
  "Giáo dục / Đào tạo",
  "Y tế / Dược phẩm",
  "Truyền thông / Agency",
  "Khác",
] as const;

export const B2B_COMPANY_SIZES = [
  "1 - 20 nhân sự",
  "21 - 50 nhân sự",
  "51 - 200 nhân sự",
  "201 - 500 nhân sự",
  "500+ nhân sự",
] as const;

export const DOCUMENT_CATEGORIES = [
  "Hợp đồng",
  "Thư mời",
  "Báo giá",
  "Hồ sơ năng lực",
  "Phụ lục",
  "Biên bản họp",
  "Hóa đơn / Thanh toán",
  "Khác",
] as const;

export const MEETING_TYPES: Array<{ id: MeetingTypeId; label: string }> = [
  { id: "online", label: "Trực tuyến (Meet/Zoom)" },
  { id: "offline", label: "Gặp trực tiếp" },
  { id: "phone", label: "Gọi điện" },
];

export const MEETING_TYPE_MAP = MEETING_TYPES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<MeetingTypeId, (typeof MEETING_TYPES)[number]>
);

export const MEETING_STATUSES: Array<{
  id: MeetingStatusId;
  label: string;
  badgeClass: string;
}> = [
  {
    id: "scheduled",
    label: "Đã lên lịch",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
  },
  {
    id: "completed",
    label: "Đã hoàn thành",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  {
    id: "rescheduled",
    label: "Dời lịch",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  {
    id: "cancelled",
    label: "Đã hủy",
    badgeClass:
      "bg-zinc-100 text-zinc-500 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700",
  },
];

export const MEETING_STATUS_MAP = MEETING_STATUSES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<MeetingStatusId, (typeof MEETING_STATUSES)[number]>
);

export const COMPLAINT_CATEGORIES: Array<{
  id: ComplaintCategoryId;
  label: string;
}> = [
  { id: "service", label: "Chất lượng dịch vụ" },
  { id: "contract", label: "Hợp đồng / Điều khoản" },
  { id: "billing", label: "Thanh toán / Hóa đơn" },
  { id: "delivery", label: "Tiến độ / Triển khai" },
  { id: "support", label: "Hỗ trợ / Phản hồi" },
  { id: "other", label: "Khác" },
];

export const COMPLAINT_CATEGORY_MAP = COMPLAINT_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ComplaintCategoryId, (typeof COMPLAINT_CATEGORIES)[number]>
);

export const COMPLAINT_SEVERITIES: Array<{
  id: ComplaintSeverityId;
  label: string;
  badgeClass: string;
}> = [
  {
    id: "low",
    label: "Thấp",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
  {
    id: "medium",
    label: "Trung bình",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  {
    id: "high",
    label: "Cao",
    badgeClass:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800",
  },
  {
    id: "critical",
    label: "Khẩn cấp",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
  },
];

export const COMPLAINT_SEVERITY_MAP = COMPLAINT_SEVERITIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ComplaintSeverityId, (typeof COMPLAINT_SEVERITIES)[number]>
);

export const COMPLAINT_STATUSES: Array<{
  id: ComplaintStatusId;
  label: string;
  badgeClass: string;
}> = [
  {
    id: "open",
    label: "Mới tiếp nhận",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
  },
  {
    id: "investigating",
    label: "Đang xử lý",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
  },
  {
    id: "waiting_customer",
    label: "Chờ phản hồi KH",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  {
    id: "resolved",
    label: "Đã giải quyết",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  {
    id: "closed",
    label: "Đã đóng",
    badgeClass:
      "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700",
  },
];

export const COMPLAINT_STATUS_MAP = COMPLAINT_STATUSES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ComplaintStatusId, (typeof COMPLAINT_STATUSES)[number]>
);

export const COMPLAINT_CHANNELS = [
  { id: "email", label: "Email" },
  { id: "phone", label: "Điện thoại / Hotline" },
  { id: "zalo", label: "Zalo" },
  { id: "meeting", label: "Trong cuộc họp" },
  { id: "other", label: "Khác" },
] as const;

export const TRAVEL_DESTINATIONS = [
  "Hà Nội",
  "Quảng Ninh - Hạ Long",
  "Ninh Bình",
  "Cát Bà",
  "Sapa",
  "Đà Nẵng",
  "Phú Quốc",
  "Khác",
] as const;

export const TRAVEL_PREFERENCE_SUGGESTIONS = [
  "Gia đình",
  "Cặp đôi",
  "Nhóm bạn",
  "Du thuyền Hạ Long",
  "City Tour Hà Nội",
  "Nghỉ dưỡng 5 sao",
  "Ẩm thực địa phương",
  "Check-in",
] as const;

export const ACTIVITY_TYPES: Array<{
  id: Exclude<SalesActivityType, "stage_change">;
  label: string;
}> = [
  { id: "note", label: "Ghi chú" },
  { id: "call", label: "Cuộc gọi" },
  { id: "zalo", label: "Zalo / Tin nhắn" },
  { id: "email", label: "Email" },
  { id: "meeting", label: "Gặp mặt" },
];

export function isValidDealStage(val: string): val is DealStageId {
  return val in DEAL_STAGE_MAP;
}

export function isValidCustomerStatus(val: string): val is CustomerStatusId {
  return val in CUSTOMER_STATUS_MAP;
}

export function formatVND(amount: number | null | undefined): string {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatShortVND(amount: number | null | undefined): string {
  const num = Number(amount || 0);
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(2).replace(/\.00$/, "")} Tỷ`;
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")} Tr`;
  }
  if (num >= 1_000) {
    return `${Math.round(num / 1_000)}k`;
  }
  return `${num}đ`;
}

export function getDaysSince(isoDate: string | null | undefined): number {
  if (!isoDate) return 0;
  const parsed = new Date(isoDate.includes("T") ? isoDate : isoDate.replace(" ", "T") + "Z");
  if (Number.isNaN(parsed.getTime())) return 0;
  const diffMs = Date.now() - parsed.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function formatDateVi(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsed);
}

export function formatDateTimeVi(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const normalized = dateStr.includes("T") || dateStr.endsWith("Z")
    ? dateStr
    : dateStr.replace(" ", "T") + "Z";
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function formatRelativeInteraction(dateStr: string | null | undefined): string {
  if (!dateStr) return "Chưa tương tác";
  const days = getDaysSince(dateStr);
  if (days === 0) return "Hôm nay";
  if (days === 1) return "Hôm qua";
  return `${days} ngày trước`;
}

/**
 * Validates and normalizes user-supplied URLs, allowing only http and https protocols.
 */
export function sanitizeSafeUrl(raw: string | null | undefined): string | null {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return null;

  const candidate =
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function parseJsonArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function getCustomerDisplayName(c: {
  customer_type?: string | null;
  company_name?: string | null;
  full_name?: string | null;
}): string {
  if (c.customer_type === "b2b" && c.company_name) {
    return c.company_name;
  }
  return c.full_name || c.company_name || "Khách hàng";
}
