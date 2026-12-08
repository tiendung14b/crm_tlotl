"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Loader2,
  UserPlus,
  Building2,
  Sparkles,
  Plus,
  Trash2,
  FileText,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  CustomerCustomField,
  CustomerDocumentLink,
  CustomerRecord,
  SalesOwner,
} from "@/lib/db";
import {
  B2B_COMPANY_SIZES,
  B2B_CUSTOMER_SOURCES,
  B2B_INDUSTRIES,
  CUSTOMER_SOURCES,
  CUSTOMER_STATUSES,
  CustomerType,
  DOCUMENT_CATEGORIES,
  TRAVEL_PREFERENCE_SUGGESTIONS,
} from "@/lib/sales-constants";

interface CustomerFormModalProps {
  open: boolean;
  onClose: () => void;
  customer?: CustomerRecord | null;
  owners: SalesOwner[];
  defaultCustomerType?: CustomerType;
  onSaved: (customer: CustomerRecord) => void;
}

export function CustomerFormModal({
  open,
  onClose,
  customer,
  owners,
  defaultCustomerType = "b2c",
  onSaved,
}: CustomerFormModalProps) {
  const isEdit = Boolean(customer);

  const [customerType, setCustomerType] =
    useState<CustomerType>(defaultCustomerType);
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [representativeName, setRepresentativeName] = useState("");
  const [representativeTitle, setRepresentativeTitle] = useState("");
  const [taxCode, setTaxCode] = useState("");
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [website, setWebsite] = useState("");

  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [source, setSource] = useState<string>("Facebook");
  const [status, setStatus] = useState<string>("new");
  const [ownerId, setOwnerId] = useState<string>("");
  const [travelPreferences, setTravelPreferences] = useState("");
  const [notes, setNotes] = useState("");
  const [documents, setDocuments] = useState<CustomerDocumentLink[]>([]);
  const [customFields, setCustomFields] = useState<CustomerCustomField[]>([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (customer) {
      const cType: CustomerType =
        customer.customer_type === "b2b" ? "b2b" : "b2c";
      setCustomerType(cType);
      setFullName(customer.full_name || "");
      setCompanyName(customer.company_name || "");
      setRepresentativeName(customer.representative_name || "");
      setRepresentativeTitle(customer.representative_title || "");
      setTaxCode(customer.tax_code || "");
      setIndustry(customer.industry || "");
      setCompanySize(customer.company_size || "");
      setWebsite(customer.website || "");
      setPhone(customer.phone || "");
      setEmail(customer.email || "");
      setCity(customer.city || "");
      setAddress(customer.address || "");
      setSource(
        customer.source ||
          (cType === "b2b" ? "Đối tác giới thiệu" : "Facebook")
      );
      setStatus(customer.status || "new");
      setOwnerId(customer.owner_id || "");
      setTravelPreferences(customer.travel_preferences || "");
      setNotes(customer.notes || "");
      setDocuments(customer.documents || []);
      setCustomFields(customer.custom_fields || []);
    } else {
      setCustomerType(defaultCustomerType);
      setFullName("");
      setCompanyName("");
      setRepresentativeName("");
      setRepresentativeTitle("");
      setTaxCode("");
      setIndustry("");
      setCompanySize("");
      setWebsite("");
      setPhone("");
      setEmail("");
      setCity("Hà Nội");
      setAddress("");
      setSource(
        defaultCustomerType === "b2b" ? "Đối tác giới thiệu" : "Facebook"
      );
      setStatus("new");
      setOwnerId(owners[0]?.id || "");
      setTravelPreferences("");
      setNotes("");
      setDocuments([]);
      setCustomFields([]);
    }
  }, [open, customer, owners, defaultCustomerType]);

  if (!open) return null;

  const isB2B = customerType === "b2b";

  const handleSwitchType = (nextType: CustomerType) => {
    setCustomerType(nextType);
    if (!isEdit) {
      setSource(nextType === "b2b" ? "Đối tác giới thiệu" : "Facebook");
    }
  };

  const togglePreferenceTag = (tag: string) => {
    const current = travelPreferences
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (current.includes(tag)) {
      setTravelPreferences(current.filter((item) => item !== tag).join(", "));
    } else {
      setTravelPreferences([...current, tag].join(", "));
    }
  };

  const addDocumentRow = (category = "Hợp đồng", label = "") => {
    setDocuments((prev) => [
      ...prev,
      {
        id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        category,
        label,
        url: "",
        note: "",
      },
    ]);
  };

  const updateDocumentRow = (
    idx: number,
    patch: Partial<CustomerDocumentLink>
  ) => {
    setDocuments((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, ...patch } : d))
    );
  };

  const removeDocumentRow = (idx: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== idx));
  };

  const addCustomFieldRow = () => {
    setCustomFields((prev) => [
      ...prev,
      {
        id: `cf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        key: "",
        type: "text",
        value: "",
      },
    ]);
  };

  const updateCustomFieldRow = (
    idx: number,
    patch: Partial<CustomerCustomField>
  ) => {
    setCustomFields((prev) =>
      prev.map((f, i) => (i === idx ? { ...f, ...patch } : f))
    );
  };

  const removeCustomFieldRow = (idx: number) => {
    setCustomFields((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isB2B) {
      if (!companyName.trim() || !representativeName.trim() || !phone.trim()) {
        setError(
          "Vui lòng nhập Tên công ty, Tên người đại diện và Số điện thoại."
        );
        return;
      }
    } else if (!fullName.trim() || !phone.trim()) {
      setError("Vui lòng nhập Họ và tên và Số điện thoại.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        customer_type: customerType,
        full_name: isB2B ? companyName.trim() : fullName.trim(),
        company_name: companyName.trim() || null,
        representative_name: representativeName.trim() || null,
        representative_title: representativeTitle.trim() || null,
        tax_code: taxCode.trim() || null,
        industry: industry.trim() || null,
        company_size: companySize.trim() || null,
        website: website.trim() || null,
        phone: phone.trim(),
        email: email.trim() || null,
        city: city.trim() || null,
        address: address.trim() || null,
        source,
        status,
        owner_id: ownerId || null,
        travel_preferences: travelPreferences.trim(),
        notes: notes.trim(),
        documents: documents.filter((d) => d.label.trim() || d.url.trim()),
        custom_fields: customFields.filter(
          (f) => f.key.trim() || f.value.trim()
        ),
      };

      const url = isEdit ? `/api/customers/${customer!.id}` : "/api/customers";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Có lỗi xảy ra khi lưu thông tin.");
        return;
      }

      onSaved(data.customer);
      onClose();
    } catch (err) {
      console.error(err);
      setError("Không thể kết nối đến máy chủ.");
    } finally {
      setSaving(false);
    }
  };

  const selectedTags = travelPreferences
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const sourceList = isB2B ? B2B_CUSTOMER_SOURCES : CUSTOMER_SOURCES;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => !saving && onClose()}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-[210] w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div
              className={`size-9 rounded-xl flex items-center justify-center ${
                isB2B
                  ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400"
                  : "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400"
              }`}
            >
              {isB2B ? (
                <Building2 className="size-4" />
              ) : (
                <UserPlus className="size-4" />
              )}
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                {isEdit
                  ? `Chỉnh sửa khách hàng ${customer?.code || ""}`
                  : isB2B
                    ? "Thêm khách hàng B2B (Doanh nghiệp)"
                    : "Thêm khách hàng B2C mới"}
              </h2>
              <p className="text-xs text-zinc-500">
                {isB2B
                  ? "Hồ sơ đối tác doanh nghiệp, người đại diện, hợp đồng & tài liệu động"
                  : "Thông tin khách du lịch cá nhân / gia đình / nhóm nhỏ"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => !saving && onClose()}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          {/* Customer Type Segmented Control */}
          <div className="flex items-center gap-2 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 w-fit">
            <button
              type="button"
              onClick={() => handleSwitchType("b2b")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isB2B
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900"
              }`}
            >
              <Building2 className="size-3.5" />
              Khách hàng B2B (Doanh nghiệp)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchType("b2c")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                !isB2B
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900"
              }`}
            >
              <UserPlus className="size-3.5" />
              Khách hàng B2C (Cá nhân)
            </button>
          </div>

          {/* Core Info */}
          {isB2B ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-900/50">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="cust-company">
                    Tên công ty / Tổ chức <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    id="cust-company"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="VD: Công ty Cổ phần Công nghệ ABC"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-tax">Mã số thuế</Label>
                  <Input
                    id="cust-tax"
                    value={taxCode}
                    onChange={(e) => setTaxCode(e.target.value)}
                    placeholder="VD: 0101234567"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-website">Website doanh nghiệp</Label>
                  <Input
                    id="cust-website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://company.vn"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-industry">Ngành nghề / Lĩnh vực</Label>
                  <select
                    id="cust-industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    <option value="">-- Chọn ngành nghề --</option>
                    {B2B_INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-size">Quy mô nhân sự</Label>
                  <select
                    id="cust-size"
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    <option value="">-- Chọn quy mô --</option>
                    {B2B_COMPANY_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-rep">
                    Tên người đại diện <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    id="cust-rep"
                    value={representativeName}
                    onChange={(e) => setRepresentativeName(e.target.value)}
                    placeholder="VD: Ông Trần Văn Nam"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-rep-title">Chức vụ đại diện</Label>
                  <Input
                    id="cust-rep-title"
                    value={representativeTitle}
                    onChange={(e) => setRepresentativeTitle(e.target.value)}
                    placeholder="VD: Giám đốc / Trưởng phòng HCNS"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="cust-name">
                  Họ và tên <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="cust-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Minh Anh"
                  required
                />
              </div>
            </div>
          )}

          {/* Contact & CRM Assignment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="cust-phone">
                Số điện thoại <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="cust-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="VD: 0912 345 678"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-email">Email</Label>
              <Input
                id="cust-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isB2B ? "contact@company.vn" : "khachhang@gmail.com"}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-city">Tỉnh / Thành phố</Label>
              <Input
                id="cust-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="VD: Hà Nội"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-owner">Nhân viên phụ trách</Label>
              <select
                id="cust-owner"
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">-- Chưa phân công --</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-source">Nguồn khách</Label>
              <select
                id="cust-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {sourceList.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
                {!sourceList.includes(source as never) && source && (
                  <option value={source}>{source}</option>
                )}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-status">Trạng thái</Label>
              <select
                id="cust-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {CUSTOMER_STATUSES.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cust-address">
                {isB2B ? "Địa chỉ trụ sở / xuất hóa đơn" : "Địa chỉ chi tiết"}
              </Label>
              <Input
                id="cust-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Số nhà, tòa nhà, quận/huyện..."
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="cust-prefs" className="flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-amber-500" />
                {isB2B
                  ? "Nhu cầu dịch vụ / Ghi chú hợp tác (ngăn cách bằng dấu phẩy)"
                  : "Sở thích & Nhu cầu du lịch (ngăn cách bằng dấu phẩy)"}
              </Label>
              <Input
                id="cust-prefs"
                value={travelPreferences}
                onChange={(e) => setTravelPreferences(e.target.value)}
                placeholder={
                  isB2B
                    ? "VD: Team building, Hội nghị MICE, Du lịch nghỉ dưỡng công ty"
                    : "VD: Gia đình, Du thuyền Hạ Long, Ẩm thực địa phương"
                }
              />
              {!isB2B && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {TRAVEL_PREFERENCE_SUGGESTIONS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => togglePreferenceTag(tag)}
                        className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                          active
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-blue-400"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dynamic Document URLs */}
            <div className="space-y-2.5 sm:col-span-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="flex items-center gap-1.5">
                  <FileText className="size-3.5 text-indigo-500" />
                  Link tài liệu động (Hợp đồng, Thư mời, Báo giá...)
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-[11px]"
                    onClick={() => addDocumentRow("Hợp đồng", "Hợp đồng dịch vụ")}
                  >
                    + Hợp đồng
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-[11px]"
                    onClick={() => addDocumentRow("Thư mời", "Thư mời hợp tác")}
                  >
                    + Thư mời
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-[11px]"
                    onClick={() => addDocumentRow("Khác", "")}
                  >
                    <Plus className="size-3 mr-1" />
                    Thêm URL
                  </Button>
                </div>
              </div>

              {documents.map((doc, idx) => (
                <div
                  key={doc.id}
                  className="p-2.5 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <select
                    value={doc.category}
                    onChange={(e) =>
                      updateDocumentRow(idx, { category: e.target.value })
                    }
                    className="h-8 sm:col-span-3 rounded-lg border border-input bg-background px-2 text-xs outline-none"
                  >
                    {DOCUMENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <Input
                    className="h-8 sm:col-span-4 text-xs"
                    value={doc.label}
                    onChange={(e) =>
                      updateDocumentRow(idx, { label: e.target.value })
                    }
                    placeholder="Tên tài liệu..."
                  />
                  <Input
                    className="h-8 sm:col-span-4 text-xs"
                    value={doc.url}
                    onChange={(e) =>
                      updateDocumentRow(idx, { url: e.target.value })
                    }
                    placeholder="https://drive.google.com/..."
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="sm:col-span-1"
                    onClick={() => removeDocumentRow(idx)}
                  >
                    <Trash2 className="size-3.5 text-rose-500" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Dynamic Custom Fields */}
            <div className="space-y-2.5 sm:col-span-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center justify-between gap-2">
                <Label className="flex items-center gap-1.5">
                  <SlidersHorizontal className="size-3.5 text-amber-500" />
                  Trường dữ liệu mở rộng động
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 text-[11px]"
                  onClick={addCustomFieldRow}
                >
                  <Plus className="size-3 mr-1" />
                  Thêm trường động
                </Button>
              </div>

              {customFields.map((cf, idx) => (
                <div
                  key={cf.id}
                  className="p-2.5 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <Input
                    className="h-8 sm:col-span-4 text-xs"
                    value={cf.key}
                    onChange={(e) =>
                      updateCustomFieldRow(idx, { key: e.target.value })
                    }
                    placeholder="Tên trường (vd: Hạn mức công nợ)"
                  />
                  <select
                    value={cf.type}
                    onChange={(e) =>
                      updateCustomFieldRow(idx, {
                        type: e.target.value as "text" | "url" | "date",
                      })
                    }
                    className="h-8 sm:col-span-3 rounded-lg border border-input bg-background px-2 text-xs outline-none"
                  >
                    <option value="text">Văn bản / Số</option>
                    <option value="url">URL</option>
                    <option value="date">Ngày</option>
                  </select>
                  <Input
                    type={cf.type === "date" ? "date" : "text"}
                    className="h-8 sm:col-span-4 text-xs"
                    value={cf.value}
                    onChange={(e) =>
                      updateCustomFieldRow(idx, { value: e.target.value })
                    }
                    placeholder={cf.type === "url" ? "https://..." : "Giá trị..."}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="sm:col-span-1"
                    onClick={() => removeCustomFieldRow(idx)}
                  >
                    <Trash2 className="size-3.5 text-rose-500" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="cust-notes">Ghi chú hồ sơ</Label>
              <Textarea
                id="cust-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Lưu ý về ngân sách, điều khoản hợp đồng, yêu cầu đặc biệt..."
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className={
                isB2B
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }
            >
              {saving && <Loader2 className="size-4 mr-1.5 animate-spin" />}
              {isEdit
                ? "Lưu thay đổi"
                : isB2B
                  ? "Tạo khách hàng B2B"
                  : "Tạo khách hàng B2C"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
