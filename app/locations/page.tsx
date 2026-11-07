"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Header } from "@/components/Header";
import { LocationFormModal } from "@/components/locations/LocationFormModal";
import { LocationDetailModal } from "@/components/locations/LocationDetailModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Compass,
  MapPin,
  Star,
  Plus,
  Search,
  Grid,
  List as ListIcon,
  Clock,
  Sparkles,
  ExternalLink,
  Edit,
  Trash2,
  Eye,
  RefreshCw,
  Copy,
  Check,
  Building2,
  Layers,
  MessageSquare,
  TrendingUp,
  Map,
  X,
  Filter,
} from "lucide-react";
import { Location } from "@/lib/db";

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & Search
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedSort, setSelectedSort] = useState("reviews");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Stats & Cities
  const [stats, setStats] = useState({
    totalLocations: 56,
    totalCities: 4,
    totalReviews: 24154,
    avgRating: 4.2,
  });
  const [citiesList, setCitiesList] = useState<{ city: string; count: number }[]>([]);

  // Modals state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [locationToEdit, setLocationToEdit] = useState<Location | null>(null);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch locations
  const fetchLocations = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
        search: debouncedSearch,
        city: selectedCity,
        type: selectedType,
        sort: selectedSort,
      });

      const res = await fetch(`/api/locations?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setLocations(data.data || []);
        setTotal(data.pagination?.total || 0);
        setTotalPages(data.pagination?.totalPages || 1);
        if (data.stats) setStats(data.stats);
        if (data.cities) setCitiesList(data.cities);
      }
    } catch (err) {
      console.error("Failed to load locations:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, debouncedSearch, selectedCity, selectedType, selectedSort]);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  // Copy ID helper
  const handleCopyId = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open Edit modal
  const handleOpenEdit = (loc: Location, e: React.MouseEvent) => {
    e.stopPropagation();
    setLocationToEdit(loc);
    setFormModalOpen(true);
  };

  // Open Create modal
  const handleOpenCreate = () => {
    setLocationToEdit(null);
    setFormModalOpen(true);
  };

  // Open Detail modal
  const handleOpenDetail = (id: string) => {
    setSelectedLocationId(id);
    setDetailModalOpen(true);
  };

  // Delete location
  const handleDelete = async (loc: Location, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Bạn có chắc chắn muốn xóa địa điểm '${loc.name}'?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/locations/${loc.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || data.error) {
        alert(data.error || "Xóa địa điểm thất bại");
        return;
      }
      fetchLocations(true);
    } catch (err: any) {
      alert("Lỗi kết nối khi xóa: " + err.message);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <div className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
        {/* TOP BANNER / STATS */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-xl relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

          <div className="space-y-1.5 z-10">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-semibold tracking-wide uppercase text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-blue-300" />
              <span>AI Recommender Dataset Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Quản Lý Địa Điểm & Dữ Liệu Du Lịch
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
              Cơ sở dữ liệu các điểm đến được liên kết trực tiếp với file huấn luyện mô hình gợi ý AI
              (<code>reviews_data.json</code> & <code>llm_enriched_reviews.json</code>). Khóa chính ID được bảo toàn 100%.
            </p>
          </div>

          <div className="flex items-center gap-3 z-10 shrink-0">
            <Button
              onClick={() => fetchLocations(true)}
              variant="outline"
              size="sm"
              disabled={refreshing}
              className="h-10 text-xs bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-md cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${refreshing ? "animate-spin" : ""}`} />
              Làm mới
            </Button>

            <Button
              onClick={handleOpenCreate}
              size="sm"
              className="h-10 text-xs bg-blue-500 hover:bg-blue-600 text-white font-semibold shadow-lg shadow-blue-500/30 cursor-pointer"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Thêm Địa Điểm Mới
            </Button>
          </div>
        </div>

        {/* 4 STATS CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={MapPin}
            iconColor="text-blue-500"
            iconBg="bg-blue-50 dark:bg-blue-950/40"
            label="Tổng Số Địa Điểm"
            value={stats.totalLocations}
            badge="Dataset 56"
          />
          <StatCard
            icon={Building2}
            iconColor="text-indigo-500"
            iconBg="bg-indigo-50 dark:bg-indigo-950/40"
            label="Tỉnh / Thành Phố"
            value={stats.totalCities}
            badge="Phủ sóng miền Bắc"
          />
          <StatCard
            icon={MessageSquare}
            iconColor="text-emerald-500"
            iconBg="bg-emerald-50 dark:bg-emerald-950/40"
            label="Tổng Đánh Giá Thực Tế"
            value={stats.totalReviews.toLocaleString()}
            badge="Linked reviews"
          />
          <StatCard
            icon={Star}
            iconColor="text-amber-500"
            iconBg="bg-amber-50 dark:bg-amber-950/40"
            label="Điểm Đánh Giá Trung Bình"
            value={`${stats.avgRating} / 5.0`}
            badge="Chất lượng cao"
          />
        </div>

        {/* CONTROLS: SEARCH, CITY PILLS, VIEW MODE */}
        <div className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-xs space-y-3.5">
          {/* Row 1: Search & Dropdowns */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm theo tên địa điểm, địa chỉ, mô tả..."
                className="pl-9 pr-8 h-9 text-xs"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Type filter */}
              <Select
                value={selectedType}
                onValueChange={(val) => {
                  if (val) {
                    setSelectedType(val);
                    setPage(1);
                  }
                }}
              >
                <SelectTrigger className="h-9 text-xs w-[150px]">
                  <SelectValue placeholder="Phân loại" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs">Tất cả phân loại</SelectItem>
                  <SelectItem value="attraction" className="text-xs">Điểm tham quan</SelectItem>
                  <SelectItem value="restaurant" className="text-xs">Ẩm thực / Nhà hàng</SelectItem>
                  <SelectItem value="hotel" className="text-xs">Khách sạn</SelectItem>
                  <SelectItem value="nature" className="text-xs">Thiên nhiên</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort filter */}
              <Select
                value={selectedSort}
                onValueChange={(val) => {
                  if (val) {
                    setSelectedSort(val);
                    setPage(1);
                  }
                }}
              >
                <SelectTrigger className="h-9 text-xs w-[160px]">
                  <SelectValue placeholder="Sắp xếp" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reviews" className="text-xs">Nhiều đánh giá nhất</SelectItem>
                  <SelectItem value="rating" className="text-xs">Điểm đánh giá cao nhất</SelectItem>
                  <SelectItem value="name" className="text-xs">Tên (A-Z)</SelectItem>
                  <SelectItem value="newest" className="text-xs">Mới nhất</SelectItem>
                </SelectContent>
              </Select>

              {/* View Switcher */}
              <div className="flex items-center border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 bg-zinc-50 dark:bg-zinc-800/60">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-md text-xs cursor-pointer transition-colors ${
                    viewMode === "grid"
                      ? "bg-white dark:bg-zinc-900 shadow-xs text-blue-600 dark:text-blue-400 font-semibold"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
                  title="Dạng lưới thẻ"
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`p-1.5 rounded-md text-xs cursor-pointer transition-colors ${
                    viewMode === "table"
                      ? "bg-white dark:bg-zinc-900 shadow-xs text-blue-600 dark:text-blue-400 font-semibold"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
                  title="Dạng danh sách bảng"
                >
                  <ListIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: City Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
            <span className="text-[11px] font-semibold text-zinc-400 mr-1 flex items-center gap-1 shrink-0">
              <Map className="h-3.5 w-3.5" /> Tỉnh/Thành:
            </span>

            <CityPill
              active={selectedCity === "all"}
              onClick={() => {
                setSelectedCity("all");
                setPage(1);
              }}
              label="Tất cả"
              count={stats.totalLocations}
            />

            {citiesList.map((c) => (
              <CityPill
                key={c.city}
                active={selectedCity === c.city}
                onClick={() => {
                  setSelectedCity(c.city);
                  setPage(1);
                }}
                label={c.city}
                count={c.count}
              />
            ))}
          </div>
        </div>

        {/* CONTENT: GRID OR TABLE */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <div className="h-9 w-9 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
            <span className="text-xs text-zinc-500 font-medium">Đang tải danh sách địa điểm...</span>
          </div>
        ) : locations.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-8 space-y-3">
            <Compass className="h-10 w-10 text-zinc-300 dark:text-zinc-700 mx-auto" />
            <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Không tìm thấy địa điểm nào phù hợp
            </h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Thử thay đổi từ khóa tìm kiếm hoặc bấm &quot;Xóa bộ lọc&quot; để xem toàn bộ 56 địa điểm.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setSelectedCity("all");
                setSelectedType("all");
                setPage(1);
              }}
              className="text-xs"
            >
              Đặt lại bộ lọc
            </Button>
          </div>
        ) : viewMode === "grid" ? (
          /* GRID VIEW */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {locations.map((loc) => (
              <div
                key={loc.id}
                onClick={() => handleOpenDetail(loc.id)}
                className="group flex flex-col rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 overflow-hidden hover:border-blue-300 dark:hover:border-blue-800/80 hover:shadow-lg transition-all duration-300 cursor-pointer"
              >
                {/* Image Cover */}
                <div className="relative h-48 w-full bg-zinc-800 overflow-hidden">
                  <img
                    src={loc.image_url || "https://images.unsplash.com/photo-1528127269322-539801943592?w=800"}
                    alt={loc.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as any).src = "https://images.unsplash.com/photo-1528127269322-539801943592?w=800";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

                  {/* Top badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <Badge className="bg-white/90 dark:bg-zinc-900/90 text-zinc-800 dark:text-zinc-200 backdrop-blur-md text-[10px] font-semibold border-none shadow-xs">
                      {loc.city || "Việt Nam"}
                    </Badge>

                    <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md text-amber-400 font-bold text-xs px-2 py-0.5 rounded-full">
                      <Star className="h-3 w-3 fill-current" />
                      <span>{loc.rating_avg || 4.5}</span>
                    </div>
                  </div>

                  {/* Bottom info on image */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
                    <span className="font-medium text-[11px] bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-md">
                      {loc.location_type === "restaurant" ? "🍽️ Nhà hàng" : "🏛️ Điểm tham quan"}
                    </span>
                    {loc.ticket_price && (
                      <span className="text-[11px] bg-emerald-600/80 backdrop-blur-md px-2 py-0.5 rounded-md font-medium">
                        {loc.ticket_price}
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                      {loc.name}
                    </h3>

                    {loc.address && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 line-clamp-1">
                        <MapPin className="h-3.5 w-3.5 text-red-500 shrink-0" />
                        <span>{loc.address}</span>
                      </p>
                    )}

                    {loc.description && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {loc.description}
                      </p>
                    )}
                  </div>

                  {/* ID & Stats footer */}
                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs">
                    {/* Copy ID button */}
                    <button
                      type="button"
                      onClick={(e) => handleCopyId(loc.id, e)}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 bg-zinc-50 dark:bg-zinc-800/60 px-2 py-1 rounded-md border border-zinc-200/60 dark:border-zinc-700/60 transition-colors cursor-pointer"
                      title="Sao chép ID dùng cho file train AI"
                    >
                      {copiedId === loc.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-500" />
                          <span className="text-emerald-500 font-sans font-semibold">Đã chép ID</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>{loc.id.slice(0, 8)}...</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                        onClick={(e) => handleOpenEdit(loc, e)}
                        title="Chỉnh sửa thông tin địa điểm"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                        onClick={(e) => handleDelete(loc, e)}
                        title="Xóa địa điểm"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* TABLE VIEW */
          <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-zinc-500 font-semibold border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="py-3 px-4">Địa điểm</th>
                    <th className="py-3 px-3">Tỉnh/Thành</th>
                    <th className="py-3 px-3">Phân loại</th>
                    <th className="py-3 px-3">Đánh giá</th>
                    <th className="py-3 px-3">Giờ mở cửa</th>
                    <th className="py-3 px-3 font-mono">Dataset ID</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {locations.map((loc) => (
                    <tr
                      key={loc.id}
                      onClick={() => handleOpenDetail(loc.id)}
                      className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={loc.image_url || "https://images.unsplash.com/photo-1528127269322-539801943592?w=100"}
                            alt={loc.name}
                            className="h-10 w-10 rounded-lg object-cover shrink-0 border border-zinc-200 dark:border-zinc-700"
                          />
                          <div className="min-w-0">
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100 hover:text-blue-600 block truncate">
                              {loc.name}
                            </span>
                            <span className="text-[11px] text-zinc-400 truncate block">
                              {loc.address || "Chưa cập nhật địa chỉ"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <Badge variant="outline" className="text-[10px] font-medium">
                          {loc.city || "Hà Nội"}
                        </Badge>
                      </td>

                      <td className="py-3 px-3">
                        <span className="text-zinc-600 dark:text-zinc-400 capitalize">
                          {loc.location_type || "attraction"}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1 font-bold text-amber-500">
                          <Star className="h-3 w-3 fill-current" />
                          <span>{loc.rating_avg}</span>
                          <span className="text-[10px] font-normal text-zinc-400">
                            ({loc.review_count})
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-zinc-500 text-[11px]">
                        {loc.open_hours || "08:00"} - {loc.close_hours || "18:00"}
                      </td>

                      <td className="py-3 px-3 font-mono text-[10px] text-zinc-400">
                        <button
                          type="button"
                          onClick={(e) => handleCopyId(loc.id, e)}
                          className="hover:text-blue-600 flex items-center gap-1"
                          title="Sao chép ID"
                        >
                          {copiedId === loc.id ? (
                            <span className="text-emerald-500 font-sans font-semibold">Đã chép</span>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>{loc.id.slice(0, 8)}...</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-zinc-400 hover:text-blue-600"
                            onClick={(e) => handleOpenEdit(loc, e)}
                            title="Sửa"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-zinc-400 hover:text-red-600"
                            onClick={(e) => handleDelete(loc, e)}
                            title="Xóa"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-zinc-500">
              Hiển thị {locations.length} trên tổng số {total} địa điểm
            </span>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="h-8 text-xs"
              >
                Trang trước
              </Button>
              <div className="px-3 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Trang {page} / {totalPages}
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="h-8 text-xs"
              >
                Trang sau
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}
      <LocationFormModal
        open={formModalOpen}
        onOpenChange={setFormModalOpen}
        locationToEdit={locationToEdit}
        onSaved={() => fetchLocations(true)}
      />

      <LocationDetailModal
        locationId={selectedLocationId}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onEditRequested={(loc) => {
          setLocationToEdit(loc);
          setFormModalOpen(true);
        }}
      />
    </div>
  );
}

function StatCard({
  icon: Icon,
  iconColor,
  iconBg,
  label,
  value,
  badge,
}: {
  icon: any;
  iconColor: string;
  iconBg: string;
  label: string;
  value: string | number;
  badge: string;
}) {
  return (
    <div className="p-4 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-xs flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
        <div className={`p-2 rounded-lg ${iconBg} ${iconColor}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div>
        <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
          {value}
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5">{badge}</div>
      </div>
    </div>
  );
}

function CityPill({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
        active
          ? "bg-blue-600 text-white shadow-xs"
          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
      }`}
    >
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`text-[10px] px-1 rounded-full ${
            active ? "bg-white/20 text-white" : "bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}
