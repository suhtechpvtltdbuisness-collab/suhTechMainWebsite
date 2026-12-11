import { ResourcePage } from "@/features/admin/components/resource/ResourcePage";

export const metadata = { title: "Invoices" };

export default function InvoicesPage() {
  return <ResourcePage resource="invoices" />;
}
