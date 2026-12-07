import { Suspense } from "react";
import { AdminDashboard } from "@/app/admin/dashboard";
import { AdminLoginForm } from "@/app/admin/login-form";
import { getAdminSession } from "@/lib/admin-auth";

async function AdminContent() {
  const session = await getAdminSession();
  return session ? <AdminDashboard /> : <AdminLoginForm />;
}

function AdminLoading() {
  return (
    <main className="grid min-h-screen place-items-center px-5 pt-24 pb-10">
      <div className="glass h-[420px] w-full max-w-[430px] animate-pulse rounded-[24px]" />
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminContent />
    </Suspense>
  );
}
