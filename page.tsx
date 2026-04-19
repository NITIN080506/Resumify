import Navbar from "./components/Navbar";
import { ArrowRight, CheckCircle2, Zap, Target } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-blue-500/10 to-transparent -z-10 pointer-events-none" />
      <Navbar />
      
      <main className="pt-32 pb-16 px-6 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-sm font-medium mb-8">
          <span className="flex h-2 w-2 rounded-full bg-blue-500"></span>
          AI-Powered Analysis 2.0 is Live
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
          Beat the ATS.<br />Get Hired Faster.
        </h1>
        
        <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
          Upload your resume and the job description. Our AI instantly scores your match, identifies missing keywords, and gives actionable feedback to land you the interview.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/analyze" className="bg-primary text-primary-foreground h-12 px-8 rounded-full flex items-center gap-2 font-medium hover:bg-primary/90 transition-all w-full sm:w-auto justify-center">
            Analyze Resume <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/builder" className="bg-secondary text-secondary-foreground h-12 px-8 rounded-full flex items-center gap-2 font-medium hover:bg-secondary/80 transition-all w-full sm:w-auto justify-center">
            Build from Scratch
          </Link>
        </div>

        <div className="mt-32 grid md:grid-cols-3 gap-8 text-left border-t border-border pt-16">
          {[
            { icon: Target, title: "Precision Scoring", desc: "Get an exact match percentage based on industry-standard ATS algorithms." },
            { icon: Zap, title: "Instant Feedback", desc: "Real-time actionable suggestions on formatting, keywords, and impact." },
            { icon: CheckCircle2, title: "Tailored to Job", desc: "Compare directly against the JD to uncover missing critical skills." },
          ].map((feature, i) => (
            <div key={i} className="p-6 rounded-2xl bg-secondary/30 border border-border">
              <div className="w-12 h-12 rounded-lg bg-background flex items-center justify-center mb-4 border border-border shadow-sm">
                <feature.icon className="w-6 h-6 text-foreground" />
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