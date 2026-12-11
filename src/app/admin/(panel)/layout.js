import { AdminShell } from "@/features/admin/components/layout/AdminShell";

export default function AdminPanelLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
