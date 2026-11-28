"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export const DEFAULT_BALAJI_IMAGE = "/images/sri-balaji-devotional.jpg";

interface BalajiBrandingProps {
  shopName?: string;
  tagline?: string;
  imageUrl?: string | null;
  variant?: "header" | "hero" | "admin-login" | "admin-sidebar" | "footer";
  className?: string;
  darkText?: boolean;
}

/**
 * Reusable devotional branding component for Sri Balaji Kirana.
 * Displays Lord Sri Venkateswara (Balaji) respectfully in proper aspect ratio
 * with a subtle golden decorative frame across both customer and admin interfaces.
 */
export function BalajiBranding({
  shopName = "Sri Balaji Kirana",
  tagline = "Your Trusted Neighbourhood Grocery Store",
  imageUrl,
  variant = "header",
  className,
  darkText = true,
}: BalajiBrandingProps) {
  const resolvedImage =
    imageUrl && imageUrl.trim().length > 0 ? imageUrl : DEFAULT_BALAJI_IMAGE;

  if (variant === "hero") {
    return (
      <div
        className={cn(
          "inline-flex flex-col items-center gap-3 rounded-2xl border-2 border-[#d4a017]/60 bg-gradient-to-b from-[#fffdf7] to-[#f5edd6] p-4 shadow-md",
          className
        )}
      >
        <div className="relative h-44 w-32 sm:h-52 sm:w-36 overflow-hidden rounded-xl border border-[#d4a017]/50 bg-[#faf6ec] p-1 shadow-inner">
          <Image
            src={resolvedImage}
            alt="Lord Sri Venkateswara (Sri Balaji)"
            fill
            sizes="160px"
            className="object-contain"
            priority
          />
        </div>
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#926c0c]">
            Om Namo Venkatesaya
          </p>
          <p className="font-serif text-lg font-bold tracking-wide text-[#14452f]">
            {shopName.toUpperCase()}
          </p>
        </div>
      </div>
    );
  }

  if (variant === "admin-login") {
    return (
      <div className={cn("flex flex-col items-center text-center gap-3", className)}>
        <div className="relative h-36 w-28 overflow-hidden rounded-xl border-2 border-[#d4a017]/70 bg-[#faf6ec] p-1.5 shadow-md ring-4 ring-[#d4a017]/15">
          <Image
            src={resolvedImage}
            alt="Lord Sri Venkateswara (Sri Balaji)"
            fill
            sizes="120px"
            className="object-contain"
            priority
          />
        </div>
        <div>
          <span className="inline-block rounded-full bg-[#fef3c7] px-3 py-0.5 text-[11px] font-semibold tracking-wider text-[#92400e] border border-[#d4a017]/40">
            OWNER PORTAL
          </span>
          <h1 className="mt-1.5 font-serif text-2xl font-bold tracking-wide text-[#14452f]">
            {shopName.toUpperCase()}
          </h1>
          <p className="text-xs text-[#5c635e] mt-0.5">{tagline}</p>
        </div>
      </div>
    );
  }

  if (variant === "admin-sidebar") {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-[#d4a017]/70 bg-[#faf6ec] p-0.5 shadow-sm">
          <Image
            src={resolvedImage}
            alt="Lord Sri Venkateswara (Sri Balaji)"
            fill
            sizes="48px"
            className="object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate font-serif text-sm font-bold tracking-wide text-[#faf6ec]">
            {shopName.toUpperCase()}
          </p>
          <p className="truncate text-[11px] text-[#e5c158]">
            Store Admin Panel
          </p>
        </div>
      </div>
    );
  }

  const isFooter = variant === "footer";

  return (
    <div className={cn("flex items-center gap-2.5 sm:gap-3", className)}>
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-xl border-2 border-[#d4a017]/75 bg-[#fbf7ee] p-0.5 shadow-sm ring-2 ring-[#d4a017]/20",
          isFooter ? "h-14 w-11" : "h-12 w-10 sm:h-14 sm:w-11"
        )}
      >
        <Image
          src={resolvedImage}
          alt="Lord Sri Venkateswara (Sri Balaji)"
          fill
          sizes="56px"
          className="object-contain"
          priority={variant === "header"}
        />
      </div>
      <div className="min-w-0">
        <span
          className={cn(
            "block truncate font-serif text-base sm:text-lg font-bold tracking-wide leading-tight",
            darkText ? "text-[#14452f]" : "text-[#faf6ec]"
          )}
        >
          {shopName.toUpperCase()}
        </span>
        <span
          className={cn(
            "block truncate text-[11px] sm:text-xs font-medium",
            darkText ? "text-[#6b5a2b]" : "text-[#e5c158]"
          )}
        >
          {tagline}
        </span>
      </div>
    </div>
  );
}
