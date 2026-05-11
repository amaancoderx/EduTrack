"use client";

import { usePathname } from "next/navigation";
import { Moon, Sun, Bell, Menu } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const pageMeta: Record<string, { title: string; description: string }> = {
  "/":          { title: "Dashboard",             description: "Overview of student performance and system analytics" },
  "/students":  { title: "Student Management",    description: "Register new students and manage existing records" },
  "/marks":     { title: "Marks Entry",           description: "Update subject marks with concurrency simulation" },
  "/rankings":  { title: "Rankings & Leaderboard",description: "Top performers ranked by total marks" },
  "/analytics": { title: "Result Analytics",      description: "Charts, statistics, and performance insights" },
  "/results":   { title: "Result Table",          description: "Full sortable and filterable student result table" },
};

interface HeaderProps {
  onMobileMenuToggle: () => void;
}

export function Header({ onMobileMenuToggle }: HeaderProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const meta = pageMeta[pathname] ?? { title: "EduTrack", description: "Student Performance Management System" };

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 h-14 sm:h-16 px-3 sm:px-6 border-b border-border bg-background/80 backdrop-blur-md">
      {/* Hamburger — mobile only */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onMobileMenuToggle}
        className="md:hidden rounded-xl shrink-0 h-8 w-8"
        aria-label="Open menu"
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Page title */}
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex-1 min-w-0"
      >
        <h1 className="text-sm sm:text-base font-semibold text-foreground truncate">{meta.title}</h1>
        <p className="text-xs text-muted-foreground hidden sm:block truncate">{meta.description}</p>
      </motion.div>

      {/* Right controls */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Date/time — large screens only */}
        {mounted && (
          <div className="hidden lg:flex flex-col items-end mr-1">
            <span className="text-xs font-medium text-foreground">
              {currentTime.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {currentTime.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        )}

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-xl h-8 w-8 sm:h-9 sm:w-9"
        >
          {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span className="sr-only">Toggle theme</span>
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="rounded-xl relative h-8 w-8 sm:h-9 sm:w-9">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
        </Button>

        {/* User avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-border ml-1">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
            AD
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-foreground leading-none">Admin</p>
            <p className="text-[11px] text-muted-foreground leading-none mt-0.5">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
}
