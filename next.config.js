/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: false,
  images: {
    // ルアー画像はSupabase Storageの公開URL。Vercelで縮小・圧縮して配信し、Supabaseの送信量を減らす
    minimumCacheTTL: 60 * 60 * 24 * 7,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/lure-images/**"
      }
    ]
  },
  async redirects() {
    return [
      {
        source: "/calendar/2027",
        destination: "/calendar",
        permanent: true
      },
      {
        source: "/:path+/",
        destination: "/:path+",
        permanent: true
      }
    ];
  }
};

module.exports = nextConfig;
