import crypto from 'crypto';
import fs from 'fs';

function required(name) {
  const value = String(process.env[name] || '').trim();
  if (!value) throw new Error(`Set ${name} on the server.`);
  return value;
}

function privateKey() {
  const raw = required('GITHUB_APP_PRIVATE_KEY');
  return raw.includes('\\n') ? raw.replace(/\\n/g, '\n') : raw;
}

function repoParts() {
  const full = String(process.env.GITHUB_REPO || process.env.GITHUB_REPOSITORY || '').trim();
  const match = full.match(/^([^/]+)\/([^/]+)$/);
  if (!match) throw new Error('Set GITHUB_REPO as owner/repo (example: AsadAli7744/box_studio.us).');
  return { owner: match[1], repo: match[2].replace(/\.git$/, '') };
}

function branchName() {
  return String(process.env.GITHUB_PUBLISH_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || 'main').trim() || 'main';
}

function toBase64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function appJwt() {
  const appId = required('GITHUB_APP_ID');
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = toBase64Url(JSON.stringify({
    iat: now - 60,
    exp: now + 9 * 60,
    iss: appId,
  }));
  const data = `${header}.${payload}`;
  const signature = crypto
    .createSign('RSA-SHA256')
    .update(data)
    .sign(privateKey(), 'base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${data}.${signature}`;
}

async function github(pathname, { method = 'GET', token, body } = {}) {
  const response = await fetch(`https://api.github.com${pathname}`, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'boxstudio-cms',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { message: text };
  }
  if (!response.ok) {
    const message = json?.message || text || `GitHub ${response.status}`;
    throw new Error(message);
  }
  return json;
}

async function installationToken() {
  const jwt = appJwt();
  const installationId = required('GITHUB_APP_INSTALLATION_ID');
  const data = await github(`/app/installations/${installationId}/access_tokens`, {
    method: 'POST',
    token: jwt,
  });
  if (!data?.token) throw new Error('GitHub App could not create an installation token.');
  return data.token;
}

export function githubAppConfigured() {
  return Boolean(
    process.env.GITHUB_APP_ID
      && process.env.GITHUB_APP_PRIVATE_KEY
      && process.env.GITHUB_APP_INSTALLATION_ID
      && (process.env.GITHUB_REPO || process.env.GITHUB_REPOSITORY),
  );
}

export function personalTokenConfigured() {
  return Boolean(process.env.GITHUB_TOKEN || process.env.GH_TOKEN);
}

async function authToken() {
  if (githubAppConfigured()) return installationToken();
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) {
    throw new Error(
      'Set GitHub App env vars (GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, GITHUB_APP_INSTALLATION_ID, GITHUB_REPO) or GITHUB_TOKEN.',
    );
  }
  return token;
}

/**
 * Commit one or more files through the GitHub Git Data API.
 * Works on Vercel (no local git checkout required) when file contents are provided.
 *
 * @param {{ path: string, content: Buffer|string, encoding?: 'utf-8'|'base64' }[]} files
 * @param {string} message
 */
export async function commitFilesToGitHub(files, message) {
  if (!files?.length) {
    return { status: 'live', message: 'Already published. No catalog changes to push.', branch: branchName() };
  }

  const token = await authToken();
  const { owner, repo } = repoParts();
  const branch = branchName();
  const ref = `heads/${branch}`;

  const currentRef = await github(`/repos/${owner}/${repo}/git/ref/${ref}`, { token });
  const baseCommitSha = currentRef.object.sha;
  const baseCommit = await github(`/repos/${owner}/${repo}/git/commits/${baseCommitSha}`, { token });
  const baseTreeSha = baseCommit.tree.sha;

  const tree = [];
  for (const file of files) {
    const encoding = file.encoding || (Buffer.isBuffer(file.content) ? 'base64' : 'utf-8');
    const content = Buffer.isBuffer(file.content)
      ? file.content.toString('base64')
      : encoding === 'base64'
        ? String(file.content)
        : String(file.content);
    const blob = await github(`/repos/${owner}/${repo}/git/blobs`, {
      method: 'POST',
      token,
      body: {
        content,
        encoding: Buffer.isBuffer(file.content) || encoding === 'base64' ? 'base64' : 'utf-8',
      },
    });
    tree.push({
      path: file.path.replace(/^\/+/, ''),
      mode: '100644',
      type: 'blob',
      sha: blob.sha,
    });
  }

  const newTree = await github(`/repos/${owner}/${repo}/git/trees`, {
    method: 'POST',
    token,
    body: {
      base_tree: baseTreeSha,
      tree,
    },
  });

  const commit = await github(`/repos/${owner}/${repo}/git/commits`, {
    method: 'POST',
    token,
    body: {
      message,
      tree: newTree.sha,
      parents: [baseCommitSha],
    },
  });

  try {
    await github(`/repos/${owner}/${repo}/git/refs/${ref}`, {
      method: 'PATCH',
      token,
      body: { sha: commit.sha },
    });
  } catch (error) {
    const force = String(process.env.GITHUB_PUBLISH_FORCE || '').toLowerCase() === 'true';
    if (!force) throw error;
    await github(`/repos/${owner}/${repo}/git/refs/${ref}`, {
      method: 'PATCH',
      token,
      body: { sha: commit.sha, force: true },
    });
  }

  return {
    status: 'live',
    message: `Live. Committed to GitHub on ${branch}. The site updates when that deployment finishes.`,
    branch,
    commit: commit.sha,
    files: tree.map((item) => item.path),
  };
}

export function readLocalFile(absolutePath) {
  return fs.readFileSync(absolutePath);
}
