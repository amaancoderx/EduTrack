import { NextRequest, NextResponse } from "next/server";
import { deleteStudent, getStudentById, updateStudentMarks } from "@/lib/database";
import {
  InvalidMarksException,
  StudentNotFoundException,
  getErrorMessage,
  isAppError,
} from "@/lib/exceptions";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const student = getStudentById(id);
    return NextResponse.json({ success: true, data: student });
  } catch (error) {
    if (error instanceof StudentNotFoundException) {
      return NextResponse.json(
        { success: false, error: error.message, code: error.code },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { subjects, teacher = "Unknown Teacher" } = body;

    if (!Array.isArray(subjects) || subjects.length === 0) {
      return NextResponse.json(
        { success: false, error: "Subjects array is required", code: "VALIDATION_ERROR" },
        { status: 422 }
      );
    }

    // Validate each subject's marks
    for (const s of subjects) {
      if (typeof s.marks !== "number" || s.marks < 0 || s.marks > s.maxMarks) {
        throw new InvalidMarksException(s.name, s.marks, s.maxMarks);
      }
    }

    const updated = updateStudentMarks(id, subjects, teacher);
    return NextResponse.json({ success: true, data: updated });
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

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    deleteStudent(id);
    return NextResponse.json({ success: true, message: "Student deleted successfully" });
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
