import clsx from "clsx";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  CircleAlert,
  CircleHelp,
  Copy,
  Download,
  Flame,
  FlaskConical,
  HeartPulse,
  Info,
  type LucideProps,
  Mail,
  Menu,
  MessageSquareText,
  Search,
  Trash2,
  Undo2,
  X,
  Zap,
} from "lucide-react";
import type { SVGProps } from "react";

import LogoCalAdapt from "@/assets/svg/logo-caladapt.svg";
import LogoCEC from "@/assets/svg/logo-cec.svg";
import LogoERA from "@/assets/svg/logo-era.svg";
import LogoGIF from "@/assets/svg/logo-gif.svg";
import LogoLBNL from "@/assets/svg/logo-lbnl.svg";
import LogoSIG from "@/assets/svg/logo-sig.svg";
import Mouse from "@/assets/svg/mouse.svg";
import Package from "@/assets/svg/package.svg";
import Settings from "@/assets/svg/settings.svg";

import styles from "./Icon.module.scss";

const ICON_COMPONENTS = {
  mouse: Mouse,
  logoCalAdapt: LogoCalAdapt,
  logoCEC: LogoCEC,
  logoERA: LogoERA,
  logoGIF: LogoGIF,
  logoLBNL: LogoLBNL,
  logoSIG: LogoSIG,
  package: Package,
  settings: Settings,
};

const LUCIDE_ICON_COMPONENTS = {
  close: X,
  delete: Trash2,
  undo: Undo2,
  info: CircleHelp,
  download: Download,
  alertInfo: Info,
  alertWarning: AlertTriangle,
  alertError: CircleAlert,
  alertSuccess: CheckCircle2,
  chevronDown: ChevronDown,
  chevronsLeft: ChevronsLeft,
  chevronsRight: ChevronsRight,
  experiment: FlaskConical,
  feedback: MessageSquareText,
  mail: Mail,
  heartPulse: HeartPulse,
  flame: Flame,
  bolt: Zap,
  copy: Copy,
  check: Check,
  search: Search,
  menu: Menu,
};

export type IconVariant = keyof typeof ICON_COMPONENTS | keyof typeof LUCIDE_ICON_COMPONENTS;

interface IconProps extends SVGProps<SVGSVGElement> {
  variant: IconVariant;
}

export default function Icon({ variant, className, style, children, ...props }: IconProps) {
  if (variant in ICON_COMPONENTS) {
    const Component = ICON_COMPONENTS[variant as keyof typeof ICON_COMPONENTS];

    return (
      <Component className={clsx(styles.icon, className)} style={style} {...props}>
        {children}
      </Component>
    );
  }

  if (variant in LUCIDE_ICON_COMPONENTS) {
    const LucideIcon = LUCIDE_ICON_COMPONENTS[variant as keyof typeof LUCIDE_ICON_COMPONENTS];
    const iconProps = props as LucideProps;

    return (
      <LucideIcon
        className={clsx(styles.icon, className)}
        style={style}
        strokeWidth={1.75}
        {...iconProps}
      >
        {children}
      </LucideIcon>
    );
  }

  return null;
}
