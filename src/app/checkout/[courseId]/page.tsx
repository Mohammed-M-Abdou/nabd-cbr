import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getCourseWithSeats } from "@/lib/store";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const course = getCourseWithSeats(courseId);
  if (!course) notFound();

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/register?course=${encodeURIComponent(courseId)}&next=checkout`);
  }

  return <CheckoutClient course={course} user={user} />;
}
