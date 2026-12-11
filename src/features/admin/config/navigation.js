import { LayoutDashboard, Settings } from "lucide-react";
import { resources } from "./resources";

const item = (href, resourceKey, label) => {
  const r = resources[resourceKey];
  return { href, label: label || r.title, icon: r.icon };
};

/** Sidebar structure. `href` must match a route under src/app/admin/(panel). */
export const navigation = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true }],
  },
  {
    label: "CRM",
    items: [item("/admin/leads", "leads"), item("/admin/subscribers", "subscribers")],
  },
  {
    label: "Website",
    items: [
      item("/admin/blogs", "blogs"),
      item("/admin/portfolio", "portfolio"),
      item("/admin/services", "services"),
      item("/admin/testimonials", "testimonials"),
      item("/admin/jobs", "jobs", "Careers"),
    ],
  },
  {
    label: "Business",
    items: [
      item("/admin/projects", "projects"),
      item("/admin/sales", "sales"),
      item("/admin/invoices", "invoices"),
      item("/admin/expenses", "expenses"),
    ],
  },
  {
    label: "Team",
    items: [item("/admin/employees", "employees"), item("/admin/payroll", "salaries")],
  },
  {
    label: "Store",
    items: [item("/admin/orders", "orders"), item("/admin/coupons", "coupons")],
  },
  {
    label: "System",
    items: [item("/admin/users", "users"), { href: "/admin/settings", label: "Settings", icon: Settings }],
  },
];

export const flatNavigation = navigation.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })));

export function isActive(pathname, navItem) {
  return navItem.exact ? pathname === navItem.href : pathname === navItem.href || pathname.startsWith(`${navItem.href}/`);
}
