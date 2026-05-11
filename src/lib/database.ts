import fs from "fs";
import path from "path";
import type { Database, Student, UpdateLog } from "./types";
import {
  calculateMaxTotalMarks,
  calculatePercentage,
  calculateTotalMarks,
  computeGrade,
  computeStatus,
  generateId,
} from "./utils";
import { DuplicateStudentException, StudentNotFoundException } from "./exceptions";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

// Activity queue capacity (ArrayDeque equivalent)
const MAX_LOG_ENTRIES = 50;

function readDB(): Database {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw) as Database;
  } catch {
    return { students: [], updateLogs: [], rollNumbers: [] };
  }
}

function writeDB(db: Database): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

function recomputeRanks(students: Student[]): Student[] {
  const sorted = [...students].sort((a, b) => b.totalMarks - a.totalMarks);
  return sorted.map((s, idx) => ({ ...s, rank: idx + 1 }));
}

function appendLog(db: Database, log: UpdateLog): void {
  // ArrayDeque: evict oldest if at capacity
  if (db.updateLogs.length >= MAX_LOG_ENTRIES) {
    db.updateLogs.shift();
  }
  db.updateLogs.push(log);
}

// ── Public API ──────────────────────────────────────────────

export function getAllStudents(): Student[] {
  const db = readDB();
  return recomputeRanks(db.students);
}

export function getStudentById(id: string): Student {
  const db = readDB();
  const student = db.students.find((s) => s.id === id);
  if (!student) throw new StudentNotFoundException(id);
  const ranked = recomputeRanks(db.students);
  return ranked.find((s) => s.id === id)!;
}

export function searchStudents(query: string): Student[] {
  const db = readDB();
  const q = query.toLowerCase().trim();
  const ranked = recomputeRanks(db.students);
  return ranked.filter(
    (s) =>
      s.fullName.toLowerCase().includes(q) ||
      s.rollNumber.toLowerCase().includes(q) ||
      s.department.toLowerCase().includes(q)
  );
}

export function createStudent(
  data: Omit<Student, "id" | "totalMarks" | "maxTotalMarks" | "percentage" | "grade" | "status" | "rank" | "createdAt" | "updatedAt">
): Student {
  const db = readDB();

  // HashSet check — O(1) duplicate detection
  if (db.rollNumbers.includes(data.rollNumber)) {
    throw new DuplicateStudentException(data.rollNumber);
  }

  const totalMarks = calculateTotalMarks(data.subjects);
  const maxTotalMarks = calculateMaxTotalMarks(data.subjects);
  const percentage = calculatePercentage(totalMarks, maxTotalMarks);
  const grade = computeGrade(percentage);
  const status = computeStatus(data.subjects, percentage);

  const student: Student = {
    ...data,
    id: generateId("stu"),
    totalMarks,
    maxTotalMarks,
    percentage,
    grade,
    status,
    rank: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.students.push(student);
  db.rollNumbers.push(data.rollNumber);

  appendLog(db, {
    id: generateId("log"),
    studentId: student.id,
    studentName: student.fullName,
    rollNumber: student.rollNumber,
    action: "ADD",
    timestamp: new Date().toISOString(),
    details: `New student registered to ${student.department}, Semester ${student.semester}`,
    teacher: "Admin",
  });

  db.students = recomputeRanks(db.students);
  writeDB(db);
  return db.students.find((s) => s.id === student.id)!;
}

export function updateStudentMarks(
  studentId: string,
  subjects: Student["subjects"],
  teacher: string
): Student {
  const db = readDB();
  const idx = db.students.findIndex((s) => s.id === studentId);
  if (idx === -1) throw new StudentNotFoundException(studentId);

  const prev = db.students[idx];
  const totalMarks = calculateTotalMarks(subjects);
  const maxTotalMarks = calculateMaxTotalMarks(subjects);
  const percentage = calculatePercentage(totalMarks, maxTotalMarks);
  const grade = computeGrade(percentage);
  const status = computeStatus(subjects, percentage);

  const changedSubjects = subjects
    .filter((s) => {
      const old = prev.subjects.find((o) => o.name === s.name);
      return old && old.marks !== s.marks;
    })
    .map((s) => {
      const old = prev.subjects.find((o) => o.name === s.name)!;
      return `${s.name}: ${old.marks} → ${s.marks}`;
    })
    .join(", ");

  const updated: Student = {
    ...prev,
    subjects,
    totalMarks,
    maxTotalMarks,
    percentage,
    grade,
    status,
    updatedAt: new Date().toISOString(),
  };

  db.students[idx] = updated;

  appendLog(db, {
    id: generateId("log"),
    studentId,
    studentName: prev.fullName,
    rollNumber: prev.rollNumber,
    action: "UPDATE_MARKS",
    timestamp: new Date().toISOString(),
    details: changedSubjects
      ? `Marks updated — ${changedSubjects}`
      : "Marks submitted (no changes)",
    teacher,
  });

  db.students = recomputeRanks(db.students);
  writeDB(db);
  return db.students.find((s) => s.id === studentId)!;
}

export function deleteStudent(studentId: string): void {
  const db = readDB();
  const idx = db.students.findIndex((s) => s.id === studentId);
  if (idx === -1) throw new StudentNotFoundException(studentId);

  const student = db.students[idx];
  db.students.splice(idx, 1);
  db.rollNumbers = db.rollNumbers.filter((r) => r !== student.rollNumber);

  appendLog(db, {
    id: generateId("log"),
    studentId,
    studentName: student.fullName,
    rollNumber: student.rollNumber,
    action: "DELETE",
    timestamp: new Date().toISOString(),
    details: `Student record deleted from ${student.department}`,
    teacher: "Admin",
  });

  db.students = recomputeRanks(db.students);
  writeDB(db);
}

export function getUpdateLogs(limit: number = 20): UpdateLog[] {
  const db = readDB();
  return [...db.updateLogs].reverse().slice(0, limit);
}

export function resetDatabase(): void {
  const empty: Database = { students: [], updateLogs: [], rollNumbers: [] };
  writeDB(empty);
}
