import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  transpilePackages: [
    "globe.gl",
    "three",
    "three-globe",
    "three-render-objects",
  ],
  turbopack: {
    resolveAlias: {
      "tw-animate-css": path.join(
        process.cwd(),
        "node_modules/tw-animate-css/dist/tw-animate.css",
      ),
    },
  },
  async rewrites() {
    return [
      { source: "/admin", destination: "/admin/index.html" },
      // Internal tool: unlisted (not in nav or sitemap) and noindex.
      { source: "/email-signature", destination: "/tools/email-signature.html" },
    ];
  },
  async headers() {
    return [
      {
        source: "/tools/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/email-signature",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    return [
      // The /apply form does not persist submissions yet; send visitors to the
      // contact form, which saves leads to SharePoint. Temporary (302).
      {
        source: "/apply",
        destination: "/contact?src=apply",
        permanent: false,
      },
      {
        source: "/blogs",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/blogs/:slug",
        destination: "/blog/:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;