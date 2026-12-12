import StorefrontPages from '../components/StorefrontPages';
import { catalogProducts, collectionRoutes } from '../catalogData';
import { notFound } from 'next/navigation';

const productSlugs = new Set(catalogProducts.map(product => product.slug));
const collectionSlugs = new Set(Object.keys(collectionRoutes));
const staticPages = new Set([
  'search', 'wishlist', 'cart', 'checkout', 'order-confirmation', 'contact', 'maintenance',
  'account', 'atelier', 'journal', 'stores', 'lookbook', 'returns',
  'size-guide', 'care', 'faq', 'privacy', 'terms'
]);
const accountSections = new Set(['overview', 'orders', 'wishlist', 'addresses', 'details', 'sign-out']);
const journalArticles = new Set(['maggam-and-zardosi-craft', 'custom-bridal-blouse-guide', 'caring-for-silk-and-embroidery']);
const policyPages = ['returns', 'size-guide', 'care', 'faq', 'privacy', 'terms'];
const knownPaths = [
  ...[...productSlugs].map(slug => `products/${slug}`),
  ...[...collectionSlugs].map(slug => `collections/${slug}`),
  ...[...staticPages],
  ...[...accountSections].map(section => `account/${section}`),
  ...[...journalArticles].map(slug => `journal/${slug}`),
  ...policyPages.map(slug => `policies/${slug}`)
];

export const dynamicParams = true;

export function generateStaticParams() {
  return knownPaths.map(path => ({ slug: path.split('/') }));
}

export default function RoutedStorefrontPage({ params }) {
  const path = params.slug.join('/');
  const [section, detail, ...extra] = params.slug;
  const validProduct = section === 'products' && params.slug.length === 2 && Boolean(detail);
  const validCollection = section === 'collections' && params.slug.length === 2 && collectionSlugs.has(detail);
  const validAccount = section === 'account' && (params.slug.length === 1 || (params.slug.length === 2 && accountSections.has(detail)));
  const validJournal = section === 'journal' && (params.slug.length === 1 || (params.slug.length === 2 && journalArticles.has(detail)));
  const validPolicy = section === 'policies' && params.slug.length === 2 && policyPages.includes(detail);
  const validStatic = params.slug.length === 1 && staticPages.has(path);
  if (extra.length || !(validProduct || validCollection || validAccount || validJournal || validPolicy || validStatic)) notFound();
  return <StorefrontPages path={path} />;
}
