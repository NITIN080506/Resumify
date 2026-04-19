"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import ResumeUpload from "@/components/ResumeUpload";
import JobDescriptionInput from "@/components/JobDescriptionInput";
import LoadingAnimation from "@/components/LoadingAnimation";
import ResumeScoreCard from "@/components/ResumeScoreCard";
import SuggestionsPanel from "@/components/SuggestionsPanel";
import { Sparkles, RefreshCcw } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

type AnalysisResult = {
  score: number;
  skill_match: number;
  semantic_score: number;
  matched_skills: string[];
  missing_skills: string[];
  factor_scores?: {
    content: number;
    skills: number;
    impact: number;
    formatting: number;
    readability: number;
    relevance: number;
  };
  suggestions:
    | {
    sections: {
      title: string;
      items: string[];
    }[];
    replacements?: {
      from: string;
      to: string;
      reason?: string;
    }[];
  }
    | string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === "development" ? "http://localhost:8000" : "");

export default function AnalyzePage() {
  const router = useRouter();
  const { isAuthenticated, isReady } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activePanel, setActivePanel] = useState<"score" | "feedback">("score");

  useEffect(() => {
    if (isReady && !isAuthenticated) {
      router.replace("/login?next=/analyze");
    }
  }, [isAuthenticated, isReady, router]);

  if (!isReady || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6 relative overflow-hidden">
        <LoadingAnimation message="" />
      </div>
    );
  }

  const uploadResume = async (selectedFile: File) => {
    if (!API_BASE_URL) {
      throw new Error("Backend URL is not configured. Set NEXT_PUBLIC_API_URL in Vercel.");
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to upload resume");
    }

    return response.json() as Promise<{ full_text: string }>;
  };

  const analyzeResume = async (resumeText: string, jobDescription: string) => {
    if (!API_BASE_URL) {
      throw new Error("Backend URL is not configured. Set NEXT_PUBLIC_API_URL in Vercel.");
    }

    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resume_text: resumeText,
        job_description: jobDescription,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to analyze resume");
    }

    return response.json() as Promise<AnalysisResult>;
  };

  const normalizeSuggestions = (
    suggestions: AnalysisResult["suggestions"],
    options: { showSkillsToAdd: boolean; hasJobDescription: boolean }
  ) => {
    const shouldKeepItem = (item: string) => {
      const normalizedItem = item.toLowerCase();

      if (normalizedItem === "key skills from the job description") {
        return false;
      }

      if (!options.hasJobDescription) {
        return ![
          "tailor your summary to the role.",
          "quantify achievements and mirror the job language.",
          "tailor your summary to the job description.",
          "mirror the job language.",
        ].includes(normalizedItem) &&
          !normalizedItem.includes("job description") &&
          !normalizedItem.includes("role");
      }

      return true;
    };

    if (typeof suggestions !== "string") {
      return {
        sections: suggestions.sections
          .map((section) => ({
            title: section.title.trim(),
            items: section.items
              .map((item) => item.trim())
              .filter((item) => item && shouldKeepItem(item)),
          }))
          .filter((section) => {
            const isSkillsSection = section.title.toLowerCase() === "skills to add";
            if (isSkillsSection && !options.showSkillsToAdd) {
              return false;
            }
            return true;
          })
          .filter((section) => section.title && section.items.length > 0),
      };
    }

    const lines = suggestions.split("\n").map((line) => line.trim()).filter(Boolean);
    const sections = [] as { title: string; items: string[] }[];
    let currentSection: { title: string; items: string[] } | null = null;

    for (const line of lines) {
      const titleMatch = line.match(/^(key improvements|skills to add|project improvements|formatting tips)[:\-]?$/i);
      if (titleMatch) {
        currentSection = {
          title: titleMatch[1].replace(/\b\w/g, (char) => char.toUpperCase()),
          items: [],
        };
        sections.push(currentSection);
        continue;
      }

      const cleanedLine = line.replace(/^[-*\d.)\s]+/, "").trim();
      if (!cleanedLine) {
        continue;
      }

      if (!currentSection) {
        currentSection = { title: "Feedback", items: [] };
        sections.push(currentSection);
      }

      currentSection.items.push(cleanedLine);
    }

    return {
      sections: sections
        .map((section) => ({
          title: section.title,
          items: section.items.filter((item) => item && shouldKeepItem(item)),
        }))
        .filter((section) => {
          const isSkillsSection = section.title.toLowerCase() === "skills to add";
          if (isSkillsSection && !options.showSkillsToAdd) {
            return false;
          }
          return true;
        })
        .filter((section) => section.items.length > 0),
    };
  };

  const normalizeReplacements = (suggestions: AnalysisResult["suggestions"]) => {
    if (typeof suggestions === "string") {
      return [] as { from: string; to: string; reason?: string }[];
    }

    return (suggestions.replacements ?? [])
      .map((entry) => ({
        from: entry.from.trim(),
        to: entry.to.trim(),
        reason: entry.reason?.trim() || "",
      }))
      .filter((entry) => entry.from && entry.to);
  };

  const handleAnalyze = async () => {
    if (!file) {
      alert("Upload resume first");
      return;
    }

    setStatus("loading");

    try {
      const uploadData = await uploadResume(file);
      const analysisResult = await analyzeResume(uploadData.full_text, jd);
      setResult(analysisResult);
      setStatus("done");
    } catch (error) {
      console.error(error);
      alert("Something went wrong while analyzing your resume.");
      setStatus("idle");
    }
  };

  const hasJobDescription = jd.trim().length > 0;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden text-foreground">
      <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8 xl:p-12 relative z-10">
        <header className="mb-12">
          <div className="space-y-1">
            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight">Analyze Resume</h1>
            <p className="text-muted-foreground text-sm lg:text-base max-w-2xl">Compare your resume against a job description, or leave it blank for a general resume analysis.</p>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {status === 'idle' && (
            <motion.div 
              key="input"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="grid lg:grid-cols-[1fr_1.2fr] gap-8 lg:gap-12 items-start"
            >
              <div className="space-y-8 flex flex-col h-full">
                <div className="flex-1">
                  <ResumeUpload onUpload={setFile} />
                </div>
                <button 
                  onClick={handleAnalyze}
                  disabled={!file}
                  className="btn-primary w-full h-12 text-base gap-2"
                >
                  <Sparkles className="w-5 h-5" /> 
                  <span>Start AI Analysis</span>
                </button>
              </div>
              <div className="h-full flex flex-col">
                <JobDescriptionInput value={jd} onChange={setJd} />
              </div>
            </motion.div>
          )}

          {status === 'loading' && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="h-[500px] flex items-center justify-center card-panel card-panel-hover relative overflow-hidden"
            >
               <div className="absolute inset-0 animate-pulse opacity-20" />
              <LoadingAnimation />
            </motion.div>
          )}

          {status === "done" && result && (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="space-y-8 max-w-4xl mx-auto"
            >
              <div className="flex flex-col gap-6 items-start">
                <div className="w-full relative flex flex-col gap-6">

                  <ResumeScoreCard
                    score={result.score}
                    matchedSkills={hasJobDescription ? result.matched_skills : []}
                    missingKeywords={hasJobDescription ? result.missing_skills : []}
                    showSkillDetails={hasJobDescription}
                    isExpanded={activePanel === "score"}
                    onToggle={() => setActivePanel(activePanel === "score" ? "feedback" : "score")}
                  />

                  {hasJobDescription && activePanel === "score" && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="card-panel card-panel-hover p-8"
                    >
                      <h3 className="text-heading-md mb-6 flex items-center gap-2">
                        <Sparkles className="text-primary w-4 h-4" /> Match Breakdown
                      </h3>
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-sm font-semibold">
                            <span className="text-muted-foreground">Skill Match</span>
                            <span className="font-semibold text-foreground">{result.skill_match}%</span>
                          </div>
                          <div className="progress-bar">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${result.skill_match}%` }}
                              transition={{ duration: 1.5, ease: "circOut" }}
                              className="progress-bar-fill"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center text-sm font-semibold">
                            <span className="text-muted-foreground">Semantic Analysis</span>
                            <span className="font-semibold text-foreground">{result.semantic_score}%</span>
                          </div>
                          <div className="progress-bar">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${result.semantic_score}%` }}
                              transition={{ duration: 1.5, ease: "circOut", delay: 0.2 }}
                              className="progress-bar-fill"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activePanel === "score" && (
                    <motion.div 
                      key="factors"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4"
                    >
                      <h3 className="text-lg font-bold tracking-tight px-2">Score Factors</h3>
                      <div className="p-6 card-panel card-panel-hover grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                        {[
                          { label: "Content", value: result.factor_scores?.content ?? 0 },
                          { label: "Skills", value: result.factor_scores?.skills ?? 0 },
                          { label: "Impact", value: result.factor_scores?.impact ?? 0 },
                          { label: "Formatting", value: result.factor_scores?.formatting ?? 0 },
                          { label: "Readability", value: result.factor_scores?.readability ?? 0 },
                          { label: "Relevance", value: result.factor_scores?.relevance ?? 0 },
                        ].map((factor, idx) => (
                          <div key={factor.label} className="grid grid-cols-[100px_1fr_40px] items-center gap-3">
                            <span className="text-sm font-medium text-muted-foreground">{factor.label}</span>
                            <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${factor.value}%` }}
                                transition={{ duration: 1, ease: "easeOut", delay: idx * 0.1 }}
                                className="h-full bg-primary rounded-full"
                              />
                            </div>
                            <span className="text-sm font-bold text-right">{factor.value}%</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {!hasJobDescription && activePanel === "score" && (
                    <motion.div 
                      key="no-jd"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                      className="p-6 border border-dashed border-border bg-muted rounded-md text-sm text-center text-muted-foreground"
                    >
                      <Sparkles className="w-5 h-5 mx-auto mb-2 text-primary" />
                      Add a job description to unlock precise keyword matches and semantic resonance scores.
                    </motion.div>
                  )}
                </div>

                <div className="w-full relative xl:sticky xl:top-8 order-first xl:order-last">
                  <SuggestionsPanel
                    suggestions={normalizeSuggestions(result.suggestions, {
                      showSkillsToAdd: hasJobDescription && (result.missing_skills?.length ?? 0) > 0,
                      hasJobDescription,
                    })}
                    replacementSuggestions={normalizeReplacements(result.suggestions)}
                    isExpanded={activePanel === "feedback"}
                    onToggle={() => setActivePanel(activePanel === "feedback" ? "score" : "feedback")}
                    onDone={() => setActivePanel("score")}
                  />
                </div>
              </div>
              
              <div className="flex justify-center mt-12 pb-12">
                <button
                  onClick={() => {
                    setResult(null);
                    setFile(null);
                    setStatus("idle");
                  }}
                  className="btn-primary px-6 py-2.5 text-sm"
                >
                  <RefreshCcw className="w-4 h-4" /> Analyze Another Resume
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}