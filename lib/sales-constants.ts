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
