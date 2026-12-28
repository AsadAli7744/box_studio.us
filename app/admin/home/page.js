import { redirect } from 'next/navigation';

// CMS screen paused for now. Quote requests are the admin portal.
// import HomeCmsEditor from '../../../src/components/admin/HomeCmsEditor';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Home CMS | Box Studio',
  robots: { index: false, follow: false },
};

export default function Page() {
  redirect('/admin');
  // return <HomeCmsEditor />;
}
