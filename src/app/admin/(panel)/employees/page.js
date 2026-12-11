import { ResourcePage } from "@/features/admin/components/resource/ResourcePage";

export const metadata = { title: "Employees" };

export default function EmployeesPage() {
  return <ResourcePage resource="employees" />;
}
