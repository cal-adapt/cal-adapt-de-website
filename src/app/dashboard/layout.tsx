"use client";

import React from "react";
import { usePathname } from "next/navigation";

import useMediaQuery from "@mui/material/useMediaQuery";

import ErrorView from "@/components/common/layout/ErrorView";
import Button from "@/components/common/ui/Button";
import { mediaQueries } from "@/config/breakpoints";
import { dashboardPages } from "@/config/navigation";
import { SidePanelProvider } from "@/context/SidePanelContext";
import { findActiveNavLink } from "@/utils/navigation";

interface LayoutProps {
  children: React.ReactNode;
}

/**
 * Wraps the tool and guidance pages. Navigation comes from the site header in the
 * root layout; this only provides the tools' side-panel state and the phone message.
 */
export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const isMobile = useMediaQuery(mediaQueries.max.small);
  const pageLink = findActiveNavLink(dashboardPages, pathname);

  if (isMobile && !pageLink?.supportsMobile) {
    return (
      <SidePanelProvider>
        <ErrorView message="Due to the nature of the tools, the Cal-Adapt Dashboard is best used on a desktop or laptop computer">
          <Button href="/">Go to the homepage</Button>
        </ErrorView>
      </SidePanelProvider>
    );
  }

  return (
    <SidePanelProvider>
      <main id="main-content">{children}</main>
    </SidePanelProvider>
  );
}
