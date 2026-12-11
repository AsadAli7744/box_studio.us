import IndustriesCmsEditor from '../../../src/components/admin/IndustriesCmsEditor';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Industries CMS | Box Studio',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <IndustriesCmsEditor />;
}
