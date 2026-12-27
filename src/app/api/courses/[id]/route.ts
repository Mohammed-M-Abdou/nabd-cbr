import { NextResponse } from "next/server";
import { getCourseWithSeats } from "@/lib/store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const course = getCourseWithSeats(id);
  if (!course) {
    return NextResponse.json(
      { error: "الدورة غير موجودة." },
      { status: 404 }
    );
  }
  return NextResponse.json({ course });
}
