import { BookA, Compass, Database, FlaskConical, type LucideIcon } from "lucide-react";

import type { NavLink } from "@/config/navigation";

import ToolIcon, { isToolId } from "./ToolIcon";

const GUIDANCE_ICONS: Record<string, LucideIcon> = {
  "data-methods": FlaskConical,
  glossary: BookA,
  "more-guidance": Compass,
  data: Database,
};

export default function NavLinkIcon({
  link,
  size = 16,
}: {
  link: Pick<NavLink, "id">;
  size?: number;
}) {
  if (isToolId(link.id)) return <ToolIcon id={link.id} size={size} />;
  const GuidanceIcon = GUIDANCE_ICONS[link.id];
  return GuidanceIcon ? <GuidanceIcon size={size} strokeWidth={1.75} aria-hidden /> : null;
}
