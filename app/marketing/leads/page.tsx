"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { LeadToolbar } from "@/components/leads/LeadToolbar";
import { LeadTable } from "@/components/leads/LeadTable";
import { LeadScoreDrawer } from "@/components/leads/LeadScoreDrawer";
import { AddLeadModal, ConvertLeadModal } from "@/components/leads/LeadModals";

export default function LeadsPage() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [scoreDrawerLeadId, setScoreDrawerLeadId] = useState<string | null>(null);
  const [convertModalLeadId, setConvertModalLeadId] = useState<string | null>(null);

  return (
    <div className="flex flex-col flex-1 min-w-0 h-full bg-zinc-50/50 dark:bg-zinc-950/50">
      <Header />
      
      <div className="flex-1 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto">
          
          <LeadToolbar onOpenAddModal={() => setIsAddModalOpen(true)} />
          
          <LeadTable 
            onOpenScoreDrawer={(id) => setScoreDrawerLeadId(id)}
            onOpenConvertModal={(id) => setConvertModalLeadId(id)}
          />

        </div>
      </div>

      {/* Drawers and Modals */}
      <LeadScoreDrawer 
        isOpen={!!scoreDrawerLeadId} 
        onClose={() => setScoreDrawerLeadId(null)}
        leadId={scoreDrawerLeadId}
      />
      
      <AddLeadModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
      
      <ConvertLeadModal
        isOpen={!!convertModalLeadId}
        onClose={() => setConvertModalLeadId(null)}
        leadId={convertModalLeadId}
      />
    </div>
  );
}
