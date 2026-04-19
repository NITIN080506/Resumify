"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/components/AuthProvider";
import LoadingAnimation from "@/components/LoadingAnimation";

export default function SignupPage() {
  const router = useRouter();
  const { signUp, isAuthenticated, isReady } = useAuth();
  const [nextPath, setNextPath] = useState("/analyze");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await signUp(email, password);
      router.replace(nextPath);
    } catch (signupError) {
      setError(signupError instanceof Error ? signupError.message : "Unable to create account.");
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
            <Sparkles className="h-4 w-4 text-primary" /> Create your secure account
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
            className="space-y-5"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-muted-foreground">Resumify</p>
            <h1 className="max-w-xl text-4xl font-bold tracking-tight sm:text-5xl text-foreground">
              Sign up and unlock resume analysis in under a minute.
            </h1>
            <p className="max-w-xl text-base leading-7 text-foreground/90">
              Create your account to save progress, access ATS scores, and keep your resume review workflow in one secure place.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: "easeOut" }}
            className="grid gap-3 sm:grid-cols-3"
          >
            {[
              "Private workspace",
              "Fast ATS scoring",
              "Role-specific insights",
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
              <h2 className="text-2xl font-bold tracking-tight text-foreground">Create account</h2>
              <p className="mt-2 text-sm text-muted-foreground">Start with email now. Google sign-up is coming soon.</p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  className="input-clean px-4 py-3 text-sm"
                />
              </div>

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
                <label className="text-sm font-semibold text-foreground">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  className="input-clean px-4 py-3 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter password"
                  className="input-clean px-4 py-3 text-sm"
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full gap-2 px-4 py-3 text-sm font-semibold"
              >
                Create Account
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href={`/login?next=${encodeURIComponent(nextPath)}`} className="text-primary hover:underline font-medium">
                Log in
              </Link>
            </p>

            <div className="mt-6 rounded-xl border border-border bg-muted/50 p-4 text-sm text-foreground">
              <div className="mb-2 flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Protected analysis
              </div>
              Your account gives you access to ATS analysis and personalized feedback.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}