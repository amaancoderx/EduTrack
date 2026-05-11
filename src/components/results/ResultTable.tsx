"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Search,
  Download,
  Eye,
  Trash2,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Progress } from "@/components/ui/progress";
import type { Student } from "@/lib/types";
import {
  getGradeColor,
  getStatusBg,
  getPerformanceBadge,
} from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

type SortKey = "rank" | "fullName" | "rollNumber" | "department" | "semester" | "totalMarks" | "percentage" | "grade" | "status";
type SortDir = "asc" | "desc";

interface ResultTableProps {
  students: Student[];
  loading: boolean;
  onViewProfile: (student: Student) => void;
  onDelete: (id: string, name: string) => void;
}

const PAGE_SIZE = 10;

export function ResultTable({ students, loading, onViewProfile, onDelete }: ResultTableProps) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"All" | "Pass" | "Fail">("All");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return students.filter((s) => {
      const matchesQuery =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "All" || s.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [students, query, statusFilter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const va = a[sortKey];
      const vb = b[sortKey];
      const cmp =
        typeof va === "number" && typeof vb === "number"
          ? va - vb
          : String(va).localeCompare(String(vb));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const SortIcon = ({ k }: { k: SortKey }) => {
    if (sortKey !== k) return <ChevronsUpDown className="w-3.5 h-3.5 opacity-40" />;
    return sortDir === "asc" ? (
      <ChevronUp className="w-3.5 h-3.5 text-primary" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-primary" />
    );
  };

  const exportCSV = () => {
    window.open("/api/export?format=csv");
  };

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3">
        {/* Search — full width on all sizes */}
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search by name, roll number, department..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            className="pl-9 w-full"
          />
        </div>
        {/* Filter row */}
        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Pass", "Fail"] as const).map((s) => (
            <Button
              key={s}
              variant={statusFilter === s ? "default" : "outline"}
              size="sm"
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className="text-xs h-8"
            >
              {s}
            </Button>
          ))}
          <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1.5 ml-auto">
            <Download className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Export CSV</span>
            <span className="xs:hidden">CSV</span>
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Showing {paginated.length} of {filtered.length} records
        {query && ` matching "${query}"`}
      </p>

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              {[
                { key: "rank" as SortKey, label: "Rank" },
                { key: "rollNumber" as SortKey, label: "Roll No." },
                { key: "fullName" as SortKey, label: "Name" },
                { key: "department" as SortKey, label: "Department" },
                { key: "semester" as SortKey, label: "Sem" },
                { key: "totalMarks" as SortKey, label: "Marks" },
                { key: "percentage" as SortKey, label: "%" },
                { key: "grade" as SortKey, label: "Grade" },
                { key: "status" as SortKey, label: "Status" },
              ].map(({ key, label }) => (
                <TableHead
                  key={key}
                  className="cursor-pointer select-none text-xs"
                  onClick={() => handleSort(key)}
                >
                  <div className="flex items-center gap-1">
                    {label}
                    <SortIcon k={key} />
                  </div>
                </TableHead>
              ))}
              <TableHead className="text-xs">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center text-muted-foreground text-sm py-16">
                  {query ? `No students match "${query}"` : "No student records found."}
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((student, idx) => {
                const badge = getPerformanceBadge(student.percentage);
                const gradeColor = getGradeColor(student.grade);

                return (
                  <motion.tr
                    key={student.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: idx * 0.03 }}
                    className="border-b border-border hover:bg-muted/20 transition-colors cursor-pointer"
                    onClick={() => onViewProfile(student)}
                  >
                    <TableCell className="text-xs">
                      <span
                        className={`font-bold ${
                          student.rank === 1
                            ? "text-amber-400"
                            : student.rank === 2
                            ? "text-slate-400"
                            : student.rank === 3
                            ? "text-amber-600"
                            : "text-muted-foreground"
                        }`}
                      >
                        #{student.rank}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {student.rollNumber}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {student.fullName.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-foreground">
                          {student.fullName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-32 truncate">
                      {student.department.split(" ")[0]}
                    </TableCell>
                    <TableCell className="text-xs text-center">{student.semester}</TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-foreground">
                          {student.totalMarks}/{student.maxTotalMarks}
                        </div>
                        <Progress
                          value={student.percentage}
                          className="h-1 w-16"
                          indicatorClassName="bg-indigo-500"
                        />
                      </div>
                    </TableCell>
                    <TableCell
                      className={`text-xs font-semibold ${
                        student.percentage >= 75
                          ? "text-emerald-400"
                          : student.percentage >= 50
                          ? "text-blue-400"
                          : "text-red-400"
                      }`}
                    >
                      {student.percentage}%
                    </TableCell>
                    <TableCell className={`text-sm font-bold ${gradeColor}`}>
                      {student.grade}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border ${getStatusBg(student.status)}`}
                      >
                        {student.status}
                      </span>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg"
                          onClick={() => onViewProfile(student)}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Student Record</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to permanently delete{" "}
                                <strong>{student.fullName}</strong>&apos;s record? This action
                                cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={() => onDelete(student.id, student.fullName)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </motion.tr>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="h-8 text-xs"
          >
            Previous
          </Button>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Button
                key={p}
                variant={page === p ? "default" : "outline"}
                size="sm"
                onClick={() => setPage(p)}
                className="h-8 w-8 text-xs p-0"
              >
                {p}
              </Button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="h-8 text-xs"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
