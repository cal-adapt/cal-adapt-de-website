"use client";

import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";

import Button from "@/components/common/ui/Button";
import Icon from "@/components/common/ui/Icon";

import styles from "./DownloadMenu.module.scss";

export interface DownloadMenuItem {
  id: string;
  /** What gets downloaded, e.g. "Figure" or "Data". */
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

interface DownloadMenuProps {
  items: readonly DownloadMenuItem[];
  /** Disables the whole menu, e.g. while the chart data loads. */
  disabled?: boolean;
  /** Tooltip on the button while it's disabled. */
  disabledTitle?: string;
}

/**
 * A "Download" button that opens a short menu of things to download (figure, data, ...).
 * Follows the WAI-ARIA menu button pattern: arrow keys move between items, Escape closes the
 * menu and returns focus to the button.
 */
export default function DownloadMenu({ items, disabled, disabledTitle }: DownloadMenuProps) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(false);

  const enabledIndexes = items.flatMap((item, i) => (item.disabled ? [] : [i]));

  const focusButton = () => rootRef.current?.querySelector<HTMLButtonElement>("button")?.focus();

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) focusButton();
  };

  // Focus the first item when the menu opens, so arrow keys work right away.
  useEffect(() => {
    if (open && enabledIndexes.length > 0) {
      itemRefs.current[enabledIndexes[0]]?.focus();
    }
    // Only on open; the item list doesn't change while the menu is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Close on a click outside the menu.
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const onMenuKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const current = enabledIndexes.indexOf(
      itemRefs.current.findIndex((el) => el === document.activeElement)
    );
    const focusAt = (position: number) => {
      const count = enabledIndexes.length;
      itemRefs.current[enabledIndexes[(position + count) % count]]?.focus();
    };

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusAt(current + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        focusAt(current - 1);
        break;
      case "Home":
        e.preventDefault();
        focusAt(0);
        break;
      case "End":
        e.preventDefault();
        focusAt(enabledIndexes.length - 1);
        break;
      case "Escape":
        e.preventDefault();
        close(true);
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <Button
        variant="secondary"
        size="small"
        prefix={<Icon variant="download" aria-hidden />}
        suffix={<Icon variant="chevronDown" aria-hidden />}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
        disabled={disabled}
        title={disabled ? disabledTitle : undefined}
        ariaHasPopup="menu"
        ariaExpanded={open}
        ariaControls={open ? menuId : undefined}
      >
        Download
      </Button>
      {open ? (
        <ul id={menuId} role="menu" className={styles.menu} onKeyDown={onMenuKeyDown}>
          {items.map((item, i) => (
            <li key={item.id} role="none">
              <button
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                role="menuitem"
                tabIndex={-1}
                className={styles.item}
                disabled={item.disabled}
                onClick={() => {
                  close(true);
                  item.onSelect();
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
