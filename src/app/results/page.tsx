"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { ResultTable } from "@/components/results/ResultTable";
import { StudentProfileModal } from "@/components/students/StudentProfileModal";
import { useStudents } from "@/hooks/useStudents";
import { Table2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Student } from "@/lib/types";

export default function ResultsPage() {
  const { students, loading, deleteStudent } = useStudents();
  const [profileStudent, setProfileStudent] = useState<Student | null>(null);

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
              <Table2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Result Table</h1>
              <p className="text-xs text-muted-foreground">
                Full sortable, filterable table with search and pagination
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open("/api/export?format=csv")}
            className="gap-2"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        </motion.div>

        <ResultTable
          students={students}
          loading={loading}
          onViewProfile={setProfileStudent}
          onDelete={deleteStudent}
        />
      </div>

      <StudentProfileModal
        student={profileStudent}
        open={!!profileStudent}
        onClose={() => setProfileStudent(null)}
      />
    </AppLayout>
  );
}
