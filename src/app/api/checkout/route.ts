import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { createEnrollment } from "@/lib/store";

/**
 * Checkout API endpoint.
 * Demo mode: confirms payment locally and decrements available seats.
 *
 * Production payment gateway integration point:
 * - Saudi Arabia / MENA: Moyasar (mada, Visa, Mastercard, Apple Pay), HyperPay, or Tap
 * - International: Stripe Checkout / PaymentIntents
 * Create the payment intent here, redirect or confirm on the client,
 * and verify status via webhook before marking the Enrollment as CONFIRMED.
 */
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "يرجى تسجيل الدخول أو إنشاء حساب قبل إتمام الدفع." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const courseId = String(body.courseId || "").trim();
    const method = String(body.method || "card");

    if (!courseId) {
      return NextResponse.json(
        { error: "معرّف الدورة مطلوب." },
        { status: 400 }
      );
    }

    if (!["card", "apple_pay", "bank_transfer"].includes(method)) {
      return NextResponse.json(
        { error: "وسيلة الدفع المختارة غير مدعومة." },
        { status: 400 }
      );
    }

    const result = createEnrollment({
      userId: user.id,
      courseId,
      method: method as "card" | "apple_pay" | "bank_transfer",
    });

    if (result.error || !result.enrollment) {
      return NextResponse.json(
        { error: result.error || "تعذر إتمام عملية الدفع." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      enrollment: result.enrollment,
      demoMode: true,
    });
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ غير متوقع أثناء معالجة الدفع." },
      { status: 500 }
    );
  }
}
