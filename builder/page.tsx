"use client";

import Sidebar from "../components/Sidebar";
import ResumePreview from "../components/ResumePreview";
import { Download } from "lucide-react";

export default function BuilderPage() {
  return (
    <div className="h-screen overflow-hidden bg-background flex">
      <Sidebar />
      <main className="flex-1 ml-64 flex flex-col">
        <header className="h-16 border-b border-border flex items-center justify-between px-8 bg-card shrink-0">
          <h1 className="text-lg font-bold tracking-tight">Resumify Builder</h1>
          <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Editor Panel */}
          <div className="w-1/2 border-r border-border p-8 overflow-y-auto space-y-8 custom-scrollbar">
            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Personal Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium">First Name</label>
                  <input type="text" defaultValue="John" className="w-full p-2 rounded-lg bg-secondary/50 border border-border text-sm focus:ring-2 focus:ring-blue-500/50 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Last Name</label>
                  <input type="text" defaultValue="Doe" className="w-full p-2 rounded-lg bg-secondary/50 border border-border text-sm focus:ring-2 focus:ring-blue-500/50 outline-none" />
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="text-xs font-medium">Professional Summary</label>
                  <textarea rows={4} defaultValue="Results-oriented Software Engineer with 5+ years of experience..." className="w-full p-2 rounded-lg bg-secondary/50 border border-border text-sm focus:ring-2 focus:ring-blue-500/50 outline-none resize-none" />
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Experience</h2>
              <div className="p-4 border border-border rounded-xl bg-card space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Job Title</label>
                    <input type="text" defaultValue="Senior Frontend Developer" className="w-full p-2 rounded-lg bg-secondary/50 border border-border text-sm outline-none" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Company</label>
                    <input type="text" defaultValue="TechCorp Inc." className="w-full p-2 rounded-lg bg-secondary/50 border border-border text-sm outline-none" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Description</label>
                  <textarea rows={3} defaultValue="• Spearheaded the migration..." className="w-full p-2 rounded-lg bg-secondary/50 border border-border text-sm outline-none resize-none" />
                </div>
              </div>
            </section>
          </div>

          {/* Preview Panel */}
          <div className="w-1/2 bg-secondary/30 p-8 overflow-y-auto flex justify-center custom-scrollbar">
            <div className="w-[800px] h-fit shadow-2xl">
              <ResumePreview />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}