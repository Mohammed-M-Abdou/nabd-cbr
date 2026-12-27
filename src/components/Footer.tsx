import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          © {new Date().getFullYear()} نبض للتدريب الصحي — جميع الحقوق محفوظة.
        </div>
        <div style={{ display: "flex", gap: "18px", flexWrap: "wrap" }}>
          <Link href="/">الدورات التدريبية</Link>
          <Link href="/register">إنشاء حساب</Link>
          <Link href="/my-courses">دوراتي</Link>
        </div>
      </div>
    </footer>
  );
}
