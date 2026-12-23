import '@fontsource-variable/montserrat';
import '@fontsource-variable/inter';
import './globals.css';
export const metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : 'http://localhost:3000'),
  title: { default: 'Proxima Digital | Sites web, applications, design et réseaux sociaux', template: '%s | Proxima Digital' },
  description: 'Agence digitale : sites web, applications mobiles, graphic design, community management et publicité. Décrivez votre projet et recevez votre devis sur WhatsApp.',
  openGraph: { type: 'website', locale: 'fr_FR', siteName: 'Proxima Digital', images: ['/img/ea9c459bbf.jpg'] },
};
export const viewport = { themeColor: '#0B1226' };
export default ({ children }) => <html lang="fr"><body>{children}</body></html>;
