"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "../components/Sidebar";
import ResumeUpload from "../components/ResumeUpload";
import JobDescriptionInput from "../components/JobDescriptionInput";
import LoadingAnimation from "../components/LoadingAnimation";
import ResumeScoreCard from "../components/ResumeScoreCard";
import SuggestionsPanel from "../components/SuggestionsPanel";
import { Sparkles } from "lucide-react";

export default function AnalyzePage() {
  const [file, setFile] = useState<File | null>(null);
  const [jd, setJd] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [result, setResult] = useState<any>(null);

  // 🔥 Upload API
  const uploadResume = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://localhost:8000/upload", {
      method: "POST",
      body: formData,
    });

    return await res.json();
  };

  // 🔥 Analyze API
  const analyzeResume = async (resumeText: string, jobDescription: string) => {
    const res = await fetch("http://localhost:8000/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resume_text: resumeText,
        job_description: jobDescription,
      }),
    });

    return await res.json();
  };

  const handleAnalyze = async () => {
    console.log("JD:", jd);
    if (!file) {
      alert("Upload resume first");
      return;
    }

    if (!jd) {
      alert("Enter job description");
      return;
    }

    setStatus("loading");

    try {
      // Step 1: Upload
      const uploadData = await uploadResume(file);

      // Step 2: Analyze
      const analysisResult = await analyzeResume(
        uploadData.full_text,
        jd
      );

      setResult(analysisResult);
      setStatus("done");
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
      setStatus("idle");
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 max-w-5xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            Analyze Resume
          </h1>
          <p className="text-muted-foreground mt-1">
            Compare your resume against a job description.
          </p>
        </header>

        <AnimatePresence mode="wait">
          {status === "idle" && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid md:grid-cols-2 gap-6"
            >
              <div className="space-y-6">
                <ResumeUpload onUpload={setFile} />

                <button
                  onClick={handleAnalyze}
                  disabled={false}
                  className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-all disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  Start AI Analysis
                </button>
              </div>

              <div className="h-full">
                <JobDescriptionInput value={jd} onChange={setJd} />
              </div>
            </motion.div>
          )}

          {status === "loading" && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-[400px] flex items-center justify-center border border-border rounded-2xl bg-card"
            >
              <LoadingAnimation />
            </motion.div>
          )}

          {status === "done" && result && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">
                  Analysis Results
                </h2>
                <button
                  onClick={() => setStatus("idle")}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Start New Analysis
                </button>
              </div>

              {/* 🔥 REAL SCORE */}
              <ResumeScoreCard score={result.score} />

              <div className="grid md:grid-cols-2 gap-8">
                {/* 🔥 REAL SUGGESTIONS */}
                <SuggestionsPanel suggestions={result.suggestions} />

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold tracking-tight">
                    Keyword Match
                  </h3>

                  <div className="p-6 border border-border bg-card rounded-xl space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">Skill Match</span>
                        <span className="text-green-500">
                          {result.skill_match}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500"
                          style={{ width: `${result.skill_match}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">Semantic Match</span>
                        <span className="text-blue-500">
                          {result.semantic_score}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500"
                          style={{ width: `${result.semantic_score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}