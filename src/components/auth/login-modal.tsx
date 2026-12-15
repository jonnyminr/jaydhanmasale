"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { getSession, signIn, useSession } from "next-auth/react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Phone,
  UserPlus,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { useAuthModal } from "@/components/auth/auth-context";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function isSafeInternalPath(path: string | null): path is string {
  if (!path) return false;
  return path.startsWith("/") && !path.startsWith("//");
}

type ModalTab = "login" | "register";

export function LoginModal() {
  const router = useRouter();
  const { update } = useSession();
  const { isOpen, callbackUrl, fromRedirect, closeModal } = useAuthModal();

  const [tab, setTab] = React.useState<ModalTab>("login");

  // Phone OTP login state
  const [phone, setPhone] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [devOtpHint, setDevOtpHint] = React.useState<string | null>(null);

  // New user registration state (Name, Phone, Password, Confirm Password — no username)
  const [regName, setRegName] = React.useState("");
  const [regPhone, setRegPhone] = React.useState("");
  const [regPassword, setRegPassword] = React.useState("");
  const [regConfirmPassword, setRegConfirmPassword] = React.useState("");
  const [showRegPassword, setShowRegPassword] = React.useState(false);

  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const modalRef = React.useRef<HTMLDivElement>(null);
  const phoneInputRef = React.useRef<HTMLInputElement>(null);
  const otpInputRef = React.useRef<HTMLInputElement>(null);
  const nameInputRef = React.useRef<HTMLInputElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setError(null);
      const timer = window.setTimeout(() => {
        if (tab === "login") {
          if (otpSent) {
            otpInputRef.current?.focus();
          } else {
            phoneInputRef.current?.focus();
          }
        } else {
          nameInputRef.current?.focus();
        }
      }, 20);
      return () => window.clearTimeout(timer);
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus?.();
      previousFocusRef.current = null;
      setTab("login");
      setOtpSent(false);
      setOtp("");
      setDevOtpHint(null);
    }
  }, [isOpen, tab, otpSent]);

  React.useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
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
  }, [isOpen, closeModal]);

  function switchTab(nextTab: ModalTab) {
    setError(null);
    setTab(nextTab);
  }

  async function completePostLoginRedirect() {
    await update();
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
    setPhone("");
    setOtp("");
    setOtpSent(false);
    setDevOtpHint(null);
    setRegName("");
    setRegPhone("");
    setRegPassword("");
    setRegConfirmPassword("");
    router.push(destination);
    router.refresh();
  }

  async function handleSendOtp(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setError(null);

    const cleanedPhone = phone.trim();
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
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
        setError(data?.error || "Could not send OTP.");
        setIsSubmitting(false);
        return;
      }

      setOtpSent(true);
      setOtp("");
      setDevOtpHint(data?.devOtp ?? null);
      toast.success(`OTP sent to +91 ${cleanedPhone}`);
    } catch {
      setError("Unable to send OTP right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signIn("credentials", {
        phone: phone.trim(),
        otp: otp.trim(),
        redirect: false,
      });

      if (!result || result.error) {
        if (result?.code === "rate_limited") {
          setError(
            "Too many failed attempts. Please wait 15 minutes before trying again."
          );
        } else {
          setError("Invalid or expired OTP. Please check and try again.");
        }
        setIsSubmitting(false);
        return;
      }

      await completePostLoginRedirect();
    } catch {
      setError("Unable to verify OTP right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanedPhone = regPhone.trim();
    if (regName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (regPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          phone: cleanedPhone,
          password: regPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || "Could not create your account.");
        setIsSubmitting(false);
        return;
      }

      const signInRes = await signIn("credentials", {
        phone: cleanedPhone,
        password: regPassword,
        redirect: false,
      });

      if (!signInRes || signInRes.error) {
        toast.success("Account created! Please log in with OTP.");
        setPhone(cleanedPhone);
        switchTab("login");
        setIsSubmitting(false);
        return;
      }

      toast.success(`Welcome to Jaydhan Masale, ${regName.trim()}!`);
      await completePostLoginRedirect();
    } catch {
      setError("Unable to create account right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          data-auth-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
          aria-describedby="login-modal-description"
        >
          {/* Blurred backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeModal}
            className="fixed inset-0 bg-cinnamon-900/55 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Modal panel */}
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 my-auto w-full max-w-md overflow-hidden rounded-2xl border border-sand-300 bg-cream-50 p-6 shadow-warm-lg sm:p-8"
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close authentication modal"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl text-cinnamon-400 transition-colors hover:bg-sand-100 hover:text-cinnamon-700"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-5">
              <BrandLogo />

              {/* Mode switcher */}
              <div
                role="tablist"
                aria-label="Account mode"
                className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-sand-300 bg-sand-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "login"}
                  onClick={() => switchTab("login")}
                  className={cn(
                    "rounded-lg py-2 text-sm font-semibold transition-all",
                    tab === "login"
                      ? "bg-cream-50 text-cinnamon-700 shadow-sm"
                      : "text-cinnamon-500 hover:text-cinnamon-700"
                  )}
                >
                  Log in with OTP
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "register"}
                  onClick={() => switchTab("register")}
                  className={cn(
                    "rounded-lg py-2 text-sm font-semibold transition-all",
                    tab === "register"
                      ? "bg-cream-50 text-cinnamon-700 shadow-sm"
                      : "text-cinnamon-500 hover:text-cinnamon-700"
                  )}
                >
                  New customer
                </button>
              </div>

              <h2
                id="login-modal-title"
                className="mt-4 font-serif text-2xl font-bold text-cinnamon-700"
              >
                {tab === "login"
                  ? "Sign in with Mobile OTP"
                  : "Create Your Customer Account"}
              </h2>
              <p
                id="login-modal-description"
                className="mt-1 text-sm leading-relaxed text-cinnamon-500"
              >
                {tab === "login"
                  ? "Enter your 10-digit Indian mobile number to receive a one-time verification code."
                  : "New here? Create your account to shop fresh masale and save India Post addresses."}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-chili-200 bg-chili-50 px-3.5 py-3 text-sm text-chili-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-chili-500" />
                <span>{error}</span>
              </div>
            )}

            {tab === "login" ? (
              !otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="login-phone"
                      className="mb-1.5 block text-sm font-medium text-cinnamon-700"
                    >
                      Mobile Number
                    </label>
                    <div className="relative flex items-center">
                      <span className="inline-flex h-11 items-center gap-1 rounded-l-xl border border-r-0 border-input bg-sand-100 px-3 text-sm font-semibold text-cinnamon-600">
                        <Phone className="h-3.5 w-3.5 text-chili-500" />
                        +91
                      </span>
                      <Input
                        ref={phoneInputRef}
                        id="login-phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        autoComplete="tel-national"
                        value={phone}
                        onChange={(e) =>
                          setPhone(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="9820012345"
                        disabled={isSubmitting}
                        className="rounded-l-none"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="mt-2 w-full"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending OTP...
                      </>
                    ) : (
                      "Send OTP"
                    )}
                  </Button>

                  <p className="text-center text-xs text-cinnamon-500">
                    New customer?{" "}
                    <button
                      type="button"
                      onClick={() => switchTab("register")}
                      className="font-semibold text-chili-500 hover:underline"
                    >
                      Create a free account
                    </button>
                  </p>
                </form>
              ) : (
                <form
                  onSubmit={handleVerifyOtpSubmit}
                  className="space-y-4"
                  noValidate
                >
                  <div className="flex items-center justify-between rounded-xl border border-sand-300 bg-sand-100 px-3.5 py-2.5 text-xs text-cinnamon-600">
                    <span>
                      OTP sent to <strong>+91 {phone}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtp("");
                        setDevOtpHint(null);
                        setError(null);
                      }}
                      className="font-semibold text-chili-500 hover:underline"
                    >
                      Change
                    </button>
                  </div>

                  {devOtpHint && (
                    <div className="rounded-xl border border-turmeric-300 bg-turmeric-50 px-3.5 py-2.5 text-xs text-cinnamon-700">
                      <span className="font-semibold">Test Mode OTP:</span>{" "}
                      <code className="rounded bg-cream-50 px-1.5 py-0.5 font-mono text-sm font-bold text-chili-600">
                        {devOtpHint}
                      </code>{" "}
                      <span className="text-cinnamon-500">
                        (shown because no live SMS provider is configured)
                      </span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="login-otp"
                      className="mb-1.5 block text-sm font-medium text-cinnamon-700"
                    >
                      6-Digit OTP
                    </label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cinnamon-400" />
                      <Input
                        ref={otpInputRef}
                        id="login-otp"
                        name="otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        autoComplete="one-time-code"
                        value={otp}
                        onChange={(e) =>
                          setOtp(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="Enter 6-digit OTP"
                        disabled={isSubmitting}
                        className="pl-10 tracking-[0.25em] font-semibold"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify & Log in"
                    )}
                  </Button>

                  <div className="flex items-center justify-between text-xs text-cinnamon-500">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleSendOtp()}
                      className="font-semibold text-chili-500 hover:underline disabled:opacity-50"
                    >
                      Resend OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab("register")}
                      className="hover:underline"
                    >
                      Create account
                    </button>
                  </div>
                </form>
              )
            ) : (
              <form
                onSubmit={handleRegisterSubmit}
                className="space-y-3.5"
                noValidate
              >
                <div>
                  <label
                    htmlFor="reg-name"
                    className="mb-1 block text-sm font-medium text-cinnamon-700"
                  >
                    Full Name
                  </label>
                  <Input
                    ref={nameInputRef}
                    id="reg-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Priya Deshmukh"
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-phone"
                    className="mb-1 block text-sm font-medium text-cinnamon-700"
                  >
                    Mobile Number
                  </label>
                  <div className="relative flex items-center">
                    <span className="inline-flex h-11 items-center gap-1 rounded-l-xl border border-r-0 border-input bg-sand-100 px-3 text-sm font-semibold text-cinnamon-600">
                      +91
                    </span>
                    <Input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      autoComplete="tel-national"
                      value={regPhone}
                      onChange={(e) =>
                        setRegPhone(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="9820012345"
                      disabled={isSubmitting}
                      className="rounded-l-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-1 block text-sm font-medium text-cinnamon-700"
                  >
                    Password{" "}
                    <span className="text-xs font-normal text-cinnamon-400">
                      (min 8 characters)
                    </span>
                  </label>
                  <div className="relative">
                    <Input
                      id="reg-password"
                      name="password"
                      type={showRegPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create a strong password"
                      disabled={isSubmitting}
                      className="pr-11"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={
                        showRegPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-cinnamon-400 transition-colors hover:bg-sand-100 hover:text-cinnamon-700"
                    >
                      {showRegPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm-password"
                    className="mb-1 block text-sm font-medium text-cinnamon-700"
                  >
                    Confirm Password
                  </label>
                  <Input
                    id="reg-confirm-password"
                    name="confirmPassword"
                    type={showRegPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="mt-1 w-full"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      Create Account &amp; Enter Store
                    </>
                  )}
                </Button>

                <p className="text-center text-xs text-cinnamon-500">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchTab("login")}
                    className="font-semibold text-chili-500 hover:underline"
                  >
                    Log in with OTP
                  </button>
                </p>
              </form>
            )}

            <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-sand-200 pt-4 text-xs text-cinnamon-400">
              <Lock className="h-3.5 w-3.5 text-cardamom-500" />
              <span>30-day encrypted session &bull; Press Esc to return to page</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
