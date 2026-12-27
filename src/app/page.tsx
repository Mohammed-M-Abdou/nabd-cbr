import Link from "next/link";
import { listCoursesWithSeats } from "@/lib/store";
import { CourseCatalog } from "@/components/CourseCatalog";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const courses = listCoursesWithSeats();

  return (
    <div className="container">
      {/* Hero */}
      <section className="hero">
        <div className="hero-body">
          <div className="hero-eyebrow">مركز تدريب صحي معتمد • حضوري وتفاعلي</div>
          <h1 className="hero-title">
            تعلّم إنقاذ الأرواح بدورات الإنعاش القلبي الرئوي (CPR)
          </h1>
          <p className="hero-desc">
            اختر الدورة المناسبة لمستواك بإشراف أطباء ومدربين معتمدين، اطّلع على
            موجز البرنامج وتكلفته الكاملة، وأنشئ حسابك لإتمام الحجز والدفع خلال دقائق.
          </p>
          <div className="hero-cta-row">
            <a href="#courses-section" className="btn btn-primary btn-lg">
              استعراض الدورات المتاحة
            </a>
            <Link href="/register" className="btn btn-outline btn-lg">
              إنشاء حساب متدرب
            </Link>
          </div>
          <div className="hero-stats">
            <div>
              <div className="hero-stat-value tabular-nums">+7,600</div>
              <div className="hero-stat-label">متدرب معتمد</div>
            </div>
            <div>
              <div className="hero-stat-value tabular-nums">6</div>
              <div className="hero-stat-label">دورات متخصصة</div>
            </div>
            <div>
              <div className="hero-stat-value tabular-nums">24h</div>
              <div className="hero-stat-label">إصدار الشهادة</div>
            </div>
          </div>
        </div>

        <div className="hero-media">
          <img
            src="/images/bls-hero.jpg"
            alt="تدريب عملي على الإنعاش القلبي الرئوي بإشراف مدرب صحي معتمد"
          />
        </div>
      </section>

      {/* Catalog */}
      <CourseCatalog courses={courses} />

      {/* How It Works */}
      <section className="section-block">
        <div className="section-header">
          <div>
            <h2 className="section-title">رحلة التسجيل في 3 خطوات</h2>
            <p className="section-subtitle">
              مسار سريع وواضح من اختيار الدورة حتى تأكيد مقعدك التدريبي.
            </p>
          </div>
        </div>

        <div className="steps-strip">
          <div className="how-card">
            <div className="how-number tabular-nums">1</div>
            <h3 className="how-title">اختر الدورة المناسبة</h3>
            <p className="how-desc">
              تصفح الدورات واقرأ موجز كل دورة، اسم المدرب، المحاور، والموعد والسعر
              بوضوح.
            </p>
          </div>
          <div className="how-card">
            <div className="how-number tabular-nums">2</div>
            <h3 className="how-title">أنشئ حسابك</h3>
            <p className="how-desc">
              سجّل اسمك الكامل وبريدك الإلكتروني ليتم ربط الحجز والشهادة باسمك
              الرسمي.
            </p>
          </div>
          <div className="how-card">
            <div className="how-number tabular-nums">3</div>
            <h3 className="how-title">أتمم الدفع وابدأ</h3>
            <p className="how-desc">
              اختر وسيلة الدفع المناسبة (مدى، Apple Pay، أو تحويل بنكي) واحصل على
              إيصال ورقم مرجع فوري.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
