"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/components/AuthProvider";
import LoadingAnimation from "@/components/LoadingAnimation";

export default function LoginPage() {
  const router = useRouter();
  const { signIn, signInWithGoogle, isAuthenticated, isReady, user } = useAuth();
  const [nextPath, setNextPath] = useState("/analyze");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next) {
      setNextPath(next);
    }
  }, []);

  useEffect(() => {
    if (isReady && isAuthenticated) {
      router.replace(nextPath);
    }
  }, [isAuthenticated, isReady, nextPath, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await signIn(email, password);
      router.replace(nextPath);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to sign in.");
      setIsSubmitting(false);
    }
  };

  if (!isReady) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingAnimation message="" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-8 text-foreground">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
          >
            <Sparkles className="h-4 w-4 text-primary" /> Secure access required
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
            className="space-y-5"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-muted-foreground">Resumify</p>
            <h1 className="max-w-xl text-4xl font-bold tracking-tight sm:text-5xl text-foreground">
              Sign in to analyze resumes, review scores, and keep your work private.
            </h1>
            <p className="max-w-xl text-base leading-7 text-foreground/90">
              Resume analysis is now locked behind a simple sign-in flow. Once you’re in, you can upload a resume, compare it with a job description, and keep your analysis session available across pages.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: "easeOut" }}
            className="grid gap-3 sm:grid-cols-3"
          >
            {[
              "Private analysis sessions",
              "Job-match insights",
              "One login for the app",
            ].map((item) => (
              <div key={item} className="rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-foreground shadow-sm">
                {item}
              </div>
            ))}
          </motion.div>
        </div>

        <div className="relative">
          <div className="card-panel p-6 sm:p-8 rounded-2xl shadow-sm">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
                <Image
                  src="/brand/logo-v2.png"
                  alt="Resumify logo"
                  width={28}
                  height={28}
                  className="h-7 w-7 object-contain"
                  unoptimized
                />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h2>
              <p className="mt-2 text-sm text-muted-foreground">Use your account to unlock resume analysis.</p>
              {user && <p className="mt-2 text-xs text-muted-foreground">Signed in as {user.email}</p>}
            </div>

            <button
              type="button"
              onClick={async () => {
                try {
                  await signInWithGoogle();
                  router.replace(nextPath);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Google sign-in failed");
                }
              }}
              className="mb-4 flex w-full items-center justify-center gap-3 rounded-md border border-border bg-white px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Sign in with Google
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
              <div className="relative flex justify-center text-xs uppercase text-muted-foreground">
                <span className="bg-white px-3">or continue with email</span>
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="input-clean px-4 py-3 text-sm"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-foreground">Password</label>
                  <Link href="#" className="text-xs text-primary hover:underline">Forgot password?</Link>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className="input-clean px-4 py-3 text-sm"
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full gap-2 px-4 py-3 text-sm font-semibold"
              >
                Sign In
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              New here?{" "}
              <Link href={`/signup?next=${encodeURIComponent(nextPath)}`} className="text-primary hover:underline font-medium">
                Create an account
              </Link>
            </p>

            <div className="mt-6 rounded-xl border border-border bg-muted/50 p-4 text-sm text-foreground">
              <div className="mb-2 flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Protected analysis
              </div>
              Resume analysis stays locked until you sign in.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
