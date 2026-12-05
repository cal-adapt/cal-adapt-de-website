"use client";

import { useEffect, useId, useRef, useState } from "react";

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
 * A "Download" button that shows a short list of things to download (figure, data, ...).
 * Uses the disclosure pattern: the button toggles a list of plain buttons, which keyboard users
 * reach with Tab. Escape, a click outside or tabbing away closes it.
 */
export default function DownloadMenu({ items, disabled, disabledTitle }: DownloadMenuProps) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        rootRef.current?.querySelector("button")?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Button
        variant="secondary"
        size="small"
        prefix={<Icon variant="download" aria-hidden />}
        suffix={<Icon variant="chevronDown" aria-hidden />}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
        disabled={disabled}
        title={disabled ? disabledTitle : undefined}
        ariaExpanded={open}
        ariaControls={listId}
      >
        Download
      </Button>
      {open ? (
        <ul id={listId} className={styles.list}>
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={styles.item}
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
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
