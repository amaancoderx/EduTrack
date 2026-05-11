import type { Grade, Subject } from "./types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateTotalMarks(subjects: Subject[]): number {
  return subjects.reduce((sum, s) => sum + s.marks, 0);
}

export function calculateMaxTotalMarks(subjects: Subject[]): number {
  return subjects.reduce((sum, s) => sum + s.maxMarks, 0);
}

export function calculatePercentage(total: number, max: number): number {
  if (max === 0) return 0;
  return Math.round((total / max) * 1000) / 10;
}

export function computeGrade(percentage: number): Grade {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";
  return "F";
}

export function computeStatus(subjects: Subject[], percentage: number): "Pass" | "Fail" {
  const anySubjectFailed = subjects.some((s) => s.marks < s.maxMarks * 0.35);
  return anySubjectFailed || percentage < 40 ? "Fail" : "Pass";
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(iso).split(",")[0];
}

export function getGradeColor(grade: Grade): string {
  const map: Record<Grade, string> = {
    "A+": "text-emerald-400",
    A: "text-green-400",
    "B+": "text-blue-400",
    B: "text-sky-400",
    C: "text-yellow-400",
    D: "text-orange-400",
    F: "text-red-400",
  };
  return map[grade] ?? "text-muted-foreground";
}

export function getGradeBadgeVariant(
  grade: Grade
): "default" | "secondary" | "destructive" | "outline" {
  if (grade === "A+" || grade === "A") return "default";
  if (grade === "B+" || grade === "B") return "secondary";
  if (grade === "F") return "destructive";
  return "outline";
}

export function getPercentageColor(pct: number): string {
  if (pct >= 85) return "text-emerald-400";
  if (pct >= 70) return "text-blue-400";
  if (pct >= 55) return "text-yellow-400";
  if (pct >= 40) return "text-orange-400";
  return "text-red-400";
}

export function getStatusColor(status: "Pass" | "Fail"): string {
  return status === "Pass" ? "text-emerald-400" : "text-red-400";
}

export function getStatusBg(status: "Pass" | "Fail"): string {
  return status === "Pass"
    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
    : "bg-red-500/10 text-red-400 border-red-500/20";
}

export function getActionColor(action: string): string {
  const map: Record<string, string> = {
    ADD: "text-emerald-400",
    UPDATE_MARKS: "text-blue-400",
    DELETE: "text-red-400",
    SEARCH: "text-purple-400",
  };
  return map[action] ?? "text-muted-foreground";
}

export function getActionIcon(action: string): string {
  const map: Record<string, string> = {
    ADD: "UserPlus",
    UPDATE_MARKS: "PenLine",
    DELETE: "Trash2",
    SEARCH: "Search",
  };
  return map[action] ?? "Activity";
}

export function generateId(prefix: string = "id"): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getPerformanceBadge(percentage: number): {
  label: string;
  className: string;
} {
  if (percentage >= 90)
    return {
      label: "Outstanding",
      className:
        "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
    };
  if (percentage >= 80)
    return {
      label: "Excellent",
      className: "bg-blue-500/15 text-blue-400 border border-blue-500/30",
    };
  if (percentage >= 70)
    return {
      label: "Good",
      className: "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30",
    };
  if (percentage >= 60)
    return {
      label: "Average",
      className: "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30",
    };
  if (percentage >= 50)
    return {
      label: "Below Average",
      className:
        "bg-orange-500/15 text-orange-400 border border-orange-500/30",
    };
  return {
    label: "At Risk",
    className: "bg-red-500/15 text-red-400 border border-red-500/30",
  };
}

export function exportToCSV(data: Record<string, unknown>[], filename: string): void {
  const headers = Object.keys(data[0] || {});
  const rows = data.map((row) =>
    headers.map((h) => JSON.stringify(row[h] ?? "")).join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
