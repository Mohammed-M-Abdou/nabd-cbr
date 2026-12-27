"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { computePriceBreakdown, formatSAR, type Course } from "@/lib/courses";
import type { PublicUser, EnrollmentRecord } from "@/lib/store";
import { Stepper } from "./Stepper";
import { useAuth } from "./AuthProvider";

type PayMethod = "card" | "apple_pay" | "bank_transfer";

export function CheckoutClient({
  course,
  user,
}: {
  course: Course;
  user: PublicUser;
}) {
  const { refreshAuth } = useAuth();
  const [method, setMethod] = useState<PayMethod>("card");
  const [cardHolder, setCardHolder] = useState(user.fullName);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<EnrollmentRecord | null>(null);

  const pricing = computePriceBreakdown(course.priceSar);

  function formatCard(val: string) {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    setCardNumber(digits.replace(/(\d{4})(?=\d)/g, "$1 "));
  }

  function formatExp(val: string) {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    setCardExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          method,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "تعذر إتمام عملية الدفع.");
        setSubmitting(false);
        return;
      }

      setReceipt(data.enrollment);
      await refreshAuth();
    } catch {
      setError("تعذر الاتصال بالخادم أثناء معالجة الدفع.");
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="container receipt-wrap">
        <div className="panel panel-lg">
          <div style={{ textAlign: "center" }}>
            <div className="success-icon-circle" aria-hidden="true">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </div>
            <h1 style={{ margin: "0 0 6px", fontSize: "1.65rem", fontWeight: 700 }}>
              تم تأكيد تسجيلك في الدورة بنجاح
            </h1>
            <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.94rem" }}>
              تم حفظ حجزك وإصدار إيصال الدفع لحساب{" "}
              <span dir="ltr" style={{ color: "var(--ink)", fontWeight: 600 }}>
                {receipt.userEmail}
              </span>
            </p>
          </div>

          <div className="receipt-box">
            <div
              className="summary-row"
              style={{
                paddingBottom: "10px",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span className="summary-row-label">رقم المرجع</span>
              <span
                dir="ltr"
                className="mono"
                style={{ fontWeight: 700, color: "var(--primary)" }}
              >
                {receipt.reference}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">الدورة</span>
              <span className="summary-row-value">{receipt.courseTitle}</span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">المتدرب</span>
              <span className="summary-row-value">{receipt.userName}</span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">المدرب</span>
              <span className="summary-row-value">{receipt.instructor}</span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">الموعد</span>
              <span className="summary-row-value">{receipt.nextDate}</span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">المكان</span>
              <span className="summary-row-value">{receipt.location}</span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">وسيلة الدفع</span>
              <span className="summary-row-value">{receipt.methodLabel}</span>
            </div>
            <div
              className="summary-row"
              style={{
                paddingTop: "10px",
                borderTop: "1px solid var(--border)",
                alignItems: "center",
              }}
            >
              <span style={{ fontWeight: 700 }}>المبلغ المدفوع (شامل الضريبة)</span>
              <span
                className="tabular-nums"
                style={{ fontSize: "1.2rem", fontWeight: 700 }}
              >
                {formatSAR(receipt.amountSar)}
              </span>
            </div>
          </div>

          <div className="form-row-2">
            <Link href="/my-courses" className="btn btn-primary btn-lg">
              الانتقال إلى دوراتي
            </Link>
            <Link href="/" className="btn btn-outline btn-lg">
              تصفح دورات أخرى
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <Stepper activeStep={3} />

      <div
        className="back-row"
        style={{ maxWidth: "960px", margin: "0 auto 18px" }}
      >
        <Link href={`/courses/${course.id}`} className="back-link">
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
          العودة لتفاصيل الدورة
        </Link>
        <span className="badge badge-warning">
          بيئة دفع تجريبية — لا يتم خصم أي مبلغ حقيقي
        </span>
      </div>

      <div className="two-col-layout">
        <div className="panel panel-lg">
          <h1 style={{ margin: "0 0 6px", fontSize: "1.45rem", fontWeight: 700 }}>
            إتمام الدفع وتأكيد المقعد
          </h1>
          <p
            style={{
              margin: "0 0 20px",
              fontSize: "0.92rem",
              color: "var(--ink-muted)",
            }}
          >
            اختر وسيلة الدفع المناسبة لك لتفعيل مقعدك وإصدار إيصال التسجيل فوراً.
          </p>

          <div className="method-grid" style={{ marginBottom: "20px" }}>
            <button
              type="button"
              id="pay-method-card"
              className={`method-btn ${method === "card" ? "active" : ""}`}
              onClick={() => setMethod("card")}
            >
              مدى / بطاقة ائتمان
            </button>
            <button
              type="button"
              id="pay-method-apple"
              className={`method-btn ${method === "apple_pay" ? "active" : ""}`}
              onClick={() => setMethod("apple_pay")}
            >
              Apple Pay
            </button>
            <button
              type="button"
              id="pay-method-bank"
              className={`method-btn ${method === "bank_transfer" ? "active" : ""}`}
              onClick={() => setMethod("bank_transfer")}
            >
              تحويل بنكي
            </button>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: "16px" }}>
              {error}
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit}>
            {method === "card" && (
              <>
                <div className="field">
                  <label htmlFor="card-holder" className="field-label">
                    اسم حامل البطاقة
                  </label>
                  <input
                    id="card-holder"
                    type="text"
                    className="input"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="كما يظهر على البطاقة"
                  />
                </div>

                <div className="field">
                  <label htmlFor="card-number" className="field-label">
                    رقم البطاقة
                  </label>
                  <input
                    id="card-number"
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    style={{ textAlign: "left" }}
                    className="input tabular-nums"
                    placeholder="4242 4242 4242 4242"
                    value={cardNumber}
                    onChange={(e) => formatCard(e.target.value)}
                  />
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label htmlFor="card-expiry" className="field-label">
                      تاريخ الانتهاء
                    </label>
                    <input
                      id="card-expiry"
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      style={{ textAlign: "left" }}
                      className="input tabular-nums"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => formatExp(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="card-cvv" className="field-label">
                      رمز الأمان (CVV)
                    </label>
                    <input
                      id="card-cvv"
                      type="password"
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={4}
                      style={{ textAlign: "left" }}
                      className="input tabular-nums"
                      placeholder="123"
                      value={cardCvv}
                      onChange={(e) =>
                        setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                      }
                    />
                  </div>
                </div>
                <div className="field-hint">
                  نقطة الربط جاهزة في{" "}
                  <code className="mono">src/app/api/checkout/route.ts</code> لإضافة
                  Moyasar أو HyperPay أو Tap أو Stripe.
                </div>
              </>
            )}

            {method === "apple_pay" && (
              <div className="method-info-box" style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700, marginBottom: "6px" }}>
                  الدفع السريع عبر Apple Pay
                </div>
                <p style={{ margin: 0, color: "var(--ink-muted)" }}>
                  عند ربط بوابة الدفع الفعلية يُؤكد الدفع عبر Face ID أو Touch ID
                  مباشرة من متصفح Safari أو أجهزة Apple.
                </p>
              </div>
            )}

            {method === "bank_transfer" && (
              <div className="method-info-box">
                <div style={{ fontWeight: 700, marginBottom: "10px" }}>
                  بيانات الحساب البنكي للتدريب
                </div>
                <div className="summary-row" style={{ marginBottom: "6px" }}>
                  <span className="summary-row-label">اسم المستفيد</span>
                  <span className="summary-row-value">شركة نبض للتدريب الصحي</span>
                </div>
                <div className="summary-row" style={{ marginBottom: "10px" }}>
                  <span className="summary-row-label">الآيبان (IBAN)</span>
                  <span dir="ltr" className="mono summary-row-value">
                    SA00 0000 0000 1234 5678 9000
                  </span>
                </div>
                <div className="field-hint">
                  اضغط بالأسفل لمحاكاة تأكيد التحويل البنكي وتفعيل الدورة في حسابك.
                </div>
              </div>
            )}

            <button
              id="checkout-submit-btn"
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={submitting}
            >
              {submitting
                ? "جاري تأكيد الدفع..."
                : `إتمام الدفع (${formatSAR(pricing.total)})`}
            </button>
          </form>
        </div>

        <aside className="panel">
          <div
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "var(--primary)",
              marginBottom: "8px",
            }}
          >
            ملخص الطلب
          </div>
          <h2
            style={{
              margin: "0 0 12px",
              fontSize: "1.05rem",
              fontWeight: 700,
              lineHeight: 1.45,
            }}
          >
            {course.title}
          </h2>

          <div className="summary-rows">
            <div className="summary-row">
              <span className="summary-row-label">المتدرب</span>
              <span className="summary-row-value">{user.fullName}</span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">البريد الإلكتروني</span>
              <span
                dir="ltr"
                className="summary-row-value"
                style={{ fontSize: "0.82rem" }}
              >
                {user.email}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">المدرب</span>
              <span className="summary-row-value">{course.instructor}</span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">الموعد</span>
              <span className="summary-row-value">{course.nextDate}</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              paddingTop: "14px",
              fontSize: "0.88rem",
            }}
          >
            <div className="summary-row">
              <span className="summary-row-label">رسوم الدورة قبل الضريبة</span>
              <span className="tabular-nums">{formatSAR(pricing.base)}</span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">ضريبة القيمة المضافة (15%)</span>
              <span className="tabular-nums">{formatSAR(pricing.vat)}</span>
            </div>
            <div
              className="summary-row"
              style={{
                paddingTop: "10px",
                borderTop: "1px solid var(--border)",
                alignItems: "center",
              }}
            >
              <span style={{ fontWeight: 700 }}>الإجمالي المستحق</span>
              <span
                className="tabular-nums"
                style={{
                  fontSize: "1.3rem",
                  fontWeight: 700,
                  color: "var(--primary)",
                }}
              >
                {formatSAR(pricing.total)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
