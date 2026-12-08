import type {
  CustomerComplaintRecord,
  CustomerCustomField,
  CustomerDocumentLink,
  CustomerRecord,
} from "./db";
import { parseJsonArray, sanitizeSafeUrl } from "./sales-constants";

/**
 * Validates and normalizes an array of dynamic document links (e.g. contracts, invitations).
 * Rejects entries with missing label/url or unsafe URL schemes.
 */
export function sanitizeDocumentLinks(
  input: unknown
): { items: CustomerDocumentLink[]; error?: string } {
  if (!Array.isArray(input)) {
    return { items: [] };
  }

  const items: CustomerDocumentLink[] = [];
  const nowIso = new Date().toISOString();

  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const rec = raw as Record<string, unknown>;
    const label = String(rec.label || "").trim();
    const rawUrl = String(rec.url || "").trim();
    const category = String(rec.category || "Khác").trim() || "Khác";
    const note = rec.note ? String(rec.note).trim() : undefined;

    if (!label && !rawUrl) continue;
    if (!label) {
      return { items: [], error: "Mỗi tài liệu / đường dẫn cần có tên hiển thị." };
    }
    const safeUrl = sanitizeSafeUrl(rawUrl);
    if (!safeUrl) {
      return {
        items: [],
        error: `URL của "${label}" không hợp lệ (chỉ chấp nhận http/https).`,
      };
    }

    items.push({
      id:
        String(rec.id || "").trim() ||
        `doc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      label,
      category,
      url: safeUrl,
      ...(note ? { note } : {}),
      created_at: String(rec.created_at || "").trim() || nowIso,
    });
  }

  return { items };
}

/**
 * Validates and normalizes dynamic custom key-value fields on a customer record.
 */
export function sanitizeCustomFields(
  input: unknown
): { items: CustomerCustomField[]; error?: string } {
  if (!Array.isArray(input)) {
    return { items: [] };
  }

  const items: CustomerCustomField[] = [];
  const allowedTypes = new Set(["text", "url", "date"]);

  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const rec = raw as Record<string, unknown>;
    const key = String(rec.key || "").trim();
    const rawValue = String(rec.value || "").trim();
    const rawType = String(rec.type || "text").trim();
    const fieldType = (allowedTypes.has(rawType) ? rawType : "text") as
      | "text"
      | "url"
      | "date";

    if (!key && !rawValue) continue;
    if (!key) {
      return { items: [], error: "Mỗi trường dữ liệu động cần có tên trường." };
    }

    let finalValue = rawValue;
    if (fieldType === "url" && rawValue) {
      const safeUrl = sanitizeSafeUrl(rawValue);
      if (!safeUrl) {
        return {
          items: [],
          error: `Giá trị URL của trường "${key}" không hợp lệ.`,
        };
      }
      finalValue = safeUrl;
    }

    items.push({
      id:
        String(rec.id || "").trim() ||
        `cf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      key,
      value: finalValue,
      type: fieldType,
    });
  }

  return { items };
}

/**
 * Maps a raw SQLite/Turso customer row to a typed CustomerRecord with parsed JSON fields.
 */
export function normalizeCustomerRow(
  row: Record<string, unknown>
): CustomerRecord {
  const customerType = row.customer_type === "b2b" ? "b2b" : "b2c";
  const documents = parseJsonArray<CustomerDocumentLink>(
    row.documents ?? row.documents_json
  );
  const customFields = parseJsonArray<CustomerCustomField>(
    row.custom_fields ?? row.custom_fields_json
  );

  return {
    id: String(row.id),
    code: String(row.code),
    customer_type: customerType,
    full_name: String(row.full_name || row.company_name || ""),
    company_name: row.company_name ? String(row.company_name) : null,
    representative_name: row.representative_name
      ? String(row.representative_name)
      : null,
    representative_title: row.representative_title
      ? String(row.representative_title)
      : null,
    tax_code: row.tax_code ? String(row.tax_code) : null,
    industry: row.industry ? String(row.industry) : null,
    company_size: row.company_size ? String(row.company_size) : null,
    website: row.website ? String(row.website) : null,
    phone: String(row.phone || ""),
    email: row.email ? String(row.email) : null,
    city: row.city ? String(row.city) : null,
    address: row.address ? String(row.address) : null,
    source: String(row.source || "Khác"),
    status: (String(row.status || "new") as CustomerRecord["status"]),
    travel_preferences: String(row.travel_preferences || ""),
    notes: String(row.notes || ""),
    documents,
    custom_fields: customFields,
    owner_id: row.owner_id ? String(row.owner_id) : null,
    last_interaction_at: String(row.last_interaction_at || ""),
    created_at: String(row.created_at || ""),
    updated_at: String(row.updated_at || ""),
    owner_name: row.owner_name ? String(row.owner_name) : null,
    owner_avatar: row.owner_avatar ? String(row.owner_avatar) : null,
    deals_count: Number(row.deals_count || 0),
    open_deals_count: Number(row.open_deals_count || 0),
    total_won_value: Number(row.total_won_value || 0),
    total_pipeline_value: Number(row.total_pipeline_value || 0),
    meetings_count: Number(row.meetings_count || 0),
    open_complaints_count: Number(row.open_complaints_count || 0),
    open_tasks_count: Number(row.open_tasks_count || 0),
  };
}

/**
 * Maps a raw SQLite/Turso complaint row to CustomerComplaintRecord with parsed evidence links.
 */
export function normalizeComplaintRow(
  row: Record<string, unknown>
): CustomerComplaintRecord {
  const evidenceUrls = parseJsonArray<CustomerDocumentLink>(
    row.evidence_urls ?? row.evidence_urls_json
  );

  return {
    id: String(row.id),
    code: String(row.code),
    customer_id: String(row.customer_id),
    deal_id: row.deal_id ? String(row.deal_id) : null,
    title: String(row.title || ""),
    description: row.description ? String(row.description) : null,
    category: String(row.category || "service"),
    severity: (String(row.severity || "medium") as CustomerComplaintRecord["severity"]),
    status: (String(row.status || "open") as CustomerComplaintRecord["status"]),
    assignee_id: row.assignee_id ? String(row.assignee_id) : null,
    reported_by: row.reported_by ? String(row.reported_by) : null,
    channel: String(row.channel || "email"),
    due_date: row.due_date ? String(row.due_date) : null,
    resolution: row.resolution ? String(row.resolution) : null,
    evidence_urls: evidenceUrls,
    resolved_at: row.resolved_at ? String(row.resolved_at) : null,
    created_by: row.created_by ? String(row.created_by) : null,
    created_at: String(row.created_at || ""),
    updated_at: String(row.updated_at || ""),
    assignee_name: row.assignee_name ? String(row.assignee_name) : null,
    assignee_avatar: row.assignee_avatar ? String(row.assignee_avatar) : null,
    deal_title: row.deal_title ? String(row.deal_title) : null,
    deal_code: row.deal_code ? String(row.deal_code) : null,
  };
}
