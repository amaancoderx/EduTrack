"use client";

import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { Leaderboard } from "@/components/rankings/Leaderboard";
import { useStudents } from "@/hooks/useStudents";
import { useAnalytics } from "@/hooks/useAnalytics";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Users,
  PenSquare,
  BarChart3,
  Table2,
  GraduationCap,
  Sparkles,
  TrendingUp,
} from "lucide-react";

const quickActions = [
  {
    label: "Register Student",
    description: "Add new student to the system",
    icon: Users,
    href: "/students",
    color: "from-indigo-500 to-indigo-600",
    iconBg: "bg-indigo-500/15",
    iconColor: "text-indigo-400",
  },
  {
    label: "Enter Marks",
    description: "Update subject marks for students",
    icon: PenSquare,
    href: "/marks",
    color: "from-violet-500 to-violet-600",
    iconBg: "bg-violet-500/15",
    iconColor: "text-violet-400",
  },
  {
    label: "View Analytics",
    description: "Charts and performance insights",
    icon: BarChart3,
    href: "/analytics",
    color: "from-sky-500 to-sky-600",
    iconBg: "bg-sky-500/15",
    iconColor: "text-sky-400",
  },
  {
    label: "Full Results",
    description: "Sortable and filterable result table",
    icon: Table2,
    href: "/results",
    color: "from-emerald-500 to-emerald-600",
    iconBg: "bg-emerald-500/15",
    iconColor: "text-emerald-400",
  },
];

export default function DashboardPage() {
  const { students, loading: studentsLoading } = useStudents();
  const { analytics, loading: analyticsLoading } = useAnalytics();

  return (
    <AppLayout>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 via-violet-500/5 to-transparent p-5 sm:p-8"
        >
          <div className="absolute inset-0 bg-grid-pattern opacity-30" />
          <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-indigo-500/5 blur-3xl" />
          <div className="absolute -left-10 -bottom-10 w-48 h-48 rounded-full bg-violet-500/5 blur-3xl" />

          <div className="relative flex flex-col sm:flex-row items-start justify-between gap-4 sm:gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-glow">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  <span className="text-xs font-medium text-indigo-400">Academic Year 2026–27</span>
                </div>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground leading-tight">
                  Student Performance{" "}
                  <span className="gradient-text">Management System</span>
                </h1>
                <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-relaxed">
                  A comprehensive academic platform for tracking student progress, managing marks,
                  generating rankings, and delivering rich performance analytics in real time.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/students">
                  <Button variant="gradient" size="sm" className="gap-2">
                    <Users className="w-4 h-4" />
                    Manage Students
                  </Button>
                </Link>
                <Link href="/analytics">
                  <Button variant="outline" size="sm" className="gap-2">
                    <TrendingUp className="w-4 h-4" />
                    View Analytics
                  </Button>
                </Link>
              </div>
            </div>

            {/* Mini stats preview */}
            {!analyticsLoading && analytics && (
              <div className="hidden sm:flex flex-col gap-3 shrink-0">
                <div className="text-right">
                  <p className="text-4xl font-bold gradient-text">{analytics.totalStudents}</p>
                  <p className="text-xs text-muted-foreground">Students Enrolled</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-emerald-400">{analytics.passRate}%</p>
                  <p className="text-xs text-muted-foreground">Pass Rate</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Stats cards */}
        <StatsCards analytics={analytics} loading={analyticsLoading} />

        {/* Quick actions */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <motion.div
                  key={action.href}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                >
                  <Link href={action.href}>
                    <div className="group rounded-xl border border-border bg-card p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer hover:border-primary/30">
                      <div
                        className={`w-10 h-10 rounded-xl ${action.iconBg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200`}
                      >
                        <Icon className={`w-5 h-5 ${action.iconColor}`} />
                      </div>
                      <p className="font-semibold text-sm text-foreground">{action.label}</p>
                      <p className="text-xs text-muted-foreground mt-1">{action.description}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom grid: Leaderboard + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Top Performers
              </h2>
              <Link href="/rankings">
                <Button variant="ghost" size="sm" className="text-xs gap-1 h-7">
                  View All
                </Button>
              </Link>
            </div>
            <Leaderboard students={students} loading={studentsLoading} limit={5} />
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Recent Updates
            </h2>
            <RecentActivity />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
