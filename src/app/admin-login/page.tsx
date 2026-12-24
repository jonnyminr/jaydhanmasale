"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2, Lock, ShieldCheck, User } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackParam = searchParams.get("callbackUrl");
  const targetUrl =
    callbackParam && callbackParam.startsWith("/admin")
      ? callbackParam
      : "/admin";

  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setError("Enter both username and password.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn("admin-credentials", {
        username: cleanUser,
        password,
        redirect: false,
      });

      if (result?.error) {
        if (result.code === "rate_limited") {
          setError(
            "Too many failed attempts. Please wait 15 minutes before trying again."
          );
        } else {
          setError("Incorrect username or password.");
        }
        return;
      }

      router.push(targetUrl);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-100 p-4">
      <div className="w-full max-w-md rounded-3xl border border-sand-300 bg-card p-6 shadow-warm sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link href="/" className="mb-3">
            <BrandLogo showTagline />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-turmeric-100 px-3 py-1 text-xs font-semibold text-cinnamon-700">
            <ShieldCheck className="h-3.5 w-3.5 text-chili-500" />
            Store Administration
          </span>
          <h1 className="mt-3 font-serif text-2xl font-bold text-cinnamon-700">
            Admin Sign In
          </h1>
          <p className="mt-1 text-xs text-cinnamon-500">
            Sign in with your administrator username and password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-chili-300 bg-chili-50 px-3.5 py-2.5 text-xs font-medium text-chili-700"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-username"
              className="mb-1.5 block text-xs font-semibold text-cinnamon-700"
            >
              Username
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cinnamon-400" />
              <Input
                id="admin-username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="pl-9"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold text-cinnamon-700"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cinnamon-400" />
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-9 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-cinnamon-400 hover:text-cinnamon-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" disabled={submitting} className="w-full" size="lg">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Log in to Admin
          </Button>
        </form>

        <div className="mt-6 border-t border-sand-200 pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-cinnamon-500 hover:text-chili-500"
          >
            Back to Jaydhan Masale storefront
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-cream-100">
          <Loader2 className="h-6 w-6 animate-spin text-chili-500" />
        </div>
      }
    >
      <AdminLoginForm />
    </React.Suspense>
  );
}
