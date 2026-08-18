"use client";

import { useState } from "react";
import { X, PlayCircle, Send, CheckCircle2, FileText, Phone, Mail, Building2, User, Clock, CheckSquare, Paperclip, Plus } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";

interface DealDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  dealId: string | null;
}

export function DealDetailDrawer({ isOpen, onClose, dealId }: DealDetailDrawerProps) {
  const [tasks, setTasks] = useState([
    { id: 1, title: "Gọi điện khảo sát nhu cầu chi tiết", completed: true, date: "Hôm qua" },
    { id: 2, title: "Gửi báo giá bản Draft", completed: false, date: "Hôm nay, 15:00" },
    { id: 3, title: "Hẹn lịch Demo sản phẩm", completed: false, date: "Ngày mai" },
  ]);

  if (!dealId) return null;

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()} direction="right">
      <DrawerContent className="w-full sm:w-[85vw] md:w-[75vw] lg:w-[65vw] h-full rounded-t-none border-l dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 mt-0 ml-auto flex flex-col">
        <DrawerHeader className="border-b bg-white dark:bg-zinc-950 dark:border-zinc-800 px-6 py-4 flex justify-between items-center shrink-0">
          <div>
            <div className="flex items-center gap-3">
              <DrawerTitle className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                Enterprise License Upgrade
              </DrawerTitle>
              <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800">
                Thương lượng (80%)
              </Badge>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-4">
              <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> TechCorp Inc.</span>
              <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> Alice S. (Owner)</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Chốt Won</Button>
            <DrawerClose asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800">
                <X className="h-4 w-4" />
              </Button>
            </DrawerClose>
          </div>
        </DrawerHeader>

        <div className="flex flex-1 overflow-hidden">
          {/* Left Column: Overview */}
          <div className="w-1/3 bg-white dark:bg-zinc-950 border-r dark:border-zinc-800 p-6 overflow-y-auto hidden md:block">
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
                    +
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Tabs */}
          <div className="flex-1 flex flex-col overflow-hidden bg-zinc-50/50 dark:bg-zinc-950/50">
            <Tabs defaultValue="timeline" className="flex flex-col flex-1 h-full">
              <div className="px-6 pt-4 border-b dark:border-zinc-800 bg-white dark:bg-zinc-950">
                <TabsList className="bg-zinc-100 dark:bg-zinc-900 h-10">
                  <TabsTrigger value="timeline" className="text-xs px-4">Timeline & Ghi chú</TabsTrigger>
                  <TabsTrigger value="tasks" className="text-xs px-4">
                    Tasks <Badge variant="secondary" className="ml-2 h-4 px-1 text-[10px]">2</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="email" className="text-xs px-4">Email</TabsTrigger>
                  <TabsTrigger value="docs" className="text-xs px-4">Tài liệu đính kèm</TabsTrigger>
                </TabsList>
              </div>

              {/* Tab: Timeline */}
              <TabsContent value="timeline" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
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
                    <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-3 rounded-lg shadow-sm">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-semibold dark:text-zinc-100">Bob M.</span>
                        <span className="text-xs text-zinc-500">Hôm nay, 10:45</span>
                      </div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-300">Khách hàng yêu cầu thêm báo giá cho gói Premium thay vì gói Basic. Đã gửi yêu cầu sang team kỹ thuật để estimate lại.</p>
                    </div>
                  </div>

                  {/* Item 2: Call record */}
                  <div className="relative">
                    <div className="absolute -left-[31px] bg-blue-100 dark:bg-blue-900 p-1.5 rounded-full ring-4 ring-zinc-50 dark:ring-zinc-950">
                      <Phone className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-3 rounded-lg shadow-sm">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-semibold dark:text-zinc-100">Alice S. <span className="font-normal text-zinc-500">đã gọi điện (Outbound)</span></span>
                        <span className="text-xs text-zinc-500">Hôm qua, 14:30</span>
                      </div>
                      <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-950 border dark:border-zinc-800 p-2 rounded-md">
                        <PlayCircle className="h-6 w-6 text-blue-500 cursor-pointer" />
                        <div className="flex-1">
                          <div className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full w-full overflow-hidden">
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
                    <div>
                      <div className="text-sm text-zinc-600 dark:text-zinc-400">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100">Alice S.</span> đã chuyển deal này sang 
                        <Badge className="ml-2 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">Thương lượng (80%)</Badge>
                      </div>
                      <div className="text-xs text-zinc-500 mt-1">2 ngày trước</div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab: Tasks */}
              <TabsContent value="tasks" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-sm">Danh sách công việc</h3>
                  <Button variant="outline" size="sm" className="h-8">
                    <Plus className="h-3 w-3 mr-1" /> Thêm Task
                  </Button>
                </div>
                <div className="space-y-2">
                  {tasks.map(task => (
                    <div key={task.id} className={`flex items-start gap-3 p-3 border dark:border-zinc-800 rounded-lg transition-colors ${task.completed ? 'bg-zinc-50/50 dark:bg-zinc-900/20' : 'bg-white dark:bg-zinc-900'}`}>
                      <Checkbox 
                        checked={task.completed} 
                        onCheckedChange={() => toggleTask(task.id)}
                        className="mt-0.5"
                      />
                      <div className="flex-1">
                        <div className={`text-sm font-medium ${task.completed ? 'line-through text-zinc-400 dark:text-zinc-600' : 'text-zinc-900 dark:text-zinc-100'}`}>
                          {task.title}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[11px] flex items-center gap-1 ${task.completed ? 'text-zinc-400' : 'text-amber-600 dark:text-amber-400'}`}>
                            <Clock className="h-3 w-3" /> {task.date}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              {/* Tab: Email */}
              <TabsContent value="email" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
                <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-lg p-1">
                  <div className="border-b dark:border-zinc-800 px-3 py-2 text-sm flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                    <span className="font-medium w-12 text-zinc-400">Đến:</span>
                    john@techcorp.com
                  </div>
                  <div className="border-b dark:border-zinc-800 px-3 py-2 text-sm flex items-center gap-2">
                    <span className="font-medium w-12 text-zinc-400">Tiêu đề:</span>
                    <input className="flex-1 bg-transparent outline-none dark:text-zinc-100" defaultValue="Báo giá gia hạn bản quyền phần mềm" />
                  </div>
                  <div className="p-3">
                    <Textarea 
                      className="min-h-[200px] border-0 focus-visible:ring-0 p-0 resize-none dark:bg-zinc-900 dark:text-zinc-100" 
                      defaultValue={`Chào anh John,\n\nEm gửi anh báo giá cập nhật cho gói Premium như anh đã yêu cầu.\n\nAnh xem file đính kèm nhé.\n\nTrân trọng,\nAlice.`}
                    />
                  </div>
                  <div className="border-t dark:border-zinc-800 p-2 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50 rounded-b-lg">
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500"><Paperclip className="h-4 w-4" /></Button>
                      <Badge variant="outline" className="text-xs bg-white dark:bg-zinc-800">Quotation_v2.pdf <X className="h-3 w-3 ml-1 cursor-pointer" /></Badge>
                    </div>
                    <Button className="h-8 bg-blue-600 hover:bg-blue-700 text-white"><Send className="h-3 w-3 mr-2" /> Gửi Email</Button>
                  </div>
                </div>
              </TabsContent>

              {/* Tab: Docs */}
              <TabsContent value="docs" className="flex-1 overflow-y-auto p-6 m-0 focus-visible:outline-none">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-lg flex items-start gap-3 hover:border-blue-300 transition-colors cursor-pointer">
                    <div className="p-2 bg-red-100 text-red-600 rounded-md">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold dark:text-zinc-100">Quotation_Premium_v2.pdf</div>
                      <div className="text-xs text-zinc-500 mt-0.5">1.2 MB • Hôm nay, 09:00</div>
                    </div>
                  </div>
                  <div className="p-4 border dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-lg flex items-start gap-3 hover:border-blue-300 transition-colors cursor-pointer">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-md">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold dark:text-zinc-100">TechCorp_Requirements.docx</div>
                      <div className="text-xs text-zinc-500 mt-0.5">2.4 MB • 10/08/2026</div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
