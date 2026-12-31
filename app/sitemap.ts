import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/play", "/practice", "/archive", "/privacy"].map(path => ({ url: SITE_URL + path }));
}
