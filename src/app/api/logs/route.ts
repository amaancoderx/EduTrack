import { NextRequest, NextResponse } from "next/server";
import { getUpdateLogs } from "@/lib/database";
import { getErrorMessage } from "@/lib/exceptions";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") ?? "20", 10);
    const logs = getUpdateLogs(limit);
    return NextResponse.json({ success: true, data: logs });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
