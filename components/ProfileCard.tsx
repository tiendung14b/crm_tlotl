import { FileText, Mail, CheckSquare, Video, MoreHorizontal, ChevronUp } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function ProfileCard({ onOpenEmail }: { onOpenEmail?: () => void }) {
  return (
    <div className="w-[300px] border-r min-h-screen bg-white p-6 flex flex-col gap-6">
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center mt-2">
        <Avatar className="h-20 w-20 mb-4">
          <AvatarImage src="https://i.pravatar.cc/150?u=mike" alt="Mike Banner" />
          <AvatarFallback>MB</AvatarFallback>
        </Avatar>
        <h2 className="text-xl font-semibold text-zinc-900">Mike Banner</h2>
        <p className="text-sm text-zinc-500 mt-1">Senior Product Designer at Revolut</p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between px-2">
        <ActionButton icon={FileText} label="Note" />
        <ActionButton icon={Mail} label="Email" onClick={onOpenEmail} />
        <ActionButton icon={CheckSquare} label="Task" />
        <ActionButton icon={Video} label="Meet" />
        <ActionButton icon={MoreHorizontal} label="More" />
      </div>

      <div className="h-px w-full bg-zinc-100" />

      {/* Contact Details */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between cursor-pointer">
          <h3 className="text-sm font-semibold text-zinc-900">Contact Details</h3>
          <ChevronUp className="h-4 w-4 text-zinc-500" />
        </div>

        <div className="flex flex-col gap-4">
          <DetailItem label="WORK EMAIL" value="mike.banner@revolut.com" isLink />
          <DetailItem label="PHONE" value="+974 5550247" isLink />
          <DetailItem label="LOCATION" value="London, United Kingdom" />
          <DetailItem label="LANGUAGES" value="English, French" />
          <DetailItem label="LOCAL TIME" value="Mar 04, 2026 10:20 PM" />
          <DetailItem label="FIRST INTERACTION" value="Feb 14, 2026" />
        </div>
      </div>

      {/* Communication Preferences */}
      <div className="mt-4 flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-zinc-900">Communication Preferences</h3>
        <p className="text-xs text-zinc-500 leading-relaxed">
          Manage the types of emails and updates this contact receives.
        </p>
        <a href="#" className="text-xs text-blue-600 hover:underline">
          Manage subscriptions
        </a>
      </div>
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick }: { icon: any; label: string; onClick?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-1.5 cursor-pointer group" onClick={onClick}>
      <Button
        variant="outline"
        size="icon"
        className="h-10 w-10 rounded-full border-zinc-200 text-zinc-600 group-hover:bg-zinc-50 group-hover:text-zinc-900"
      >
        <Icon className="h-4 w-4" />
      </Button>
      <span className="text-[11px] font-medium text-zinc-600">{label}</span>
    </div>
  );
}

function DetailItem({ label, value, isLink }: { label: string; value: string; isLink?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-bold text-zinc-400 tracking-wider">{label}</span>
      {isLink ? (
        <a href="#" className="text-sm text-blue-600 hover:underline">
          {value}
        </a>
      ) : (
        <span className="text-sm text-zinc-900">{value}</span>
      )}
    </div>
  );
}
