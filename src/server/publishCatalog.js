import fs from 'fs';
import path from 'path';
import {
  commitFilesToGitHub,
  githubAppConfigured,
  personalTokenConfigured,
  readLocalFile,
} from './githubApp';

let queue = Promise.resolve();

const PUBLISH_MESSAGE = 'Publish catalog content from CMS';
const ASSET_ROOT = path.resolve(process.cwd(), 'public', 'assets');
const CATALOG_RELATIVE = 'content/catalog.json';

function walkStrings(value, visit) {
  if (typeof value === 'string') {
    visit(value);
    return;
  }
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    value.forEach((item) => walkStrings(item, visit));
    return;
  }
  Object.values(value).forEach((item) => walkStrings(item, visit));
}

function safeAssetRelative(src) {
  if (!src?.startsWith('/assets/')) return null;
  const name = src.slice('/assets/'.length);
  if (!name || name.includes('..') || name.includes('\\') || name.startsWith('/')) return null;
  if (!/^[a-zA-Z0-9._/-]+$/.test(name)) return null;
  const absolute = path.resolve(ASSET_ROOT, name);
  const rootWithSep = `${ASSET_ROOT}${path.sep}`;
  if (absolute !== ASSET_ROOT && !absolute.startsWith(rootWithSep)) return null;
  return { absolute, relative: `public/assets/${name.replace(/\\/g, '/')}` };
}

export function referencedAssetFiles(catalog) {
  const files = [];
  const seen = new Set();
  walkStrings(catalog, (value) => {
    const asset = safeAssetRelative(value);
    if (!asset || seen.has(asset.relative)) return;
    if (!fs.existsSync(asset.absolute)) {
      throw new Error(`The uploaded file ${value} is missing from public/assets.`);
    }
    seen.add(asset.relative);
    files.push(asset);
  });
  return files;
}

async function publishViaGitHubApi(catalog) {
  const catalogPath = path.join(process.cwd(), CATALOG_RELATIVE);
  if (!fs.existsSync(catalogPath)) throw new Error('The catalog file was not written.');

  const assets = referencedAssetFiles(catalog);
  const files = [
    {
      path: CATALOG_RELATIVE,
      content: fs.readFileSync(catalogPath, 'utf8'),
      encoding: 'utf-8',
    },
    ...assets.map((asset) => ({
      path: asset.relative,
      content: readLocalFile(asset.absolute),
    })),
  ];

  return commitFilesToGitHub(files, PUBLISH_MESSAGE);
}

async function publishNow(catalog) {
  if (githubAppConfigured() || personalTokenConfigured()) {
    return publishViaGitHubApi(catalog);
  }

  throw new Error(
    'Publishing is not configured. Set GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY, GITHUB_APP_INSTALLATION_ID, and GITHUB_REPO (recommended), or GITHUB_TOKEN.',
  );
}

export function publishCatalog(catalog) {
  const run = queue.then(() => publishNow(catalog));
  queue = run.then(() => undefined, () => undefined);
  return run;
}
