"use client";

import { type ReactNode, useEffect, useRef } from "react";

interface StickyHeadingProps {
  id: string;
  className?: string;
  children: ReactNode;
}

/** A `StickySection`'s heading. It tells the section its height, which grows when it wraps. */
export default function StickyHeading({ id, className, children }: StickyHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    const section = heading?.parentElement;
    if (!heading || !section) return;

    const observer = new ResizeObserver(() => {
      const { height } = heading.getBoundingClientRect();
      section.style.setProperty("--heading-height", `${height}px`);
    });
    observer.observe(heading);
    return () => observer.disconnect();
  }, []);

  return (
    <h2 ref={headingRef} id={id} className={className}>
      {children}
    </h2>
  );
}
