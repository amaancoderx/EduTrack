"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { UserPlus, RotateCcw, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { StudentFormData, Subject } from "@/lib/types";
import { DEPARTMENTS, SEMESTERS, DEFAULT_SUBJECTS } from "@/lib/types";

interface StudentFormProps {
  onSubmit: (data: StudentFormData) => Promise<boolean>;
  loading?: boolean;
}

const empty = (): StudentFormData => ({
  fullName: "",
  rollNumber: "",
  department: "",
  semester: 1,
  subjects: [],
});

export function StudentForm({ onSubmit, loading = false }: StudentFormProps) {
  const [form, setForm] = useState<StudentFormData>(empty());
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (form.department) {
      const names = DEFAULT_SUBJECTS[form.department] ?? [];
      setForm((prev) => ({
        ...prev,
        subjects: names.map((name) => ({ name, marks: 0, maxMarks: 100 })),
      }));
    }
  }, [form.department]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!form.rollNumber.trim()) e.rollNumber = "Roll number is required";
    if (!form.department) e.department = "Department is required";
    if (!form.semester) e.semester = "Semester is required";
    form.subjects.forEach((s, i) => {
      if (s.marks < 0 || s.marks > s.maxMarks) {
        e[`marks_${i}`] = `${s.name}: marks must be 0–${s.maxMarks}`;
      }
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = await onSubmit(form);
    if (ok) setForm(empty());
  };

  const updateMark = (idx: number, value: string) => {
    const marks = Math.max(0, Math.min(100, parseInt(value, 10) || 0));
    setForm((prev) => {
      const subjects = [...prev.subjects];
      subjects[idx] = { ...subjects[idx], marks };
      return { ...prev, subjects };
    });
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Basic Info */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-500/15 flex items-center justify-center">
            <span className="text-xs font-bold text-indigo-400">1</span>
          </div>
          <h3 className="text-sm font-semibold">Basic Information</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full Name *</Label>
            <Input
              id="fullName"
              placeholder="e.g. Arjun Sharma"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className={errors.fullName ? "border-destructive" : ""}
            />
            {errors.fullName && (
              <p className="text-xs text-destructive">{errors.fullName}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rollNumber">Roll Number *</Label>
            <Input
              id="rollNumber"
              placeholder="e.g. CSE2024001"
              value={form.rollNumber}
              onChange={(e) => setForm({ ...form, rollNumber: e.target.value.toUpperCase() })}
              className={errors.rollNumber ? "border-destructive" : ""}
            />
            {errors.rollNumber && (
              <p className="text-xs text-destructive">{errors.rollNumber}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Department *</Label>
            <Select
              value={form.department}
              onValueChange={(v) => setForm({ ...form, department: v })}
            >
              <SelectTrigger className={errors.department ? "border-destructive" : ""}>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {DEPARTMENTS.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.department && (
              <p className="text-xs text-destructive">{errors.department}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>Semester *</Label>
            <Select
              value={String(form.semester)}
              onValueChange={(v) => setForm({ ...form, semester: Number(v) })}
            >
              <SelectTrigger className={errors.semester ? "border-destructive" : ""}>
                <SelectValue placeholder="Select semester" />
              </SelectTrigger>
              <SelectContent>
                {SEMESTERS.map((s) => (
                  <SelectItem key={s} value={String(s)}>Semester {s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Subject Marks */}
      {form.subjects.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-indigo-500/15 flex items-center justify-center">
                <span className="text-xs font-bold text-indigo-400">2</span>
              </div>
              <h3 className="text-sm font-semibold">Subject Marks</h3>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Info className="w-3 h-3" />
              <span>0 to 100 per subject</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {form.subjects.map((subject, idx) => (
              <div key={subject.name} className="space-y-1.5">
                <Label className="text-xs">{subject.name}</Label>
                <div className="relative">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={subject.marks}
                    onChange={(e) => updateMark(idx, e.target.value)}
                    className={`pr-14 ${errors[`marks_${idx}`] ? "border-destructive" : ""}`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    / {subject.maxMarks}
                  </span>
                </div>
                {errors[`marks_${idx}`] && (
                  <p className="text-xs text-destructive">{errors[`marks_${idx}`]}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={loading || !form.department}
          className="flex-1 gap-2"
          variant="gradient"
        >
          <UserPlus className="w-4 h-4" />
          {loading ? "Registering..." : "Register Student"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => { setForm(empty()); setErrors({}); }}
          className="gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </Button>
      </div>
    </motion.form>
  );
}
