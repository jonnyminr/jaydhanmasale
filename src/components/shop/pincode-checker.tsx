"use client";

import * as React from "react";
import { CheckCircle2, MapPin, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ServiceabilityResult {
  valid: boolean;
  pincode?: string;
  zoneLabel?: string;
  etaText?: string;
  error?: string;
}

function evaluateIndianPincode(raw: string): ServiceabilityResult {
  const cleaned = raw.trim();
  if (!/^[1-9]\d{5}$/.test(cleaned)) {
    return {
      valid: false,
      error: "Please enter a valid 6-digit Indian pincode (e.g. 400001).",
    };
  }

  const firstDigit = cleaned[0];
  let zoneLabel = "Pan-India India Post Network";
  let etaText = "Estimated delivery in 4–6 business days via India Post Speed Post";

  if (firstDigit === "4") {
    zoneLabel = "West India (Maharashtra / Goa / MP / CG)";
    etaText = "Estimated delivery in 2–4 business days via India Post Speed Post";
  } else if (firstDigit === "1" || firstDigit === "2" || firstDigit === "3") {
    zoneLabel = "North & Western India";
    etaText = "Estimated delivery in 3–5 business days via India Post Speed Post";
  } else if (firstDigit === "5" || firstDigit === "6") {
    zoneLabel = "South India";
    etaText = "Estimated delivery in 3–5 business days via India Post Speed Post";
  } else if (firstDigit === "7" || firstDigit === "8") {
    zoneLabel = "East & North-East India";
    etaText = "Estimated delivery in 5–7 business days via India Post Speed Post";
  } else if (firstDigit === "9") {
    zoneLabel = "Army Postal Service (APS)";
    etaText = "Serviceable via Registered India Post Parcel (6–9 business days)";
  }

  return {
    valid: true,
    pincode: cleaned,
    zoneLabel,
    etaText,
  };
}

export function PincodeChecker() {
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
        <span>Check India Post Delivery &amp; Pincode Serviceability</span>
      </div>

      <form onSubmit={handleCheck} className="mt-3 flex gap-2">
        <label htmlFor="pincode-input" className="sr-only">
          6-digit delivery pincode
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
            placeholder="Enter 6-digit pincode (e.g. 400028)"
            className="h-10 bg-cream-50 pl-9"
          />
        </div>
        <Button type="submit" variant="secondary" className="h-10 px-4">
          Check
        </Button>
      </form>

      {result && !result.valid && (
        <p role="alert" className="mt-2.5 text-xs font-medium text-chili-600">
          {result.error}
        </p>
      )}

      {result && result.valid && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-cardamom-200 bg-cardamom-50 px-3 py-2.5 text-xs text-cardamom-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cardamom-600" />
          <div>
            <p className="font-semibold">
              Deliverable to {result.pincode} ({result.zoneLabel})
            </p>
            <p className="mt-0.5 text-cardamom-700">{result.etaText}</p>
          </div>
        </div>
      )}

      <p className="mt-3 text-xs text-cinnamon-400">
        Dispatched within 24–48 hrs &bull; Free shipping on orders above Rs. 999
      </p>
    </div>
  );
}
