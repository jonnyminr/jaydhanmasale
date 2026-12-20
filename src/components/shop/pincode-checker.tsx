"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, MapPin, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ZoneKey = "west" | "north" | "south" | "east" | "aps" | "default";

interface ServiceabilityResult {
  valid: boolean;
  pincode?: string;
  zoneKey?: ZoneKey;
  error?: boolean;
}

function evaluateIndianPincode(raw: string): ServiceabilityResult {
  const cleaned = raw.trim();
  if (!/^[1-9]\d{5}$/.test(cleaned)) {
    return { valid: false, error: true };
  }

  const firstDigit = cleaned[0];
  let zoneKey: ZoneKey = "default";
  if (firstDigit === "4") zoneKey = "west";
  else if (firstDigit === "1" || firstDigit === "2" || firstDigit === "3")
    zoneKey = "north";
  else if (firstDigit === "5" || firstDigit === "6") zoneKey = "south";
  else if (firstDigit === "7" || firstDigit === "8") zoneKey = "east";
  else if (firstDigit === "9") zoneKey = "aps";

  return { valid: true, pincode: cleaned, zoneKey };
}

export function PincodeChecker() {
  const t = useTranslations("product");
  const [pincode, setPincode] = React.useState("");
  const [result, setResult] = React.useState<ServiceabilityResult | null>(null);

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    setResult(evaluateIndianPincode(pincode));
  }

  return (
    <div className="rounded-2xl border border-sand-300 bg-cream-100/80 p-4 sm:p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-cinnamon-700">
        <Truck className="h-4 w-4 text-chili-500" />
        <span>{t("pincodeTitle")}</span>
      </div>

      <form onSubmit={handleCheck} className="mt-3 flex gap-2">
        <label htmlFor="pincode-input" className="sr-only">
          {t("pincodePlaceholder")}
        </label>
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cinnamon-400" />
          <Input
            id="pincode-input"
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
            placeholder={t("pincodePlaceholder")}
            className="h-10 bg-cream-50 pl-9"
          />
        </div>
        <Button type="submit" variant="secondary" className="h-10 px-4">
          {t("pincodeCheck")}
        </Button>
      </form>

      {result && !result.valid && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-chili-600">
          {t("pincodeInvalid")}
        </p>
      )}

      {result && result.valid && result.pincode && result.zoneKey && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-cardamom-200 bg-cardamom-50 px-3 py-2.5 text-xs text-cardamom-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cardamom-600" />
          <div>
            <p className="font-semibold">
              {t("pincodeDeliverable", {
                pincode: result.pincode,
                zone: t(`zones.${result.zoneKey}`),
              })}
            </p>
            <p className="mt-0.5 text-cardamom-700">
              {t(`etas.${result.zoneKey}`)}
            </p>
          </div>
        </div>
      )}

      <p className="mt-3 text-xs text-cinnamon-400">{t("pincodeHint")}</p>
    </div>
  );
}
