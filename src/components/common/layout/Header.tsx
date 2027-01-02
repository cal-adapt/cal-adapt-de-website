"use client";

import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";

import clsx from "clsx";
import { ArrowRight, ChevronDown, ExternalLink } from "lucide-react";

import Badge from "@/components/common/ui/Badge";
import Button from "@/components/common/ui/Button";
import Icon from "@/components/common/ui/Icon";
import Link from "@/components/common/ui/Link";
import NavLinkIcon from "@/components/common/ui/NavLinkIcon";
import NewTabNote from "@/components/common/ui/NewTabNote";
import type { ClimateStory } from "@/config/climate-stories";
import {
  dashboardPages,
  isBetaLink,
  type NavLink,
  navLinks,
  type NavMega,
  type NavMenu,
  navMenus,
  navSections,
  standaloneNavLinks,
} from "@/config/navigation";
import useDismiss from "@/hooks/use-dismiss";
import { analytics } from "@/lib/analytics";
import { findActiveNavLink } from "@/utils/navigation";
import { isExternalUrl } from "@/utils/url";

import styles from "./Header.module.scss";

const MOBILE_MENU_ID = "mobile-menu";

function trackLinkClick(link: NavLink) {
  if (isExternalUrl(link.href)) {
    analytics.trackExternalLink(link.href, link.label);
  }
}

function LinkLabel({ link }: { link: NavLink }) {
  return (
    <>
      {link.label}
      {isExternalUrl(link.href) ? (
        <>
          <ExternalLink className={styles.externalIcon} size={12} aria-hidden />
          <NewTabNote />
        </>
      ) : null}
    </>
  );
}

function NavAnchor({
  link,
  className,
  onSelect,
  children,
}: {
  link: NavLink;
  className?: string;
  onSelect?: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={link.href}
      className={className}
      onClick={() => {
        trackLinkClick(link);
        onSelect?.();
      }}
    >
      {children}
    </Link>
  );
}

function AssessmentLink({ className, onSelect }: { className: string; onSelect?: () => void }) {
  return (
    <NavAnchor link={navLinks.fourthAssessment} className={className} onSelect={onSelect}>
      <LinkLabel link={navLinks.fourthAssessment} />
    </NavAnchor>
  );
}

function MenuChevron({ open }: { open: boolean }) {
  return (
    <ChevronDown
      className={clsx(styles.chevron, open && styles.chevronOpen)}
      size={14}
      strokeWidth={2}
      aria-hidden
    />
  );
}

function MenuPanelContent({ menu, onSelect }: { menu: NavMenu; onSelect: () => void }) {
  return (
    <ul className={styles.panelList}>
      {menu.links.map((link) => (
        <li key={link.id} className={clsx(!worksOnPhones(link) && styles.desktopOnly)}>
          <NavAnchor link={link} className={styles.compactLink} onSelect={onSelect}>
            <LinkLabel link={link} />
            {isBetaLink(link) ? <Badge>Beta</Badge> : null}
          </NavAnchor>
        </li>
      ))}
    </ul>
  );
}

