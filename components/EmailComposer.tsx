import { X, Bold, Italic, Underline, Strikethrough, AlignLeft, List, Link, Image as ImageIcon, Sparkles, Paperclip, Copy } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function EmailComposer({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute right-12 bottom-12 w-[600px] bg-white rounded-xl shadow-2xl border border-zinc-200 flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-8 fade-in-20 duration-300">
      {/* Header Controls */}
      <div className="flex items-center p-2 border-b border-zinc-100">
        <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-500 hover:text-zinc-900" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Header Fields */}
      <div className="flex flex-col px-4 py-3 border-b border-zinc-100 gap-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-zinc-500 min-w-[30px]">To:</span>
          <div className="flex items-center gap-1.5 bg-zinc-100 px-2 py-1 rounded-md">
            <Avatar className="h-4 w-4">
              <AvatarImage src="https://i.pravatar.cc/150?u=mike" />
              <AvatarFallback>MB</AvatarFallback>
            </Avatar>
            <span className="text-xs font-medium text-zinc-900">Mike Banner</span>
            <X className="h-3 w-3 text-zinc-400 cursor-pointer hover:text-zinc-700" />
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-zinc-500 min-w-[30px] whitespace-nowrap">Subject:</span>
          <span className="text-zinc-900">Inquiry about Design</span>
        </div>
      </div>

      {/* Body Area */}
      <div className="p-4 text-[13px] text-zinc-800 leading-relaxed font-sans min-h-[300px] max-h-[400px] overflow-y-auto">
        <p className="mb-4">Hi Mike Banner,</p>
        <p className="mb-4">
          I came across your SaaS product design work on Dribbble and was impressed by your dashboard designs.
        </p>
        <p className="mb-4">
          We're currently building a candidate pipeline for upcoming product design opportunities with startups we work with, ranging from early-stage to scaling SaaS products.
        </p>
        <p className="mb-4">
          We're particularly looking for designers experienced in platforms like LMS, logistics systems, or other complex SaaS products.
        </p>
        <p className="mb-4">
          The ideal candidate should have strong end-to-end product design experience, including research, UI Design, prototyping, and creating scalable design systems, especially for data-heavy dashboards.
        </p>
        <p className="mb-4">
          These opportunities include both freelance/contract projects and full-time roles with a focus on UX.
        </p>
        <p className="mb-4 relative inline-block">
          <span className="line-through text-zinc-400 decoration-red-400 decoration-2">If you want</span> to exploring new opportunities, I'd love to connect and learn more about your work. Please feel free to share a link to your portfolio.
          
          {/* Mock AI Suggestion Tooltip */}
          <div className="absolute left-0 -top-8 bg-blue-50 text-blue-700 text-xs px-2 py-1.5 rounded-md font-medium border border-blue-100 flex items-center gap-1 shadow-sm whitespace-nowrap z-10">
            <Sparkles className="h-3 w-3" />
            If you're open
          </div>
        </p>
        <p className="mt-8 mb-1">Harry Potter</p>
        <p className="text-zinc-500">Recruitment & Talent Sourcing</p>
      </div>

      {/* Formatting Toolbar */}
      <div className="p-3 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-600">
            <span className="flex items-center gap-1 cursor-pointer hover:text-zinc-900">
              Circular <ChevronDown className="h-3 w-3" />
            </span>
            <span className="flex items-center gap-1 cursor-pointer hover:text-zinc-900">
              13pt <ChevronDown className="h-3 w-3" />
            </span>
          </div>

          <div className="h-4 w-px bg-zinc-300 mx-1" />

          <div className="flex items-center gap-1">
            <ToolbarButton icon={Bold} />
            <ToolbarButton icon={Italic} />
            <ToolbarButton icon={Underline} />
            <ToolbarButton icon={Strikethrough} />
            <ToolbarButton icon={AlignLeft} />
            <ToolbarButton icon={List} />
            <ToolbarButton icon={Link} />
            <ToolbarButton icon={ImageIcon} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button size="icon" variant="outline" className="h-7 w-7 rounded-md bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100">
            <Sparkles className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7 text-zinc-500 hover:text-zinc-900">
            <Paperclip className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7 text-zinc-500 hover:text-zinc-900">
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function ToolbarButton({ icon: Icon }: { icon: any }) {
  return (
    <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200">
      <Icon className="h-3.5 w-3.5" />
    </Button>
  );
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
