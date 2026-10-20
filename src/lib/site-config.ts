const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const publicOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();

function getSiteUrl(): string | undefined {
  if (!publicOrigin) {
    return undefined;
  }

  const message = "NEXT_PUBLIC_SITE_URLにはパスを含まないhttp(s)の公開オリジンを指定してください。";
  let origin: URL;
  try {
    origin = new URL(publicOrigin);
  } catch {
    throw new Error(message);
  }

  if (
    !["http:", "https:"].includes(origin.protocol) ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash ||
    origin.username ||
    origin.password
  ) {
    throw new Error(message);
  }

  return new URL(`${basePath}/`, origin).href;
}

export const siteConfig = {
  name: "Next.js App",
  description: "",
  basePath,
  url: getSiteUrl(),
} as const;
