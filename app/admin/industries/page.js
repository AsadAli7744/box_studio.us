import { redirect } from 'next/navigation';

// CMS screen paused for now. Quote requests are the admin portal.
// import IndustriesCmsEditor from '../../../src/components/admin/IndustriesCmsEditor';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Industries CMS | Box Studio',
  robots: { index: false, follow: false },
};

export default function Page() {
  redirect('/admin');
  // return <IndustriesCmsEditor />;
}
