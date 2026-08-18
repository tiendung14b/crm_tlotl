import { Sparkles } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export function MainContent() {
  return (
    <div className="flex-1 bg-white p-8 overflow-y-auto">
      <Tabs defaultValue="overview" className="w-full">
        <div className="flex items-center justify-between border-b pb-0 mb-6">
          <TabsList className="h-10 bg-transparent p-0 gap-6">
            <TabsTrigger
              value="overview"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-black px-0 py-2"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger value="activity" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-2 text-zinc-500">
              Activity
            </TabsTrigger>
            <TabsTrigger value="intelligence" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-2 text-zinc-500">
              Intelligence
            </TabsTrigger>
            <TabsTrigger value="deals" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-2 text-zinc-500">
              Deals
            </TabsTrigger>
            <TabsTrigger value="notes" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-2 text-zinc-500">
              Notes
            </TabsTrigger>
            <TabsTrigger value="emails" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-2 text-zinc-500">
              Emails
            </TabsTrigger>
            <TabsTrigger value="customize" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-2 text-zinc-500">
              Customize
            </TabsTrigger>
          </TabsList>

          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-blue-600 bg-blue-50/50 border-blue-200 hover:bg-blue-50">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="font-medium text-xs">AI Summary</span>
          </Button>
        </div>

        <TabsContent value="overview" className="mt-0 outline-none">
          <div className="flex flex-col gap-6">
            <h2 className="text-lg font-semibold text-zinc-900">Profile Overview</h2>

            <div className="flex flex-col gap-6 w-full max-w-4xl">
              <div className="grid grid-cols-[200px_1fr] items-start border-b border-zinc-100 pb-4">
                <span className="text-sm font-medium text-zinc-500">About</span>
                <p className="text-sm text-zinc-700 leading-relaxed">
                  Interested in expanding product design support for upcoming feature launches. Requested pricing breakdown by service tier.{" "}
                  <a href="#" className="text-blue-600 hover:underline">See more</a>
                </p>
              </div>

              <div className="grid grid-cols-[200px_1fr] items-center border-b border-zinc-100 pb-4">
                <span className="text-sm font-medium text-zinc-500">Source</span>
                <span className="text-sm text-zinc-700">Website Contact</span>
              </div>

              <div className="grid grid-cols-[200px_1fr] items-center border-b border-zinc-100 pb-4">
                <span className="text-sm font-medium text-zinc-500">Associated Company</span>
                <span className="text-sm text-zinc-700">Revolut Inc.</span>
              </div>

              <div className="grid grid-cols-[200px_1fr] items-center">
                <span className="text-sm font-medium text-zinc-500">Company Phone</span>
                <a href="#" className="text-sm text-blue-600 hover:underline">
                  +974 5550247
                </a>
              </div>
            </div>
          </div>
        </TabsContent>
        {/* Other Tabs content would go here, leaving empty for mock */}
      </Tabs>
    </div>
  );
}
