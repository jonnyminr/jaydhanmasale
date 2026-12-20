"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { createRealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import { Radio } from "lucide-react";
import type { LiveStockRow } from "@/server/neon";

function LiveStockInner({
  sealedQuery,
  refreshQuery,
}: {
  sealedQuery: SealedLiveQuery<LiveStockRow>;
  refreshQuery: () => Promise<SealedLiveQuery<LiveStockRow>>;
}) {
  const t = useTranslations("shop");
  const { data, status } = useLiveQuery(sealedQuery, { refreshQuery });

  const totalPacks = React.useMemo(() => {
    if (!data) return null;
    return data.reduce((sum, row) => sum + Number(row.stock || 0), 0);
  }, [data]);

  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 bg-cream-50 px-3 py-1 text-xs text-cinnamon-500">
        <span className="h-2 w-2 rounded-full bg-turmeric-500" />
        {t("liveStockSynced")}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-cardamom-200 bg-cardamom-50 px-3 py-1 text-xs font-medium text-cardamom-700">
      <Radio className="h-3.5 w-3.5 animate-pulse text-cardamom-600" />
      {totalPacks !== null
        ? t("liveStockReady", { count: totalPacks })
        : t("liveStockConnecting")}
    </span>
  );
}

export function RealtimeStockBadge() {
  const t = useTranslations("shop");
  const [sealed, setSealed] = React.useState<SealedLiveQuery<LiveStockRow> | null>(
    null
  );
  const [realtimeUrl, setRealtimeUrl] = React.useState<string | null>(null);

  const fetchSealed = React.useCallback(async () => {
    const res = await fetch("/api/realtime/stock", { method: "POST" });
    if (!res.ok) {
      throw new Error("Failed to seal live stock query");
    }
    const payload = (await res.json()) as {
      sealed: SealedLiveQuery<LiveStockRow>;
      realtimeUrl: string;
    };
    return payload;
  }, []);

  React.useEffect(() => {
    let active = true;
    fetchSealed()
      .then((payload) => {
        if (!active) return;
        setRealtimeUrl(payload.realtimeUrl);
        setSealed(payload.sealed);
      })
      .catch(() => {
        // Fallback gracefully if realtime isn't reachable
      });
    return () => {
      active = false;
    };
  }, [fetchSealed]);

  const client = React.useMemo(() => {
    if (!realtimeUrl) return null;
    return createRealtimeClient({ url: realtimeUrl });
  }, [realtimeUrl]);

  const refreshQuery = React.useCallback(async () => {
    const payload = await fetchSealed();
    return payload.sealed;
  }, [fetchSealed]);

  if (!client || !sealed) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 bg-cream-50 px-3 py-1 text-xs text-cinnamon-500">
        <span className="h-2 w-2 rounded-full bg-cardamom-500" />
        {t("liveStockBatch")}
      </span>
    );
  }

  return (
    <RealtimeProvider client={client}>
      <LiveStockInner sealedQuery={sealed} refreshQuery={refreshQuery} />
    </RealtimeProvider>
  );
}
