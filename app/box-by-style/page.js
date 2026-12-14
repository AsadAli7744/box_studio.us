import BoxByStylePage from '../../src/views/BoxByStylePage';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Shop By Style | Custom Box Structures & Cartons | Box Studio',
  description:
    'Browse custom packaging by structure — rigid boxes, folding cartons, corrugated mailers, trays, and specialty shapes. Pick a style, then request a production quote.',
  path: '/box-by-style',
  image: absoluteSeoUrl('/images/home hero/premium-packaging-desktop.webp'),
  keywords: [
    'box styles',
    'folding cartons',
    'rigid boxes',
    'corrugated packaging',
    'custom carton structures',
  ],
});

export default function Page() {
  return <BoxByStylePage />;
}
