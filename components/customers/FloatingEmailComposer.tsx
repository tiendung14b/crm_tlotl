"use client";

import { useState } from "react";
import { X, Minus, Maximize2, Paperclip, Sparkles, Send, Type, Link, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface FloatingEmailComposerProps {
  isOpen: boolean;
  onClose: () => void;
  customerName: string;
  customerEmail: string;
}

export function FloatingEmailComposer({ isOpen, onClose, customerName, customerEmail }: FloatingEmailComposerProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isOpen) return null;

  return (
    <div 
      className={`fixed z-50 bottom-0 right-4 md:right-10 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-t-xl shadow-2xl transition-all duration-300 ease-in-out flex flex-col ${
        isMinimized ? "w-[300px] h-[48px]" : 
        isExpanded ? "w-[90vw] md:w-[80vw] lg:w-[60vw] h-[80vh]" : 
        "w-[450px] h-[550px]"
      }`}
    >
      {/* Header */}
      <div 
        className="flex justify-between items-center px-4 py-3 border-b dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 rounded-t-xl cursor-pointer"
        onClick={() => setIsMinimized(!isMinimized)}
      >
        <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          Gửi Email: <span className="font-normal text-zinc-500">{customerName}</span>
        </div>
        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-500" onClick={() => setIsMinimized(!isMinimized)}>
            <Minus className="h-3 w-3" />
          </Button>
          {!isMinimized && (
            <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-500" onClick={() => setIsExpanded(!isExpanded)}>
              <Maximize2 className="h-3 w-3" />
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-500 hover:text-red-500" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Body */}
      {!isMinimized && (
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="border-b dark:border-zinc-800 px-4 py-2 flex items-center gap-2 text-sm">
            <span className="text-zinc-500 w-8">To:</span>
            <div className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-0.5 rounded text-xs font-medium border border-blue-200 dark:border-blue-800">
              {customerEmail}
            </div>
          </div>
          
          <div className="border-b dark:border-zinc-800 px-4 py-2 flex items-center gap-2 text-sm">
            <span className="text-zinc-500 w-8">Sub:</span>
            <Input 
              className="border-0 focus-visible:ring-0 px-0 h-7 text-sm font-semibold dark:bg-zinc-950 dark:text-zinc-100" 
              placeholder="Subject..."
              defaultValue="Inquiry about Komoberi CRM Services"
            />
          </div>

          <div className="flex-1 p-4 overflow-y-auto">
            <Textarea 
              className="min-h-full border-0 focus-visible:ring-0 p-0 resize-none text-sm leading-relaxed dark:bg-zinc-950 dark:text-zinc-100"
              placeholder="Write your email here..."
              defaultValue={`Hi ${customerName.split(' ')[0]},\n\nI hope this email finds you well.\n\nFollowing up on our previous conversation regarding the CRM implementation for your team. I have attached the updated proposal for your review.\n\nPlease let me know if you have any questions.\n\nBest regards,\nAlice S.\nSenior Account Executive\nKomoberi CRM`}
            />
          </div>

          {/* Toolbar & Footer */}
          <div className="mt-auto bg-zinc-50 dark:bg-zinc-900 border-t dark:border-zinc-800 p-3 flex flex-col gap-3">
            <div className="flex items-center gap-1 text-zinc-500 border-b dark:border-zinc-800 pb-2">
              <Button variant="ghost" size="icon" className="h-7 w-7"><Type className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-7 w-7"><Link className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-7 w-7"><List className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-7 w-7"><Paperclip className="h-4 w-4" /></Button>
              <div className="flex-1"></div>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/30">
                <Sparkles className="h-3 w-3 mr-1" /> AI Assistant
              </Button>
            </div>
            <div className="flex justify-between items-center">
              <Button variant="ghost" size="sm" className="text-zinc-500" onClick={onClose}>Discard</Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm" onClick={onClose}>
                <Send className="h-4 w-4 mr-2" /> Send
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
