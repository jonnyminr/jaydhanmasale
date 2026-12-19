"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

interface OpenModalOptions {
  callbackUrl?: string | null;
  fromRedirect?: boolean;
}

interface AuthModalContextValue {
  isOpen: boolean;
  callbackUrl: string | null;
  fromRedirect: boolean;
  openModal: (options?: OpenModalOptions) => void;
  closeModal: () => void;
}

const AuthModalContext = React.createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);
  const [callbackUrl, setCallbackUrl] = React.useState<string | null>(null);
  const [fromRedirect, setFromRedirect] = React.useState(false);

  const openModal = React.useCallback((options?: OpenModalOptions) => {
    setCallbackUrl(options?.callbackUrl ?? null);
    setFromRedirect(Boolean(options?.fromRedirect));
    setIsOpen(true);
  }, []);

  const closeModal = React.useCallback(() => {
    setIsOpen(false);
    setCallbackUrl(null);
    setFromRedirect(false);
    if (typeof window !== "undefined" && window.location.search.includes("login=1")) {
      router.replace(pathname, { scroll: false });
    }
  }, [pathname, router]);

  const value = React.useMemo(
    () => ({
      isOpen,
      callbackUrl,
      fromRedirect,
      openModal,
      closeModal,
    }),
    [isOpen, callbackUrl, fromRedirect, openModal, closeModal]
  );

  return (
    <AuthModalContext.Provider value={value}>
      {children}
    </AuthModalContext.Provider>
  );
}

export function useAuthModal() {
  const ctx = React.useContext(AuthModalContext);
  if (!ctx) {
    throw new Error("useAuthModal must be used inside AuthModalProvider");
  }
  return ctx;
}
