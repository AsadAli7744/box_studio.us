import NotFoundPage from '../src/views/NotFoundPage';
import { buildPageMetadata } from '../src/lib/seo';

export const metadata = {
  ...buildPageMetadata({
    title: 'Page not found | Box Studio',
    description: 'This Box Studio page is not available.',
    path: '/404',
    noIndex: true,
    omitCanonical: true,
  }),
  // Explicit for crawlers — do not inherit layout index/follow.
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
  // Unset layout canonical — error pages must not advertise one.
  alternates: {
    canonical: null,
  },
};

export default function NotFound() {
  return <NotFoundPage />;
}
