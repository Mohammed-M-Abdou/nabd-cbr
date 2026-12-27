import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourseWithSeats } from "@/lib/store";
import {
  computePriceBreakdown,
  formatSAR,
  getInstructorInitial,
} from "@/lib/courses";
import { EnrollButton } from "@/components/EnrollButton";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const course = getCourseWithSeats(id);
  if (!course) notFound();

  const pricing = computePriceBreakdown(course.priceSar);

  return (
    <div className="container">
      <div className="back-row">
        <Link href="/" className="back-link">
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
          العودة إلى قائمة الدورات
        </Link>
        <span className="badge badge-primary">{course.category}</span>
      </div>

      <div className="detail-layout">
        <div className="detail-main">
          <div className="panel panel-lg">
            <img
              src={course.imageUrl}
              alt={course.title}
              className="detail-hero-img"
              style={{ marginBottom: "20px" }}
            />
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "8px",
                marginBottom: "10px",
              }}
            >
              <span className="badge badge-primary">{course.category}</span>
              <span className="badge badge-neutral">{course.level}</span>
              <span
                className="tabular-nums"
                style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}
              >
                ★ {course.rating} ({course.trainees.toLocaleString("en-US")} متدرب)
              </span>
            </div>

            <h1
              style={{
                margin: "0 0 10px",
                fontSize: "clamp(1.35rem, 2.5vw, 1.85rem)",
                lineHeight: 1.35,
                fontWeight: 700,
              }}
            >
              {course.title}
            </h1>
            <p
              style={{
                margin: 0,
                color: "var(--ink-muted)",
                fontSize: "0.98rem",
                lineHeight: 1.75,
              }}
            >
              {course.description}
            </p>

            <div className="detail-meta-grid">
              <div className="meta-box">
                <div className="meta-box-label">المدة التدريبية</div>
                <div className="meta-box-value">{course.duration}</div>
              </div>
              <div className="meta-box">
                <div className="meta-box-label">الموعد القادم</div>
                <div className="meta-box-value">{course.nextDate}</div>
              </div>
              <div className="meta-box">
                <div className="meta-box-label">اعتماد الشهادة</div>
                <div className="meta-box-value">{course.validity}</div>
              </div>
            </div>
          </div>

          <div className="panel">
            <h2 style={{ margin: "0 0 14px", fontSize: "1.12rem", fontWeight: 700 }}>
              مقدم الدورة
            </h2>
            <div className="instructor-card-body">
              <div className="instructor-avatar-lg">
                {getInstructorInitial(course.instructor)}
              </div>
              <div>
                <div style={{ fontSize: "1.08rem", fontWeight: 700 }}>
                  {course.instructor}
                </div>
                <div
                  style={{
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: "var(--primary)",
                    marginTop: "2px",
                  }}
                >
                  {course.instructorRole}
                </div>
                <p
                  style={{
                    margin: "8px 0 0",
                    fontSize: "0.9rem",
                    color: "var(--ink-muted)",
                    lineHeight: 1.7,
                  }}
                >
                  {course.instructorBio}
                </p>
              </div>
            </div>
          </div>

          <div className="panel">
            <h2 style={{ margin: 0, fontSize: "1.12rem", fontWeight: 700 }}>
              محاور الدورة التدريبية
            </h2>
            <ol className="syllabus-list">
              {course.syllabus.map((item, idx) => (
                <li key={idx} className="syllabus-item">
                  <span className="syllabus-index tabular-nums">{idx + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="enroll-sidebar">
          <div className="panel panel-lg">
            <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)", marginBottom: "6px" }}>
              رسوم الاشتراك الكاملة
            </div>
            <div className="price-hero">
              <span className="price-hero-num tabular-nums">
                {course.priceSar.toLocaleString("en-US")}
              </span>
              <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--ink-muted)" }}>
                ريال سعودي
              </span>
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: "4px" }}>
              شامل ضريبة القيمة المضافة ({formatSAR(pricing.vat)})
            </div>

            <div className="summary-rows" style={{ margin: "18px 0" }}>
              <div className="summary-row">
                <span className="summary-row-label">المدرب</span>
                <span className="summary-row-value">{course.instructor}</span>
              </div>
              <div className="summary-row">
                <span className="summary-row-label">المكان</span>
                <span className="summary-row-value">{course.location}</span>
              </div>
              <div className="summary-row">
                <span className="summary-row-label">المقاعد المتبقية</span>
                <span
                  className="summary-row-value tabular-nums"
                  style={{ color: course.seatsLeft > 0 ? "var(--warning)" : "var(--error)" }}
                >
                  {course.seatsLeft > 0 ? `${course.seatsLeft} مقاعد متبقية` : "مكتملة"}
                </span>
              </div>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <div style={{ fontSize: "0.84rem", fontWeight: 700 }}>
                تشمل الدورة:
              </div>
              <ul className="includes-list">
                {course.includes.map((inc, idx) => (
                  <li key={idx} className="includes-item">
                    <span style={{ color: "var(--success)", fontWeight: 700 }}>✓</span>
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <EnrollButton courseId={course.id} seatsLeft={course.seatsLeft} />
          </div>
        </aside>
      </div>
    </div>
  );
}
