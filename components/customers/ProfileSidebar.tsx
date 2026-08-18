"use client";

import { Building2, MapPin, Globe, Clock, Phone, Mail, FileText, Calendar, MoreHorizontal, MessageSquare, Link as LinkIcon, Plus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

interface ProfileSidebarProps {
  onOpenEmail: () => void;
}

export function ProfileSidebar({ onOpenEmail }: ProfileSidebarProps) {
  return (
    <div className="w-full md:w-[320px] shrink-0 bg-white dark:bg-zinc-950 border-r dark:border-zinc-800 flex flex-col h-full overflow-y-auto">
      {/* Top Profile Header */}
      <div className="p-6 border-b dark:border-zinc-800 flex flex-col items-center text-center relative">
        <Badge variant="outline" className="absolute top-4 right-4 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">
          Active
        </Badge>
        <Avatar className="h-20 w-20 mb-4 border-2 border-zinc-100 dark:border-zinc-800">
          <AvatarImage src="https://i.pravatar.cc/150?u=a" />
          <AvatarFallback className="text-xl bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">TC</AvatarFallback>
        </Avatar>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight mb-1">TechCorp Solutions</h2>
        <div className="text-sm text-zinc-500 flex items-center gap-1">
          <Building2 className="h-3.5 w-3.5" /> B2B Enterprise
        </div>
        
        {/* Quick Actions (Round Buttons) */}
        <div className="flex items-center justify-center gap-3 mt-6 w-full">
          <div className="flex flex-col items-center gap-1 group cursor-pointer" onClick={onOpenEmail}>
            <div className="h-10 w-10 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:bg-blue-100 transition-colors">
              <Mail className="h-4 w-4" />
            </div>
            <span className="text-[10px] font-medium text-zinc-500">Email</span>
          </div>
          <div className="flex flex-col items-center gap-1 group cursor-pointer">
            <div className="h-10 w-10 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-100 transition-colors">
              <Phone className="h-4 w-4" />
            </div>
            <span className="text-[10px] font-medium text-zinc-500">Call</span>
          </div>
          <div className="flex flex-col items-center gap-1 group cursor-pointer">
            <div className="h-10 w-10 rounded-full bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:bg-purple-100 transition-colors">
              <Calendar className="h-4 w-4" />
            </div>
            <span className="text-[10px] font-medium text-zinc-500">Meet</span>
          </div>
          <div className="flex flex-col items-center gap-1 group cursor-pointer">
            <div className="h-10 w-10 rounded-full bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:bg-amber-100 transition-colors">
              <FileText className="h-4 w-4" />
            </div>
            <span className="text-[10px] font-medium text-zinc-500">Note</span>
          </div>
        </div>
      </div>

      {/* Details List */}
      <div className="p-6 border-b dark:border-zinc-800 space-y-4">
        <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Thông tin công ty</h3>
        
        <div className="flex items-start gap-3">
          <MapPin className="h-4 w-4 text-zinc-400 mt-0.5" />
          <div>
            <div className="text-sm font-medium dark:text-zinc-200">Keangnam Landmark 72</div>
            <div className="text-xs text-zinc-500">Hà Nội, Việt Nam</div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Globe className="h-4 w-4 text-zinc-400" />
          <a href="#" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">techcorp.solutions.vn</a>
        </div>
        
        <div className="flex items-center gap-3">
          <LinkIcon className="h-4 w-4 text-zinc-400" />
          <a href="#" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">linkedin.com/company/techcorp</a>
        </div>
        
        <div className="flex items-center gap-3">
          <Clock className="h-4 w-4 text-zinc-400" />
          <div className="text-sm dark:text-zinc-300">08:00 AM (ICT)</div>
        </div>
      </div>

      {/* Contacts List (B2B Specific) */}
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Người liên hệ (3)</h3>
          <Button variant="ghost" size="icon" className="h-5 w-5 text-zinc-400"><Plus className="h-3 w-3" /></Button>
        </div>
        
        <div className="space-y-3">
          {/* Contact 1 */}
          <div className="p-3 border dark:border-zinc-800 rounded-lg hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer group bg-zinc-50/50 dark:bg-zinc-900/30">
            <div className="flex items-center gap-3 mb-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src="https://i.pravatar.cc/150?u=a" />
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">Alice Smith</div>
                <div className="text-xs text-zinc-500">Giám đốc CNTT (Key Decision Maker)</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mt-2">
              <Phone className="h-3 w-3" /> 0901 234 567
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mt-1">
              <Mail className="h-3 w-3" /> alice.s@techcorp.com
            </div>
          </div>
          
          {/* Contact 2 */}
          <div className="p-3 border dark:border-zinc-800 rounded-lg hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer group bg-zinc-50/50 dark:bg-zinc-900/30">
            <div className="flex items-center gap-3 mb-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-amber-100 text-amber-700">MR</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">Mike Ross</div>
                <div className="text-xs text-zinc-500">Trưởng phòng Mua hàng</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mt-2">
              <Mail className="h-3 w-3" /> mike.procurement@techcorp.com
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
