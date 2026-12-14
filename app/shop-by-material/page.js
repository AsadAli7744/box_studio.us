import ShopByMaterialPage from '../../src/views/ShopByMaterialPage';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Shop By Material | Paperboard, Kraft & Corrugated | Box Studio',
  description:
    'Explore packaging materials — SBS/C2S paperboard, kraft, corrugated flute, greyboard, specialty wraps, and more. Match board to your product, then request a quote.',
  path: '/shop-by-material',
  image: absoluteSeoUrl('/images/home hero/premium-packaging-desktop.webp'),
  keywords: [
    'packaging materials',
    'kraft packaging',
    'paperboard boxes',
    'corrugated boxes',
    'custom box materials',
  ],
});

export default function Page() {
  return <ShopByMaterialPage />;
}
