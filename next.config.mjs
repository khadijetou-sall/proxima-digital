/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Anciennes pages, devenues des parties de la page Services
  async redirects() { return [{ source: '/audit', destination: '/services#audit', permanent: true }, { source: '/votre-idee', destination: '/services#idee', permanent: true }]; },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ] }, { source: '/:zone(admin|suivi|client)/:path*', headers: [
      { key: 'X-Frame-Options', value: 'DENY' }, { key: 'Cache-Control', value: 'private, no-store' }, { key: 'Referrer-Policy', value: 'same-origin' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
    ] }];
  },
};
export default nextConfig;
