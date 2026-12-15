"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAuthModal } from "@/components/auth/auth-context";
import { LoginModal } from "@/components/auth/login-modal";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "summary",
  "[role='button']",
  "[role='link']",
  "[data-auth-gate='true']",
].join(",");

function AuthQuerySync() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { status } = useSession();
  const { openModal } = useAuthModal();

  React.useEffect(() => {
    if (pathname !== "/" || status === "authenticated") return;
    if (searchParams.get("login") === "1") {
      const callbackUrl = searchParams.get("callbackUrl");
      openModal({ callbackUrl, fromRedirect: true });
    }
  }, [pathname, searchParams, status, openModal]);

  return null;
}

/**
 * Global capture-phase AuthGate:
 * Allows visitors to scroll and read "/" freely while logged out,
 * but intercepts any click or form submission on interactive storefront elements
 * and opens the LoginModal without affecting modal interactions or scroll.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { status } = useSession();
  const { openModal } = useAuthModal();

  React.useEffect(() => {
    if (pathname !== "/" || status === "authenticated") {
      return;
    }

    function handleClickCapture(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      // Never intercept clicks inside the login modal or toast notifications
      if (
        target.closest("[data-auth-modal='true']") ||
        target.closest("[data-sonner-toaster]")
      ) {
        return;
      }

      const interactiveEl = target.closest<HTMLElement>(INTERACTIVE_SELECTOR);
      if (!interactiveEl) return;

      event.preventDefault();
      event.stopPropagation();

      const anchor = interactiveEl.closest<HTMLAnchorElement>("a[href]");
      const href = anchor?.getAttribute("href");
      const internalCallback =
        href && href.startsWith("/") && !href.startsWith("//") ? href : null;

      openModal({ callbackUrl: internalCallback, fromRedirect: false });
    }

    function handleSubmitCapture(event: SubmitEvent) {
      const target = event.target as HTMLElement | null;
      if (!target || target.closest("[data-auth-modal='true']")) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      openModal({ callbackUrl: null, fromRedirect: false });
    }

    document.addEventListener("click", handleClickCapture, true);
    document.addEventListener("submit", handleSubmitCapture, true);

    return () => {
      document.removeEventListener("click", handleClickCapture, true);
      document.removeEventListener("submit", handleSubmitCapture, true);
    };
  }, [pathname, status, openModal]);

  return (
    <>
      <React.Suspense fallback={null}>
        <AuthQuerySync />
      </React.Suspense>
      {children}
      <LoginModal />
    </>
  );
}
