import { NextResponse } from "next/server";
import { resetDatabase } from "@/lib/database";
import { getErrorMessage } from "@/lib/exceptions";

export async function POST() {
  try {
    resetDatabase();
    return NextResponse.json({
      success: true,
      message: "All student records have been cleared.",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
