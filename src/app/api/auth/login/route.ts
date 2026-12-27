import { NextResponse } from "next/server";
import {
  authenticateUser,
  createSessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/store";
import { sessionCookieOptions } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "يرجى إدخال البريد الإلكتروني وكلمة المرور." },
        { status: 400 }
      );
    }

    const result = authenticateUser(email, password);
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || "فشل تسجيل الدخول." },
        { status: 401 }
      );
    }

    const token = createSessionToken(result.user.id);
    const res = NextResponse.json({ user: result.user });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      ...sessionCookieOptions(),
      secure: false,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ غير متوقع أثناء تسجيل الدخول." },
      { status: 500 }
    );
  }
}
