"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession, signIn, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Phone,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useAuthModal } from "@/components/auth/auth-context";
import { OtpDigitInput } from "@/components/auth/otp-digit-input";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function isSafeInternalPath(path: string | null): path is string {
  if (!path) return false;
  return path.startsWith("/") && !path.startsWith("//");
}

type ModalScreen = "phone" | "otp" | "name";

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.86z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3c-1.07.72-2.45 1.16-4.06 1.16-3.12 0-5.77-2.11-6.72-4.96H1.28v3.09A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.19 7.19 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.09C6.23 6.86 8.88 4.75 12 4.75z"
      />
    </svg>
  );
}

export function LoginModal() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("auth");
  const { update } = useSession();
  const { isOpen, callbackUrl, fromRedirect, closeModal } = useAuthModal();

  const [screen, setScreen] = React.useState<ModalScreen>("phone");
  const [phone, setPhone] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [resendSeconds, setResendSeconds] = React.useState(0);
  const [fullName, setFullName] = React.useState("");

  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);

  const modalRef = React.useRef<HTMLDivElement>(null);
  const phoneInputRef = React.useRef<HTMLInputElement>(null);
  const nameInputRef = React.useRef<HTMLInputElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);
  const verifyingOtpRef = React.useRef(false);

  React.useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setResendSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  React.useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setError(null);
      const timer = window.setTimeout(() => {
        if (screen === "phone") {
          phoneInputRef.current?.focus();
        } else if (screen === "name") {
          nameInputRef.current?.focus();
        }
      }, 25);
      return () => window.clearTimeout(timer);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus?.();
      previousFocusRef.current = null;
      setScreen("phone");
      setPhone("");
      setOtp("");
      setResendSeconds(0);
      setFullName("");
      setIsGoogleLoading(false);
    }
  }, [isOpen, screen]);

  React.useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (isSubmitting || isGoogleLoading) return;
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, isGoogleLoading, closeModal]);

  const finishAndRedirect = React.useCallback(async () => {
    const session = await getSession();
    const role = session?.user?.role;

    let destination = role === "ADMIN" ? "/admin" : "/shop";

    if (isSafeInternalPath(callbackUrl) && callbackUrl !== "/") {
      if (fromRedirect) {
        destination = callbackUrl;
      } else if (role !== "ADMIN" && !callbackUrl.startsWith("/admin")) {
        destination = callbackUrl;
      }
    }

    closeModal();
    setScreen("phone");
    setPhone("");
    setOtp("");
    setFullName("");
    setResendSeconds(0);
    router.push(destination);
    router.refresh();
  }, [callbackUrl, fromRedirect, closeModal, router]);

  async function requestOtp(isResend = false) {
    setError(null);
    const cleanedPhone = phone.trim();
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setError(t("errors.invalidPhone"));
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanedPhone }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (typeof data?.retryAfterSeconds === "number" && data.retryAfterSeconds <= 60) {
          setResendSeconds(data.retryAfterSeconds);
        }
        setError(data?.error || t("errors.otpSendFailed"));
        return;
      }

      setScreen("otp");
      setOtp("");
      setResendSeconds(
        typeof data?.resendInSeconds === "number" ? data.resendInSeconds : 30
      );
      if (isResend) {
        toast.success(t("otpSentToast", { phone: cleanedPhone }));
      }
    } catch {
      setError(t("errors.networkError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handlePhoneSubmit(e: React.FormEvent) {
    e.preventDefault();
    void requestOtp(false);
  }

  const submitOtpCode = React.useCallback(
    async (codeToVerify: string) => {
      if (verifyingOtpRef.current) return;
      setError(null);

      const cleanOtp = codeToVerify.trim();
      if (!/^\d{6}$/.test(cleanOtp)) {
        setError(t("errors.invalidOtp"));
        return;
      }

      verifyingOtpRef.current = true;
      setIsSubmitting(true);
      try {
        const result = await signIn("phone-otp", {
          phone: phone.trim(),
          otp: cleanOtp,
          redirect: false,
        });

        if (!result || result.error) {
          if (result?.code === "rate_limited") {
            setError(t("errors.rateLimited"));
          } else {
            setError(t("errors.invalidCredentials"));
          }
          return;
        }

        await update();
        const session = await getSession();
        const existingName = session?.user?.name?.trim() ?? "";

        if (existingName.length < 2) {
          setScreen("name");
          return;
        }

        toast.success(t("welcomeUserToast", { name: existingName }));
        await finishAndRedirect();
      } catch {
        setError(t("errors.networkError"));
      } finally {
        verifyingOtpRef.current = false;
        setIsSubmitting(false);
      }
    },
    [phone, t, update, finishAndRedirect]
  );

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanedName = fullName.trim();
    if (cleanedName.length < 2) {
      setError(t("errors.nameTooShort"));
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanedName,
          locale,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || t("errors.networkError"));
        return;
      }

      await update();
      toast.success(t("welcomeUserToast", { name: cleanedName }));
      await finishAndRedirect();
    } catch {
      setError(t("errors.networkError"));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleContinue() {
    setError(null);
    setIsGoogleLoading(true);
    const targetUrl =
      isSafeInternalPath(callbackUrl) && callbackUrl !== "/"
        ? callbackUrl
        : "/shop";
    await signIn("google", { callbackUrl: targetUrl });
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-cinnamon-900/55 p-4 backdrop-blur-md"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !isSubmitting &&
              !isGoogleLoading &&
              screen !== "name"
            ) {
              closeModal();
            }
          }}
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-sand-300 bg-cream-100 p-6 shadow-warm-lg sm:p-8"
          >
            {/* Header row: Language Switcher + Close */}
            <div className="mb-4 flex items-center justify-between gap-2">
              <LanguageSwitcher compact />
              {screen !== "name" && (
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label={t("closeLabel")}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-cinnamon-500 transition-colors hover:bg-sand-200 hover:text-cinnamon-700"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Brand Logo + Screen Heading */}
            <div className="flex flex-col items-center text-center">
              <BrandLogo size="sm" />
              <h2
                id="auth-modal-title"
                className="mt-4 font-serif text-2xl font-bold text-cinnamon-700"
              >
                {screen === "phone"
                  ? t("unifiedTitle")
                  : screen === "otp"
                    ? t("otpScreenTitle")
                    : t("namePromptTitle")}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-cinnamon-500">
                {screen === "phone"
                  ? t("unifiedSubtitle")
                  : screen === "otp"
                    ? t("otpSentTo", { phone })
                    : t("namePromptDesc")}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-chili-200 bg-chili-50 px-3.5 py-2.5 text-xs font-medium text-chili-600"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* SCREEN 1: Google + Mobile +91 + Send OTP */}
            {screen === "phone" && (
              <div className="mt-5 space-y-4">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={isGoogleLoading || isSubmitting}
                  onClick={handleGoogleContinue}
                  className="w-full border-sand-300 bg-cream-50 font-semibold text-cinnamon-700 hover:bg-sand-100"
                >
                  {isGoogleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <GoogleGlyph />
                  )}
                  {t("continueGoogle")}
                </Button>

                <div className="relative flex items-center py-1">
                  <div className="flex-1 border-t border-sand-300" />
                  <span className="px-3 text-xs font-medium uppercase tracking-wider text-cinnamon-400">
                    {t("orDivider")}
                  </span>
                  <div className="flex-1 border-t border-sand-300" />
                </div>

                <form onSubmit={handlePhoneSubmit} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="login-phone"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinnamon-600"
                    >
                      {t("phoneLabel")}
                    </label>
                    <div className="relative flex items-center">
                      <span className="pointer-events-none absolute left-3 inline-flex items-center gap-1 border-r border-sand-300 pr-2 text-xs font-bold text-cinnamon-700">
                        <Phone className="h-3.5 w-3.5 text-cinnamon-500" />
                        +91
                      </span>
                      <Input
                        ref={phoneInputRef}
                        id="login-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={10}
                        placeholder={t("phonePlaceholder")}
                        value={phone}
                        onChange={(e) =>
                          setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                        }
                        className="pl-[4.5rem]"
                        disabled={isSubmitting || isGoogleLoading}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={isSubmitting || isGoogleLoading}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t("sendingOtp")}
                      </>
                    ) : (
                      <>
                        {t("sendOtp")}
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>

                <p className="text-center text-[11px] leading-relaxed text-cinnamon-500">
                  {t("termsPrefix")}{" "}
                  <Link
                    href="/policies/terms"
                    onClick={closeModal}
                    className="font-semibold text-chili-600 underline underline-offset-2 hover:text-chili-700"
                  >
                    {t("termsLink")}
                  </Link>{" "}
                  {t("andWord")}{" "}
                  <Link
                    href="/policies/privacy"
                    onClick={closeModal}
                    className="font-semibold text-chili-600 underline underline-offset-2 hover:text-chili-700"
                  >
                    {t("privacyLink")}
                  </Link>
                  .
                </p>
              </div>
            )}

            {/* SCREEN 2: 6 Single-Digit OTP Boxes */}
            {screen === "otp" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitOtpCode(otp);
                }}
                className="mt-6 space-y-5"
                noValidate
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-cinnamon-600">
                      {t("otpLabel")}
                    </span>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        setError(null);
                        setOtp("");
                        setScreen("phone");
                      }}
                      className="text-xs font-semibold text-chili-600 hover:underline"
                    >
                      {t("changeNumber")}
                    </button>
                  </div>

                  <OtpDigitInput
                    value={otp}
                    onChange={(next) => {
                      if (error) setError(null);
                      setOtp(next);
                    }}
                    onComplete={(full) => {
                      void submitOtpCode(full);
                    }}
                    disabled={isSubmitting}
                    hasError={Boolean(error)}
                    ariaLabelPrefix={t("otpDigitPrefix")}
                  />

                  <div className="mt-3 flex items-center justify-end text-xs">
                    {resendSeconds > 0 ? (
                      <span className="font-medium text-cinnamon-400">
                        {t("resendIn", { seconds: resendSeconds })}
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => void requestOtp(true)}
                        className="font-semibold text-chili-600 hover:underline"
                      >
                        {t("resendOtp")}
                      </button>
                    )}
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={isSubmitting || otp.length < 6}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t("loggingIn")}
                    </>
                  ) : (
                    t("loginBtn")
                  )}
                </Button>
              </form>
            )}

            {/* SCREEN 3: New User Name Prompt */}
            {screen === "name" && (
              <form onSubmit={handleSaveName} className="mt-6 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="login-new-name"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-cinnamon-600"
                  >
                    {t("nameLabel")}
                  </label>
                  <div className="relative flex items-center">
                    <UserIcon className="pointer-events-none absolute left-3 h-4 w-4 text-cinnamon-400" />
                    <Input
                      ref={nameInputRef}
                      id="login-new-name"
                      type="text"
                      autoComplete="name"
                      maxLength={80}
                      placeholder={t("namePlaceholder")}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="pl-9"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t("savingName")}
                    </>
                  ) : (
                    <>
                      {t("continueBtn")}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            )}

            <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-sand-200 pt-4 text-center text-[11px] text-cinnamon-400">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-turmeric-600" />
              <span>{t("sessionFooterNote")}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
