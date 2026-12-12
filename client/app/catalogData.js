const designVariations = [
  { motif: 'Floral', workType: 'Maggam work', color: 'Maroon', fabric: 'Silk', occasion: 'Bridal' },
  { motif: 'Peacock', workType: 'Hand embroidery', color: 'Emerald', fabric: 'Silk', occasion: 'Festive' },
  { motif: 'Temple border', workType: 'Zardosi work', color: 'Gold', fabric: 'Pattu silk', occasion: 'Bridal' },
  { motif: 'Lotus', workType: 'Maggam work', color: 'Red', fabric: 'Silk', occasion: 'Wedding' },
  { motif: 'Paisley', workType: 'Hand embroidery', color: 'Blush', fabric: 'Georgette', occasion: 'Festive' },
  { motif: 'Classic butta', workType: 'Computer embroidery', color: 'Green', fabric: 'Pattu silk', occasion: 'Festive' },
  { motif: 'Minimal thread', workType: 'Simple', color: 'Blue', fabric: 'Cotton', occasion: 'Everyday' },
  { motif: 'Traditional vines', workType: 'Hand embroidery', color: 'Purple', fabric: 'Silk', occasion: 'Celebration' }
];

const collections = [
  { name: 'Bridal Blouses', prefix: 'Custom', type: 'blouse', tags: ['bridal blouse', 'ravika', 'custom blouse', 'wedding', 'zardosi'] },
  { name: 'Maggam & Hand Embroidery', prefix: 'Embroidered', type: 'blouse', tags: ['maggam', 'aari', 'zardosi', 'computer embroidery', 'hand embroidery', 'thread work'] },
  { name: "Kids' Pattu Lehengas", prefix: 'Kids', type: 'lehenga', tags: ['pattu', 'silk', 'langa voni', 'half saree', 'lehenga', 'kids'] },
  { name: 'Designer Dresses', prefix: 'Designer', type: 'dress', tags: ['ethnic dress', 'festive wear', 'designer'] },
  { name: 'Everyday Blouses', prefix: 'Everyday', type: 'blouse', tags: ['simple blouse', 'daily wear', 'ravika', 'cotton'] }
];

export const catalogProducts = collections.flatMap((collection, collectionIndex) =>
  designVariations.map(variation => {
    const slug = `${collection.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${variation.motif.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return {
      slug,
      name: `${collection.prefix} ${variation.motif} ${collection.type}`,
      category: collection.name,
      workType: variation.workType,
      fabric: collectionIndex === 2 ? 'Pattu silk' : variation.fabric,
      color: variation.color,
      occasion: collectionIndex === 4 ? 'Everyday' : variation.occasion,
      type: 'Made to order',
      age: collectionIndex === 2 ? ['2-4 years', '5-7 years', '8-10 years', '11-13 years'] : [],
      tags: [...collection.tags, variation.motif, variation.workType, variation.color, variation.fabric, variation.occasion],
      price: null
    };
  })
);

export const collectionRoutes = {
  'new-arrivals': 'New Arrivals',
  'bridal-blouses': 'Bridal Blouses',
  'maggam-hand-embroidery': 'Maggam & Hand Embroidery',
  'kids-pattu-lehengas': "Kids' Pattu Lehengas",
  'designer-dresses': 'Designer Dresses',
  'everyday-blouses': 'Everyday Blouses'
};

export const collectionSlugFor = category =>
  Object.keys(collectionRoutes).find(slug => collectionRoutes[slug] === category) || 'new-arrivals';

const searchSynonyms = new Map([
  ['ravika', 'blouse'],
  ['blouses', 'blouse'],
  ['blouse', 'blouse'],
  ['aari', 'maggam'],
  ['zari', 'zardosi'],
  ['embroidery', 'hand embroidery'],
  ['pattu', 'silk'],
  ['langa', 'lehenga'],
  ['voni', 'lehenga'],
  ['half saree', 'lehenga']
]);

export function normalizeSearch(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\bhalf saree\b/g, 'lehenga')
    .replace(/\blanga voni\b/g, 'lehenga')
    .replace(/\bravika\b/g, 'blouse')
    .replace(/\baari\b/g, 'maggam')
    .replace(/\bpattu\b/g, 'silk')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map(word => searchSynonyms.get(word) || word)
    .join(' ');
}

function searchText(product) {
  return normalizeSearch([
    product.name, product.category, product.workType, product.fabric,
    product.color, product.occasion, product.type, ...product.tags
  ].join(' '));
}

function editDistance(left, right) {
  const row = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= right.length; j += 1) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (left[i - 1] === right[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[right.length];
}

export function suggestCorrection(query, products = catalogProducts) {
  const normalized = normalizeSearch(query);
  if (!normalized) return '';
  const vocabulary = [...new Set(products.flatMap(product => searchText(product).split(' ')).filter(word => word.length > 3))];
  const words = normalized.split(' ');
  const typoIndex = words.findIndex(word => word.length > 3 && !vocabulary.includes(word));
  if (typoIndex < 0) return '';
  const typo = words[typoIndex];
  const closest = vocabulary
    .map(word => ({ word, distance: editDistance(typo, word) }))
    .filter(candidate => candidate.distance <= (typo.length >= 6 ? 2 : 1))
    .sort((a, b) => a.distance - b.distance)[0];
  if (!closest) return '';
  const originalWords = query.split(/\s+/);
  const originalTypo = originalWords[typoIndex];
  return originalTypo ? query.replace(originalTypo, closest.word) : '';
}

export function searchProducts(query, products = catalogProducts) {
  const terms = normalizeSearch(query).split(' ').filter(Boolean);
  if (!terms.length) return [...products];
  const rawQuery = query.trim().toLowerCase();
  return products
    .map(product => {
      const content = searchText(product);
      const exactName = normalizeSearch(product.name);
      const vocabulary = [...new Set(content.split(' '))];
      const matched = terms.filter(term => content.includes(term) || (term.length > 3 && vocabulary.some(word =>
        editDistance(term, word) <= (term.length >= 6 ? 2 : 1)
      )));
      const exact = terms.every(term => content.includes(term));
      const score = matched.length === terms.length
        ? (exact && exactName.includes(terms.join(' ')) ? 100 : exact ? 80 : 50)
        : matched.length * 5;
      const rawContent = [product.name, product.category, product.workType, product.fabric, ...product.tags].join(' ').toLowerCase();
      const directMatchBonus = rawQuery && product.category.toLowerCase().includes(rawQuery)
        ? 1000
        : rawQuery && rawContent.includes(rawQuery) ? 100 : 0;
      return { product, score: score + directMatchBonus };
    })
    .filter(result => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(result => result.product);
}

export const popularSearches = ['bridal blouse', 'maggam work', 'pattu lehenga', 'simple blouse'];
