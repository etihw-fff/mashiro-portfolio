import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // 空文字はURL直下。例: NEXT_PUBLIC_BASE_PATH=/example/site（先頭/あり・末尾/なし）。
  // basePathはビルド時に確定するため、変更後は再ビルドしてください。
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",

  images: {
    unoptimized: true,
  },

  typedRoutes: true,
  poweredByHeader: false,

  allowedDevOrigins: ["192.168.0.13"],
};

export default nextConfig;
