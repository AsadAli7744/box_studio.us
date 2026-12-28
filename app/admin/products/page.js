import { redirect } from 'next/navigation';

// CMS screen paused for now. Quote requests are the admin portal.
// import ProductsCmsEditor from '../../../src/components/admin/ProductsCmsEditor';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Products CMS | Box Studio',
  robots: { index: false, follow: false },
};

export default function Page() {
  redirect('/admin');
  // return <ProductsCmsEditor />;
}
