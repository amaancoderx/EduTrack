// Core domain types for the Student Performance Management System

export interface Subject {
  name: string;
  marks: number;
  maxMarks: number;
}

export type Grade = "A+" | "A" | "B+" | "B" | "C" | "D" | "F";
export type StudentStatus = "Pass" | "Fail";
export type UpdateAction = "ADD" | "UPDATE_MARKS" | "DELETE" | "SEARCH";

export interface Student {
  id: string;
  rollNumber: string;
  fullName: string;
  department: string;
  semester: number;
  subjects: Subject[];
  totalMarks: number;
  maxTotalMarks: number;
  percentage: number;
  grade: Grade;
  status: StudentStatus;
  rank: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateLog {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  action: UpdateAction;
  timestamp: string;
  details: string;
  teacher?: string;
}

// Java Collections Framework equivalents in TypeScript
export interface Database {
  // ArrayList<Student> equivalent
  students: Student[];
  // ArrayDeque<UpdateLog> equivalent — fixed-size recent activity queue
  updateLogs: UpdateLog[];
  // HashSet<String> equivalent — for O(1) duplicate roll number checks
  rollNumbers: string[];
}

export interface StudentFormData {
  fullName: string;
  rollNumber: string;
  department: string;
  semester: number;
  subjects: Subject[];
}

export interface MarksUpdatePayload {
  studentId: string;
  subjects: Subject[];
  teacher: string;
}

export interface AnalyticsData {
  totalStudents: number;
  passCount: number;
  failCount: number;
  passRate: number;
  classAverage: number;
  highestMarks: number;
  lowestMarks: number;
  gradeDistribution: Record<string, number>;
  departmentStats: DepartmentStat[];
  subjectAverages: SubjectAverage[];
  topPerformers: Student[];
}

export interface DepartmentStat {
  department: string;
  count: number;
  average: number;
  passRate: number;
}

export interface SubjectAverage {
  subject: string;
  average: number;
  highest: number;
  lowest: number;
}

export interface SearchResult {
  student: Student | null;
  found: boolean;
  query: string;
}

// Concurrency simulation types
export interface TeacherUpdateTask {
  taskId: string;
  teacher: string;
  studentId: string;
  studentName: string;
  subjectName: string;
  newMarks: number;
  status: "pending" | "processing" | "completed" | "failed";
  startTime: number;
  endTime?: number;
}

export interface ConcurrencyState {
  isLocked: boolean;
  activeTask: TeacherUpdateTask | null;
  queue: TeacherUpdateTask[];
  completedTasks: TeacherUpdateTask[];
}

export const DEPARTMENTS = [
  "Computer Science Engineering",
  "Electronics & Communication",
  "Mechanical Engineering",
  "Civil Engineering",
  "Information Technology",
  "Electrical Engineering",
  "Chemical Engineering",
] as const;

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const DEFAULT_SUBJECTS: Record<string, string[]> = {
  "Computer Science Engineering": [
    "Data Structures & Algorithms",
    "Computer Networks",
    "Database Management Systems",
    "Operating Systems",
    "Discrete Mathematics",
  ],
  "Electronics & Communication": [
    "Signals & Systems",
    "Digital Electronics",
    "Electromagnetic Theory",
    "Analog Circuits",
    "Engineering Mathematics",
  ],
  "Mechanical Engineering": [
    "Thermodynamics",
    "Fluid Mechanics",
    "Manufacturing Processes",
    "Machine Design",
    "Engineering Mechanics",
  ],
  "Civil Engineering": [
    "Structural Analysis",
    "Geotechnical Engineering",
    "Transportation Engineering",
    "Hydraulics",
    "Concrete Technology",
  ],
  "Information Technology": [
    "Web Technologies",
    "Cloud Computing",
    "Software Engineering",
    "Computer Architecture",
    "Information Security",
  ],
  "Electrical Engineering": [
    "Power Systems",
    "Control Systems",
    "Electric Machines",
    "Power Electronics",
    "Circuit Theory",
  ],
  "Chemical Engineering": [
    "Chemical Reaction Engineering",
    "Mass Transfer",
    "Heat Transfer",
    "Fluid Mechanics",
    "Process Control",
  ],
};
