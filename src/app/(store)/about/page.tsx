import React from "react";
import type { Metadata } from "next";
import { AboutPageClient } from "@/components/store/AboutPageClient";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Sri Balaji Kirana — our neighbourhood grocery heritage, quality promise, and direct WhatsApp service.",
};

export default function AboutPage() {
  return <AboutPageClient />;
}
