"use client";

import { useState, useEffect, useCallback } from "react";
import type { Student, StudentFormData, Subject } from "@/lib/types";
import { toast } from "sonner";

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = useCallback(async (query?: string) => {
    try {
      setLoading(true);
      setError(null);
      const url = query ? `/api/students?q=${encodeURIComponent(query)}` : "/api/students";
      const res = await fetch(url);
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setStudents(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch students");
    } finally {
      setLoading(false);
    }
  }, []);

  const createStudent = useCallback(async (data: StudentFormData): Promise<boolean> => {
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error ?? "Failed to register student");
        return false;
      }
      toast.success(`${data.fullName} registered successfully!`);
      await fetchStudents();
      return true;
    } catch {
      toast.error("Network error. Please try again.");
      return false;
    }
  }, [fetchStudents]);

  const updateMarks = useCallback(
    async (id: string, subjects: Subject[], teacher: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/students/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subjects, teacher }),
        });
        const json = await res.json();
        if (!json.success) {
          toast.error(json.error ?? "Failed to update marks");
          return false;
        }
        toast.success("Marks updated successfully!");
        await fetchStudents();
        return true;
      } catch {
        toast.error("Network error. Please try again.");
        return false;
      }
    },
    [fetchStudents]
  );

  const deleteStudent = useCallback(
    async (id: string, name: string): Promise<boolean> => {
      try {
        const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
        const json = await res.json();
        if (!json.success) {
          toast.error(json.error ?? "Failed to delete student");
          return false;
        }
        toast.success(`${name}'s record has been removed.`);
        await fetchStudents();
        return true;
      } catch {
        toast.error("Network error. Please try again.");
        return false;
      }
    },
    [fetchStudents]
  );

  const resetAll = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/reset", { method: "POST" });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error ?? "Reset failed");
        return false;
      }
      toast.success("All records cleared successfully.");
      await fetchStudents();
      return true;
    } catch {
      toast.error("Network error during reset.");
      return false;
    }
  }, [fetchStudents]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return {
    students,
    loading,
    error,
    fetchStudents,
    createStudent,
    updateMarks,
    deleteStudent,
    resetAll,
  };
}
