import { AdminProviders } from "@/features/admin/components/providers/AdminProviders";

export const metadata = {
  title: { default: "Admin", template: "%s · SUH Tech Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }) {
  return <AdminProviders>{children}</AdminProviders>;
}
