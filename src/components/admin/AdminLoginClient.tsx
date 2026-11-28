"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Lock, ShieldAlert } from "lucide-react";
import { BalajiBranding } from "@/components/brand/BalajiBranding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginAdminAction } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import type { StoreSettings } from "@/types/database";

interface AdminLoginClientProps {
  settings: StoreSettings;
  isConfigured: boolean;
  initialError?: string;
  nextPath: string;
}

export function AdminLoginClient({
  settings,
  isConfigured,
  initialError,
  nextPath,
}: AdminLoginClientProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(() => {
    if (initialError === "unauthorized") {
      return "This account does not have owner/admin permission.";
    }
    if (initialError === "config") {
      return "Supabase environment variables are not configured yet.";
    }
    return null;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isConfigured) {
      setErrorMessage("Please configure Supabase credentials in .env.local first.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setErrorMessage("Supabase client unavailable.");
      return;
    }

    setLoading(true);
    try {
      // 1. Try server-side action to set auth cookie properly for SSR
      const formData = new FormData();
      formData.append("email", email.trim());
      formData.append("password", password);
      formData.append("next", nextPath);

      const serverRes = await loginAdminAction(formData);
      if (!serverRes.ok) {
        setErrorMessage(serverRes.error || "Invalid email or password.");
        return;
      }

      // 2. Also authenticate browser client if available for client state
      if (supabase) {
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
      }

      toast.success(`Welcome back to ${settings.shop_name} Admin!`);
      // Use window.location.href to guarantee full cookie sync across proxy/middleware
      window.location.href = serverRes.nextPath || "/admin/dashboard";
    } catch {
      setErrorMessage("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#faf6ec] to-[#f2e8cf] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14452f] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Customer Website
        </Link>

        <div className="rounded-3xl border border-[#d4a017]/50 bg-white p-7 sm:p-8 shadow-xl space-y-6">
          <BalajiBranding
            shopName={settings.shop_name}
            tagline={settings.tagline}
            imageUrl={settings.balaji_image_url || settings.logo_url}
            variant="admin-login"
          />

          {errorMessage && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
              <p>{errorMessage}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="text-xs font-semibold text-[#14452f]"
              >
                Owner Email
              </label>
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@sribalajikirana.in"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-semibold text-[#14452f]"
              >
                Password
              </label>
              <Input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full rounded-xl"
              disabled={loading || !isConfigured}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign In to Dashboard
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-[11px] text-[#5c635e]">
            Protected by Supabase Authentication & Row Level Security. Public
            registration is disabled.
          </p>
        </div>
      </div>
    </div>
  );
}
