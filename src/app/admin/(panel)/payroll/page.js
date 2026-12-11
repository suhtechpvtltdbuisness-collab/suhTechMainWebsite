import { ResourcePage } from "@/features/admin/components/resource/ResourcePage";

export const metadata = { title: "Payroll" };

export default function PayrollPage() {
  return <ResourcePage resource="salaries" />;
}
