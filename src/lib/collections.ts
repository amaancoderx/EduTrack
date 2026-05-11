/**
 * Java Collections Framework → TypeScript Equivalents
 *
 * This module documents and implements the collection data structures
 * used throughout the system, mirroring Java's Collections API.
 *
 * ArrayList<Student>      → StudentList (Array<Student>)
 * HashSet<String>         → RollNumberSet (Set<string>)
 * PriorityQueue<Student>  → RankingHeap (sorted array by marks DESC)
 * ArrayDeque<UpdateLog>   → ActivityQueue (bounded ring buffer)
 * Hashtable<String,Stud>  → StudentMap (Map<string, Student>)
 */

import type { Student, UpdateLog } from "./types";

// ─────────────────────────────────────────────────────────────
// ArrayList<Student> equivalent
// Supports add, remove, get, contains, size — O(1) amortized append
// ─────────────────────────────────────────────────────────────
export class StudentList {
  private items: Student[];

  constructor(initial: Student[] = []) {
    this.items = [...initial];
  }

  add(student: Student): void {
    this.items.push(student);
  }

  remove(id: string): boolean {
    const idx = this.items.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    this.items.splice(idx, 1);
    return true;
  }

  get(id: string): Student | undefined {
    return this.items.find((s) => s.id === id);
  }

  update(id: string, updates: Partial<Student>): boolean {
    const idx = this.items.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    this.items[idx] = { ...this.items[idx], ...updates };
    return true;
  }

  contains(id: string): boolean {
    return this.items.some((s) => s.id === id);
  }

  size(): number {
    return this.items.length;
  }

  toArray(): Student[] {
    return [...this.items];
  }

  filter(predicate: (s: Student) => boolean): Student[] {
    return this.items.filter(predicate);
  }

  search(query: string): Student[] {
    const q = query.toLowerCase().trim();
    return this.items.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q)
    );
  }
}

// ─────────────────────────────────────────────────────────────
// HashSet<String> equivalent
// O(1) average-case contains/add/delete using JS Set internals
// Prevents duplicate roll numbers
// ─────────────────────────────────────────────────────────────
export class RollNumberSet {
  private set: Set<string>;

  constructor(initial: string[] = []) {
    this.set = new Set(initial);
  }

  add(rollNumber: string): boolean {
    if (this.set.has(rollNumber)) return false;
    this.set.add(rollNumber);
    return true;
  }

  has(rollNumber: string): boolean {
    return this.set.has(rollNumber);
  }

  delete(rollNumber: string): void {
    this.set.delete(rollNumber);
  }

  toArray(): string[] {
    return Array.from(this.set);
  }

  size(): number {
    return this.set.size;
  }
}

// ─────────────────────────────────────────────────────────────
// PriorityQueue<Student> equivalent (max-heap by totalMarks)
// Backed by a sorted array; rebuild after each mutation
// In Java: PriorityQueue with Comparator.comparingInt(Student::getTotalMarks).reversed()
// ─────────────────────────────────────────────────────────────
export class RankingHeap {
  private heap: Student[];

  constructor(students: Student[] = []) {
    this.heap = this.buildHeap(students);
  }

  private buildHeap(students: Student[]): Student[] {
    return [...students].sort((a, b) => b.totalMarks - a.totalMarks);
  }

  insert(student: Student): void {
    this.heap.push(student);
    this.heap = this.buildHeap(this.heap);
  }

  remove(id: string): void {
    this.heap = this.heap.filter((s) => s.id !== id);
  }

  update(id: string, updated: Student): void {
    this.remove(id);
    this.insert(updated);
  }

  peek(): Student | undefined {
    return this.heap[0];
  }

  getTopN(n: number): Student[] {
    return this.heap.slice(0, n).map((s, idx) => ({ ...s, rank: idx + 1 }));
  }

  getRanked(): Student[] {
    return this.heap.map((s, idx) => ({ ...s, rank: idx + 1 }));
  }

  size(): number {
    return this.heap.length;
  }
}

// ─────────────────────────────────────────────────────────────
// ArrayDeque<UpdateLog> equivalent (bounded double-ended queue)
// Holds the N most recent activity entries — old entries are evicted
// In Java: ArrayDeque with a size cap enforced on offer()
// ─────────────────────────────────────────────────────────────
export class ActivityQueue {
  private deque: UpdateLog[];
  private readonly capacity: number;

  constructor(initial: UpdateLog[] = [], capacity: number = 50) {
    this.capacity = capacity;
    this.deque = initial.slice(-capacity);
  }

  offer(log: UpdateLog): void {
    if (this.deque.length >= this.capacity) {
      this.deque.shift(); // evict oldest (front)
    }
    this.deque.push(log); // add to tail
  }

  peek(): UpdateLog | undefined {
    return this.deque[this.deque.length - 1];
  }

  peekFirst(): UpdateLog | undefined {
    return this.deque[0];
  }

  getRecent(n: number = 10): UpdateLog[] {
    return [...this.deque].reverse().slice(0, n);
  }

  toArray(): UpdateLog[] {
    return [...this.deque];
  }

  size(): number {
    return this.deque.length;
  }

  clear(): void {
    this.deque = [];
  }
}

// ─────────────────────────────────────────────────────────────
// Hashtable<String, Student> equivalent
// O(1) lookup by roll number — in Java this is a synchronized Hashtable
// ─────────────────────────────────────────────────────────────
export class StudentMap {
  private map: Map<string, Student>;

  constructor(students: Student[] = []) {
    this.map = new Map(students.map((s) => [s.rollNumber, s]));
  }

  put(rollNumber: string, student: Student): void {
    this.map.set(rollNumber, student);
  }

  get(rollNumber: string): Student | undefined {
    return this.map.get(rollNumber);
  }

  containsKey(rollNumber: string): boolean {
    return this.map.has(rollNumber);
  }

  remove(rollNumber: string): void {
    this.map.delete(rollNumber);
  }

  values(): Student[] {
    return Array.from(this.map.values());
  }

  keys(): string[] {
    return Array.from(this.map.keys());
  }

  size(): number {
    return this.map.size;
  }

  rebuild(students: Student[]): void {
    this.map = new Map(students.map((s) => [s.rollNumber, s]));
  }
}
