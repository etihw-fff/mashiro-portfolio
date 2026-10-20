import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-static";

// サブパス配信では、ドメイン直下のrobots.txtへの反映を配信側で行ってください。
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(siteConfig.url ? { sitemap: new URL("sitemap.xml", siteConfig.url).href } : {}),
  };
}
