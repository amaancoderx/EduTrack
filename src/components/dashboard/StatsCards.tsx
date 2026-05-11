"use client";

import { motion } from "framer-motion";
import {
  Users,
  TrendingUp,
  Trophy,
  AlertTriangle,
  BarChart2,
  CheckCircle2,
} from "lucide-react";
import type { AnalyticsData } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
  title: string;
  value: string | number;
  sub: string;
  icon: React.ElementType;
  gradient: string;
  delay?: number;
}

function StatCard({ title, value, sub, icon: Icon, gradient, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="relative overflow-hidden rounded-xl border border-border bg-card p-6 group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
    >
      {/* Gradient glow */}
      <div
        className={`absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-10 blur-2xl ${gradient} group-hover:opacity-15 transition-opacity duration-300`}
      />

      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {title}
          </p>
          <p className="text-3xl font-bold text-foreground tracking-tight">{value}</p>
          <p className="text-xs text-muted-foreground">{sub}</p>
        </div>
        <div
          className={`flex items-center justify-center w-11 h-11 rounded-xl ${gradient} shrink-0`}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  );
}

interface StatsCardsProps {
  analytics: AnalyticsData | null;
  loading: boolean;
}

export function StatsCards({ analytics, loading }: StatsCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    );
  }

  if (!analytics) return null;

  const cards = [
    {
      title: "Total Students",
      value: analytics.totalStudents,
      sub: "Enrolled this semester",
      icon: Users,
      gradient: "bg-gradient-to-br from-indigo-500 to-indigo-600",
    },
    {
      title: "Class Average",
      value: `${analytics.classAverage}%`,
      sub: "Across all subjects",
      icon: BarChart2,
      gradient: "bg-gradient-to-br from-violet-500 to-violet-600",
    },
    {
      title: "Passed",
      value: analytics.passCount,
      sub: `${analytics.passRate}% pass rate`,
      icon: CheckCircle2,
      gradient: "bg-gradient-to-br from-emerald-500 to-emerald-600",
    },
    {
      title: "Failed",
      value: analytics.failCount,
      sub: "Needs improvement",
      icon: AlertTriangle,
      gradient: "bg-gradient-to-br from-red-500 to-red-600",
    },
    {
      title: "Highest Score",
      value: `${analytics.highestMarks}`,
      sub: "Best total marks",
      icon: Trophy,
      gradient: "bg-gradient-to-br from-amber-500 to-amber-600",
    },
    {
      title: "Lowest Score",
      value: `${analytics.lowestMarks}`,
      sub: "Lowest total marks",
      icon: TrendingUp,
      gradient: "bg-gradient-to-br from-sky-500 to-sky-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((card, i) => (
        <StatCard key={card.title} {...card} delay={i * 0.06} />
      ))}
    </div>
  );
}
