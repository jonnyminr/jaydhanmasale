import { redirect } from "next/navigation";
import { auth } from "@/auth";
import ForbiddenPage from "@/app/forbidden/page";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin-login?callbackUrl=/admin");
  }

  if (session.user.role !== "ADMIN") {
    return <ForbiddenPage />;
  }

  return <AdminShell phone={session.user.phone}>{children}</AdminShell>;
}
