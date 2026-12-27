import { NextRequest, NextResponse } from "next/server";
import { listCoursesWithSeats } from "@/lib/store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const q = searchParams.get("q") || undefined;
  const courses = listCoursesWithSeats(category, q);
  return NextResponse.json({ courses });
}
