import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mbàmbulaan — Plateforme",
  robots: { index: false, follow: false }
};

export default function EspaceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
