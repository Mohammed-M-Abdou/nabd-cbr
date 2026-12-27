import { getCourseWithSeats } from "@/lib/store";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; next?: string }>;
}) {
  const sp = await searchParams;
  const selectedCourse = sp.course ? getCourseWithSeats(sp.course) : null;
  const redirectToCheckout = sp.next === "checkout" && Boolean(selectedCourse);

  return (
    <AuthForm
      mode="register"
      selectedCourse={selectedCourse}
      redirectToCheckout={redirectToCheckout}
    />
  );
}
