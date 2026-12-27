import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getUserEnrollments } from "@/lib/store";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "يجب تسجيل الدخول لعرض دوراتك." },
      { status: 401 }
    );
  }
  const enrollments = getUserEnrollments(user.id);
  return NextResponse.json({ enrollments });
}
