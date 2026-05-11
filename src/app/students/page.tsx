"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { StudentForm } from "@/components/students/StudentForm";
import { StudentProfileModal } from "@/components/students/StudentProfileModal";
import { ResultTable } from "@/components/results/ResultTable";
import { useStudents } from "@/hooks/useStudents";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, Users, Trash2 } from "lucide-react";
import type { Student } from "@/lib/types";

export default function StudentsPage() {
  const { students, loading, createStudent, deleteStudent, resetAll } = useStudents();
  const [submitting, setSubmitting] = useState(false);
  const [profileStudent, setProfileStudent] = useState<Student | null>(null);

  const handleCreate = async (data: Parameters<typeof createStudent>[0]) => {
    setSubmitting(true);
    const ok = await createStudent(data);
    setSubmitting(false);
    return ok;
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Student Management</h1>
              <p className="text-xs text-muted-foreground">
                {students.length} student{students.length !== 1 ? "s" : ""} enrolled
              </p>
            </div>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All Records
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear All Student Records</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all {students.length} student records and reset
                  the entire system. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={resetAll}
                >
                  Clear All
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </motion.div>

        <Tabs defaultValue="register">
          <TabsList className="mb-6">
            <TabsTrigger value="register" className="gap-2">
              <UserPlus className="w-3.5 h-3.5" />
              Register New Student
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-2">
              <Users className="w-3.5 h-3.5" />
              All Students ({students.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="register">
            <div className="max-w-2xl">
              <StudentForm onSubmit={handleCreate} loading={submitting} />
            </div>
          </TabsContent>

          <TabsContent value="list">
            <ResultTable
              students={students}
              loading={loading}
              onViewProfile={setProfileStudent}
              onDelete={deleteStudent}
            />
          </TabsContent>
        </Tabs>
      </div>

      <StudentProfileModal
        student={profileStudent}
        open={!!profileStudent}
        onClose={() => setProfileStudent(null)}
      />
    </AppLayout>
  );
}
