import { NextResponse } from "next/server";
import {
  registerUser,
  createSessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/store";
import { sessionCookieOptions } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (fullName.length < 3) {
      return NextResponse.json(
        { error: "يرجى إدخال الاسم الكامل (3 أحرف على الأقل)." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "يرجى إدخال بريد إلكتروني صحيح." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "كلمة المرور يجب أن لا تقل عن 6 أحرف." },
        { status: 400 }
      );
    }

    const result = registerUser({ fullName, email, phone, password });
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error || "تعذر إنشاء الحساب." },
        { status: 409 }
      );
    }

    const token = createSessionToken(result.user.id);
    const res = NextResponse.json({ user: result.user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      ...sessionCookieOptions(),
      secure: false, // Allows http://localhost testing seamlessly; enable true behind HTTPS in production.
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ غير متوقع أثناء معالجة الطلب." },
      { status: 500 }
    );
  }
}
