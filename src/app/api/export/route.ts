import { NextRequest, NextResponse } from "next/server";
import { getAllStudents } from "@/lib/database";
import { getErrorMessage } from "@/lib/exceptions";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const format = searchParams.get("format") ?? "csv";
    const students = getAllStudents();

    if (format === "csv") {
      const headers = [
        "Rank",
        "Roll Number",
        "Full Name",
        "Department",
        "Semester",
        "Total Marks",
        "Max Marks",
        "Percentage",
        "Grade",
        "Status",
      ];

      const rows = students.map((s) => [
        s.rank,
        s.rollNumber,
        s.fullName,
        s.department,
        s.semester,
        s.totalMarks,
        s.maxTotalMarks,
        s.percentage,
        s.grade,
        s.status,
      ]);

      const csv = [
        headers.join(","),
        ...rows.map((r) => r.map((v) => `"${v}"`).join(",")),
      ].join("\n");

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="student-results-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    // JSON export
    return new NextResponse(JSON.stringify(students, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="student-results-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
