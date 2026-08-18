"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Bell, Settings } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProfileSidebar } from "@/components/customers/ProfileSidebar";
import { ActivityTimeline } from "@/components/customers/ActivityTimeline";
import { FloatingEmailComposer } from "@/components/customers/FloatingEmailComposer";

export default function CustomerDetail360({ params }: { params: { id: string } }) {
  const [isEmailOpen, setIsEmailOpen] = useState(false);

  // In a real app, fetch data based on params.id
  const customerName = "TechCorp Solutions";

  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50 relative">
      <Header />
      
      {/* 360 Header Bar */}
      <div className="h-14 shrink-0 bg-white dark:bg-zinc-950 border-b dark:border-zinc-800 px-6 flex items-center justify-between">
        <div className="flex items-center text-sm">
          <Link href="/sales/customers" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">Khách hàng</Link>
          <ChevronRight className="h-4 w-4 mx-1 text-zinc-400" />
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">{customerName}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative hidden md:block">
            <Input 
              placeholder="Search in profile (Cmd+K)" 
              className="h-8 w-64 bg-zinc-100 dark:bg-zinc-900 border-transparent text-xs" 
            />
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500"><Bell className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500"><Settings className="h-4 w-4" /></Button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Column */}
        <ProfileSidebar onOpenEmail={() => setIsEmailOpen(true)} />

        {/* Right Column */}
        <ActivityTimeline />

      </div>

      {/* Floating Popover */}
      <FloatingEmailComposer 
        isOpen={isEmailOpen} 
        onClose={() => setIsEmailOpen(false)}
        customerName="Alice Smith"
        customerEmail="alice.s@techcorp.com"
      />
    </div>
  );
}
