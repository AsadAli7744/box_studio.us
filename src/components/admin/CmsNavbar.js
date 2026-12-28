'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './CmsNavbar.module.css';

const STORAGE_KEY = 'boxstudio-admin-login';

const LINKS = [
  // CMS screens are paused. The admin portal currently shows quote requests.
  // { href: '/admin/home', label: 'Home CMS' },
  // { href: '/admin/industries', label: 'Industries CMS' },
  // { href: '/admin/products', label: 'Products CMS' },
  // { href: '/admin/about', label: 'About CMS' },
  { href: '/admin', label: 'Quotes' },
];

export default function CmsNavbar({
  active,
  liveHref,
  children,
}) {
  const router = useRouter();

  function logout() {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    router.replace('/admin');
  }

  return (
    <header className={styles.navbar}>
      <div className={styles.bar}>
        <Link href="/admin" className={styles.brand}>
          BOX STUDIO
        </Link>

        <nav className={styles.nav} aria-label="CMS">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.navLink} ${active === link.href ? styles.isActive : ''}`.trim()}
              aria-current={active === link.href ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          {liveHref ? (
            <Link href={liveHref} className={styles.liveLink} target="_blank" rel="noreferrer">
              View live
            </Link>
          ) : null}
          <button type="button" className={styles.logoutBtn} onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {children ? <div className={styles.toolbar}>{children}</div> : null}
    </header>
  );
}
