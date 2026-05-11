"use client";

import { motion } from "framer-motion";
import { Trophy, Medal, Award, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Student } from "@/lib/types";
import { getPerformanceBadge, getStatusBg, getGradeColor } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface LeaderboardProps {
  students: Student[];
  loading: boolean;
  limit?: number;
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-lg">
        <Trophy className="w-4 h-4 text-white" />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-400 to-slate-500 flex items-center justify-center shadow">
        <Medal className="w-4 h-4 text-white" />
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center shadow">
        <Award className="w-4 h-4 text-white" />
      </div>
    );
  }
  return (
    <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
      <span className="text-sm font-bold text-muted-foreground">#{rank}</span>
    </div>
  );
}

export function Leaderboard({ students, loading, limit = 10 }: LeaderboardProps) {
  const ranked = [...students]
    .sort((a, b) => b.totalMarks - a.totalMarks)
    .slice(0, limit);

  const maxMarks = ranked[0]?.totalMarks ?? 500;

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  if (ranked.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <Trophy className="w-12 h-12 mx-auto mb-3 opacity-20" />
        <p className="text-sm">No students to rank yet.</p>
        <p className="text-xs mt-1">Register students to see the leaderboard.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {ranked.map((student, idx) => {
        const badge = getPerformanceBadge(student.percentage);
        const gradeColor = getGradeColor(student.grade);
        const barWidth = (student.totalMarks / maxMarks) * 100;
        const isTopThree = student.rank <= 3;

        return (
          <motion.div
            key={student.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className={`relative overflow-hidden rounded-xl border p-4 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${
              isTopThree
                ? "border-indigo-500/30 bg-gradient-to-r from-indigo-500/5 to-violet-500/5"
                : "border-border bg-card"
            }`}
          >
            <div className="flex items-center gap-2 sm:gap-4">
              <RankBadge rank={student.rank} />

              {/* Avatar */}
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                {student.fullName.charAt(0)}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-foreground truncate">
                    {student.fullName}
                  </span>
                  <span className={`hidden sm:inline text-xs px-2 py-0.5 rounded-full ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-muted-foreground">{student.rollNumber}</span>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className="text-xs text-muted-foreground truncate">{student.department.split(" ")[0]}</span>
                </div>

                {/* Progress bar */}
                <div className="mt-2 flex items-center gap-2">
                  <Progress
                    value={barWidth}
                    className="h-1.5 flex-1"
                    indicatorClassName={
                      student.rank === 1
                        ? "bg-gradient-to-r from-amber-400 to-yellow-400"
                        : student.rank === 2
                        ? "bg-gradient-to-r from-slate-400 to-slate-300"
                        : student.rank === 3
                        ? "bg-gradient-to-r from-amber-600 to-amber-500"
                        : "bg-gradient-to-r from-indigo-500 to-violet-500"
                    }
                  />
                </div>
              </div>

              {/* Score */}
              <div className="text-right shrink-0">
                <div className="text-lg font-bold text-foreground">
                  {student.totalMarks}
                  <span className="text-xs text-muted-foreground font-normal">/{student.maxTotalMarks}</span>
                </div>
                <div className={`text-xs font-bold ${gradeColor}`}>{student.grade}</div>
                <div className={`text-xs mt-0.5 px-1.5 py-0.5 rounded-full inline-block border ${getStatusBg(student.status)}`}>
                  {student.status}
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
