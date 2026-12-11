import { Suspense } from "react";
import { LoginView } from "@/features/admin/components/auth/LoginView";

export const metadata = { title: "Sign in" };

export default function AdminLoginPage() {
  return (
    <Suspense>
      <LoginView />
    </Suspense>
  );
}
