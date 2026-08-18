"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, X, PlayCircle, Send, CheckCircle2, FileText, Phone, Mail, Building2, User, Clock, CheckSquare, Paperclip, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";

export default function DealDetail360() {
  const router = useRouter();
  const params = useParams();
  const dealId = params?.id;

  const [tasks, setTasks] = useState([
    { id: 1, title: "Gọi điện khảo sát nhu cầu chi tiết", completed: true, date: "Hôm qua" },
    { id: 2, title: "Gửi báo giá bản Draft", completed: false, date: "Hôm nay, 15:00" },
    { id: 3, title: "Hẹn lịch Demo sản phẩm", completed: false, date: "Ngày mai" },
  ]);

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div className="flex flex-col h-full bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Top Navigation & Header */}
      <div className="bg-white dark:bg-zinc-950 border-b dark:border-zinc-800 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center shrink-0 gap-4">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="mt-1 h-8 w-8 shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                Enterprise License Upgrade
              </h1>
              <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800">
                Thương lượng (80%)
              </Badge>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-4">
              <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> TechCorp Inc.</span>
              <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> Alice S. (Owner)</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Chốt Won</Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {/* Left Column: Overview */}
        <div className="w-full md:w-[320px] lg:w-[400px] shrink-0 bg-white dark:bg-zinc-950 border-r dark:border-zinc-800 p-6 overflow-y-auto">
          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Thông tin chung</h4>
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Giá trị dự kiến</div>
                  <div className="font-semibold text-emerald-600 dark:text-emerald-400 text-lg">45,000,000 VND</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Ngày tạo</div>
                  <div className="text-sm font-medium dark:text-zinc-200">12/08/2026</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Ngày dự kiến chốt</div>
                  <div className="text-sm font-medium dark:text-zinc-200">30/08/2026</div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Khách hàng</h4>
              <div className="p-3 border dark:border-zinc-800 rounded-lg bg-zinc-50 dark:bg-zinc-900/30">
                <div className="font-medium text-sm dark:text-zinc-100 mb-1">Mr. John Doe</div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">Giám đốc CNTT</div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                    <Phone className="h-3 w-3" /> 0901 234 567
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                    <Mail className="h-3 w-3" /> john@techcorp.com
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Người tham gia (Collaborators)</h4>
              <div className="flex flex-wrap gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="https://i.pravatar.cc/150?u=a" />
                  <AvatarFallback>AL</AvatarFallback>
                </Avatar>
                <Avatar className="h-8 w-8">
                  <AvatarImage src="https://i.pravatar.cc/150?u=b" />
                  <AvatarFallback>BM</AvatarFallback>
                </Avatar>
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-dashed dark:border-zinc-700">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Tabs */}
        <div className="flex-1 flex flex-col overflow-hidden bg-zinc-50/50 dark:bg-zinc-950/50">
          <Tabs defaultValue="timeline" className="flex flex-col flex-1 h-full">
            <div className="px-6 bg-white dark:bg-zinc-950 shrink-0">
              <TabsList className="bg-transparent w-full flex justify-start p-0 rounded-none overflow-x-auto overflow-y-hidden gap-6 border-b dark:border-zinc-800">
                <TabsTrigger value="timeline" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">Timeline & Ghi chú</TabsTrigger>
                <TabsTrigger value="tasks" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">
                  Tasks <Badge variant="secondary" className="ml-2 h-4 px-1 text-[10px]">2</Badge>
                </TabsTrigger>
                <TabsTrigger value="email" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">Email</TabsTrigger>
                <TabsTrigger value="docs" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 rounded-none h-12 px-1 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors bg-transparent border-b-2 border-transparent shrink-0">Tài liệu đính kèm</TabsTrigger>
              </TabsList>
            </div>

            {/* Tab: Timeline */}
            <TabsContent value="timeline" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
              <div className="w-full">
                <div className="mb-6">
                  <Textarea placeholder="Thêm ghi chú... (Sử dụng @ để tag người khác)" className="bg-white dark:bg-zinc-900 dark:border-zinc-800 mb-2" />
                  <div className="flex justify-end">
                    <Button size="sm">Lưu ghi chú</Button>
                  </div>
                </div>

                <div className="relative border-l-2 border-zinc-200 dark:border-zinc-800 ml-3 pl-6 space-y-8 py-2">
                  {/* Item 1: Note */}
                  <div className="relative">
                    <div className="absolute -left-[31px] bg-zinc-200 dark:bg-zinc-800 p-1.5 rounded-full ring-4 ring-zinc-50 dark:ring-zinc-950">
                      <FileText className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-400" />
                    </div>
                    <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-semibold dark:text-zinc-100">Bob M.</span>
                        <span className="text-xs text-zinc-500">Hôm nay, 10:45</span>
                      </div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">Khách hàng yêu cầu thêm báo giá cho gói Premium thay vì gói Basic. Đã gửi yêu cầu sang team kỹ thuật để estimate lại.</p>
                    </div>
                  </div>

                  {/* Item 2: Call record */}
                  <div className="relative">
                    <div className="absolute -left-[31px] bg-blue-100 dark:bg-blue-900 p-1.5 rounded-full ring-4 ring-zinc-50 dark:ring-zinc-950">
                      <Phone className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-sm font-semibold dark:text-zinc-100">Alice S. <span className="font-normal text-zinc-500">đã gọi điện (Outbound)</span></span>
                        <span className="text-xs text-zinc-500">Hôm qua, 14:30</span>
                      </div>
                      <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-950 border dark:border-zinc-800 p-3 rounded-lg">
                        <PlayCircle className="h-8 w-8 text-blue-500 cursor-pointer" />
                        <div className="flex-1">
                          <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full w-full overflow-hidden">
                            <div className="h-full bg-blue-500 w-1/3"></div>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-zinc-500">03:45</span>
                      </div>
                    </div>
                  </div>

                  {/* Item 3: Stage Change */}
                  <div className="relative">
                    <div className="absolute -left-[31px] bg-emerald-100 dark:bg-emerald-900 p-1.5 rounded-full ring-4 ring-zinc-50 dark:ring-zinc-950">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-4 rounded-xl shadow-sm">
                      <div className="text-sm text-zinc-600 dark:text-zinc-400">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">Alice S.</span> đã chuyển deal này sang 
                        <Badge className="ml-2 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">Thương lượng (80%)</Badge>
                      </div>
                      <div className="text-xs text-zinc-500 mt-2">2 ngày trước</div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Tab: Tasks */}
            <TabsContent value="tasks" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
              <div className="w-full">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-semibold text-sm">Danh sách công việc</h3>
                  <Button variant="outline" size="sm" className="h-8">
                    <Plus className="h-3 w-3 mr-1" /> Thêm Task
                  </Button>
                </div>
                <div className="space-y-3">
                  {tasks.map(task => (
                    <div key={task.id} className={`flex items-start gap-3 p-4 border dark:border-zinc-800 rounded-xl transition-colors ${task.completed ? 'bg-zinc-50/50 dark:bg-zinc-900/20' : 'bg-white dark:bg-zinc-900'}`}>
                      <Checkbox 
                        checked={task.completed} 
                        onCheckedChange={() => toggleTask(task.id)}
                        className="mt-0.5"
                      />
                      <div className="flex-1">
                        <div className={`text-sm font-medium ${task.completed ? 'line-through text-zinc-400 dark:text-zinc-600' : 'text-zinc-900 dark:text-zinc-100'}`}>
                          {task.title}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`text-[11px] flex items-center gap-1 ${task.completed ? 'text-zinc-400' : 'text-amber-600 dark:text-amber-400'}`}>
                            <Clock className="h-3 w-3" /> {task.date}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Tab: Email */}
            <TabsContent value="email" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
              <div className="w-full max-w-4xl mx-auto">
                <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
                  <div className="border-b dark:border-zinc-800 px-4 py-3 text-sm flex items-center gap-2 text-zinc-600 dark:text-zinc-300 bg-zinc-50/50 dark:bg-zinc-950/50">
                    <span className="font-medium w-12 text-zinc-500">Đến:</span>
                    john@techcorp.com
                  </div>
                  <div className="border-b dark:border-zinc-800 px-4 py-3 text-sm flex items-center gap-2 bg-zinc-50/50 dark:bg-zinc-950/50">
                    <span className="font-medium w-12 text-zinc-500">Tiêu đề:</span>
                    <input className="flex-1 bg-transparent outline-none dark:text-zinc-100 font-semibold" defaultValue="Báo giá gia hạn bản quyền phần mềm" />
                  </div>
                  <div className="p-4">
                    <Textarea 
                      className="min-h-[250px] border-0 focus-visible:ring-0 p-0 resize-none dark:bg-zinc-900 dark:text-zinc-100" 
                      defaultValue={`Chào anh John,\n\nEm gửi anh báo giá cập nhật cho gói Premium như anh đã yêu cầu.\n\nAnh xem file đính kèm nhé.\n\nTrân trọng,\nAlice.`}
                    />
                  </div>
                  <div className="border-t dark:border-zinc-800 p-4 flex justify-between items-center bg-zinc-50 dark:bg-zinc-950 rounded-b-xl">
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500"><Paperclip className="h-4 w-4" /></Button>
                      <Badge variant="outline" className="text-xs bg-white dark:bg-zinc-800 py-1"><FileText className="h-3 w-3 mr-1 text-blue-500" /> Quotation_v2.pdf <X className="h-3 w-3 ml-2 cursor-pointer hover:text-red-500" /></Badge>
                    </div>
                    <Button className="h-9 px-6 bg-blue-600 hover:bg-blue-700 text-white"><Send className="h-4 w-4 mr-2" /> Gửi Email</Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Tab: Docs */}
            <TabsContent value="docs" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
              <div className="w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 border dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl flex items-start gap-3 hover:border-blue-300 transition-colors cursor-pointer shadow-sm group">
                    <div className="p-2.5 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 rounded-lg group-hover:bg-red-100 transition-colors">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold dark:text-zinc-100 mb-1 line-clamp-1">Quotation_Premium_v2.pdf</div>
                      <div className="text-xs text-zinc-500">1.2 MB • Hôm nay, 09:00</div>
                    </div>
                  </div>
                  <div className="p-4 border dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-xl flex items-start gap-3 hover:border-blue-300 transition-colors cursor-pointer shadow-sm group">
                    <div className="p-2.5 bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded-lg group-hover:bg-blue-100 transition-colors">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold dark:text-zinc-100 mb-1 line-clamp-1">TechCorp_Requirements.docx</div>
                      <div className="text-xs text-zinc-500">2.4 MB • 10/08/2026</div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
