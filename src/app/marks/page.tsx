"use client";

import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { MarksEntryForm } from "@/components/marks/MarksEntryForm";
import { useStudents } from "@/hooks/useStudents";
import { PenSquare, Info, Cpu, Lock, GitBranch } from "lucide-react";

const concepts = [
  {
    icon: GitBranch,
    title: "Concurrent Threads",
    description: "Multiple teachers fire mark updates simultaneously using Promise.all (Java Thread equivalent).",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
  },
  {
    icon: Lock,
    title: "Mutex Lock",
    description: "A shared mutex ensures only one write succeeds at a time (Java synchronized equivalent).",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    icon: Cpu,
    title: "Task Queue",
    description: "Pending updates queue and execute serially once the lock releases (ExecutorService equivalent).",
    color: "text-sky-400",
    bg: "bg-sky-500/10",
  },
];

export default function MarksPage() {
  const { students, loading, updateMarks } = useStudents();

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center">
            <PenSquare className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Marks Entry</h1>
            <p className="text-xs text-muted-foreground">
              Update student marks with multithreading simulation
            </p>
          </div>
        </motion.div>

        {/* Concept cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {concepts.map((c, i) => {
            const Icon = c.icon;
            return (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="rounded-xl border border-border bg-card p-4 space-y-2"
              >
                <div className={`w-8 h-8 rounded-lg ${c.bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${c.color}`} />
                </div>
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{c.description}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Hint */}
        <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-400/80">
            Click <strong>Simulate Concurrent</strong> to watch 3 teachers submit marks simultaneously. The
            mutex ensures orderly writes even under concurrency. Tasks queue and run sequentially despite being
            fired in parallel.
          </p>
        </div>

        {!loading && students.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground rounded-xl border border-border bg-card">
            <PenSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">No students registered yet.</p>
            <p className="text-xs mt-1">Go to the Students page to add some first.</p>
          </div>
        ) : (
          <MarksEntryForm students={students} onUpdate={updateMarks} />
        )}
      </div>
    </AppLayout>
  );
}
