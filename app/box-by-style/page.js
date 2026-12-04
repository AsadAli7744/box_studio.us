import BoxByStylePage from '../../src/views/BoxByStylePage';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Box By Style | Custom Packaging Structures | Box Studio',
  description:
    'Explore Box Studio carton and tray styles — reverse tuck, straight tuck, seal end, trays, dispensers, and more. Request a custom packaging quote.',
  path: '/box-by-style',
  image: absoluteSeoUrl('/images/home hero/premium-packaging-desktop.webp'),
});

export default function Page() {
  return <BoxByStylePage />;
}
