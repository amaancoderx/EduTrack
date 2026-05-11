"use client";

import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Student } from "@/lib/types";
import {
  formatDate,
  getGradeColor,
  getPerformanceBadge,
  getStatusBg,
} from "@/lib/utils";
import { GraduationCap, BookOpen, Calendar, Hash, Medal } from "lucide-react";

interface StudentProfileModalProps {
  student: Student | null;
  open: boolean;
  onClose: () => void;
}

export function StudentProfileModal({ student, open, onClose }: StudentProfileModalProps) {
  if (!student) return null;

  const badge = getPerformanceBadge(student.percentage);
  const gradeColor = getGradeColor(student.grade);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg">Student Profile</DialogTitle>
        </DialogHeader>

        {/* Profile header */}
        <div className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xl shrink-0">
            {student.fullName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-lg text-foreground leading-tight">{student.fullName}</h2>
            <p className="text-sm text-muted-foreground">{student.department}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className={`text-xs px-2.5 py-0.5 rounded-full ${badge.className}`}>
                {badge.label}
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full border ${getStatusBg(student.status)}`}>
                {student.status}
              </span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className={`text-3xl font-bold ${gradeColor}`}>{student.grade}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Grade</div>
          </div>
        </div>

        {/* Key stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Roll No.", value: student.rollNumber, icon: Hash },
            { label: "Semester", value: `Sem ${student.semester}`, icon: Calendar },
            { label: "Rank", value: `#${student.rank}`, icon: Medal },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-muted/30 border border-border text-center"
            >
              <Icon className="w-4 h-4 text-muted-foreground mb-1" />
              <p className="text-sm font-semibold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        {/* Overall progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-muted-foreground">Overall Performance</span>
            <span className="font-bold text-foreground">{student.percentage}%</span>
          </div>
          <Progress
            value={student.percentage}
            className="h-3"
            indicatorClassName={
              student.percentage >= 75
                ? "bg-gradient-to-r from-emerald-500 to-green-400"
                : student.percentage >= 50
                ? "bg-gradient-to-r from-blue-500 to-indigo-400"
                : "bg-gradient-to-r from-red-500 to-orange-400"
            }
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{student.totalMarks} / {student.maxTotalMarks} marks</span>
            <span className="font-mono">
              {student.totalMarks} pts
            </span>
          </div>
        </div>

        {/* Subject breakdown */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-muted-foreground" />
            <h4 className="text-sm font-semibold">Subject-wise Breakdown</h4>
          </div>
          {student.subjects.map((subject) => {
            const pct = Math.round((subject.marks / subject.maxMarks) * 100);
            const isPassing = subject.marks >= subject.maxMarks * 0.35;
            return (
              <motion.div
                key={subject.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-1"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs text-foreground font-medium truncate flex-1 mr-2">
                    {subject.name}
                  </span>
                  <span
                    className={`text-xs font-bold ${isPassing ? "text-emerald-400" : "text-red-400"}`}
                  >
                    {subject.marks}/{subject.maxMarks}
                  </span>
                  <span className="text-xs text-muted-foreground ml-2 w-9 text-right">
                    {pct}%
                  </span>
                </div>
                <Progress
                  value={pct}
                  className="h-1.5"
                  indicatorClassName={
                    pct >= 75
                      ? "bg-emerald-400"
                      : pct >= 50
                      ? "bg-blue-400"
                      : pct >= 35
                      ? "bg-yellow-400"
                      : "bg-red-400"
                  }
                />
              </motion.div>
            );
          })}
        </div>

        {/* Timestamps */}
        <div className="flex gap-4 pt-2 border-t border-border text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <GraduationCap className="w-3 h-3" />
            <span>Registered: {formatDate(student.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>Updated: {formatDate(student.updatedAt)}</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
