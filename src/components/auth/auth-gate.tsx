"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useAuthModal } from "@/components/auth/auth-context";
import { LoginModal } from "@/components/auth/login-modal";

function AuthQuerySync() {
  const searchParams = useSearchParams();
  const { status } = useSession();
  const { openModal } = useAuthModal();
  const openedForQueryRef = React.useRef<string | null>(null);

  const loginParam = searchParams.get("login");
  const callbackParam = searchParams.get("callbackUrl");

  React.useEffect(() => {
    if (status === "authenticated") return;
    if (loginParam === "1") {
      const key = `${loginParam}:${callbackParam ?? ""}`;
      if (openedForQueryRef.current === key) return;
      openedForQueryRef.current = key;
      openModal({ callbackUrl: callbackParam, fromRedirect: true });
    } else {
      openedForQueryRef.current = null;
    }
  }, [loginParam, callbackParam, status, openModal]);

  return null;
}

/**
 * Global AuthGate:
 * Allows visitors to browse the storefront, categories, product pages, policies,
 * and spice bag freely while logged out, and presents LoginModal only when
 * placing an order (/checkout) or accessing account/orders/admin routes.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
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
