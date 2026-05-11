import { NextResponse } from "next/server";
import { getAllStudents } from "@/lib/database";
import type { AnalyticsData, DepartmentStat, SubjectAverage } from "@/lib/types";
import { getErrorMessage } from "@/lib/exceptions";

export async function GET() {
  try {
    const students = getAllStudents();

    if (students.length === 0) {
      const empty: AnalyticsData = {
        totalStudents: 0,
        passCount: 0,
        failCount: 0,
        passRate: 0,
        classAverage: 0,
        highestMarks: 0,
        lowestMarks: 0,
        gradeDistribution: {},
        departmentStats: [],
        subjectAverages: [],
        topPerformers: [],
      };
      return NextResponse.json({ success: true, data: empty });
    }

    const passCount = students.filter((s) => s.status === "Pass").length;
    const failCount = students.length - passCount;
    const passRate = Math.round((passCount / students.length) * 100 * 10) / 10;

    const percentages = students.map((s) => s.percentage);
    const classAverage =
      Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length * 10) / 10;
    const highestMarks = Math.max(...students.map((s) => s.totalMarks));
    const lowestMarks = Math.min(...students.map((s) => s.totalMarks));

    // Grade distribution
    const gradeDistribution: Record<string, number> = {};
    for (const s of students) {
      gradeDistribution[s.grade] = (gradeDistribution[s.grade] ?? 0) + 1;
    }

    // Department stats
    const deptMap = new Map<string, { total: number; percentages: number[]; pass: number }>();
    for (const s of students) {
      const entry = deptMap.get(s.department) ?? { total: 0, percentages: [], pass: 0 };
      entry.total++;
      entry.percentages.push(s.percentage);
      if (s.status === "Pass") entry.pass++;
      deptMap.set(s.department, entry);
    }

    const departmentStats: DepartmentStat[] = Array.from(deptMap.entries()).map(
      ([department, data]) => ({
        department,
        count: data.total,
        average:
          Math.round(
            (data.percentages.reduce((a, b) => a + b, 0) / data.percentages.length) * 10
          ) / 10,
        passRate: Math.round((data.pass / data.total) * 100 * 10) / 10,
      })
    );

    // Subject averages (across all students who share a subject name)
    const subjectMap = new Map<string, number[]>();
    for (const s of students) {
      for (const sub of s.subjects) {
        const arr = subjectMap.get(sub.name) ?? [];
        arr.push(sub.marks);
        subjectMap.set(sub.name, arr);
      }
    }

    const subjectAverages: SubjectAverage[] = Array.from(subjectMap.entries()).map(
      ([subject, marks]) => ({
        subject,
        average: Math.round((marks.reduce((a, b) => a + b, 0) / marks.length) * 10) / 10,
        highest: Math.max(...marks),
        lowest: Math.min(...marks),
      })
    );

    const topPerformers = [...students]
      .sort((a, b) => b.totalMarks - a.totalMarks)
      .slice(0, 5);

    const analytics: AnalyticsData = {
      totalStudents: students.length,
      passCount,
      failCount,
      passRate,
      classAverage,
      highestMarks,
      lowestMarks,
      gradeDistribution,
      departmentStats,
      subjectAverages,
      topPerformers,
    };

    return NextResponse.json({ success: true, data: analytics });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
