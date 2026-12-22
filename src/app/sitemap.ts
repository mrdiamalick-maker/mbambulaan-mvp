import type { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mbambulaan-mvp.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/en`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/mbambulaan`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/questions`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/mentions-legales`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${baseUrl}/confidentialite`, changeFrequency: "yearly", priority: 0.1 }
  ];
}
