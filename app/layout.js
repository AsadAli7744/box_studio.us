import { GoogleTagManager } from '@next/third-parties/google';
import '../src/index.css';
import Layout from '../src/components/Layout';
import LoadingProviderGate from '../src/components/LoadingProviderGate';
import AnalyticsGate from '../src/components/AnalyticsGate';
import ClientErrorBoundary from '../src/components/ClientErrorBoundary';
import { CatalogProvider } from '../src/context/CatalogContext';
import { RequestProvider } from '../src/context/RequestContext';
import { getPublicCatalog } from '../src/server/publicCatalog';
import {
  absoluteSeoUrl,
  buildPageMetadata,
  organizationJsonLd,
  websiteJsonLd,
} from '../src/lib/seo';

export const metadata = {
  ...buildPageMetadata({
    title: 'Custom Packaging Boxes | Printed Cosmetic & Brand Packaging | Box Studio',
    description:
      'Design and order custom printed packaging boxes for cosmetics, skincare, makeup, fragrance, food, and retail brands. Sized to your product — request a quote (MOQ 1,000 pcs).',
    path: '/',
    image: absoluteSeoUrl('/images/hcp-home/hero-fantasy-eyes.webp'),
    keywords: [
      'custom packaging boxes',
      'custom printed boxes',
      'cosmetic packaging boxes',
      'skincare packaging',
      'makeup boxes',
      'perfume boxes',
      'Box Studio',
    ],
  }),
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16.png', type: 'image/png', sizes: '16x16' },
      { url: '/favicon.jpg', type: 'image/jpeg' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

export const viewport = {
  themeColor: '#0B3025',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const catalog = await getPublicCatalog();
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [organizationJsonLd(), websiteJsonLd()],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <GoogleTagManager gtmId="GTM-N8STDSL9" />
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Epilogue:ital,wght@0,100..900;1,100..900&display=swap"
        />
        <link rel="describedby" href="/llms.txt" />
        <script
          id="site-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
        />
      </head>
      <body suppressHydrationWarning>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-N8STDSL9"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
            title="Google Tag Manager"
          />
        </noscript>
        <noscript>Some interactive features on Box Studio need JavaScript.</noscript>
        <ClientErrorBoundary>
          <CatalogProvider initialCatalog={catalog}>
            <RequestProvider>
              <LoadingProviderGate>
                <Layout>{children}</Layout>
              </LoadingProviderGate>
            </RequestProvider>
          </CatalogProvider>
        </ClientErrorBoundary>
        <AnalyticsGate />
      </body>
    </html>
  );
}
