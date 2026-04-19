"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, File as FileIcon, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onUpload: (file: File) => void;
}

export default function ResumeUpload({ onUpload }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      onUpload(selectedFile);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      onUpload(droppedFile);
    }
  };

  return (
    <div className="relative group w-full h-full min-h-[300px] flex items-stretch">
      <input
        type="file"
        accept=".pdf,.docx"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
      />

      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "relative flex-1 card-panel card-panel-hover p-8 sm:p-10 flex flex-col items-center justify-center text-center cursor-pointer",
          isDragging ? "border-primary bg-primary/5" : "border-dashed",
          file ? "bg-primary/5" : ""
        )}
      >
        <AnimatePresence mode="wait">
          {file ? (
            <motion.div 
              key="file"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shadow-sm border border-primary/20">
                  <FileIcon className="w-6 h-6 text-primary" />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-primary rounded-full p-1 border border-white">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </div>
              </div>
              <div>
                <p className="font-medium text-sm max-w-[200px] truncate text-foreground">{file.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Click to replace
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="upload"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <div>
                <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mb-3 shadow-sm border border-primary/20 transition-transform duration-300 group-hover:-translate-y-1">
                  <UploadCloud className="w-7 h-7 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-foreground">
                  Upload Resume
                </h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  Drag and drop your PDF or DOCX file, or click to browse.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}