"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PenLine, Zap, Check, Loader2, User, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { Student, TeacherUpdateTask } from "@/lib/types";
import { TeacherTaskQueue } from "@/lib/concurrency";
import { getPercentageColor } from "@/lib/utils";

const TEACHERS = [
  "Prof. Rajesh Kumar",
  "Prof. Anita Singh",
  "Prof. Suresh Menon",
  "Dr. Priya Rao",
  "Dr. Vikram Nair",
];

interface MarksEntryFormProps {
  students: Student[];
  onUpdate: (id: string, subjects: Student["subjects"], teacher: string) => Promise<boolean>;
}

export function MarksEntryForm({ students, onUpdate }: MarksEntryFormProps) {
  const [selectedId, setSelectedId] = useState<string>("");
  const [teacher, setTeacher] = useState<string>(TEACHERS[0]);
  const [editedSubjects, setEditedSubjects] = useState<Student["subjects"]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [taskLog, setTaskLog] = useState<TeacherUpdateTask[]>([]);
  const queueRef = useRef(new TeacherTaskQueue());

  const selected = students.find((s) => s.id === selectedId) ?? null;

  const handleSelectStudent = (id: string) => {
    const s = students.find((st) => st.id === id);
    if (!s) return;
    setSelectedId(id);
    setEditedSubjects(s.subjects.map((sub) => ({ ...sub })));
  };

  const updateMark = (idx: number, value: string) => {
    const marks = Math.max(0, Math.min(100, parseInt(value, 10) || 0));
    setEditedSubjects((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], marks };
      return next;
    });
  };

  const handleSubmit = useCallback(async () => {
    if (!selected || !editedSubjects.length) return;
    setSubmitting(true);

    const queue = queueRef.current;

    queue.setOnStateChange((state) => {
      const tasks = [
        ...(state.activeTask ? [state.activeTask] : []),
        ...state.completedTasks,
      ];
      setTaskLog(tasks);
    });

    await queue.enqueue(
      {
        teacher,
        studentId: selected.id,
        studentName: selected.fullName,
        subjectName: "Multiple subjects",
        newMarks: editedSubjects.reduce((s, sub) => s + sub.marks, 0),
      },
      async () => {
        await onUpdate(selected.id, editedSubjects, teacher);
      }
    );

    setSubmitting(false);
  }, [selected, editedSubjects, teacher, onUpdate]);

  // Simulate concurrent teachers entering marks at once
  const handleSimulateConcurrent = useCallback(async () => {
    if (students.length < 2) return;
    setSubmitting(true);

    const queue = queueRef.current;
    queue.setOnStateChange((state) => {
      const tasks = [
        ...(state.activeTask ? [state.activeTask] : []),
        ...state.completedTasks,
      ];
      setTaskLog(tasks);
    });

    // Fire 3 simulated teacher updates simultaneously
    const picks = students.slice(0, 3);
    const teacherList = TEACHERS.slice(0, 3);

    await Promise.all(
      picks.map((student, i) =>
        queue.enqueue(
          {
            teacher: teacherList[i],
            studentId: student.id,
            studentName: student.fullName,
            subjectName: student.subjects[0]?.name ?? "Subject",
            newMarks: student.subjects[0]?.marks ?? 0,
          },
          async (task) => {
            const updatedSubs = student.subjects.map((s, idx) =>
              idx === 0 ? { ...s, marks: Math.min(s.maxMarks, s.marks + 2) } : s
            );
            await onUpdate(task.studentId, updatedSubs, task.teacher);
          }
        )
      )
    );

    setSubmitting(false);
  }, [students, onUpdate]);

  const totalMarks = editedSubjects.reduce((s, sub) => s + sub.marks, 0);
  const maxTotalMarks = editedSubjects.reduce((s, sub) => s + sub.maxMarks, 0);
  const percentage = maxTotalMarks ? Math.round((totalMarks / maxTotalMarks) * 1000) / 10 : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left: Selection */}
      <div className="lg:col-span-2 space-y-5">
        <div className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold">Select Student & Teacher</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Student</Label>
              <Select value={selectedId} onValueChange={handleSelectStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select student..." />
                </SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      <span className="font-medium">{s.fullName}</span>
                      <span className="text-muted-foreground ml-2 text-xs">{s.rollNumber}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Teacher (Simulated)</Label>
              <Select value={teacher} onValueChange={setTeacher}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEACHERS.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Marks grid */}
        {selected && editedSubjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-card p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Update Marks: {selected.fullName}</h3>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${getPercentageColor(percentage)}`}>
                  {percentage}%
                </span>
                <Progress value={percentage} className="w-20 h-2" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {editedSubjects.map((s, idx) => (
                <div key={s.name} className="space-y-1.5">
                  <Label className="text-xs">{s.name}</Label>
                  <div className="relative">
                    <Input
                      type="number"
                      min={0}
                      max={s.maxMarks}
                      value={s.marks}
                      onChange={(e) => updateMark(idx, e.target.value)}
                      className="pr-14"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      / {s.maxMarks}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className={`font-bold ${getPercentageColor(percentage)}`}>
                {totalMarks} / {maxTotalMarks}
              </span>
            </div>
          </motion.div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          <Button
            onClick={handleSubmit}
            disabled={!selected || submitting}
            className="flex-1 gap-2"
            variant="gradient"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <PenLine className="w-4 h-4" />
            )}
            {submitting ? "Processing..." : "Update Marks"}
          </Button>
          <Button
            variant="outline"
            onClick={handleSimulateConcurrent}
            disabled={submitting || students.length < 2}
            className="gap-2"
          >
            <Zap className="w-4 h-4 text-amber-400" />
            Simulate Concurrent
          </Button>
        </div>

        {students.length < 2 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <AlertCircle className="w-3.5 h-3.5" />
            Add at least 2 students to test concurrent updates
          </div>
        )}
      </div>

      {/* Right: Task log */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-semibold">Thread Queue</h3>
          <Badge variant="outline" className="text-xs ml-auto">
            Mutex-protected
          </Badge>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto">
          <AnimatePresence>
            {taskLog.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">
                Submit marks to see the task queue
              </p>
            ) : (
              taskLog.map((task) => (
                <motion.div
                  key={task.taskId}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-3 rounded-lg border border-border bg-muted/20 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground truncate">
                      {task.teacher.split(" ")[1]}
                    </span>
                    {task.status === "processing" ? (
                      <span className="flex items-center gap-1 text-xs text-blue-400">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        Writing...
                      </span>
                    ) : task.status === "completed" ? (
                      <span className="flex items-center gap-1 text-xs text-emerald-400">
                        <Check className="w-3 h-3" />
                        Done
                      </span>
                    ) : task.status === "pending" ? (
                      <span className="text-xs text-yellow-400">Queued</span>
                    ) : (
                      <span className="text-xs text-red-400">Failed</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    → {task.studentName}
                  </p>
                  {task.endTime && (
                    <p className="text-[11px] text-muted-foreground">
                      {((task.endTime - task.startTime) / 1000).toFixed(1)}s
                    </p>
                  )}
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        <p className="text-[11px] text-muted-foreground border-t border-border pt-3">
          Mutex ensures only one teacher writes at a time. Others are queued.
        </p>
      </div>
    </div>
  );
}
