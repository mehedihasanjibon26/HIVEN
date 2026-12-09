const nextConfig = {
  output: "export",
  basePath: process.env.GITHUB_PAGES === "true" ? "/HIVEN" : "",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
