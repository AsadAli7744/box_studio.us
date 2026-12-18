/**
 * Diagnose apex/www DNS + redirect health for boxstudio.us.
 *
 * Usage: node scripts/check-domain-redirects.mjs
 */

import dns from 'dns/promises';
import { lookup } from 'dns/promises';

const APEX = 'boxstudio.us';
const WWW = 'www.boxstudio.us';
const SAMPLE_PATH = '/custom-cosmetics-and-skincare-packaging-boxes';

async function resolveHost(host) {
  try {
    const cname = await dns.resolveCname(host).catch(() => []);
    const a = await dns.resolve4(host).catch(() => []);
    return { cname, a };
  } catch (error) {
    return { error: error.message, cname: [], a: [] };
  }
}

async function probe(url) {
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      headers: { 'user-agent': 'BoxStudio-Domain-Check/1.0' },
    });
    return {
      url,
      status: response.status,
      location: response.headers.get('location') || '',
      server: response.headers.get('server') || '',
    };
  } catch (error) {
    return { url, error: error.message, status: 0, location: '', server: '' };
  }
}

function looksLikeGodaddyForwarding(aRecords = []) {
  // Common GoDaddy/AWS forwarding anycast targets observed in production audits.
  const markers = new Set(['15.197.225.128', '3.33.251.168', '76.223.', '13.248.']);
  return aRecords.some((ip) => [...markers].some((marker) => String(ip).startsWith(marker)));
}

async function main() {
  const [apexDns, wwwDns] = await Promise.all([resolveHost(APEX), resolveHost(WWW)]);

  const checks = await Promise.all([
    probe(`http://${APEX}/`),
    probe(`http://${APEX}${SAMPLE_PATH}`),
    probe(`https://${APEX}/`),
    probe(`https://${APEX}${SAMPLE_PATH}`),
    probe(`http://${WWW}${SAMPLE_PATH}`),
    probe(`https://${WWW}${SAMPLE_PATH}`),
  ]);

  const apexOnForwarding = looksLikeGodaddyForwarding(apexDns.a);
  const wwwOnRailway =
    wwwDns.cname.some((item) => item.includes('railway.app')) ||
    (await lookup(WWW).then((item) => Boolean(item?.address)).catch(() => false));

  const pathProbe = checks.find((item) => item.url === `http://${APEX}${SAMPLE_PATH}`);
  const pathBroken = pathProbe && (pathProbe.status === 404 || pathProbe.status === 405 || pathProbe.error);

  console.log(
    JSON.stringify(
      {
        dns: {
          apex: apexDns,
          www: wwwDns,
        },
        probes: checks,
        diagnosis: {
          wwwLooksRailway: Boolean(wwwOnRailway),
          apexLooksGodaddyOrAwsForwarding: apexOnForwarding,
          apexDeepLinksBroken: Boolean(pathBroken),
          requiredFix: apexOnForwarding || pathBroken
            ? [
                'Add boxstudio.us as a custom domain on the Railway service (same service as www).',
                'Point apex DNS with CNAME flattening/ALIAS to the Railway target (Cloudflare recommended).',
                'Add the Railway TXT verification record for boxstudio.us.',
                'Remove GoDaddy/AWS domain-forwarding A records (15.197.x / 3.33.x) from the apex.',
                'Keep www CNAME on Railway. Middleware will then 301 apex → https://www… with full path.',
              ]
            : ['Apex DNS appears healthy. Re-run after DNS propagation if audits still fail.'],
        },
      },
      null,
      2,
    ),
  );

  if (apexOnForwarding || pathBroken) process.exitCode = 2;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
