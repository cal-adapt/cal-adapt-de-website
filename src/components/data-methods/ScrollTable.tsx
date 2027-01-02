"use client";

import { useEffect, useRef, useState } from "react";

import type { ComponentProps } from "react";

import styles from "./ScrollTable.module.scss";

/** A table that scrolls sideways in its own box when it is too wide for the page. */
export default function ScrollTable(props: ComponentProps<"table">) {
  const boxRef = useRef<HTMLDivElement>(null);
  // The table's column names while it scrolls, which name the box for screen readers.
  const [label, setLabel] = useState<string>();

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const observer = new ResizeObserver(() => {
      const columns = Array.from(box.querySelectorAll("th"), (cell) => cell.textContent);
      setLabel(box.scrollWidth > box.clientWidth ? columns.join(", ") : undefined);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const focusable = label ? { tabIndex: 0, role: "group", "aria-label": label } : undefined;

  return (
    <div ref={boxRef} className={styles.box} {...focusable}>
      <table {...props} />
    </div>
  );
}
