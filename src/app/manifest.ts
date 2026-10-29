import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const startUrl = `${siteConfig.basePath}/`;

  return {
    id: startUrl,
    name: siteConfig.name,
    short_name: "mashiro",
    description: siteConfig.description,

    lang: "ja",
    start_url: startUrl,
    scope: startUrl,

    display: "standalone",

    background_color: "#0f0f0f",
    theme_color: "#0f0f0f",

    icons: [
      {
        src: `${siteConfig.basePath}/icons/icon-192.png`,
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: `${siteConfig.basePath}/icons/icon-512.png`,
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
