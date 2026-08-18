"use client";

import { X, Send, Paperclip, MoreHorizontal, MessageSquare, Phone, Mail, Clock, AlertCircle, CheckCircle2, UserPlus, Forward } from "lucide-react";
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

interface TicketDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  ticketId: string | null;
}

export function TicketDetailDrawer({ isOpen, onClose, ticketId }: TicketDetailDrawerProps) {
  if (!ticketId) return null;

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()} direction="right">
      <DrawerContent className="w-full sm:w-[500px] md:w-[600px] h-full rounded-t-none border-l dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 mt-0 ml-auto flex flex-col">
        
        {/* Header */}
        <DrawerHeader className="border-b bg-white dark:bg-zinc-950 dark:border-zinc-800 px-6 py-4 shrink-0 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-zinc-500">#{ticketId}</span>
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800">
                  Đang xử lý
                </Badge>
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800">
                  Ưu tiên: Cao
                </Badge>
              </div>
              <DrawerTitle className="text-xl font-bold text-zinc-900 dark:text-zinc-50 leading-tight mt-2">
                Lỗi không đăng nhập được app trên iOS
              </DrawerTitle>
            </div>
            <DrawerClose asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-zinc-500 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800">
                <X className="h-4 w-4" />
              </Button>
            </DrawerClose>
          </div>
          
          <div className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50 p-3 rounded-lg border dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src="https://i.pravatar.cc/150?u=customer1" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div>
                <div className="text-sm font-semibold dark:text-zinc-100">John Doe (TechCorp)</div>
                <div className="text-xs text-zinc-500">john.doe@techcorp.com</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="h-8 w-8"><Phone className="h-4 w-4 text-zinc-500" /></Button>
              <Button variant="outline" size="icon" className="h-8 w-8"><Mail className="h-4 w-4 text-zinc-500" /></Button>
            </div>
          </div>
        </DrawerHeader>

        {/* SLA & Action Bar */}
        <div className="bg-white dark:bg-zinc-900 border-b dark:border-zinc-800 px-6 py-3 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              <AlertCircle className="h-3.5 w-3.5" />
              SLA Quá hạn: -2h 15m
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8">
              <Forward className="h-3.5 w-3.5 mr-1" /> Chuyển giao
            </Button>
            <Button size="sm" className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white">
              <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Đóng Ticket
            </Button>
          </div>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Customer Message */}
          <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8 mt-1 shrink-0">
              <AvatarImage src="https://i.pravatar.cc/150?u=customer1" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1 max-w-[85%]">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold dark:text-zinc-200">John Doe</span>
                <span className="text-xs text-zinc-500">Hôm qua, 10:23 AM</span>
              </div>
              <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-3 rounded-2xl rounded-tl-sm text-sm text-zinc-700 dark:text-zinc-300 shadow-sm">
                Chào các bạn, từ sáng nay mình cập nhật app trên iOS thì không thể login vào hệ thống được nữa. Nó cứ báo lỗi "Network Timeout" mặc dù mạng công ty vẫn bình thường. Các bạn kiểm tra giúp mình gấp nhé.
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs bg-zinc-50 dark:bg-zinc-800 text-zinc-500">
                  <Paperclip className="h-3 w-3 mr-1" /> screenshot_error.png
                </Badge>
              </div>
            </div>
          </div>

          {/* System Message */}
          <div className="flex justify-center">
            <div className="bg-zinc-200/50 dark:bg-zinc-800/50 px-3 py-1 rounded-full text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              Alice S. đã nhận xử lý ticket này
            </div>
          </div>

          {/* Support Reply */}
          <div className="flex items-start gap-3 flex-row-reverse">
            <Avatar className="h-8 w-8 mt-1 shrink-0">
              <AvatarImage src="https://i.pravatar.cc/150?u=harry" />
              <AvatarFallback>AD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1 max-w-[85%] items-end">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Hôm qua, 10:45 AM</span>
                <span className="text-sm font-semibold dark:text-zinc-200">Admin User (You)</span>
              </div>
              <div className="bg-blue-600 dark:bg-blue-600 text-white p-3 rounded-2xl rounded-tr-sm text-sm shadow-sm">
                Dạ em chào anh John, Komoberi đã ghi nhận tình trạng lỗi của anh. Team kỹ thuật bên em đang kiểm tra lại hệ thống server xác thực cho bản cập nhật iOS mới nhất. Mong anh thông cảm chờ một lát, em sẽ báo lại anh ngay khi có kết quả ạ.
              </div>
            </div>
          </div>

          {/* Internal Note */}
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 mt-1 shrink-0 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="flex flex-col gap-1 max-w-[85%] w-full">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-amber-700 dark:text-amber-500">Internal Note</span>
                <span className="text-xs text-zinc-500">Hôm qua, 11:00 AM</span>
              </div>
              <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 p-3 rounded-2xl rounded-tl-sm text-sm text-amber-800 dark:text-amber-400/90 shadow-sm italic">
                @DevTeam_iOS: Đã có 3 khách hàng báo lỗi Network Timeout bản build v2.4.1. Mọi người check gấp API gateway xem có block request từ client mới không nhé.
              </div>
            </div>
          </div>
          
          {/* Customer Followup */}
          <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8 mt-1 shrink-0">
              <AvatarImage src="https://i.pravatar.cc/150?u=customer1" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1 max-w-[85%]">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold dark:text-zinc-200">John Doe</span>
                <span className="text-xs text-zinc-500">Hôm nay, 08:30 AM</span>
              </div>
              <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-3 rounded-2xl rounded-tl-sm text-sm text-zinc-700 dark:text-zinc-300 shadow-sm">
                Hi bạn, tình hình sao rồi nhỉ? Mình cần vào app gấp để lấy báo cáo cuộc họp sáng nay.
              </div>
            </div>
          </div>
          
        </div>

        {/* Reply Area */}
        <div className="bg-white dark:bg-zinc-950 border-t dark:border-zinc-800 p-4 shrink-0">
          <div className="border dark:border-zinc-800 rounded-xl overflow-hidden focus-within:ring-1 focus-within:ring-blue-500 transition-all bg-zinc-50/50 dark:bg-zinc-900/50">
            <Textarea 
              className="min-h-[100px] border-0 focus-visible:ring-0 resize-none bg-transparent dark:text-zinc-100 p-3 text-sm" 
              placeholder="Nhập nội dung phản hồi khách hàng (Sử dụng @ để tạo Internal Note)..."
            />
            <div className="flex justify-between items-center p-2 bg-white dark:bg-zinc-950 border-t dark:border-zinc-800">
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500">
                  <UserPlus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" className="h-8 text-zinc-500">
                  Lưu nháp
                </Button>
                <Button size="sm" className="h-8 bg-blue-600 hover:bg-blue-700 text-white">
                  <Send className="h-3.5 w-3.5 mr-1.5" /> Gửi phản hồi
                </Button>
              </div>
            </div>
          </div>
        </div>

      </DrawerContent>
    </Drawer>
  );
}
