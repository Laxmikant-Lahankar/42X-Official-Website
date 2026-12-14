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
      // Scroll-through SAP tutorials: static pages, see public/learn/.
      {
        source: "/learn/sap-ewm-warehouse",
        destination: "/learn/sap-ewm-warehouse/index.html",
      },
      {
        source: "/learn/sap-fico-company",
        destination: "/learn/sap-fico-company/index.html",
      },
    ];
  },
  async redirects() {
    return [
      // The old /apply form was retired; its leads now go through /contact.
      {
        source: "/apply",
        destination: "/contact?src=apply",
        permanent: true,
      },
      // The Pune guide became a dedicated course page (SEO audit, Dec 2026).
      {
        source: "/blog/sap-classes-in-pune",
        destination: "/sap-course-in-pune",
        permanent: true,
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