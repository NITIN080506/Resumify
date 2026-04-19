"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, ChevronDown, Sparkles, RefreshCcw } from "lucide-react";

type ReplacementSuggestion = {
  from: string;
  to: string;
  reason?: string;
};

interface Props {
  suggestions:
    | {
    sections: {
      title: string;
      items: string[];
    }[];
  }
    | string;
  replacementSuggestions?: ReplacementSuggestion[];
}

export default function SuggestionsPanel({ suggestions, replacementSuggestions = [], isExpanded, onToggle, onDone }: Props & { isExpanded?: boolean; onToggle?: () => void; onDone?: () => void }) {
  const normalizedSuggestions =
    typeof suggestions === "string"
      ? { sections: [] as { title: string; items: string[] }[] }
      : suggestions;

  const [openSections, setOpenSections] = useState<string[]>(
    normalizedSuggestions.sections[0] ? [normalizedSuggestions.sections[0].title] : []
  );
  const [showReplacements, setShowReplacements] = useState(false);
  const [internalCollapsed, setInternalCollapsed] = useState(true);

  const collapsed = isExpanded !== undefined ? !isExpanded : internalCollapsed;
  const toggleCollapsed = () => {
    if (onToggle) onToggle();
    else setInternalCollapsed(!internalCollapsed);
  };

  const toggleSection = (title: string) => {
    setOpenSections((current) =>
      current.includes(title)
        ? current.filter((sectionTitle) => sectionTitle !== title)
        : [...current, title]
    );
  };

  const highlightText = (text: string) => {
    const parts = text.split(/(`[^`]+`|"[^"]+")/g);
    return parts.map((part, i) => {
      if (part.startsWith('`') || part.startsWith('"')) {
        return (
          <span key={i} className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary font-semibold text-[13px] mx-0.5 border border-primary/20 inline-block">
            {part.replace(/[`"]/g, '')}
          </span>
        );
      }
      return part;
    });
  };

  const getSectionAccent = (title: string) => {
    // Professional accent - single color system
    return {
      dot: "bg-primary",
      ring: "ring-primary/20",
      text: "text-primary",
    };
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="card-panel card-panel-hover p-6 lg:p-8 flex-1 relative overflow-hidden flex flex-col">
        <div className="flex items-start justify-between gap-4 relative z-10 mb-8 cursor-pointer group" onClick={toggleCollapsed}>
          <div className="space-y-2">
            <div className={`inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-1.5 text-xs font-bold tracking-wide text-primary uppercase transition-all ${collapsed ? "scale-90 origin-left" : ""}`}>
              <Sparkles className="w-3.5 h-3.5" /> Actionable Feedback
            </div>
            <h3 className="text-2xl font-extrabold tracking-tight flex items-center gap-3">
              AI Recommendations
              <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform duration-300 group-hover:text-foreground ${collapsed ? "" : "-rotate-180"}`} />
            </h3>
            {!collapsed && (
              <p className="text-sm text-muted-foreground max-w-sm">
                Implement these changes to optimize for ATS systems and impress hiring managers.
              </p>
            )}
          </div>
        </div>

        {!collapsed && (
          <div className="relative z-10 space-y-5 flex-1 overflow-y-auto pr-3 scroll-smooth rounded-xl modern-scrollbar pb-[100px]">
          {normalizedSuggestions.sections.length > 0 ? (
            normalizedSuggestions.sections.map((section, i) => {
              const isOpen = openSections.includes(section.title);
              const sectionAccent = getSectionAccent(section.title);

              return (
                <motion.div
                  key={section.title}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.5, ease: "easeOut" }}
                  className="rounded-md card-panel border-l-4 border-l-primary overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(section.title)}
                    className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-muted/40 outline-none relative"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative flex items-center justify-center shrink-0">
                        <span className={`h-3 w-3 rounded-full ${sectionAccent.dot} ring-2 ${sectionAccent.ring} relative z-10`} />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{section.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {section.items.length} recommendation{section.items.length === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                      >
                        <div className="px-5 pb-5 pt-3">
                          <div className="space-y-5 pl-8 relative before:absolute before:inset-y-0 before:left-[19px] before:w-px before:bg-border">
                            {section.items.map((item, idx) => (
                              <div key={idx} className="relative text-sm leading-relaxed text-foreground bg-muted/30 p-4 rounded-md border border-border transition-all hover:bg-muted/40">
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 w-2 h-2 rounded-full bg-primary" />
                                <p>{highlightText(item)}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center flex flex-col items-center justify-center gap-3">
              <Sparkles className="w-8 h-8 text-primary mb-2" />
              <p className="text-sm font-bold text-foreground">Looks perfect!</p>
              <p className="text-sm text-muted-foreground">No critical suggestions at this time.</p>
            </div>
          )}
          
          <AnimatePresence>
            {showReplacements && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-0 z-20 rounded-xl border border-border bg-white p-6 shadow-lg flex flex-col"
              >
                <div className="mb-6 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground flex items-center gap-2">
                    <RefreshCcw className="w-4 h-4 text-primary" /> Replacement Suggestions
                  </p>
                  <span className="rounded-full bg-primary/10 text-primary font-bold px-3 py-1 text-[11px] leading-none">
                    {replacementSuggestions.length} items
                  </span>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto pr-2 modern-scrollbar">
                  {replacementSuggestions.map((replacement, i) => (
                    <div key={i} className="rounded-xl border border-border bg-muted/20 p-4 shadow-sm hover:shadow-md transition-all">
                      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] items-center">
                        <div className="p-3 rounded-lg bg-muted border border-border">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Replace</p>
                          <p className="text-sm leading-relaxed text-muted-foreground font-medium line-through">
                            {replacement.from}
                          </p>
                        </div>
                        <div className="flex justify-center text-muted-foreground">
                          &rarr;
                        </div>
                        <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-primary mb-1">With</p>
                          <p className="text-sm leading-relaxed text-foreground font-bold">
                            {replacement.to}
                          </p>
                        </div>
                      </div>
                      {replacement.reason && (
                        <div className="mt-3 text-[12px] leading-relaxed text-muted-foreground bg-muted/40 p-3 rounded-lg border border-border">
                          <span className="font-semibold text-foreground">Reason:</span> {replacement.reason}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-end pt-4 border-t border-border">
                  <button
                    type="button"
                    onClick={() => {
                      setShowReplacements(false);
                      if (onDone) onDone();
                    }}
                    className="btn-secondary rounded-md px-6 py-2.5 text-sm font-bold"
                  >
                    Done Reviewing
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {replacementSuggestions.length > 0 && !showReplacements && !collapsed && (
          <div className="absolute bottom-0 left-0 right-0 z-20 pt-6 pb-6 px-6 sm:px-8 lg:px-10 bg-background pointer-events-none border-t border-border">
            <button
              onClick={() => setShowReplacements(true)}
              className="flex w-full items-center justify-between rounded-xl bg-white border border-border px-6 py-5 text-[15px] font-semibold transition-all hover:bg-muted/40 hover:shadow-sm active:scale-[0.99] group pointer-events-auto"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center transition-transform">
                  <RefreshCcw className="w-5 h-5 text-primary" />
                </div>
                <span className="text-foreground tracking-wide">View {replacementSuggestions.length} Keyword Replacement{replacementSuggestions.length === 1 ? "" : "s"}</span>
              </div>
              <span className="text-muted-foreground group-hover:text-foreground transition-colors flex items-center gap-2">Review <span className="text-lg leading-none">&rarr;</span></span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}