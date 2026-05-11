"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, PenLine, Trash2, Search, Activity, RefreshCw } from "lucide-react";
import type { UpdateLog } from "@/lib/types";
import { formatRelativeTime, getActionColor } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const ACTION_ICONS: Record<string, React.ElementType> = {
  ADD: UserPlus,
  UPDATE_MARKS: PenLine,
  DELETE: Trash2,
  SEARCH: Search,
};

const ACTION_LABELS: Record<string, string> = {
  ADD: "Registered",
  UPDATE_MARKS: "Marks Updated",
  DELETE: "Removed",
  SEARCH: "Searched",
};

export function RecentActivity() {
  const [logs, setLogs] = useState<UpdateLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/logs?limit=10");
      const json = await res.json();
      if (json.success) setLogs(json.data);
    } catch {
      // Silent fail for activity feed
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    // Auto-refresh every 30s
    const interval = setInterval(fetchLogs, 30000);
    return () => clearInterval(interval);
  }, [fetchLogs]);

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-indigo-400" />
          <h3 className="font-semibold text-sm">Recent Activity</h3>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={fetchLogs}
          className="h-7 w-7 rounded-lg"
          disabled={loading}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      <div className="divide-y divide-border">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-6 py-3 flex items-center gap-3">
              <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-3 w-12" />
            </div>
          ))
        ) : logs.length === 0 ? (
          <div className="px-6 py-8 text-center text-muted-foreground text-sm">
            No activity yet. Register a student to get started.
          </div>
        ) : (
          <AnimatePresence>
            {logs.map((log, i) => {
              const Icon = ACTION_ICONS[log.action] ?? Activity;
              const colorClass = getActionColor(log.action);

              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="px-4 sm:px-6 py-3 flex items-start gap-3 hover:bg-muted/20 transition-colors"
                >
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-lg bg-muted shrink-0 mt-0.5 ${colorClass}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className={`text-xs font-semibold ${colorClass}`}>
                        {ACTION_LABELS[log.action]}
                      </span>
                      <span className="text-xs font-medium text-foreground truncate max-w-[120px] sm:max-w-none">
                        {log.studentName}
                      </span>
                      <span className="text-xs text-muted-foreground font-mono">
                        {log.rollNumber}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {log.details}
                      {log.teacher && (
                        <span className="text-indigo-400/70"> · {log.teacher}</span>
                      )}
                    </p>
                  </div>
                  <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
                    {formatRelativeTime(log.timestamp)}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
