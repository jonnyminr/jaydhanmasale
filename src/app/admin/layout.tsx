import { redirect } from "next/navigation";
import { auth } from "@/auth";
import ForbiddenPage from "@/app/forbidden/page";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/?login=1&callbackUrl=/admin");
  }

  if (session.user.role !== "ADMIN") {
    return <ForbiddenPage />;
  }

  return <>{children}</>;
}
