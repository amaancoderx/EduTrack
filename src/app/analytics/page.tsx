"use client";

import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { AnalyticsCharts } from "@/components/analytics/AnalyticsCharts";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useStudents } from "@/hooks/useStudents";
import { BarChart3, RefreshCw, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

export default function AnalyticsPage() {
  const { analytics, loading, refetch } = useAnalytics();
  const { students } = useStudents();

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Result Analytics</h1>
              <p className="text-xs text-muted-foreground">
                Class-wide performance insights and subject analysis
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={refetch}
              disabled={loading}
              className="gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open("/api/export?format=csv")}
              className="gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </Button>
          </div>
        </motion.div>

        {/* Summary stats row */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : analytics ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Class Average", value: `${analytics.classAverage}%`, color: "text-indigo-400", bar: analytics.classAverage },
              { label: "Pass Rate", value: `${analytics.passRate}%`, color: "text-emerald-400", bar: analytics.passRate },
              { label: "Highest Score", value: `${analytics.highestMarks}`, color: "text-amber-400", bar: (analytics.highestMarks / 500) * 100 },
              { label: "Lowest Score", value: `${analytics.lowestMarks}`, color: "text-red-400", bar: (analytics.lowestMarks / 500) * 100 },
            ].map(({ label, value, color, bar }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-xl border border-border bg-card p-4 space-y-2"
              >
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                <Progress value={bar} className="h-1.5" />
              </motion.div>
            ))}
          </div>
        ) : null}

        {/* Subject averages table */}
        {!loading && analytics && analytics.subjectAverages.length > 0 && (
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="px-6 py-4 border-b border-border">
              <h3 className="text-sm font-semibold">Subject Performance Overview</h3>
            </div>
            <div className="divide-y divide-border">
              {analytics.subjectAverages.map((sub, i) => (
                <motion.div
                  key={sub.subject}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="px-4 sm:px-6 py-3 hover:bg-muted/20 transition-colors"
                >
                  {/* Row: name + stats always visible; progress bar below on all sizes */}
                  <div className="flex items-center justify-between gap-3 mb-1.5">
                    <span className="text-sm font-medium text-foreground truncate flex-1 min-w-0">{sub.subject}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-xs font-bold ${
                        sub.average >= 75 ? "text-emerald-400" :
                        sub.average >= 50 ? "text-blue-400" :
                        "text-red-400"
                      }`}>
                        {sub.average}%
                      </span>
                      <span className="text-emerald-400 text-xs font-medium">↑{sub.highest}</span>
                      <span className="text-red-400 text-xs font-medium">↓{sub.lowest}</span>
                    </div>
                  </div>
                  <Progress
                    value={sub.average}
                    className="h-1.5 w-full"
                    indicatorClassName={
                      sub.average >= 75 ? "bg-emerald-400" :
                      sub.average >= 50 ? "bg-blue-400" :
                      "bg-red-400"
                    }
                  />
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Charts */}
        <AnalyticsCharts analytics={analytics} loading={loading} />
      </div>
    </AppLayout>
  );
}
