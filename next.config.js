/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: false,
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
