"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileSearch, PenTool, Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: FileSearch, label: "Analyze", href: "/analyze" },
  { icon: PenTool, label: "Builder", href: "/builder" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-border bg-white lg:flex">
      <div className="p-4 border-b border-border flex items-center gap-2 font-semibold text-foreground">
        <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center border border-primary/20 shadow-sm">
          <FileSearch className="w-4 h-4 text-primary" />
        </div>
        Resumify
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <span className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all",
                isActive ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}>
                <item.icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-muted-foreground")} />
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-border space-y-1">
        <button className="flex items-center w-full gap-3 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
          <Settings className="w-4 h-4" /> Settings
        </button>
        <button className="flex items-center w-full gap-3 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
          <LogOut className="w-4 h-4" /> Log out
        </button>
      </div>
    </aside>
  );
}