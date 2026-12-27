"use client";

import Link from "next/link";
import { useAuth } from "./AuthProvider";

export function EnrollButton({
  courseId,
  seatsLeft,
}: {
  courseId: string;
  seatsLeft: number;
}) {
  const { user, loading } = useAuth();

  if (seatsLeft <= 0) {
    return (
      <button type="button" className="btn btn-outline btn-lg btn-block" disabled>
        اكتملت المقاعد المتاحة
      </button>
    );
  }

  const href = user
    ? `/checkout/${courseId}`
    : `/register?course=${encodeURIComponent(courseId)}&next=checkout`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <Link
        href={href}
        id="course-enroll-btn"
        className="btn btn-primary btn-lg btn-block"
      >
        {loading
          ? "اشترك الآن في الدورة"
          : user
          ? "المتابعة إلى شاشة الدفع"
          : "اشترك الآن في الدورة"}
      </Link>
      <p
        style={{
          margin: 0,
          textAlign: "center",
          fontSize: "0.78rem",
          color: "var(--ink-muted)",
        }}
      >
        {user
          ? `مسجل دخولك باسم ${user.fullName} — سيتم نقلك للدفع مباشرة.`
          : "ستُسجل اسمك وبريدك الإلكتروني في الخطوة التالية ثم تنتقل للدفع."}
      </p>
    </div>
  );
}
