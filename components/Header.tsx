import { Search, Star, Bell, Copy, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-6">
      <div className="flex items-center gap-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/contacts" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
                Contacts
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold text-zinc-900 dark:text-zinc-100">
                Mike Banner
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative w-64 hidden md:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
          <Input
            type="search"
            placeholder="Search..."
            className="h-9 w-full bg-zinc-50 dark:bg-zinc-900 pl-9 pr-12 text-sm border-zinc-200 dark:border-zinc-800 focus-visible:ring-1 focus-visible:ring-zinc-300"
          />
          <div className="absolute right-2.5 top-2.5 flex items-center gap-1 text-[10px] font-medium text-zinc-400">
            <kbd className="font-sans">⌘K</kbd>
          </div>
        </div>

        <div className="flex items-center gap-1 text-zinc-500">
          <ThemeToggle />
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <Star className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <Bell className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <Copy className="h-4 w-4" />
          </Button>
        </div>

        <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 hidden sm:block" />

        <div className="hidden sm:flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-9 gap-1 font-medium">
            Actions <ChevronDown className="h-4 w-4 text-zinc-500" />
          </Button>
          <Button variant="outline" size="sm" className="h-9 gap-1 font-medium">
            Import <ChevronDown className="h-4 w-4 text-zinc-500" />
          </Button>
          <Button size="sm" className="h-9 bg-[#0f172a] hover:bg-[#1e293b] text-white font-medium dark:bg-white dark:text-black dark:hover:bg-zinc-200">
            Create Contact
          </Button>
        </div>
      </div>
    </header>
  );
}
