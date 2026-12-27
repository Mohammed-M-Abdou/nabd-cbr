import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { getUserEnrollments } from "@/lib/store";
import { formatSAR } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function MyCoursesPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="container">
        <div className="panel panel-lg empty-state" style={{ maxWidth: "600px", margin: "24px auto" }}>
          <h1 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 700 }}>
            دوراتي المسجلة
          </h1>
          <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.95rem" }}>
            يرجى تسجيل الدخول أو إنشاء حساب لعرض الدورات التي اشتركت بها وإيصالات الدفع.
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center", marginTop: "8px" }}>
            <Link href="/register" className="btn btn-primary">
              إنشاء حساب جديد
            </Link>
            <Link href="/login" className="btn btn-outline">
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const enrollments = getUserEnrollments(user.id);

  return (
    <div className="container">
      <div className="section-header" style={{ marginTop: 0 }}>
        <div>
          <h1 className="section-title">دوراتي المسجلة</h1>
          <p className="section-subtitle">
            مرحباً {user.fullName} — تجد هنا جميع الدورات المؤكدة وحالة الدفع.
          </p>
        </div>
        <Link href="/" className="btn btn-outline btn-sm">
          تصفح دورات أخرى
        </Link>
      </div>

      {enrollments.length === 0 ? (
        <div className="panel empty-state">
          <div style={{ fontSize: "1.08rem", fontWeight: 700 }}>
            لم تشترك في أي دورة بعد
          </div>
          <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.9rem" }}>
            استعرض دورات الإنعاش القلبي الرئوي واختر الدورة المناسبة للبدء.
          </p>
          <Link href="/" className="btn btn-primary">
            استعراض الدورات المتاحة
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {enrollments.map((item) => (
            <article key={item.id} className="enrollment-card">
              <img
                src={item.imageUrl}
                alt={item.courseTitle}
                className="enrollment-thumb"
              />
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                  <span className="badge badge-success">مؤكدة ومسددة</span>
                  <span
                    dir="ltr"
                    className="mono"
                    style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}
                  >
                    {item.reference}
                  </span>
                </div>
                <h2 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 700 }}>
                  {item.courseTitle}
                </h2>
                <div style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                  المدرب: <strong style={{ color: "var(--ink)" }}>{item.instructor}</strong> •{" "}
                  {item.nextDate} • {item.location}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--ink-soft)" }}>
                  وسيلة الدفع: {item.methodLabel}
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: "10px",
                }}
              >
                <div className="tabular-nums" style={{ fontSize: "1.1rem", fontWeight: 700 }}>
                  {formatSAR(item.amountSar)}
                </div>
                <Link
                  href={`/courses/${item.courseId}`}
                  className="btn btn-outline btn-sm"
                >
                  تفاصيل الدورة
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
