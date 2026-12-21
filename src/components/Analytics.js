'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || 'GTM-N8STDSL9';

export function trackEvent(eventName, params = {}) {
  if (!GTM_ID || typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
    return;
  }
  window.dataLayer.push({ event: eventName, ...params });
}

export default function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!GTM_ID || typeof window === 'undefined') return;
    window.dataLayer = window.dataLayer || [];
    const query = searchParams?.toString();
    const pagePath = query ? `${pathname}?${query}` : pathname;
    window.dataLayer.push({
      event: 'page_view',
      page_path: pagePath,
    });
  }, [pathname, searchParams]);

  return null;
}
