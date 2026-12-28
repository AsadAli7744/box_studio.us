'use client';

import { useEffect, useState } from 'react';
import AdminQuotes from '../components/admin/AdminQuotes';

const STORAGE_KEY = 'boxstudio-admin-login';

export default function AdminPage() {
  const [busy, setBusy] = useState(false);
  const [locked, setLocked] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usernameDraft, setUsernameDraft] = useState('');
  const [passwordDraft, setPasswordDraft] = useState('');

  function authHeaders() {
    return {
      'x-admin-user': username,
      'x-admin-key': password,
    };
  }

  async function unlock(user = usernameDraft, secret = passwordDraft) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/catalog', {
        headers: {
          'x-admin-user': user,
          'x-admin-key': secret,
        },
        cache: 'no-store',
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        setLocked(true);
        setError(data.error || 'That username or password does not match.');
        return;
      }
      if (!response.ok) throw new Error(data.error || 'Could not open admin.');
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ username: user, password: secret }),
      );
      setUsername(user);
      setPassword(secret);
      setLocked(false);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    setUsername('');
    setPassword('');
    setPasswordDraft('');
    setStatus('');
    setError('');
    setLocked(true);
  }

  useEffect(() => {
    try {
      const stored = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || '{}');
      if (stored.username && stored.password) {
        setUsernameDraft(stored.username);
        setPasswordDraft(stored.password);
        unlock(stored.username, stored.password);
      }
    } catch {
      // Ignore invalid session data.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (locked) {
    return (
      <div className="admin-lock" style={{ background: '#eef2f0' }}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            unlock();
          }}
        >
          <p className="admin-brand">
            BOX STUDIO
            <span className="admin-brand-tag">The next generation packaging</span>
          </p>
          <h1>Admin</h1>
          <p>Sign in to review quote requests.</p>
          <label className="admin-field">
            <span>Username</span>
            <input
              value={usernameDraft}
              autoComplete="username"
              onChange={(event) => setUsernameDraft(event.target.value)}
            />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <input
              type="password"
              value={passwordDraft}
              autoComplete="current-password"
              onChange={(event) => setPasswordDraft(event.target.value)}
            />
          </label>
          {error ? <p className="admin-error" role="alert">{error}</p> : null}
          <button type="submit" className="btn btn-dark" disabled={busy}>
            {busy ? 'Opening…' : 'Open admin'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-app admin-quotes-app">
      <header className="admin-quotes-bar">
        <div>
          <p className="admin-brand">
            BOX STUDIO
            <span className="admin-brand-tag">Quote requests</span>
          </p>
        </div>
        <div className="admin-quotes-bar-meta">
          {error ? <p className="admin-error" role="alert">{error}</p> : null}
          {!error && status ? <p className="admin-status">{status}</p> : null}
          <button type="button" className="btn btn-ghost" onClick={logout}>
            Logout
          </button>
        </div>
      </header>
      <AdminQuotes
        headers={authHeaders}
        busy={busy}
        setBusy={setBusy}
        setError={setError}
        setStatus={setStatus}
      />
    </div>
  );
}
