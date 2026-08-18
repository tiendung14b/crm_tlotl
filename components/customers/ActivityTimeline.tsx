"use client";

import { Sparkles, Phone, PlayCircle, FileText, Mail, CheckCircle2, MoreHorizontal, ArrowRight, KanbanSquare, Receipt, AlertCircle, Calendar, Globe, MapPin } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

export function ActivityTimeline() {
  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-50/50 dark:bg-zinc-950/50 overflow-hidden">
      
      {/* Top action bar of right column */}
      <div className="px-6 py-4 bg-white dark:bg-zinc-950 border-b dark:border-zinc-800 flex justify-between items-center shrink-0">
        <div className="flex gap-2">
          <Badge className="bg-purple-50 text-purple-700 hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400 cursor-pointer">
            <Sparkles className="h-3 w-3 mr-1" /> AI Summary
          </Badge>
          <Badge variant="outline" className="text-zinc-600 dark:text-zinc-400">Lead Score: 85 (Hot)</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="hidden sm:flex dark:border-zinc-800">
            Edit
          </Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
            Tạo Deal mới
          </Button>
        </div>
      </div>

      <Tabs defaultValue="activity" className="flex flex-col flex-1 overflow-hidden">
        <div className="px-6 bg-white dark:bg-zinc-950 shrink-0">
          <TabsList className="bg-transparent w-full flex justify-start p-0 rounded-none overflow-x-auto overflow-y-hidden gap-6 border-b dark:border-zinc-800">
            <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">
              Tổng quan
            </TabsTrigger>
            <TabsTrigger value="activity" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">
              Hoạt động
            </TabsTrigger>
            <TabsTrigger value="emails" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">
              Emails
            </TabsTrigger>
            <TabsTrigger value="meetings" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">
              Cuộc họp (2)
            </TabsTrigger>
            <TabsTrigger value="deals" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">
              Cơ hội (2)
            </TabsTrigger>
            <TabsTrigger value="tickets" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">
              Hỗ trợ (1)
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab: Overview */}
        <TabsContent value="overview" className="flex-1 overflow-y-auto p-6 lg:p-8 m-0 focus-visible:outline-none">
          <div className="w-full space-y-8">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                <div className="text-sm text-zinc-500 mb-1">Tổng chi tiêu (LTV)</div>
                <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">165,000,000 ₫</div>
                <div className="text-xs text-emerald-600 mt-1 flex items-center gap-1">+15% so với năm ngoái</div>
              </div>
              <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                <div className="text-sm text-zinc-500 mb-1">Trạng thái</div>
                <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-50">
                  <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400 border-0 hover:bg-emerald-100">Khách VIP</Badge>
                  <span className="text-sm font-medium">B2B Enterprise</span>
                </div>
                <div className="text-xs text-zinc-500 mt-1">Đã gắn bó: 3 năm 2 tháng</div>
              </div>
              <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                <div className="text-sm text-zinc-500 mb-1">Dự án đang mở</div>
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">2</div>
                <div className="text-xs text-zinc-500 mt-1">Tổng giá trị: 55,000,000 ₫</div>
              </div>
            </div>

            <div className="p-6 border border-purple-100 dark:border-purple-900/50 bg-gradient-to-br from-purple-50/50 to-white dark:from-purple-950/20 dark:to-zinc-900 rounded-2xl relative overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 p-4 opacity-5 mix-blend-multiply dark:mix-blend-lighten">
                <Sparkles className="h-32 w-32 text-purple-600" />
              </div>
              <h3 className="text-sm font-bold flex items-center gap-2 text-purple-700 dark:text-purple-400 mb-3">
                <Sparkles className="h-5 w-5" /> Trợ lý AI Tóm tắt (AI Summary)
              </h3>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                Khách hàng quan tâm mạnh mẽ đến việc nâng cấp hệ thống phần mềm quản trị (Enterprise License). 
                <strong> Alice Smith (Giám đốc CNTT)</strong> là người ra quyết định chính, đặc biệt quan tâm đến tính năng bảo mật nội bộ và khả năng tích hợp API với các hệ thống ERP cũ. 
                <br/><br/>
                <em>Khuyến nghị:</em> Đã có 3 cuộc họp diễn ra tốt đẹp, xác suất chốt deal rất cao (80%) trong tháng này nếu đội ngũ kỹ thuật có thể giải quyết dứt điểm bài toán phân quyền phức tạp mà họ đang vướng mắc.
              </p>
            </div>
          </div>
        </TabsContent>

        {/* Tab: Activity */}
        <TabsContent value="activity" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
          <div className="w-full">
            
            {/* Note input */}
            <div className="mb-8 bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-xl shadow-sm p-4">
              <Textarea 
                placeholder="Log a call, write a note, or mention @someone..." 
                className="min-h-[80px] border-0 focus-visible:ring-0 p-0 resize-none bg-transparent"
              />
              <div className="flex justify-between items-center mt-3 pt-3 border-t dark:border-zinc-800">
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500"><FileText className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500"><Phone className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500"><Mail className="h-4 w-4" /></Button>
                </div>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">Save Note</Button>
              </div>
            </div>

            {/* Timeline */}
            <div className="relative border-l-2 border-zinc-200 dark:border-zinc-800 ml-3 pl-6 space-y-8 pb-10">
              
              {/* Item: Note */}
              <div className="relative">
                <div className="absolute -left-[31px] bg-zinc-200 dark:bg-zinc-800 p-1.5 rounded-full ring-4 ring-zinc-50 dark:ring-zinc-950">
                  <FileText className="h-4 w-4 text-zinc-600 dark:text-zinc-400" />
                </div>
                <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold dark:text-zinc-100">Bob M. <span className="font-normal text-zinc-500">left a note</span></span>
                    <span className="text-xs text-zinc-500">Hôm nay, 10:45 AM</span>
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">Khách hàng yêu cầu gửi lại báo giá bao gồm cả VAT và phí triển khai. <span className="text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-1 rounded">@Alice S.</span> vui lòng duyệt bảng giá mới giúp mình nhé.</p>
                </div>
              </div>

              {/* Item: Call */}
              <div className="relative">
                <div className="absolute -left-[31px] bg-blue-100 dark:bg-blue-900 p-1.5 rounded-full ring-4 ring-zinc-50 dark:ring-zinc-950">
                  <Phone className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-semibold dark:text-zinc-100">Cuộc gọi ra (Outbound Call)</span>
                    <span className="text-xs text-zinc-500">Hôm qua, 14:30 PM</span>
                  </div>
                  <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-950 border dark:border-zinc-800 p-3 rounded-lg mb-3">
                    <PlayCircle className="h-8 w-8 text-blue-500 cursor-pointer" />
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-zinc-600 dark:text-zinc-400">Ghi âm cuộc gọi với Alice Smith</span>
                        <span className="text-zinc-500">03:45 / 12:30</span>
                      </div>
                      <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full w-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-[30%]"></div>
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-zinc-600 dark:text-zinc-400">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">Tóm tắt:</span> Đã demo thành công module báo cáo. Khách hàng rất thích và yêu cầu gửi hợp đồng mẫu.
                  </div>
                </div>
              </div>

              {/* Item: Email sent */}
              <div className="relative">
                <div className="absolute -left-[31px] bg-purple-100 dark:bg-purple-900 p-1.5 rounded-full ring-4 ring-zinc-50 dark:ring-zinc-950">
                  <Mail className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold dark:text-zinc-100">Bob M. <span className="font-normal text-zinc-500">sent an email</span></span>
                    <span className="text-xs text-zinc-500">2 ngày trước</span>
                  </div>
                  <div className="text-sm font-medium mb-2 dark:text-zinc-200">Báo giá dịch vụ phần mềm 2026</div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs bg-zinc-50 dark:bg-zinc-950"><Receipt className="h-3 w-3 mr-1" /> Quotation_v1.pdf</Badge>
                  </div>
                </div>
              </div>

              {/* Item: Ticket */}
              <div className="relative">
                <div className="absolute -left-[31px] bg-amber-100 dark:bg-amber-900 p-1.5 rounded-full ring-4 ring-zinc-50 dark:ring-zinc-950">
                  <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold dark:text-zinc-100">Hỗ trợ CSKH <span className="font-normal text-zinc-500">Ticket #T-9982</span></span>
                    <span className="text-xs text-zinc-500">1 tuần trước</span>
                  </div>
                  <div className="text-sm text-zinc-700 dark:text-zinc-300 mb-2">Lỗi đăng nhập không nhận được mã OTP qua email.</div>
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">Đã xử lý (Resolved)</Badge>
                </div>
              </div>

            </div>
          </div>
        </TabsContent>

        {/* Tab: Deals */}
        <TabsContent value="deals" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
          <div className="border dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-50/50 dark:bg-zinc-950/50 border-zinc-200 dark:border-zinc-800">
                  <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Tên Deal</TableHead>
                  <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Giai đoạn</TableHead>
                  <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300 text-right">Giá trị</TableHead>
                  <TableHead className="font-semibold text-zinc-600 dark:text-zinc-300">Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="border-zinc-100 dark:border-zinc-800">
                  <TableCell className="font-medium dark:text-zinc-100 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">Enterprise License Upgrade</TableCell>
                  <TableCell>Thương lượng (80%)</TableCell>
                  <TableCell className="text-right font-medium text-emerald-600 dark:text-emerald-400">45,000,000 ₫</TableCell>
                  <TableCell><Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800">Open</Badge></TableCell>
                </TableRow>
                <TableRow className="border-zinc-100 dark:border-zinc-800">
                  <TableCell className="font-medium dark:text-zinc-100 text-blue-600 dark:text-blue-400 hover:underline cursor-pointer">Tư vấn kỹ thuật ban đầu</TableCell>
                  <TableCell>Chốt Won (100%)</TableCell>
                  <TableCell className="text-right font-medium text-emerald-600 dark:text-emerald-400">10,000,000 ₫</TableCell>
                  <TableCell><Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">Won</Badge></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Tab: Emails */}
        <TabsContent value="emails" className="flex-1 overflow-y-auto p-6 lg:p-8 m-0 focus-visible:outline-none">
          <div className="w-full space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold dark:text-zinc-100">Lịch sử Email (3)</h3>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                <Mail className="h-4 w-4 mr-2" /> Soạn Email mới
              </Button>
            </div>

            <div className="space-y-3">
              {/* Email 1 */}
              <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm hover:border-blue-200 dark:hover:border-blue-900 transition-colors cursor-pointer flex gap-4">
                <div className="mt-1 h-8 w-8 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                  <ArrowRight className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate pr-4">Bản chào giá dịch vụ Enterprise (Cập nhật Q3)</div>
                    <div className="text-xs text-zinc-500 whitespace-nowrap">Hôm qua, 14:30</div>
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-2">To: Alice Smith (alice.s@techcorp.com)</div>
                  <div className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    Chào chị Alice, cảm ơn chị đã dành thời gian trao đổi với team Komoberi hôm thứ Tư vừa qua. Em xin gửi đính kèm bản chào giá đã được điều chỉnh theo yêu cầu bổ sung tính năng API...
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/50">Đã mở (Opened)</Badge>
                    <Badge variant="outline" className="text-xs bg-zinc-50 dark:bg-zinc-950"><Receipt className="h-3 w-3 mr-1" /> Quotation_v2.pdf</Badge>
                  </div>
                </div>
              </div>

              {/* Email 2 */}
              <div className="bg-zinc-50/50 dark:bg-zinc-900/50 border dark:border-zinc-800 p-4 rounded-xl shadow-sm hover:border-blue-200 dark:hover:border-blue-900 transition-colors cursor-pointer flex gap-4">
                <div className="mt-1 h-8 w-8 rounded-full bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center shrink-0">
                  <ArrowRight className="h-4 w-4 text-purple-600 dark:text-purple-400 rotate-180" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate pr-4">Re: Lịch hẹn demo tính năng phân quyền</div>
                    <div className="text-xs text-zinc-500 whitespace-nowrap">3 ngày trước</div>
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-2">From: Alice Smith (alice.s@techcorp.com)</div>
                  <div className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    Hi team, thứ 5 tuần này lúc 2h chiều hợp lý nhé. Nhờ các bạn chuẩn bị kỹ phần demo phân quyền multi-level vì đây là requirement bắt buộc từ sếp mình. Cảm ơn nhé.
                  </div>
                </div>
              </div>

              {/* Email 3 */}
              <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm hover:border-blue-200 dark:hover:border-blue-900 transition-colors cursor-pointer flex gap-4">
                <div className="mt-1 h-8 w-8 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                  <ArrowRight className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate pr-4">Xác nhận lịch hẹn demo tính năng phân quyền</div>
                    <div className="text-xs text-zinc-500 whitespace-nowrap">4 ngày trước</div>
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-2">To: Alice Smith (alice.s@techcorp.com)</div>
                  <div className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    Dạ vâng, bên em đã nhận thông tin và sẽ gửi link Google Meet cho chị và team vào sáng thứ 5 nhé. Team kỹ thuật bên em sẽ chuẩn bị demo chi tiết...
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Badge variant="outline" className="text-xs text-zinc-500">Đã gửi (Delivered)</Badge>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </TabsContent>

        {/* Tab: Meetings */}
        <TabsContent value="meetings" className="flex-1 overflow-y-auto p-6 lg:p-8 m-0 focus-visible:outline-none">
          <div className="w-full space-y-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold dark:text-zinc-100">Lịch Cuộc Họp (2)</h3>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                <Calendar className="h-4 w-4 mr-2" /> Lên Lịch Họp Mới
              </Button>
            </div>

            <div className="space-y-4">
              {/* Upcoming Meeting */}
              <div className="bg-white dark:bg-zinc-900 border border-blue-200 dark:border-blue-900 p-5 rounded-xl shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 dark:bg-blue-900/40 dark:text-blue-400 border-0">Sắp diễn ra</Badge>
                      <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Ngày mai, 14:00 - 15:00</span>
                    </div>
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-1">Demo tính năng phân quyền (Phase 2)</h4>
                    <div className="text-sm text-zinc-600 dark:text-zinc-400 flex items-center gap-2">
                      <Globe className="h-4 w-4" /> Google Meet (meet.google.com/abc-xyz)
                    </div>
                  </div>
                  <div className="flex flex-col justify-end items-end gap-3">
                    <div className="flex -space-x-2 overflow-hidden">
                      <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-zinc-950" src="https://i.pravatar.cc/150?u=a" alt="" />
                      <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-zinc-950" src="https://i.pravatar.cc/150?u=b" alt="" />
                      <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 ring-2 ring-white dark:ring-zinc-950 text-xs font-medium text-zinc-500">+2</div>
                    </div>
                    <Button variant="outline" size="sm">Tham gia họp</Button>
                  </div>
                </div>
              </div>

              {/* Past Meeting */}
              <div className="bg-zinc-50/50 dark:bg-zinc-900/50 border dark:border-zinc-800 p-5 rounded-xl shadow-sm opacity-80 hover:opacity-100 transition-opacity">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-zinc-500">Đã kết thúc</Badge>
                      <span className="text-sm text-zinc-500">Thứ Ba tuần trước, 09:30 - 10:30</span>
                    </div>
                    <h4 className="text-base font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Khảo sát yêu cầu triển khai CRM</h4>
                    <div className="text-sm text-zinc-500 flex items-center gap-2 mb-3">
                      <MapPin className="h-4 w-4" /> Tại văn phòng khách hàng (Keangnam)
                    </div>
                    <div className="bg-white dark:bg-zinc-950 border dark:border-zinc-800 p-3 rounded-lg text-sm text-zinc-600 dark:text-zinc-400">
                      <strong>Meeting Note:</strong> Khách hàng muốn tích hợp với phần mềm kế toán MISA. Cần gửi báo giá bổ sung module API.
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </TabsContent>


      </Tabs>
    </div>
  );
}
