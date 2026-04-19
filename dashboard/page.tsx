import Sidebar from "../components/Sidebar";
import { FileText, TrendingUp, Briefcase } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back. Here is your recent activity.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {[
            { label: "Avg. ATS Score", value: "84%", icon: TrendingUp, color: "text-green-500" },
            { label: "Resumes Analyzed", value: "12", icon: FileText, color: "text-blue-500" },
            { label: "Applications Tracked", value: "5", icon: Briefcase, color: "text-purple-500" },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-secondary ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <section>
          <h2 className="text-lg font-semibold mb-4">Recent Analyses</h2>
          <div className="border border-border rounded-xl overflow-hidden bg-card">
            <table className="w-full text-sm text-left">
              <thead className="bg-secondary/50 border-b border-border">
                <tr>
                  <th className="px-6 py-3 font-medium">Resume File</th>
                  <th className="px-6 py-3 font-medium">Target Role</th>
                  <th className="px-6 py-3 font-medium">Score</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  { file: "Software_Engineer_Resume_v2.pdf", role: "Frontend Developer", score: 88, date: "Today" },
                  { file: "Nitin_Resume_Fullstack.pdf", role: "Full Stack Engineer", score: 92, date: "Yesterday" },
                  { file: "Draft_1.pdf", role: "UI/UX Designer", score: 65, date: "3 days ago" },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-6 py-4 font-medium flex items-center gap-2"><FileText className="w-4 h-4 text-muted-foreground"/> {row.file}</td>
                    <td className="px-6 py-4 text-muted-foreground">{row.role}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${row.score >= 80 ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                        {row.score}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{row.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}