import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getUserEnrollments } from "@/lib/store";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null, enrollmentsCount: 0 });
  }
  const enrollments = getUserEnrollments(user.id);
  return NextResponse.json({ user, enrollmentsCount: enrollments.length });
}
