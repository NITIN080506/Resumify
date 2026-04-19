"use client";

import { useMemo, useState } from "react";
import { Briefcase, ChevronDown, Copy, Download, FilePlus2, FileText, Plus, Search, Sparkles, Trash2 } from "lucide-react";

type DocType = "Resume" | "Cover Letter";

type DocRow = {
  name: string;
  job: string;
  type: DocType;
  created: string;
  modified: string;
};

const rows: DocRow[] = [
  { name: "New Resume", job: "Frontend Developer", type: "Resume", created: "Apr 19, 2026", modified: "15 min ago" },
  { name: "Product Manager Resume", job: "Product Manager", type: "Resume", created: "Apr 18, 2026", modified: "Yesterday" },
  { name: "SWE Cover Letter", job: "Software Engineer", type: "Cover Letter", created: "Apr 16, 2026", modified: "3 days ago" },
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"all" | "resume" | "cover">("all");
  const [query, setQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchType =
        activeTab === "all" ||
        (activeTab === "resume" && row.type === "Resume") ||
        (activeTab === "cover" && row.type === "Cover Letter");

      const normalized = `${row.name} ${row.job} ${row.type}`.toLowerCase();
      const matchQuery = normalized.includes(query.toLowerCase().trim());
      return matchType && matchQuery;
    });
  }, [activeTab, query]);

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-7xl px-6 py-8 sm:px-8">
        <section className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Documents</h1>
            <p className="mt-2 text-foreground/80 text-xl">Hello, welcome back. Let&apos;s create your next application-ready document.</p>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsCreateOpen((prev) => !prev)}
              className="btn-primary h-11 px-5 gap-2 text-base"
            >
              <Plus className="h-4 w-4" /> Create New
              <ChevronDown className={`h-4 w-4 transition-transform ${isCreateOpen ? "rotate-180" : ""}`} />
            </button>

            {isCreateOpen ? (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-white shadow-lg p-2 z-20">
                <button type="button" className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted flex items-center gap-2 text-sm">
                  <FileText className="h-4 w-4 text-primary" /> New resume
                </button>
                <button type="button" className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted flex items-center gap-2 text-sm">
                  <FilePlus2 className="h-4 w-4 text-primary" /> New cover letter
                </button>
              </div>
            ) : null}
          </div>
        </section>

        <section className="card-panel overflow-hidden">
          <div className="border-b border-border px-4 pt-3 sm:px-6">
            <div className="flex flex-col gap-3 pb-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex gap-6 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setActiveTab("all")}
                  className={`pb-2 border-b-2 transition-colors ${activeTab === "all" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  All documents
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("resume")}
                  className={`pb-2 border-b-2 transition-colors ${activeTab === "resume" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  Resumes ({rows.filter((row) => row.type === "Resume").length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("cover")}
                  className={`pb-2 border-b-2 transition-colors ${activeTab === "cover" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  Cover letters ({rows.filter((row) => row.type === "Cover Letter").length})
                </button>
              </div>

              <label className="relative block w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search"
                  className="input-clean h-10 pl-10"
                />
              </label>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-muted/40 border-b border-border text-left">
                <tr>
                  <th className="px-6 py-3 font-medium text-muted-foreground">Name</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground">Job</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground">Type</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground">Created</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground">Modified</th>
                  <th className="px-6 py-3 font-medium text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="inline-flex flex-col items-center gap-2 text-muted-foreground">
                        <Sparkles className="h-5 w-5 text-primary" />
                        <span>No matching documents found.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row) => (
                    <tr key={`${row.name}-${row.type}`} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 font-medium">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          {row.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        <span className="inline-flex items-center gap-2"><Briefcase className="h-4 w-4" />{row.job}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="badge badge-primary">{row.type}</span>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{row.created}</td>
                      <td className="px-6 py-4 text-muted-foreground">{row.modified}</td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1">
                          <button type="button" className="btn-ghost h-8 w-8 p-0" title="Copy"><Copy className="h-4 w-4" /></button>
                          <button type="button" className="btn-ghost h-8 w-8 p-0" title="Improve"><Sparkles className="h-4 w-4" /></button>
                          <button type="button" className="btn-ghost h-8 w-8 p-0" title="Download"><Download className="h-4 w-4" /></button>
                          <button type="button" className="btn-ghost h-8 w-8 p-0 text-destructive" title="Delete"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}