function MegaLink({ link, onSelect }: { link: NavLink; onSelect: () => void }) {
  return (
    <div className={styles.megaItem}>
      <NavAnchor link={link} className={styles.megaLink} onSelect={onSelect}>
        <span className={styles.iconTile}>
          <NavLinkIcon link={link} size={16} />
        </span>
        <span className={styles.megaText}>
          <span className={styles.megaName}>
            <LinkLabel link={link} />
            {isBetaLink(link) ? <Badge>Beta</Badge> : null}
          </span>
          {link.description ? (
            <span className={styles.megaDescription}>{link.description}</span>
          ) : null}
        </span>
      </NavAnchor>
      {link.shortcuts?.length ? (
        <ul className={styles.chips}>
          {link.shortcuts.map((shortcut) => (
            <li key={shortcut.id}>
              <NavAnchor link={shortcut} className={styles.chip} onSelect={onSelect}>
                {shortcut.label}
              </NavAnchor>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function FeaturedStory({ story, onSelect }: { story: ClimateStory; onSelect: () => void }) {
  return (
    <Link href={story.href} className={styles.feature} onClick={onSelect}>
      <span className={styles.featureImage} aria-hidden>
        {story.image ? (
          <Image src={story.image.webp} alt="" fill sizes="280px" style={{ objectFit: "cover" }} />
        ) : null}
      </span>
      <span className={styles.featureBody}>
        <span className={styles.featureHazard}>{story.hazard}</span>
        <span className={styles.featureTitle}>{story.title}</span>
        <span className={styles.featureSummary}>{story.summary}</span>
        <span className={styles.featureCta}>
          Learn more
          <ArrowRight size={14} aria-hidden />
        </span>
      </span>
    </Link>
  );
}

function MegaPanelContent({ mega, onSelect }: { mega: NavMega; onSelect: () => void }) {
  return (
    <>
      <div className={styles.megaInner}>
        {mega.columns.map((column) => (
          <div key={column.id} className={styles.megaColumn}>
            <p className={styles.panelHeading}>{column.heading}</p>
            <ul className={styles.panelList}>
              {column.links.map((link) => (
                <li key={link.id}>
                  <MegaLink link={link} onSelect={onSelect} />
                </li>
              ))}
            </ul>
          </div>
        ))}
        {mega.featuredStory ? (
          <FeaturedStory story={mega.featuredStory} onSelect={onSelect} />
        ) : null}
      </div>
      {mega.allLink || mega.trailingLinks?.length ? (
        <ul
          className={clsx(styles.panelList, styles.megaFooter, !mega.allLink && styles.narrowBar)}
        >
          {mega.allLink ? (
            <li>
              <NavAnchor link={mega.allLink} className={styles.compactLink} onSelect={onSelect}>
                <LinkLabel link={mega.allLink} />
              </NavAnchor>
            </li>
          ) : null}
          {mega.trailingLinks?.map((link) => (
            <li key={link.id} className={styles.narrowBar}>
              <NavAnchor
                link={link}
                className={clsx(styles.compactLink, styles.mutedLink)}
                onSelect={onSelect}
              >
                <LinkLabel link={link} />
              </NavAnchor>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

function worksOnPhones(link: NavLink): boolean {
  if (isExternalUrl(link.href)) return true;
  const dashboardPage = findActiveNavLink(dashboardPages, link.href);
  return !dashboardPage || dashboardPage.supportsMobile === true;
}

function hasPhoneLinks(links: readonly NavLink[]): boolean {
  return links.some(worksOnPhones);
}

// Gives the pointer time to reach the open panel.
const HOVER_CLOSE_DELAY_MS = 150;

function DesktopMenu({
  menu,
  mega,
  open,
  onOpen,
  onClose,
}: {
  menu: NavMenu;
  mega: NavMega;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const openedByHoverRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  useDismiss(containerRef, open, onClose, buttonRef);

  const cancelClose = () => clearTimeout(closeTimerRef.current);
  useEffect(() => () => clearTimeout(closeTimerRef.current), []);

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancelClose();
    if (!open) {
      openedByHoverRef.current = true;
      onOpen();
    }
  };

  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !openedByHoverRef.current) return;
    closeTimerRef.current = setTimeout(onClose, HOVER_CLOSE_DELAY_MS);
  };

  const handleClick = () => {
    if (open && !openedByHoverRef.current) onClose();
    else onOpen();
    openedByHoverRef.current = false;
  };

  const panelId = `${menu.id}-panel`;

  return (
    <div
      ref={containerRef}
      className={styles.menu}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <button
        ref={buttonRef}
        type="button"
        className={clsx(styles.navItem, open && styles.navItemOpen)}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={handleClick}
      >
        {menu.label}
        <MenuChevron open={open} />
      </button>
      <div id={panelId} className={styles.panel} hidden={!open}>
        <MegaPanelContent mega={mega} onSelect={onClose} />
      </div>
    </div>
  );
}

function DesktopNav() {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  return (
    <div className={styles.links}>
      {navMenus.map((menu) => {
        if (menu.landing) {
          return (
            <NavAnchor key={menu.id} link={menu.landing} className={styles.navItem}>
              {menu.label}
            </NavAnchor>
          );
        }
        if (!menu.mega) return null;
        return (
          <DesktopMenu
            key={menu.id}
            menu={menu}
            mega={menu.mega}
            open={openMenuId === menu.id}
            onOpen={() => setOpenMenuId(menu.id)}
            onClose={() => setOpenMenuId((id) => (id === menu.id ? null : id))}
          />
        );
      })}
      {standaloneNavLinks.map((link) => (
        <NavAnchor key={link.id} link={link} className={styles.navItem}>
          {link.label}
        </NavAnchor>
      ))}
    </div>
  );
}

function MobileGroup({
  menu,
  open,
  onToggle,
  onSelect,
}: {
  menu: NavMenu;
  open: boolean;
  onToggle: () => void;
  onSelect: () => void;
}) {
  const panelId = `${MOBILE_MENU_ID}-${menu.id}`;

  return (
    <div
      className={clsx(
        styles.sheetGroup,
        !menu.phoneNote && !hasPhoneLinks(menu.links) && styles.desktopOnly
      )}
    >
      <button
        type="button"
        className={styles.sheetToggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        {menu.label}
        <MenuChevron open={open} />
      </button>
      <div id={panelId} className={styles.sheetPanel} hidden={!open}>
        <MenuPanelContent menu={menu} onSelect={onSelect} />
        {menu.phoneNote ? (
          <p className={clsx(styles.sheetNote, styles.phoneOnly)}>{menu.phoneNote}</p>
        ) : null}
      </div>
    </div>
  );
}

const DEFAULT_OPEN_MOBILE_GROUPS: readonly string[] = [
  navSections.tools.id,
  navSections.resources.id,
];

function defaultOpenMobileGroups() {
  return new Set(DEFAULT_OPEN_MOBILE_GROUPS);
}

function MobileNav() {
  const [open, setOpen] = useState(false);
  const [openGroupIds, setOpenGroupIds] = useState(defaultOpenMobileGroups);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    setOpenGroupIds(defaultOpenMobileGroups());
  };
  useDismiss(containerRef, open, close, buttonRef);

  return (
    <div ref={containerRef} className={styles.mobile}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.menuButton}
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={MOBILE_MENU_ID}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <Icon className={styles.menuIcon} variant={open ? "close" : "menu"} aria-hidden />
      </button>
      <div id={MOBILE_MENU_ID} className={styles.sheet} hidden={!open}>
        {navMenus.map((menu) => (
          <MobileGroup
            key={menu.id}
            menu={menu}
            open={openGroupIds.has(menu.id)}
            onToggle={() =>
              setOpenGroupIds((ids) => {
                const next = new Set(ids);
                if (next.has(menu.id)) next.delete(menu.id);
                else next.add(menu.id);
                return next;
              })
            }
            onSelect={close}
          />
        ))}
        {standaloneNavLinks.map((link) => (
          <div key={link.id} className={styles.sheetGroup}>
            <NavAnchor link={link} className={styles.sheetRow} onSelect={close}>
              <LinkLabel link={link} />
            </NavAnchor>
          </div>
        ))}
        <div className={styles.sheetFooter}>
          <AssessmentLink className={clsx(styles.compactLink, styles.mutedLink)} onSelect={close} />
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const isOverlay = usePathname() === navLinks.home.href;

  return (
    <header className={clsx(styles.header, isOverlay && styles.overlay)}>
      <nav className={styles.nav} aria-label="Site">
        <Link className={styles.logoLink} href={navLinks.home.href} aria-label="Cal-Adapt home">
          <Icon className={styles.logo} variant="logoCalAdapt" />
        </Link>
        <DesktopNav />
        <div className={styles.actions}>
          <AssessmentLink className={clsx(styles.navItem, styles.assessmentBarLink)} />
          <Button
            className={styles.cta}
            variant="accent"
            size="small"
            href={navLinks.climateMetricsMap.href}
          >
            Explore climate metrics
          </Button>
          <MobileNav />
        </div>
      </nav>
    </header>
  );
}
