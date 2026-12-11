function listingProduct(item) {
  if (!item) return null;
  return JSON.stringify({
    slug: item.slug,
    name: item.name,
    industry: item.industry,
    image: item.images?.[0]?.src || '',
  });
}

function listingIndustry(item) {
  if (!item) return null;
  return JSON.stringify({
    slug: item.slug,
    name: item.name,
    pathSlug: item.pathSlug,
    image: item.image,
    heroBg: item.heroBg || '',
  });
}

function bySlug(list) {
  return new Map((list || []).map((item) => [item.slug, item]));
}

function orderOf(list) {
  return (list || []).map((item) => item.slug).join('|');
}

function industryPath(industry, fallbackSlug) {
  return industry?.pathSlug || industry?.slug || fallbackSlug || '';
}

export function catalogChanges(previous, next) {
  const prevIndustries = bySlug(previous?.industries);
  const nextIndustries = bySlug(next?.industries);
  const prevProducts = bySlug(previous?.products);
  const nextProducts = bySlug(next?.products);
  // Public paths (industry pathSlug values) whose pages need a refresh.
  const industries = new Set();
  const products = new Set();
  let listingChanged = orderOf(previous?.industries) !== orderOf(next?.industries)
    || orderOf(previous?.products) !== orderOf(next?.products);

  function addIndustryPath(slug, source) {
    if (!slug) return;
    const path = industryPath(source.get(slug), slug);
    if (path) industries.add(path);
  }

  for (const [slug, item] of nextIndustries) {
    const before = prevIndustries.get(slug);
    if (JSON.stringify(before) !== JSON.stringify(item)) {
      industries.add(industryPath(item, slug));
      // A renamed URL also invalidates the old path.
      if (before && industryPath(before, slug) !== industryPath(item, slug)) {
        industries.add(industryPath(before, slug));
      }
      if (listingIndustry(before) !== listingIndustry(item)) listingChanged = true;
    }
  }
  for (const [slug, item] of prevIndustries) {
    if (!nextIndustries.has(slug)) {
      industries.add(industryPath(item, slug));
      listingChanged = true;
    }
  }

  for (const [slug, item] of nextProducts) {
    const before = prevProducts.get(slug);
    if (JSON.stringify(before) === JSON.stringify(item)) continue;
    products.add(slug);
    addIndustryPath(item.industry, nextIndustries);
    if (before?.industry && before.industry !== item.industry) {
      addIndustryPath(before.industry, prevIndustries.size ? prevIndustries : nextIndustries);
    }
    if (listingProduct(before) !== listingProduct(item)) listingChanged = true;
  }
  for (const [slug, item] of prevProducts) {
    if (nextProducts.has(slug)) continue;
    products.add(slug);
    addIndustryPath(item.industry, prevIndustries.size ? prevIndustries : nextIndustries);
    listingChanged = true;
  }

  const homeChanged =
    JSON.stringify(previous?.heroSlides || []) !== JSON.stringify(next?.heroSlides || []) ||
    JSON.stringify(previous?.home || {}) !== JSON.stringify(next?.home || {});

  return {
    products: [...products],
    industries: [...industries],
    listingChanged,
    homeChanged,
  };
}

export function pathsToRefresh(changes) {
  const paths = new Set();
  for (const slug of changes.products || []) paths.add(`/${slug}`);
  for (const pathSlug of changes.industries || []) paths.add(`/${pathSlug}`);
  if (changes.listingChanged) {
    paths.add('/');
    paths.add('/industries');
  }
  if (changes.homeChanged) paths.add('/');
  return [...paths];
}

export function refreshMessage(paths) {
  if (!paths.length) return 'Already published. No cached pages needed a refresh.';
  const productPages = paths.filter((path) => path !== '/' && path !== '/industries').length;
  if (paths.includes('/') && !paths.includes('/industries') && productPages === 0) {
    return 'Published. The homepage was refreshed. Other cached pages stay available.';
  }
  if (paths.includes('/') || paths.includes('/industries')) {
    return 'Published. The changed pages and their listings were refreshed. Other cached pages stay available.';
  }
  if (productPages === 1) return 'Published. This page was refreshed. Other cached pages stay available.';
  return 'Published. The product page and its industry listing were refreshed. Other cached pages stay available.';
}
