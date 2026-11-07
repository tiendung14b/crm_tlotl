"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin,
  Image as ImageIcon,
  Clock,
  Compass,
  Upload,
  Link as LinkIcon,
  Plus,
  Trash2,
  Sparkles,
  Info,
  ExternalLink,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { Location } from "@/lib/db";

interface LocationFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locationToEdit?: Location | null;
  onSaved: (location: Location) => void;
}

const POPULAR_CITIES = [
  "Hà Nội",
  "Ninh Bình",
  "Quảng Ninh",
  "Hải Phòng",
  "Đà Nẵng",
  "Thừa Thiên Huế",
  "Quảng Nam (Hội An)",
  "TP. Hồ Chí Minh",
  "Lâm Đồng (Đà Lạt)",
  "Khánh Hòa (Nha Trang)",
  "Kiên Giang (Phú Quốc)",
  "Lào Cai (Sa Pa)",
];

const LOCATION_TYPES = [
  { value: "attraction", label: "Điểm tham quan / Di tích" },
  { value: "restaurant", label: "Ẩm thực / Nhà hàng" },
  { value: "hotel", label: "Khách sạn / Lưu trú" },
  { value: "nature", label: "Thiên nhiên / Sinh thái" },
  { value: "entertainment", label: "Vui chơi / Giải trí" },
  { value: "cafe", label: "Cà phê / Trà" },
];

