"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface OtpDigitInputProps {
  value: string;
  onChange: (nextOtp: string) => void;
  onComplete?: (fullOtp: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
  ariaLabelPrefix?: string;
}

const LENGTH = 6;

export function OtpDigitInput({
  value,
  onChange,
  onComplete,
  disabled = false,
  hasError = false,
  autoFocus = true,
  ariaLabelPrefix = "OTP digit",
}: OtpDigitInputProps) {
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const lastCompletedRef = React.useRef<string | null>(null);

  const digits = React.useMemo(() => {
    const clean = value.replace(/\D/g, "").slice(0, LENGTH);
    return Array.from({ length: LENGTH }, (_, idx) => clean[idx] ?? "");
  }, [value]);

  React.useEffect(() => {
    if (autoFocus && !disabled) {
      const timer = window.setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 30);
      return () => window.clearTimeout(timer);
    }
  }, [autoFocus, disabled]);

  const emitChange = React.useCallback(
    (nextDigits: string[]) => {
      const joined = nextDigits.join("");
      onChange(joined);
      if (joined.length === LENGTH && /^\d{6}$/.test(joined)) {
        if (lastCompletedRef.current !== joined) {
          lastCompletedRef.current = joined;
          onComplete?.(joined);
        }
      } else {
        lastCompletedRef.current = null;
      }
    },
    [onChange, onComplete]
  );

  function handleDigitChange(index: number, raw: string) {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      emitChange(next);
      return;
    }

    // Handle autofill or multi-character entry into one box
    if (cleaned.length > 1) {
      const next = [...digits];
      for (let offset = 0; offset < cleaned.length && index + offset < LENGTH; offset++) {
        next[index + offset] = cleaned[offset];
      }
      const nextFocus = Math.min(LENGTH - 1, index + cleaned.length);
      inputRefs.current[nextFocus]?.focus();
      emitChange(next);
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    emitChange(next);
    if (index < LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        emitChange(next);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        emitChange(next);
        inputRefs.current[index - 1]?.focus();
      }
      e.preventDefault();
      return;
    }

    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(index: number, e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();

    const next = [...digits];
    const startIdx = pasted.length >= LENGTH ? 0 : index;
    for (let i = 0; i < pasted.length && startIdx + i < LENGTH; i++) {
      next[startIdx + i] = pasted[i];
    }
    const focusIdx = Math.min(LENGTH - 1, startIdx + pasted.length - 1);
    inputRefs.current[focusIdx]?.focus();
    emitChange(next);
  }

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-2.5">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="\d*"
          maxLength={index === 0 ? LENGTH : 1}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`${ariaLabelPrefix} ${index + 1}`}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleDigitChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          onFocus={(e) => e.currentTarget.select()}
          className={cn(
            "h-12 w-full max-w-[48px] rounded-xl border bg-card text-center font-mono text-lg font-bold text-cinnamon-700 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric-500 disabled:opacity-50",
            hasError
              ? "border-chili-500 bg-chili-50/40"
              : digit
                ? "border-cinnamon-700 bg-cream-50"
                : "border-sand-300"
          )}
        />
      ))}
    </div>
  );
}
