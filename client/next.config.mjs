const apiOrigin = process.env.API_URL || (process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : '');

const nextConfig = {
  async rewrites() {
    if (!apiOrigin) return [];
    return [{ source: '/api/:path*', destination: `${apiOrigin}/api/:path*` }];
  }
};

export default nextConfig;
