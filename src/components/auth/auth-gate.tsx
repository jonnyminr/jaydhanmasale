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

  React.useEffect(() => {
    if (status === "authenticated") return;
    if (searchParams.get("login") === "1") {
      const callbackUrl = searchParams.get("callbackUrl");
      openModal({ callbackUrl, fromRedirect: true });
    }
  }, [searchParams, status, openModal]);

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
