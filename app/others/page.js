import OthersPage from '../../src/views/OthersPage';
import { absoluteSeoUrl, buildPageMetadata } from '../../src/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Others | Labels, Bags, Sleeves, Inserts & Mailers | Box Studio',
  description:
    'Complementary packaging from Box Studio — labels, stickers, hang tags, paper bags, sleeves, inserts, mailers, and more. Coordinate with your cartons and request a quote.',
  path: '/others',
  image: absoluteSeoUrl('/images/home-hero/premium-packaging-desktop.webp'),
});

export default function Page() {
  return <OthersPage />;
}
