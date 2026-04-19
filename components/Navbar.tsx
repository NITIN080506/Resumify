"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, FileSearch, LayoutDashboard, PenSquare } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const { isAuthenticated, user, signOut } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const options = useMemo(
    () => [
      {
        title: "ATS Resume Analyzer",
        description: "Upload your resume and get role-specific scoring with actionable feedback.",
        href: isAuthenticated ? "/analyze" : "/login?next=/analyze",
        icon: FileSearch,
      },
      {
        title: "Resume Builder",
        description: "Build and edit a polished resume with live preview and export workflow.",
        href: isAuthenticated ? "/builder" : "/login?next=/builder",
        icon: PenSquare,
      },
      {
        title: "Dashboard",
        description: "Track your analyses, progress, and overall resume performance in one place.",
        href: isAuthenticated ? "/dashboard" : "/login?next=/dashboard",
        icon: LayoutDashboard,
      },
    ],
    [isAuthenticated]
  );

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 font-semibold text-lg tracking-tight">
            <Image
              src="/brand/logo-v2.png"
              alt="Resumify logo"
              width={26}
              height={26}
              className="h-6 w-6 object-contain"
              unoptimized
            />
            <span>Resumify</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
              Home
            </Link>

            <Link
              href={isAuthenticated ? "/dashboard" : "/login?next=/dashboard"}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setIsMenuOpen(true)}
              onMouseLeave={() => setIsMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                aria-expanded={isMenuOpen}
                aria-haspopup="true"
              >
                Product
                <ChevronDown className={`w-4 h-4 transition-transform ${isMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {isMenuOpen ? (
                <div className="absolute top-full pt-4 left-0">
                  <div className="w-[720px] rounded-2xl border border-border bg-card shadow-xl p-6">
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-5">Core Features</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {options.map((option) => (
                        <Link
                          key={option.title}
                          href={option.href}
                          className="group rounded-xl border border-border bg-background p-4 hover:border-primary/40 hover:bg-primary/5 transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <div className="h-9 w-9 rounded-lg border border-primary/20 bg-primary/10 text-primary flex items-center justify-center shrink-0">
                              <option.icon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground group-hover:text-primary transition-colors">{option.title}</p>
                              <p className="mt-1 text-sm text-muted-foreground leading-6">{option.description}</p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {isAuthenticated ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              className="h-9 w-9 rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold text-sm flex items-center justify-center"
              aria-expanded={isProfileMenuOpen}
              aria-haspopup="true"
            >
              {(user?.displayName || user?.email || "U").slice(0, 1).toUpperCase()}
            </button>

            {isProfileMenuOpen ? (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border bg-card shadow-lg p-2">
                <Link
                  href="/dashboard"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setIsProfileMenuOpen(false);
                    await signOut();
                    router.replace("/login");
                  }}
                  className="w-full text-left rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  Log out
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <Link href="/login" className="btn-primary px-4 py-2 text-sm">
            Get Started
          </Link>
        )}
      </div>
    </motion.nav>
  );
}