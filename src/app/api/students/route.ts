import { NextRequest, NextResponse } from "next/server";
import { createStudent, getAllStudents, searchStudents } from "@/lib/database";
import {
  DuplicateStudentException,
  InvalidMarksException,
  ValidationException,
  getErrorMessage,
  isAppError,
} from "@/lib/exceptions";
import type { StudentFormData, Subject } from "@/lib/types";
import { DEFAULT_SUBJECTS } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q");

    const students = query ? searchStudents(query) : getAllStudents();
    return NextResponse.json({ success: true, data: students });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as StudentFormData;

    // Validate required fields
    if (!body.fullName?.trim()) {
      throw new ValidationException("fullName", "Full name is required");
    }
    if (!body.rollNumber?.trim()) {
      throw new ValidationException("rollNumber", "Roll number is required");
    }
    if (!body.department?.trim()) {
      throw new ValidationException("department", "Department is required");
    }
    if (!body.semester || body.semester < 1 || body.semester > 8) {
      throw new ValidationException("semester", "Semester must be between 1 and 8");
    }

    // Build subjects array using department defaults if not provided
    let subjects: Subject[] = body.subjects;
    if (!subjects || subjects.length === 0) {
      const defaultNames = DEFAULT_SUBJECTS[body.department] ?? [
        "Subject 1",
        "Subject 2",
        "Subject 3",
        "Subject 4",
        "Subject 5",
      ];
      subjects = defaultNames.map((name) => ({ name, marks: 0, maxMarks: 100 }));
    }

    // Validate all marks — InvalidMarksException
    for (const s of subjects) {
      if (s.marks < 0 || s.marks > s.maxMarks) {
        throw new InvalidMarksException(s.name, s.marks, s.maxMarks);
      }
      if (!Number.isInteger(s.marks)) {
        throw new InvalidMarksException(s.name, s.marks, s.maxMarks);
      }
    }

    const student = createStudent({
      fullName: body.fullName.trim(),
      rollNumber: body.rollNumber.trim().toUpperCase(),
      department: body.department,
      semester: Number(body.semester),
      subjects,
    });

    return NextResponse.json({ success: true, data: student }, { status: 201 });
  } catch (error) {
    if (isAppError(error)) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
