"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");

  React.useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md rounded-2xl border border-sand-300 bg-card p-8 shadow-warm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-chili-50 text-chili-500">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-bold text-cinnamon-700">
          {t("globalTitle")}
        </h1>
        <p className="mt-2 text-sm text-cinnamon-500">{t("globalDesc")}</p>
        <Button onClick={reset} className="mt-6">
          <RotateCcw className="h-4 w-4" />
          {t("tryAgain")}
        </Button>
      </div>
    </main>
  );
}
