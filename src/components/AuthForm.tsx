"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { Stepper } from "./Stepper";
import { formatSAR, type Course } from "@/lib/courses";

export function AuthForm({
  mode,
  selectedCourse,
  redirectToCheckout,
}: {
  mode: "register" | "login";
  selectedCourse: Course | null;
  redirectToCheckout: boolean;
}) {
  const router = useRouter();
  const { setUser, refreshAuth } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";
  const courseQuery = selectedCourse
    ? `?course=${encodeURIComponent(selectedCourse.id)}${
        redirectToCheckout ? "&next=checkout" : ""
      }`
    : "";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { fullName, email, phone, password }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "تعذر إكمال العملية، يرجى المحاولة مرة أخرى.");
        setSubmitting(false);
        return;
      }

      setUser(data.user);
      await refreshAuth();

      if (selectedCourse && redirectToCheckout) {
        router.push(`/checkout/${selectedCourse.id}`);
      } else {
        router.push("/my-courses");
      }
      router.refresh();
    } catch {
      setError("حدث خطأ في الاتصال بالخادم، يرجى المحاولة مجدداً.");
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      {selectedCourse && redirectToCheckout && <Stepper activeStep={2} />}

      <div className="back-row" style={{ maxWidth: "960px", margin: "0 auto 18px" }}>
        <Link
          href={selectedCourse ? `/courses/${selectedCourse.id}` : "/"}
          className="back-link"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
          {selectedCourse ? "العودة لتفاصيل الدورة" : "العودة للرئيسية"}
        </Link>
      </div>

      <div className="two-col-layout">
        <div className="panel panel-lg">
          <h1
            style={{
              margin: "0 0 6px",
              fontSize: "1.45rem",
              fontWeight: 700,
            }}
          >
            {isRegister ? "إنشاء حساب متدرب جديد" : "تسجيل الدخول إلى حسابك"}
          </h1>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "0.92rem",
              color: "var(--ink-muted)",
            }}
          >
            {isRegister
              ? selectedCourse
                ? "سجّل اسمك وبريدك الإلكتروني لإنشاء حسابك والمتابعة مباشرة إلى شاشة الدفع."
                : "أنشئ حسابك لمتابعة دورات الإنعاش القلبي الرئوي وإصدار شهاداتك."
              : "أدخل بيانات حسابك للوصول إلى دوراتك أو إتمام الاشتراك."}
          </p>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: "16px" }}>
              {error}
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit}>
            {isRegister && (
              <div className="field">
                <label htmlFor="auth-full-name" className="field-label">
                  الاسم الكامل
                </label>
                <input
                  id="auth-full-name"
                  type="text"
                  className="input"
                  placeholder="مثال: أحمد محمد العلي"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  minLength={3}
                />
                <span className="field-hint">
                  سيُطبع هذا الاسم على شهادة اجتياز الدورة المعتمدة.
                </span>
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-email" className="field-label">
                البريد الإلكتروني
              </label>
              <input
                id="auth-email"
                type="email"
                dir="ltr"
                style={{ textAlign: "left" }}
                className="input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {isRegister && (
              <div className="field">
                <label htmlFor="auth-phone" className="field-label">
                  رقم الجوال{" "}
                  <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}>
                    (اختياري)
                  </span>
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  dir="ltr"
                  style={{ textAlign: "left" }}
                  className="input"
                  placeholder="05X XXX XXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-password" className="field-label">
                كلمة المرور
              </label>
              <input
                id="auth-password"
                type="password"
                dir="ltr"
                style={{ textAlign: "left" }}
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={submitting}
            >
              {submitting
                ? "جاري المعالجة..."
                : isRegister
                ? selectedCourse && redirectToCheckout
                  ? "إنشاء الحساب والمتابعة للدفع"
                  : "إنشاء الحساب"
                : selectedCourse && redirectToCheckout
                ? "تسجيل الدخول والمتابعة للدفع"
                : "تسجيل الدخول"}
            </button>
          </form>

          <p
            style={{
              margin: "18px 0 0",
              textAlign: "center",
              fontSize: "0.88rem",
              color: "var(--ink-muted)",
            }}
          >
            {isRegister ? (
              <>
                لديك حساب بالفعل؟{" "}
                <Link
                  href={`/login${courseQuery}`}
                  style={{ color: "var(--primary)", fontWeight: 600 }}
                >
                  تسجيل الدخول
                </Link>
              </>
            ) : (
              <>
                مستخدم جديد؟{" "}
                <Link
                  href={`/register${courseQuery}`}
                  style={{ color: "var(--primary)", fontWeight: 600 }}
                >
                  أنشئ حساباً جديداً
                </Link>
              </>
            )}
          </p>
        </div>

        <aside className="panel">
          {selectedCourse ? (
            <>
              <div
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "var(--primary)",
                  marginBottom: "8px",
                }}
              >
                ملخص الدورة المختارة
              </div>
              <img
                src={selectedCourse.imageUrl}
                alt={selectedCourse.title}
                style={{
                  width: "100%",
                  aspectRatio: "16 / 9",
                  objectFit: "cover",
                  borderRadius: "10px",
                  marginBottom: "14px",
                }}
              />
              <h2
                style={{
                  margin: "0 0 12px",
                  fontSize: "1.05rem",
                  fontWeight: 700,
                  lineHeight: 1.45,
                }}
              >
                {selectedCourse.title}
              </h2>
              <div className="summary-rows">
                <div className="summary-row">
                  <span className="summary-row-label">المدرب</span>
                  <span className="summary-row-value">{selectedCourse.instructor}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-row-label">المدة</span>
                  <span className="summary-row-value">{selectedCourse.duration}</span>
                </div>
                <div className="summary-row">
                  <span className="summary-row-label">الموعد</span>
                  <span className="summary-row-value">{selectedCourse.nextDate}</span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingTop: "14px",
                }}
              >
                <span style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                  الإجمالي شامل الضريبة
                </span>
                <span
                  className="tabular-nums"
                  style={{ fontSize: "1.28rem", fontWeight: 700 }}
                >
                  {formatSAR(selectedCourse.priceSar)}
                </span>
              </div>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h2 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 700 }}>
                مزايا حساب المتدرب
              </h2>
              <ul className="includes-list" style={{ fontSize: "0.9rem" }}>
                <li className="includes-item">
                  <span style={{ color: "var(--success)", fontWeight: 700 }}>✓</span>
                  <span>متابعة جميع الدورات المسجلة في مكان واحد.</span>
                </li>
                <li className="includes-item">
                  <span style={{ color: "var(--success)", fontWeight: 700 }}>✓</span>
                  <span>حفظ اسمك الرسمي لإصدار الشهادة المعتمدة تلقائياً.</span>
                </li>
                <li className="includes-item">
                  <span style={{ color: "var(--success)", fontWeight: 700 }}>✓</span>
                  <span>إيصال إلكتروني برقم مرجع فوري بعد تأكيد الدفع.</span>
                </li>
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
