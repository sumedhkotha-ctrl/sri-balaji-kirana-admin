import React from "react";
import type { Metadata } from "next";
import { ContactPageClient } from "@/components/store/ContactPageClient";

export const metadata: Metadata = {
  title: "Contact & Store Location",
  description:
    "Find Sri Balaji Kirana address, opening hours, phone number, and WhatsApp contact details.",
};

export default function ContactPage() {
  return <ContactPageClient />;
}
