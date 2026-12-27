"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  COURSE_CATEGORIES,
  formatSAR,
  getInstructorInitial,
  type Course,
} from "@/lib/courses";

export function CourseCatalog({ courses }: { courses: Course[] }) {
  const [category, setCategory] = useState<string>("الكل");
  const [query, setQuery] = useState<string>("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      const matchCat = category === "الكل" || c.category === category;
      const matchQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [courses, category, query]);

  return (
    <section id="courses-section" className="section-block">
      <div className="section-header">
        <div>
          <h2 className="section-title">الدورات التدريبية المتاحة</h2>
          <p className="section-subtitle">
            اضغط على أي دورة لاستعراض المحاور الكاملة، بيانات المدرب، وحجز مقعدك.
          </p>
        </div>
        <span className="badge badge-neutral tabular-nums">
          {filtered.length === 1
            ? "دورة واحدة متاحة"
            : `${filtered.length} دورات متاحة`}
        </span>
      </div>

      <div className="catalog-toolbar">
        <div className="category-tabs" role="tablist" aria-label="تصنيف الدورات">
          {COURSE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`cat-tab ${category === cat ? "active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="search-wrap">
          <svg
            className="search-icon"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            id="catalog-search-input"
            type="search"
            className="search-input"
            placeholder="ابحث باسم الدورة أو المدرب..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel empty-state">
          <div style={{ fontWeight: 700, fontSize: "1.05rem" }}>
            لا توجد دورات مطابقة لبحثك
          </div>
          <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "0.9rem" }}>
            جرّب مسح عبارة البحث أو اختيار تصنيف «الكل».
          </p>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setCategory("الكل");
              setQuery("");
            }}
          >
            إعادة ضبط البحث
          </button>
        </div>
      ) : (
        <div className="courses-grid">
          {filtered.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.id}`}
              id={`course-card-${course.id}`}
              className="course-card"
            >
              <div className="course-card-media">
                <img src={course.imageUrl} alt={course.title} />
                <span className="course-card-badge">{course.category}</span>
              </div>

              <div className="course-card-body">
                <div className="course-meta-top">
                  <span>{course.level}</span>
                  <span className="tabular-nums">★ {course.rating}</span>
                </div>

                <h3 className="course-card-title">{course.title}</h3>
                <p className="course-card-summary">{course.summary}</p>

                <div className="course-instructor-row">
                  <div className="instructor-mini">
                    <span className="instructor-avatar-sm">
                      {getInstructorInitial(course.instructor)}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className="instructor-name">{course.instructor}</div>
                      <div className="instructor-duration">{course.duration}</div>
                    </div>
                  </div>
                  <span className="seats-tag tabular-nums">
                    {course.seatsLeft > 0 ? `${course.seatsLeft} مقعد` : "مكتملة"}
                  </span>
                </div>

                <div className="course-price-footer">
                  <div>
                    <div className="price-label">رسوم الدورة (شامل الضريبة)</div>
                    <div className="price-value tabular-nums">
                      {formatSAR(course.priceSar)}
                    </div>
                  </div>
                  <span className="btn btn-primary btn-sm">التفاصيل</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
