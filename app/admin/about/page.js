import { redirect } from 'next/navigation';

// CMS screen paused for now. Quote requests are the admin portal.
// import AboutCmsEditor from '../../../src/components/admin/AboutCmsEditor';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About CMS | Box Studio',
  robots: { index: false, follow: false },
};

export default function Page() {
  redirect('/admin');
  // return <AboutCmsEditor />;
}
