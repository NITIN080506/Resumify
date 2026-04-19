import { ArrowRight, CheckCircle2, Zap, Target } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <main className="pt-16 pb-16 px-6 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/10 text-primary text-sm font-semibold mb-8">
          <span className="flex h-2 w-2 rounded-full bg-primary"></span>
          AI-Powered Analysis 2.0 is Live
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-foreground">
          Beat the ATS.<br />Get Hired Faster.
        </h1>
        
        <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
          Upload your resume and the job description. Our AI instantly scores your match, identifies missing keywords, and gives actionable feedback to land you the interview.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/analyze" className="btn-primary h-12 px-8 rounded-full flex items-center gap-2 font-medium w-full sm:w-auto justify-center">
            Analyze Resume <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/builder" className="btn-secondary h-12 px-8 rounded-full flex items-center gap-2 font-medium w-full sm:w-auto justify-center">
            Build from Scratch
          </Link>
        </div>

        <div className="mt-32 grid md:grid-cols-3 gap-8 text-left border-t border-border pt-16">
          {[
            { icon: Target, title: "Precision Scoring", desc: "Get an exact match percentage based on industry-standard ATS algorithms." },
            { icon: Zap, title: "Instant Feedback", desc: "Real-time actionable suggestions on formatting, keywords, and impact." },
            { icon: CheckCircle2, title: "Tailored to Job", desc: "Compare directly against the JD to uncover missing critical skills." },
          ].map((feature, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white border border-border shadow-sm">
              <div className="w-12 h-12 rounded-lg bg-background flex items-center justify-center mb-4 border border-border shadow-sm">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}