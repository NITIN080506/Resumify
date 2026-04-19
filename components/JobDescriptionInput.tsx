"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface Props {
  value: string;
  onChange: (val: string) => void;
}

export default function JobDescriptionInput({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3 h-full relative">
      <label className="text-sm font-semibold text-foreground flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" /> Job Description (Optional)
        </span>
        <span className="text-xs font-normal text-muted-foreground">For better accuracy</span>
      </label>
      <div className="relative flex-1 rounded-md overflow-hidden h-full">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste the job description here for more accurate matching..."
          className="w-full h-full p-4 bg-white border border-border text-foreground resize-none focus:outline-none transition-all text-sm leading-relaxed placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
        />
      </div>
    </div>
  );
}