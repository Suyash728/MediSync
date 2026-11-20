import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ensures NEXT_PUBLIC_BACKEND_URL is always defined at build time.
  // Falls back to http://localhost:8000 for local dev when the env var is unset.
  // In production (Vercel), set NEXT_PUBLIC_BACKEND_URL to your Railway URL.
  env: {
    NEXT_PUBLIC_BACKEND_URL:
      process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000",
  },

  // Security headers.
  //   X-Frame-Options / nosniff — no other site may frame our pages
  //   (clickjacking), and browsers must not guess content types.
  //   Share-link pages carry the secret token in the URL, so they also send
  //   no Referer (the token can't leak to any link the clinician follows) and
  //   ask search engines not to index them.
  async headers() {
    const shareLinkHeaders = [
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ];
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      { source: "/clinician/shared/:token*", headers: shareLinkHeaders },
      { source: "/shared/:token*", headers: shareLinkHeaders },
    ];
  },
};

export default withNextIntl(nextConfig);
