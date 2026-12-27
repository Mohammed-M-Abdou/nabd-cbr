"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, enrollmentsCount, logout } = useAuth();

  const isCoursesActive = pathname === "/" || pathname.startsWith("/courses/");
  const isMyCoursesActive = pathname.startsWith("/my-courses");

  async function handleLogout() {
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand-link" id="nav-brand-link">
          <div className="brand-mark" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              <path d="M3.22 12H9.5l1.5-3 2 6 1.5-3H20.8" />
            </svg>
          </div>
          <div>
            <div className="brand-text-main">نبض للتدريب الصحي</div>
            <div className="brand-text-sub">دورات الإنعاش القلبي الرئوي</div>
          </div>
        </Link>

        <nav className="header-nav" aria-label="التنقل الرئيسي">
          <Link
            href="/"
            id="nav-courses-link"
            className={`nav-link ${isCoursesActive ? "active" : ""}`}
          >
            الدورات
          </Link>
          <Link
            href="/my-courses"
            id="nav-my-courses-link"
            className={`nav-link ${isMyCoursesActive ? "active" : ""}`}
          >
            <span>دوراتي</span>
            {enrollmentsCount > 0 && (
              <span className="nav-count tabular-nums">{enrollmentsCount}</span>
            )}
          </Link>
        </nav>

        <div className="header-actions">
          {user ? (
            <>
              <div className="user-pill hide-mobile">
                <span className="user-avatar">
                  {user.fullName.trim().charAt(0) || "م"}
                </span>
                <span>{user.fullName}</span>
              </div>
              <button
                type="button"
                id="header-logout-btn"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
              >
                خروج
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                id="header-login-link"
                className="btn btn-ghost btn-sm hide-mobile"
              >
                تسجيل الدخول
              </Link>
              <Link
                href="/register"
                id="header-register-link"
                className="btn btn-primary btn-sm"
              >
                حساب جديد
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
