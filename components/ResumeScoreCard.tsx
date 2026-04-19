"use client";

import { motion, animate } from "framer-motion";
import { CheckCircle2, AlertCircle, Sparkles, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

interface Props {
  score: number;
  matchedSkills?: string[];
  missingKeywords?: string[];
  showSkillDetails?: boolean;
  isExpanded?: boolean;
  onToggle?: () => void;
}

export default function ResumeScoreCard({
  score,
  matchedSkills = [],
  missingKeywords = [],
  showSkillDetails = true,
  isExpanded = true,
  onToggle,
}: Props) {
  const [displayScore, setDisplayScore] = useState(0);
  
  useEffect(() => {
    const controls = animate(0, score, {
      duration: 1.5,
      ease: "easeOut",
      onUpdate: (value) => {
        setDisplayScore(Math.round(value));
      }
    });
    return controls.stop;
  }, [score]);

  const getStyle = () => {
    // Professional indigo accent - single color system
    return {
      text: "text-primary",
      stroke: "stroke-primary",
      bg: "bg-primary/10",
      shadow: "shadow-sm",
    };
  };

  const style = getStyle();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`relative overflow-hidden card-panel card-panel-hover transition-all duration-500 ${isExpanded ? 'p-8' : 'p-6 cursor-pointer'}`}
      onClick={() => { if (!isExpanded && onToggle) onToggle(); }}
    >
      {isExpanded ? (
      <div className="relative flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-6 flex-1">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Overall Fit Summary
            </div>
            {onToggle && (
              <button 
                onClick={(e) => { e.stopPropagation(); onToggle(); }}
                className="lg:hidden p-2 rounded-full hover:bg-secondary transition-colors"
              >
                <ChevronDown className="w-5 h-5 rotate-180" />
              </button>
            )}
          </div>

          <div className="max-w-xl space-y-3">
            <h3 className="text-3xl font-extrabold tracking-tight lg:text-4xl text-foreground">
              {score >= 80 ? "Exceptional Candidate" : score >= 60 ? "Strong Potential" : "Needs Refinement"}
            </h3>
            <p className="text-base leading-relaxed text-muted-foreground">
              This score evaluates readability, impact, formatting, and role alignment to predict your ATS success rate.
            </p>
          </div>

          {showSkillDetails && (
            <div className="flex flex-wrap gap-2">
              <div className="badge badge-primary flex items-center gap-1.5 text-xs">
                <CheckCircle2 className="w-3.5 h-3.5" /> {matchedSkills.length} matches
              </div>
              <div className="badge flex items-center gap-1.5 text-xs">
                <AlertCircle className="w-3.5 h-3.5" /> {missingKeywords.length} gaps
              </div>
            </div>
          )}
        </div>

        <div className="relative flex items-center justify-center shrink-0 w-48 h-48 lg:w-56 lg:h-56 rounded-full bg-muted/30 border border-border shadow-sm transition-all duration-300">
          <div className={`absolute inset-4 rounded-full border border-border ${style.bg}`} />
          <svg className="h-full w-full -rotate-90 transform relative z-10" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" className="fill-none stroke-muted stroke-[6]" strokeLinecap="round" />
            <motion.circle
              cx="50"
              cy="50"
              r="42"
              className={`fill-none stroke-[8] ${style.stroke}`}
              strokeLinecap="round"
              strokeDasharray="263.89"
              initial={{ strokeDashoffset: 263.89 }}
              animate={{ strokeDashoffset: 263.89 - (263.89 * score) / 100 }}
              transition={{ duration: 1.5, ease: "circOut" }}
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center inset-0 z-20">
            <span className="text-6xl font-black leading-none tabular-nums tracking-tighter text-primary">
              {displayScore}
            </span>
            <span className="mt-2 text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground">Score</span>
          </div>
        </div>
        {onToggle && isExpanded && (
          <div className="absolute top-0 right-0 hidden lg:block">
            <button 
              onClick={(e) => { e.stopPropagation(); onToggle(); }}
              className="p-2 rounded-full hover:bg-secondary transition-colors"
            >
              <ChevronDown className="w-6 h-6 rotate-180" />
            </button>
          </div>
        )}
      </div>
      ) : null}

      {showSkillDetails && isExpanded && (matchedSkills.length > 0 || missingKeywords.length > 0) ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2 relative z-10">
          <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" /> Matched Skills
              </p>
              <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-0.5 rounded-full">{matchedSkills.length}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {matchedSkills.length > 0 ? (
                matchedSkills.map((skill) => (
                  <span key={skill} className="rounded-md border border-border bg-muted px-3.5 py-1.5 text-xs font-semibold capitalize text-foreground">
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-sm text-muted-foreground italic">No matches found.</span>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-primary" /> Missing Keywords
              </p>
              <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-0.5 rounded-full">{missingKeywords.length}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {missingKeywords.length > 0 ? (
                missingKeywords.map((skill) => (
                  <span key={skill} className="rounded-md border border-border bg-muted px-3.5 py-1.5 text-xs font-semibold capitalize text-foreground">
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-sm text-muted-foreground italic">No gaps identified.</span>
              )}
            </div>
          </div>
        </div>
      ) : null}
      
      {!isExpanded && (
        <div className="relative flex items-center justify-between w-full h-full">
          <div className="flex items-center gap-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1 text-xs font-bold tracking-wide text-muted-foreground uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Summary
            </div>
            <h3 className="text-xl font-extrabold tracking-tight text-foreground">
              {score >= 80 ? "Exceptional" : score >= 60 ? "Strong" : "Needs Work"}
            </h3>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted/30 border border-border shadow-sm overflow-hidden relative">
              <div className={`absolute inset-0 border-[4px] rounded-full ${style.stroke} opacity-20`} />
              <div 
                className={`absolute inset-0 border-[4px] rounded-full ${style.stroke}`} 
                style={{
                  clipPath: `inset(${100 - score}% 0 0 0)`, 
                }}
              />
              <span className="text-xl font-black tabular-nums tracking-tighter text-primary z-10">
                {displayScore}
              </span>
            </div>
            
            {onToggle && (
              <button 
                onClick={(e) => { e.stopPropagation(); onToggle(); }}
                className="p-2 rounded-full hover:bg-secondary transition-colors"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}