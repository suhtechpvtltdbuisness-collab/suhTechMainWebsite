import { ResourcePage } from "@/features/admin/components/resource/ResourcePage";

export const metadata = { title: "Expenses" };

export default function ExpensesPage() {
  return <ResourcePage resource="expenses" />;
}
