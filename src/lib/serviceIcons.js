import {
  Bot,
  Briefcase,
  Cloud,
  Code2,
  Layers,
  LifeBuoy,
  Megaphone,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

/**
 * Icon for a service card. Admin services store an icon name (e.g. "code",
 * "cloud"); unknown names fall back to a generic icon.
 */
const ICONS = {
  code: Code2,
  code2: Code2,
  web: Code2,
  smartphone: Smartphone,
  mobile: Smartphone,
  app: Smartphone,
  cloud: Cloud,
  devops: Cloud,
  bot: Bot,
  ai: Bot,
  shield: ShieldCheck,
  security: ShieldCheck,
  shieldcheck: ShieldCheck,
  briefcase: Briefcase,
  consulting: Briefcase,
  megaphone: Megaphone,
  marketing: Megaphone,
  layers: Layers,
  saas: Layers,
  lifebuoy: LifeBuoy,
  support: LifeBuoy,
};

export function serviceIcon(service) {
  if (service.icon && typeof service.icon !== "string") return service.icon;
  const key = String(service.iconName || service.icon || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return ICONS[key] || Layers;
}
