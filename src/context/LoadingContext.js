'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import SiteLoader from '../components/SiteLoader';

const LoadingContext = createContext(null);

const ROUTE_LOADER_MAX_MS = 4000;

function currentLocationKey() {
  if (typeof window === 'undefined') return '';
  return `${window.location.pathname}${window.location.search}`;
}

function isInternalNavLink(anchor) {
  if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return false;
  const href = anchor.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
    return false;
  }
  try {
    const url = new URL(href, window.location.origin);
    if (url.origin !== window.location.origin) return false;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return false;
    return true;
  } catch {
    return false;
  }
}

export function LoadingProvider({ children }) {
  const pathname = usePathname();

  // Skip the blocking boot overlay on home so hero can paint immediately.
  const [boot, setBoot] = useState(() => pathname !== '/');
  const [routePending, setRoutePending] = useState(false);
  const [taskCount, setTaskCount] = useState(0);
  const taskHideTimer = useRef(0);
  const routeSafetyTimer = useRef(0);
  const pendingFromKey = useRef('');

  const clearRoutePending = useCallback(() => {
    window.clearTimeout(routeSafetyTimer.current);
    setRoutePending(false);
    pendingFromKey.current = '';
  }, []);

  const startLoading = useCallback(() => {
    if (typeof window !== 'undefined' && window.location.pathname === '/') {
      return;
    }
    pendingFromKey.current = currentLocationKey();
    setRoutePending(true);
    window.clearTimeout(routeSafetyTimer.current);
    routeSafetyTimer.current = window.setTimeout(() => {
      setRoutePending(false);
      pendingFromKey.current = '';
    }, ROUTE_LOADER_MAX_MS);
  }, []);

  const stopLoading = useCallback(() => {
    clearRoutePending();
    window.clearTimeout(taskHideTimer.current);
    taskHideTimer.current = window.setTimeout(() => {
      setTaskCount((current) => Math.max(0, current - 1));
    }, 120);
  }, [clearRoutePending]);

  const withLoading = useCallback(async (task) => {
    window.clearTimeout(taskHideTimer.current);
    setTaskCount((current) => current + 1);
    try {
      return await task();
    } finally {
      window.clearTimeout(taskHideTimer.current);
      taskHideTimer.current = window.setTimeout(() => {
        setTaskCount((current) => Math.max(0, current - 1));
      }, 120);
    }
  }, []);

  // Clear when App Router pathname changes.
  useEffect(() => {
    setBoot(false);
    clearRoutePending();
  }, [pathname, clearRoutePending]);

  // While a route transition is pending, also watch the real URL (covers search-param-only navigations).
  useEffect(() => {
    if (!routePending) return undefined;

    const timer = window.setInterval(() => {
      const key = currentLocationKey();
      if (pendingFromKey.current && key !== pendingFromKey.current) {
        clearRoutePending();
        setBoot(false);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [routePending, clearRoutePending]);

  useEffect(() => {
    function onClick(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = event.target.closest?.('a[href]');
      if (!isInternalNavLink(anchor)) return;
      try {
        const url = new URL(anchor.getAttribute('href'), window.location.origin);
        if (url.pathname === '/') return;
      } catch {
        return;
      }
      startLoading();
    }

    function onSubmit(event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.method.toLowerCase() !== 'get') return;
      const action = form.getAttribute('action') || window.location.pathname;
      try {
        const url = new URL(action, window.location.origin);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === '/') return;
      } catch {
        return;
      }
      startLoading();
    }

    function onPopState() {
      if (window.location.pathname === '/') {
        clearRoutePending();
        return;
      }
      startLoading();
    }

    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', onSubmit, true);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('submit', onSubmit, true);
      window.removeEventListener('popstate', onPopState);
    };
  }, [startLoading, clearRoutePending]);

  useEffect(
    () => () => {
      window.clearTimeout(taskHideTimer.current);
      window.clearTimeout(routeSafetyTimer.current);
    },
    [],
  );

  const active = boot || routePending || taskCount > 0;

  useEffect(() => {
    document.body.setAttribute('aria-busy', active ? 'true' : 'false');
    document.documentElement.classList.toggle('is-loading', active);
    return () => {
      document.body.setAttribute('aria-busy', 'false');
      document.documentElement.classList.remove('is-loading');
    };
  }, [active]);

  const value = useMemo(
    () => ({
      active,
      startLoading,
      stopLoading,
      withLoading,
    }),
    [active, startLoading, stopLoading, withLoading],
  );

  return (
    <LoadingContext.Provider value={value}>
      {children}
      <SiteLoader active={active} />
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within LoadingProvider');
  }
  return context;
}
