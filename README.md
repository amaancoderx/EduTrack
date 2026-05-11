# EduTrack — Student Performance Management System

A full-stack academic performance dashboard built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**. Designed for college presentations — startup-grade UI with all core OOP assignment concepts properly implemented.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui (custom) |
| Animations | Framer Motion |
| Charts | Recharts |
| Icons | lucide-react |
| Database | JSON file (fs module) — no external DB needed |
| Theme | next-themes (dark/light toggle) |
| Notifications | Sonner toast |

---

## Features

### Core Modules
- **Student Registration** — Add students with full name, roll number, department, semester, and subject marks
- **Marks Entry** — Update marks per student with teacher simulation
- **Search** — Filter by name, roll number, department across all tables
- **Rankings** — Podium + full leaderboard sorted by total marks
- **Analytics** — Bar charts, pie charts, pass/fail stats, subject averages, department breakdown
- **Result Table** — Sortable, filterable, paginated table with CSV export
- **Recent Activity** — Live feed of all updates (auto-refreshes every 30s)

### OOP Concepts Implemented

#### A. Exception Handling
Custom TypeScript error classes in `src/lib/exceptions.ts`:
```typescript
InvalidMarksException     // marks < 0 or > maxMarks
DuplicateStudentException // duplicate roll number
StudentNotFoundException  // student lookup failure
ValidationException       // empty required fields
ConcurrencyException      // mutex conflict
```
All API routes catch and return typed error responses with HTTP status codes.

#### B. Multithreading Simulation (`src/lib/concurrency.ts`)
| Java Concept | TypeScript Equivalent |
|---|---|
| `Thread` | `async function` |
| `synchronized` block | `Mutex` class (Promise chain) |
| `ExecutorService` | `TeacherTaskQueue` |
| `Semaphore` | `Semaphore` class |
| `wait()` / `notify()` | `Promise` resolve callbacks |

Click **Simulate Concurrent** on the Marks page to fire 3 teacher updates simultaneously — the mutex serialises them and the task queue shows each thread's status in real time.

#### C. Collections Framework (`src/lib/collections.ts`)
| Java | TypeScript |
|---|---|
| `ArrayList<Student>` | `StudentList` (Array with typed methods) |
| `HashSet<String>` | `RollNumberSet` (Set-backed duplicate prevention) |
| `PriorityQueue<Student>` | `RankingHeap` (sorted array by marks DESC) |
| `ArrayDeque<UpdateLog>` | `ActivityQueue` (bounded ring buffer, cap=50) |
| `Hashtable<String,Student>` | `StudentMap` (Map for O(1) roll-number lookup) |

#### D. Swing UI → Web Dashboard
| Swing Layout | CSS Equivalent |
|---|---|
| `BorderLayout` | Sidebar + Header + Main area |
| `GridLayout` | CSS Grid (`grid-cols-*`) |
| `FlowLayout` | Flexbox (`flex flex-wrap`) |
| `JTable` | `<Table>` with sorting/filtering/pagination |
| `JDialog` | Radix UI Dialog / AlertDialog |
| `JOptionPane` | Sonner toast notifications |
| `JProgressBar` | `<Progress>` component |

---

## Quick Start

```bash
# 1. Clone or navigate to project directory
cd student-performance-system

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser
# http://localhost:3000
```

> **No database setup required.** The app uses `data/db.json` as a persistent file store. 12 sample students are pre-loaded.

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── students/          # GET (list/search), POST (create)
│   │   │   └── [id]/          # GET, PATCH (marks), DELETE
│   │   ├── analytics/         # GET analytics snapshot
│   │   ├── logs/              # GET recent activity logs
│   │   ├── export/            # GET CSV/JSON export
│   │   └── reset/             # POST clear all records
│   ├── page.tsx               # Dashboard
│   ├── students/page.tsx      # Registration + student list
│   ├── marks/page.tsx         # Marks entry + concurrency demo
│   ├── rankings/page.tsx      # Podium + full leaderboard
│   ├── analytics/page.tsx     # Charts and statistics
│   └── results/page.tsx       # Full result table
├── components/
│   ├── ui/                    # Button, Card, Input, Dialog, etc.
│   ├── layout/                # Sidebar, Header, AppLayout
│   ├── dashboard/             # StatsCards, RecentActivity
│   ├── students/              # StudentForm, StudentProfileModal
│   ├── marks/                 # MarksEntryForm (with task queue)
│   ├── rankings/              # Leaderboard
│   ├── analytics/             # AnalyticsCharts (Recharts)
│   └── results/               # ResultTable (sort/filter/paginate)
├── hooks/
│   ├── useStudents.ts         # CRUD hooks with toast feedback
│   └── useAnalytics.ts        # Analytics data hook
└── lib/
    ├── types.ts               # All TypeScript interfaces
    ├── exceptions.ts          # Custom error classes
    ├── collections.ts         # Java Collections equivalents
    ├── database.ts            # JSON file read/write layer
    ├── concurrency.ts         # Mutex, Semaphore, TeacherTaskQueue
    └── utils.ts               # Grade calc, color helpers, export
data/
└── db.json                    # 12 pre-loaded sample students
```

---

## Sample Data

The system ships with **12 sample students** across 5 departments:
- Computer Science Engineering (3 students)
- Electronics & Communication (2 students)
- Mechanical Engineering (2 students)
- Civil Engineering (2 students)
- Information Technology (2 students)

Each student has 5 subjects with marks, calculated grade, pass/fail status, and rank.

---

## Grading Scale

| Percentage | Grade |
|---|---|
| ≥ 90 | A+ |
| ≥ 80 | A |
| ≥ 70 | B+ |
| ≥ 60 | B |
| ≥ 50 | C |
| ≥ 40 | D |
| < 40 | F |

**Pass condition**: ≥ 40% overall AND ≥ 35% in every individual subject.

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/students` | List all students |
| GET | `/api/students?q=name` | Search students |
| POST | `/api/students` | Register new student |
| GET | `/api/students/:id` | Get student by ID |
| PATCH | `/api/students/:id` | Update marks |
| DELETE | `/api/students/:id` | Delete student |
| GET | `/api/analytics` | Full analytics snapshot |
| GET | `/api/logs?limit=20` | Recent activity logs |
| GET | `/api/export?format=csv` | Export to CSV |
| POST | `/api/reset` | Clear all records |

---

## Build for Production

```bash
npm run build
npm start
```

---

## License

MIT — Free to use for academic and educational purposes.
