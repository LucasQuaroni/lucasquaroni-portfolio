import type { MetadataRoute } from "next";
import { site } from "@/lib/page";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { es: `${site}/`, en: `${site}/en` };
  return [
    { url: `${site}/`, alternates: { languages } },
    { url: `${site}/en`, alternates: { languages } },
  ];
}