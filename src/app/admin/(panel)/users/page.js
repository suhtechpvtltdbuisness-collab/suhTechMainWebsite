import { ResourcePage } from "@/features/admin/components/resource/ResourcePage";

export const metadata = { title: "Admin Users" };

export default function UsersPage() {
  return <ResourcePage resource="users" />;
}
