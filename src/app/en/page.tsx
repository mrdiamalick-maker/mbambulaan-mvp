import type { Metadata } from "next";
import { LaunchPage } from "@/components/launch/LaunchPage";

// English home page. Same page as "/", with the English texts
// (src/components/launch/content-en.ts). The platform spaces stay in French.
export const metadata: Metadata = {
  title: "Mbàmbulaan — From the landing site to the decision",
  description:
    "Mbàmbulaan, a development programme for artisanal fishing and the maritime economy in Senegal: signals from every landing site, followed through to the result, for the State and its partners.",
  alternates: { canonical: "/en", languages: { fr: "/", en: "/en" } }
};

export default function HomePageEn() {
  return <LaunchPage lang="en" />;
}
