import type { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mbambulaan.sn";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/en`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/mbambulaan`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/pour-vous`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${baseUrl}/soutenir`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/quais`, changeFrequency: "monthly", priority: 0.9 },
    ...["saint-louis", "kayar", "yoff", "joal-fadiouth"].map((slug) => ({ url: `${baseUrl}/quais/${slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${baseUrl}/filiere`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/videos`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/suivi`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/questions`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/mentions-legales`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${baseUrl}/confidentialite`, changeFrequency: "yearly", priority: 0.1 }
  ];
}
