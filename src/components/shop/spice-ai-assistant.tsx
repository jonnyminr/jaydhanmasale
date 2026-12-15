"use client";

import * as React from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type PairingState =
  | { kind: "idle" }
  | { kind: "ok"; model: string; advice: string }
  | { kind: "credits_required"; message: string; recoveryUrl?: string | null }
  | { kind: "error"; message: string };

export function SpiceAiAssistant() {
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<PairingState>({ kind: "idle" });

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) return;

    setLoading(true);
    try {
      const res = await fetch("/api/ai/spice-pairing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setResult({
          kind: "error",
          message: data?.error || "Could not get spice pairing right now.",
        });
      } else if (data.status === "credits_required") {
        setResult({
          kind: "credits_required",
          message: data.message,
          recoveryUrl: data.recoveryUrl,
        });
      } else {
        setResult({
          kind: "ok",
          model: data.model,
          advice: data.advice,
        });
      }
    } catch {
      setResult({
        kind: "error",
        message: "Unable to connect to Spice AI assistant.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mb-8 rounded-2xl border border-turmeric-300/70 bg-gradient-to-r from-turmeric-50/70 via-cream-50 to-sand-100 p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-turmeric-200/70 text-chili-600">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-serif text-base font-bold text-cinnamon-700">
              Ask Masala Chef (Neon AI Gateway)
            </h2>
            <p className="text-xs text-cinnamon-500">
              Ask which masale pair best with paneer, dal makhani, or weekend biryani.
            </p>
          </div>
        </div>

        <form onSubmit={handleAsk} className="flex flex-1 gap-2 lg:max-w-lg">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. What spices for smoky rajma masala?"
            aria-label="Ask Masala Chef for spice pairings"
            className="h-10 bg-cream-50"
          />
          <Button
            type="submit"
            variant="turmeric"
            size="sm"
            disabled={loading || query.trim().length < 2}
            className="h-10 shrink-0 px-4"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ask AI"}
          </Button>
        </form>
      </div>

      {result.kind === "ok" && (
        <div className="mt-3 rounded-xl border border-sand-300 bg-cream-50 p-3.5 text-sm leading-relaxed text-cinnamon-700">
          <p className="whitespace-pre-line">{result.advice}</p>
          <p className="mt-1.5 text-[11px] text-cinnamon-400">
            Powered by Neon AI Gateway ({result.model})
          </p>
        </div>
      )}

      {result.kind === "credits_required" && (
        <div className="mt-3 rounded-xl border border-turmeric-300 bg-turmeric-50 px-3.5 py-2.5 text-xs text-cinnamon-700">
          <span>{result.message}</span>
          {result.recoveryUrl && (
            <>
              {" "}
              <a
                href={result.recoveryUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-chili-600 underline"
              >
                Open Neon Billing
              </a>
            </>
          )}
        </div>
      )}

      {result.kind === "error" && (
        <p role="alert" className="mt-2 text-xs font-medium text-chili-600">
          {result.message}
        </p>
      )}
    </div>
  );
}
