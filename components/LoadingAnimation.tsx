"use client";

import { motion } from "framer-motion";

export default function LoadingAnimation({ message = "Analyzing Resume..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-5">
      <motion.div
        initial={{ opacity: 0.2, scale: 0.92 }}
        animate={{
          opacity: [0.2, 1, 0.45, 1, 0.2],
          scale: [0.92, 1.04, 0.96, 1.02, 0.92],
        }}
        transition={{
          duration: 2.4,
          times: [0, 0.26, 0.5, 0.72, 1],
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative h-24 w-24"
      >
        <div
          className="logo-edge-loader-base"
          style={{
            WebkitMaskImage: "url('/brand/logo-edge-mask.png')",
            maskImage: "url('/brand/logo-edge-mask.png')",
          }}
        />

        <div
          className="logo-edge-loader-glow"
          style={{
            WebkitMaskImage: "url('/brand/logo-edge-mask.png')",
            maskImage: "url('/brand/logo-edge-mask.png')",
          }}
        />
      </motion.div>

      {message.trim().length > 0 ? (
        <motion.p
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
          className="text-sm text-muted-foreground font-medium"
        >
          {message}
        </motion.p>
      ) : null}
    </div>
  );
}