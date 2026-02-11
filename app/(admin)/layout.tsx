import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminSidebar } from "./admin-sidebar";
import { AdminHeader } from "./admin-header";

// Force dynamic rendering and disable caching
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  
  if (!user) {
    console.log("[Admin Layout] No user found, redirecting to login");
    redirect("/login?redirect=/admin");
  }
  
  if (user.role !== "ADMIN") {
    console.log("[Admin Layout] User is not admin, redirecting to home");
    redirect("/");
  }

  return (
    <div className="relative min-h-screen bg-background">
      <AdminSidebar />
      <div className="lg:pl-64">
        <AdminHeader user={user} />
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