export function LocationFormModal({
  open,
  onOpenChange,
  locationToEdit,
  onSaved,
}: LocationFormModalProps) {
  const isEditing = !!locationToEdit;

  const [activeTab, setActiveTab] = useState<"general" | "location" | "media" | "details">("general");
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [customIdEnabled, setCustomIdEnabled] = useState(false);
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [locationType, setLocationType] = useState("attraction");
  const [status, setStatus] = useState<"active" | "draft" | "archived">("active");
  const [url, setUrl] = useState("");

  const [city, setCity] = useState("Hà Nội");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<string>("");
  const [longitude, setLongitude] = useState<string>("");

  const [imageUrl, setImageUrl] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");

  const [openHours, setOpenHours] = useState("08:00");
  const [closeHours, setCloseHours] = useState("18:00");
  const [ticketPrice, setTicketPrice] = useState("Miễn phí");
  const [contactPhone, setContactPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");

  // Initialize form when opened
  useEffect(() => {
    if (open) {
      setError(null);
      setActiveTab("general");

      if (locationToEdit) {
        setId(locationToEdit.id);
        setCustomIdEnabled(true);
        setName(locationToEdit.name || "");
        setLocationType(locationToEdit.location_type || "attraction");
        setStatus(locationToEdit.status || "active");
        setUrl(locationToEdit.url || "");

        setCity(locationToEdit.city || "Hà Nội");
        setAddress(locationToEdit.address || "");
        setLatitude(locationToEdit.latitude !== null && locationToEdit.latitude !== undefined ? String(locationToEdit.latitude) : "");
        setLongitude(locationToEdit.longitude !== null && locationToEdit.longitude !== undefined ? String(locationToEdit.longitude) : "");

        setImageUrl(locationToEdit.image_url || "");
        let parsedGallery: string[] = [];
        try {
          if (locationToEdit.gallery) {
            parsedGallery = typeof locationToEdit.gallery === "string" ? JSON.parse(locationToEdit.gallery) : locationToEdit.gallery;
          }
        } catch {
          parsedGallery = [];
        }
        setGallery(parsedGallery);

        setOpenHours(locationToEdit.open_hours || "08:00");
        setCloseHours(locationToEdit.close_hours || "18:00");
        setTicketPrice(locationToEdit.ticket_price || "Miễn phí");
        setContactPhone(locationToEdit.contact_phone || "");
        setWebsite(locationToEdit.website || "");
        setDescription(locationToEdit.description || "");
      } else {
        // Reset for new creation
        const newUuid = crypto.randomUUID();
        setId(newUuid);
        setCustomIdEnabled(false);
        setName("");
        setLocationType("attraction");
        setStatus("active");
        setUrl("");

        setCity("Hà Nội");
        setAddress("");
        setLatitude("21.0285");
        setLongitude("105.8542");

        setImageUrl("https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&auto=format&fit=crop&q=80");
        setGallery([]);
        setNewGalleryUrl("");

        setOpenHours("08:00");
        setCloseHours("18:00");
        setTicketPrice("Miễn phí");
        setContactPhone("");
        setWebsite("");
        setDescription("");
      }
    }
  }, [open, locationToEdit]);

  // Handle image upload to Cloudinary via /api/upload
  const handleUploadCoverImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "locations");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Tải ảnh thất bại");
      }

      setImageUrl(data.url);
    } catch (err: any) {
      setError(`Lỗi tải ảnh lên Cloudinary: ${err.message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  // Add gallery image
  const handleAddGalleryUrl = () => {
    if (newGalleryUrl.trim() && !gallery.includes(newGalleryUrl.trim())) {
      setGallery([...gallery, newGalleryUrl.trim()]);
      setNewGalleryUrl("");
    }
  };

  const handleRemoveGalleryImage = (index: number) => {
    setGallery(gallery.filter((_, i) => i !== index));
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Vui lòng nhập tên địa điểm.");
      setActiveTab("general");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = {
        id: id.trim(),
        name: name.trim(),
        location_type: locationType,
        status,
        url: url.trim() || null,
        city: city.trim(),
        address: address.trim() || null,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        image_url: imageUrl.trim() || null,
        gallery,
        open_hours: openHours.trim() || null,
        close_hours: closeHours.trim() || null,
        ticket_price: ticketPrice.trim() || null,
        contact_phone: contactPhone.trim() || null,
        website: website.trim() || null,
        description: description.trim() || null,
      };

      const endpoint = isEditing ? `/api/locations/${locationToEdit.id}` : "/api/locations";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Không thể lưu thông tin địa điểm");
      }

      onSaved(data.data);
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi khi lưu địa điểm");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl">
        <DialogHeader className="p-6 pb-4 border-b border-zinc-100 dark:border-zinc-900 bg-gradient-to-r from-blue-50/50 to-indigo-50/30 dark:from-zinc-900 dark:to-zinc-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  {isEditing ? "Chỉnh Sửa Địa Điểm Du Lịch" : "Thêm Địa Điểm Du Lịch Mới"}
                </DialogTitle>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Dữ liệu được lưu trữ trực tiếp vào Turso LibSQL, đồng bộ ID với tập train AI Recommender.
                </p>
              </div>
            </div>

            {isEditing && (
              <Badge variant="outline" className="font-mono text-[11px] bg-zinc-100 dark:bg-zinc-800">
                ID: {locationToEdit.id.slice(0, 8)}...
              </Badge>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 mt-4 pt-2 border-t border-zinc-200/60 dark:border-zinc-800">
            <TabButton
              active={activeTab === "general"}
              onClick={() => setActiveTab("general")}
              label="Thông tin cơ bản"
            />
            <TabButton
              active={activeTab === "location"}
              onClick={() => setActiveTab("location")}
              label="Vị trí & Bản đồ"
            />
            <TabButton
              active={activeTab === "media"}
              onClick={() => setActiveTab("media")}
              label="Hình ảnh & Media"
            />
            <TabButton
              active={activeTab === "details"}
              onClick={() => setActiveTab("details")}
              label="Chi tiết & Giá vé"
            />
          </div>
        </DialogHeader>

        {error && (
          <div className="mx-6 mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-300 flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* TAB 1: GENERAL INFO */}
          {activeTab === "general" && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Tên địa điểm <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Lăng Chủ tịch Hồ Chí Minh, Hang Múa, Vịnh Lan Hạ..."
                  className="h-10 text-sm font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Phân loại địa điểm
                  </Label>
                  <Select value={locationType} onValueChange={(val) => { if (val) setLocationType(val); }}>
                    <SelectTrigger className="h-10 text-xs">
                      <SelectValue placeholder="Chọn loại địa điểm" />
                    </SelectTrigger>
                    <SelectContent>
                      {LOCATION_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value} className="text-xs">
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Trạng thái hoạt động
                  </Label>
                  <Select value={status} onValueChange={(v) => { if (v) setStatus(v as any); }}>
                    <SelectTrigger className="h-10 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active" className="text-xs text-emerald-600 font-medium">
                        ● Đang hoạt động (Active)
                      </SelectItem>
                      <SelectItem value="draft" className="text-xs text-amber-600 font-medium">
                        ● Bản nháp (Draft)
                      </SelectItem>
                      <SelectItem value="archived" className="text-xs text-zinc-500 font-medium">
                        ● Tạm ngưng (Archived)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* ID Control & Recommender Model Sync Alert */}
              <div className="p-3.5 rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs font-semibold text-blue-900 dark:text-blue-200">
                      Mã định danh ID (UUID Khóa chính)
                    </span>
                  </div>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => setCustomIdEnabled(!customIdEnabled)}
                      className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer font-medium"
                    >
                      {customIdEnabled ? "Dùng UUID tự động" : "Tùy chỉnh mã ID"}
                    </button>
                  )}
                </div>

                <Input
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  disabled={isEditing || !customIdEnabled}
                  className="h-8 font-mono text-xs bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300"
                />

                <p className="text-[11px] text-blue-700/80 dark:text-blue-300/80 leading-relaxed">
                  {isEditing ? (
                    "🔒 Mã ID được giữ nguyên tuyệt đối để không bị lệch liên kết với file train AI (reviews_data.json & llm_enriched_reviews.json)."
                  ) : (
                    "💡 Nếu bạn đang bổ sung địa điểm có sẵn trong tập huấn luyện AI, hãy nhập đúng UUID từ file JSON để khớp hoàn hảo."
                  )}
                </p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Liên kết nguồn / TripAdvisor URL
                </Label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                  <Input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://www.tripadvisor.com/Attraction_Review-..."
                    className="pl-9 h-10 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LOCATION & GPS */}
          {activeTab === "location" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Tỉnh / Thành phố <span className="text-red-500">*</span>
                  </Label>
                  <Select value={city} onValueChange={(val) => { if (val) setCity(val); }}>
                    <SelectTrigger className="h-10 text-xs">
                      <SelectValue placeholder="Chọn Tỉnh/Thành phố" />
                    </SelectTrigger>
                    <SelectContent>
                      {POPULAR_CITIES.map((c) => (
                        <SelectItem key={c} value={c} className="text-xs">
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Địa chỉ chi tiết
                  </Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                    <Input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Số nhà, đường phố, quận/huyện..."
                      className="pl-9 h-10 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* GPS Coordinates */}
              <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-red-500" />
                    <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      Tọa độ GPS (Vĩ độ & Kinh độ)
                    </span>
                  </div>
                  {latitude && longitude && (
                    <a
                      href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Xem trên Google Maps <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-[11px] text-zinc-500">Vĩ độ (Latitude)</Label>
                    <Input
                      type="number"
                      step="any"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      placeholder="VD: 21.0368"
                      className="h-9 font-mono text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px] text-zinc-500">Kinh độ (Longitude)</Label>
                    <Input
                      type="number"
                      step="any"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      placeholder="VD: 105.8346"
                      className="h-9 font-mono text-xs"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-zinc-400">
                  Tọa độ chính xác giúp thuật toán gợi ý tính toán khoảng cách địa lý và lộ trình du lịch tối ưu.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: MEDIA & PHOTOS */}
          {activeTab === "media" && (
            <div className="space-y-5">
              {/* Cover Image */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Ảnh đại diện / Ảnh bìa chính
                  </Label>
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 rounded-lg cursor-pointer border border-blue-200 dark:border-blue-800 transition-colors">
                    {uploadingImage ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    <span>{uploadingImage ? "Đang tải lên Cloudinary..." : "Tải ảnh từ máy tính"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleUploadCoverImage}
                      disabled={uploadingImage}
                    />
                  </label>
                </div>

                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Hoặc dán URL ảnh trực tiếp (Unsplash, Cloudinary, ...)"
                  className="h-10 text-xs font-mono"
                />

                {imageUrl && (
                  <div className="relative mt-2 h-44 w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 group">
                    <img
                      src={imageUrl}
                      alt="Cover Preview"
                      className="h-full w-full object-cover transition-transform group-hover:scale-105 duration-300"
                      onError={(e) => {
                        (e.target as any).src = "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                      <span className="text-xs text-white font-medium">Xem trước ảnh đại diện</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Gallery */}
              <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Bộ sưu tập ảnh bổ sung ({gallery.length} ảnh)
                </Label>

                <div className="flex gap-2">
                  <Input
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="Dán link ảnh cần thêm vào bộ sưu tập..."
                    className="h-9 text-xs"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddGalleryUrl();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    size="sm"
                    variant="outline"
                    className="h-9 text-xs gap-1 shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" /> Thêm ảnh
                  </Button>
                </div>

                {gallery.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 mt-3">
                    {gallery.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative h-20 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 group"
                      >
                        <img
                          src={img}
                          alt={`Gallery ${idx}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-red-600/80 hover:bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: DETAILS, HOURS & PRICING */}
          {activeTab === "details" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Giờ mở cửa
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                    <Input
                      value={openHours}
                      onChange={(e) => setOpenHours(e.target.value)}
                      placeholder="08:00"
                      className="pl-9 h-10 text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Giờ đóng cửa
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3 h-4 w-4 text-zinc-400" />
                    <Input
                      value={closeHours}
                      onChange={(e) => setCloseHours(e.target.value)}
                      placeholder="18:00"
                      className="pl-9 h-10 text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Giá vé / Mức giá
                  </Label>
                  <Input
                    value={ticketPrice}
                    onChange={(e) => setTicketPrice(e.target.value)}
                    placeholder="Miễn phí / 30.000đ"
                    className="h-10 text-xs font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Số điện thoại liên hệ
                  </Label>
                  <Input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="024 3845 5428..."
                    className="h-10 text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Website chính thức
                  </Label>
                  <Input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                    className="h-10 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Mô tả địa điểm & Điểm nổi bật
                </Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Nhập thông tin giới thiệu, lịch sử, lưu ý khi tham quan..."
                  className="min-h-[110px] text-xs leading-relaxed"
                />
              </div>
            </div>
          )}

          <DialogFooter className="p-0 pt-4 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-between">
            <span className="text-[11px] text-zinc-400">
              * Bấm Lưu để cập nhật tức thời vào cơ sở dữ liệu
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white min-w-[110px] shadow-sm shadow-blue-500/20"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> Đang lưu...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                    {isEditing ? "Lưu thay đổi" : "Tạo địa điểm"}
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
        active
          ? "bg-blue-600 text-white shadow-xs"
          : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
      }`}
    >
      {label}
    </button>
  );
}
