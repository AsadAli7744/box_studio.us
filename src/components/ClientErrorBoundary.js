'use client';

import { Component } from 'react';

/**
 * Keeps a client render failure from blanking the whole Box Studio shell.
 * Prefer recovering with a soft reload rather than the Next.js fatal overlay page.
 */
export default class ClientErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message ? String(error.message) : 'Something went wrong while loading this page.',
    };
  }

  componentDidCatch(error, info) {
    console.error('ClientErrorBoundary caught', error, info?.componentStack || '');
  }

  handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        style={{
          minHeight: '60vh',
          display: 'grid',
          placeItems: 'center',
          padding: '2rem',
          textAlign: 'center',
          background: '#f7f4ef',
          color: '#16352c',
        }}
      >
        <div style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>This page needs a quick refresh</h1>
          <p style={{ marginBottom: '1.25rem', lineHeight: 1.5 }}>
            A temporary browser error interrupted Box Studio. Your quote tools are still available after reload.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            style={{
              appearance: 'none',
              border: 0,
              borderRadius: 999,
              padding: '0.75rem 1.25rem',
              background: '#0B3025',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
