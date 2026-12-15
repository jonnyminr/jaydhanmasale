"use client";

import * as React from "react";
import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { AuthModalProvider } from "@/components/auth/auth-context";
import { AuthGate } from "@/components/auth/auth-gate";

export function AppProviders({
  session,
  children,
}: {
  session: Session | null;
  children: React.ReactNode;
}) {
  return (
    <SessionProvider session={session}>
      <AuthModalProvider>
        <AuthGate>{children}</AuthGate>
      </AuthModalProvider>
    </SessionProvider>
  );
}
