"use client";

import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { Leaderboard } from "@/components/rankings/Leaderboard";
import { useStudents } from "@/hooks/useStudents";
import { useAnalytics } from "@/hooks/useAnalytics";
import { Trophy, Medal, TrendingUp, Users } from "lucide-react";

export default function RankingsPage() {
  const { students, loading } = useStudents();
  const { analytics } = useAnalytics();

  const top3 = [...students]
    .sort((a, b) => b.totalMarks - a.totalMarks)
    .slice(0, 3);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Rankings & Leaderboard</h1>
            <p className="text-xs text-muted-foreground">
              Students ranked by total marks (PriorityQueue equivalent)
            </p>
          </div>
        </motion.div>

        {/* Podium for top 3 — responsive: stacks on mobile, side-by-side on sm+ */}
        {!loading && top3.length >= 3 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {/* 2nd — shown first on mobile for natural top-down read order */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex sm:flex-col flex-row items-center sm:justify-center gap-4 sm:gap-0 p-4 rounded-xl border border-slate-500/30 bg-gradient-to-b from-slate-500/10 to-transparent sm:text-center"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center text-white font-bold text-lg sm:text-xl sm:mb-3 shrink-0">
                {top3[1].fullName.charAt(0)}
              </div>
              <div className="flex-1 sm:flex-none">
                <div className="flex sm:justify-center items-center gap-1.5 sm:mb-1">
                  <Medal className="w-4 h-4 text-slate-400" />
                  <p className="text-xs text-slate-400 font-semibold">2nd Place</p>
                </div>
                <p className="font-bold text-sm text-foreground">{top3[1].fullName}</p>
                <p className="text-xs text-muted-foreground">{top3[1].rollNumber}</p>
                <p className="text-xl font-bold text-slate-400 sm:mt-2">{top3[1].totalMarks} <span className="text-xs text-muted-foreground font-normal">marks</span></p>
              </div>
            </motion.div>

            {/* 1st — elevated on desktop */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="flex sm:flex-col flex-row items-center sm:justify-center gap-4 sm:gap-0 p-4 rounded-xl border border-amber-500/40 bg-gradient-to-b from-amber-500/15 to-transparent sm:text-center sm:-mt-4"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center text-white font-bold text-xl sm:text-2xl sm:mb-3 shadow-lg shrink-0">
                {top3[0].fullName.charAt(0)}
              </div>
              <div className="flex-1 sm:flex-none">
                <div className="flex sm:justify-center items-center gap-1.5 sm:mb-1">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <p className="text-xs text-amber-400 font-semibold">1st Place</p>
                </div>
                <p className="font-bold text-base text-foreground">{top3[0].fullName}</p>
                <p className="text-xs text-muted-foreground">{top3[0].rollNumber}</p>
                <p className="text-2xl sm:text-3xl font-bold text-amber-400 sm:mt-2">{top3[0].totalMarks} <span className="text-xs text-muted-foreground font-normal">marks</span></p>
              </div>
            </motion.div>

            {/* 3rd */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="flex sm:flex-col flex-row items-center sm:justify-center gap-4 sm:gap-0 p-4 rounded-xl border border-amber-700/30 bg-gradient-to-b from-amber-700/10 to-transparent sm:text-center"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center text-white font-bold text-lg sm:text-xl sm:mb-3 shrink-0">
                {top3[2].fullName.charAt(0)}
              </div>
              <div className="flex-1 sm:flex-none">
                <div className="flex sm:justify-center items-center gap-1.5 sm:mb-1">
                  <Trophy className="w-4 h-4 text-amber-600" />
                  <p className="text-xs text-amber-600 font-semibold">3rd Place</p>
                </div>
                <p className="font-bold text-sm text-foreground">{top3[2].fullName}</p>
                <p className="text-xs text-muted-foreground">{top3[2].rollNumber}</p>
                <p className="text-xl font-bold text-amber-600 sm:mt-2">{top3[2].totalMarks} <span className="text-xs text-muted-foreground font-normal">marks</span></p>
              </div>
            </motion.div>
          </div>
        )}

        {/* Stats banner */}
        {analytics && (
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { label: "Total Students", value: analytics.totalStudents, icon: Users, color: "text-indigo-400" },
              { label: "Class Average", value: `${analytics.classAverage}%`, icon: TrendingUp, color: "text-violet-400" },
              { label: "Pass Rate", value: `${analytics.passRate}%`, icon: Trophy, color: "text-emerald-400" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="rounded-xl border border-border bg-card p-3 sm:p-4 text-center">
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 mx-auto mb-1.5 sm:mb-2 ${color}`} />
                <p className={`text-lg sm:text-xl font-bold ${color}`}>{value}</p>
                <p className="text-[11px] sm:text-xs text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Full leaderboard */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Full Rankings
          </h2>
          <Leaderboard students={students} loading={loading} limit={students.length} />
        </div>
      </div>
    </AppLayout>
  );
}
