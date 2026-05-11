/**
 * Multithreading Simulation — Java Thread/synchronized equivalent in TypeScript
 *
 * Java concept → Web equivalent:
 *   Thread                → async function + setTimeout
 *   synchronized block    → Mutex (Promise chain / lock flag)
 *   ExecutorService       → Promise.all / task queue
 *   Semaphore             → token counter
 *   wait() / notify()     → Promise resolve callbacks
 *
 * This module simulates multiple teachers submitting marks simultaneously,
 * with mutex-like protection to prevent concurrent writes from corrupting data.
 */

import type { TeacherUpdateTask, ConcurrencyState } from "./types";

// ─── Mutex (synchronized block equivalent) ──────────────────────────────────
// In Java: synchronized(lock) { ... }
// Here: await mutex.acquire() ... mutex.release()

export class Mutex {
  private locked = false;
  private waitQueue: Array<() => void> = [];

  async acquire(): Promise<void> {
    if (!this.locked) {
      this.locked = true;
      return;
    }
    // Block until the current holder calls release()
    return new Promise<void>((resolve) => {
      this.waitQueue.push(resolve);
    });
  }

  release(): void {
    const next = this.waitQueue.shift();
    if (next) {
      next(); // wake next waiter — Java's notify() equivalent
    } else {
      this.locked = false;
    }
  }

  isLocked(): boolean {
    return this.locked;
  }
}

// ─── Semaphore (Java Semaphore equivalent) ──────────────────────────────────
export class Semaphore {
  private permits: number;
  private waitQueue: Array<() => void> = [];

  constructor(permits: number) {
    this.permits = permits;
  }

  async acquire(): Promise<void> {
    if (this.permits > 0) {
      this.permits--;
      return;
    }
    return new Promise<void>((resolve) => {
      this.waitQueue.push(resolve);
    });
  }

  release(): void {
    const next = this.waitQueue.shift();
    if (next) {
      next();
    } else {
      this.permits++;
    }
  }
}

// ─── Task Queue (ExecutorService equivalent) ─────────────────────────────────
// Processes mark-update tasks sequentially with the mutex to prevent data races.

export class TeacherTaskQueue {
  private mutex = new Mutex();
  private state: ConcurrencyState = {
    isLocked: false,
    activeTask: null,
    queue: [],
    completedTasks: [],
  };
  private onStateChange?: (state: ConcurrencyState) => void;

  setOnStateChange(cb: (state: ConcurrencyState) => void): void {
    this.onStateChange = cb;
  }

  private notify(): void {
    this.onStateChange?.({ ...this.state });
  }

  async enqueue(
    task: Omit<TeacherUpdateTask, "taskId" | "status" | "startTime">,
    executor: (task: TeacherUpdateTask) => Promise<void>
  ): Promise<void> {
    const fullTask: TeacherUpdateTask = {
      ...task,
      taskId: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: "pending",
      startTime: Date.now(),
    };

    this.state.queue.push(fullTask);
    this.notify();

    // Acquire mutex — only one teacher can write at a time
    await this.mutex.acquire();

    const idx = this.state.queue.findIndex((t) => t.taskId === fullTask.taskId);
    if (idx !== -1) this.state.queue.splice(idx, 1);

    fullTask.status = "processing";
    this.state.activeTask = fullTask;
    this.state.isLocked = true;
    this.notify();

    try {
      // Simulate network/processing latency (600ms–1400ms)
      await delay(600 + Math.random() * 800);
      await executor(fullTask);

      fullTask.status = "completed";
      fullTask.endTime = Date.now();
    } catch {
      fullTask.status = "failed";
      fullTask.endTime = Date.now();
    } finally {
      this.state.activeTask = null;
      this.state.isLocked = false;
      this.state.completedTasks = [
        fullTask,
        ...this.state.completedTasks.slice(0, 9),
      ];
      this.notify();
      this.mutex.release();
    }
  }

  getState(): ConcurrencyState {
    return { ...this.state };
  }

  reset(): void {
    this.state = {
      isLocked: false,
      activeTask: null,
      queue: [],
      completedTasks: [],
    };
    this.notify();
  }
}

// ─── Parallel class average calculation (background thread simulation) ───────
// Java: new Thread(() -> computeClassAverage()).start()

export async function runBackgroundAnalytics<T>(
  computation: () => T,
  delayMs: number = 200
): Promise<T> {
  await delay(delayMs);
  return computation();
}

// ─── Simulated concurrent teacher updates ────────────────────────────────────
// Models multiple teachers submitting marks at roughly the same time.
// Each runs in its own async context; the mutex serializes the actual writes.

export interface SimulatedTeacherUpdate {
  teacher: string;
  studentId: string;
  studentName: string;
  subjectName: string;
  newMarks: number;
}

export async function simulateConcurrentTeacherUpdates(
  updates: SimulatedTeacherUpdate[],
  queue: TeacherTaskQueue,
  executor: (task: TeacherUpdateTask) => Promise<void>
): Promise<void> {
  // Fire all tasks "simultaneously" — Promise.all models concurrent threads
  await Promise.all(
    updates.map((u) =>
      queue.enqueue(
        {
          teacher: u.teacher,
          studentId: u.studentId,
          studentName: u.studentName,
          subjectName: u.subjectName,
          newMarks: u.newMarks,
        },
        executor
      )
    )
  );
}

// ─── Utilities ───────────────────────────────────────────────────────────────

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
