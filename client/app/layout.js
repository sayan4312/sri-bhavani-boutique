import './globals.css';
import './site-overrides.css';
import { storeSettings } from './storeSettings';
import LoginModalHost from './components/LoginModal';

export const metadata = {
  title: 'Sri Bhavani Designer Boutique | Bridal Blouses & Hand Embroidery in Hyderabad',
  description: 'Custom bridal blouses, Maggam work, hand embroidery, designer dresses and pattu lehenga tailoring in Ram Nagar, Hyderabad.',
  openGraph: {
    title: storeSettings.name,
    description: storeSettings.tagline
  }
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'Sri Bhavani Designer Boutique',
      areaServed: { '@type': 'Country', name: 'India' }
    },
    {
      '@type': 'ClothingStore',
      name: 'Sri Bhavani Designer Boutique',
      description: 'Custom bridal blouses, Maggam work, hand embroidery and designer dresses.',
      ...(storeSettings.address.confirmed ? {
        address: {
          '@type': 'PostalAddress',
          streetAddress: `${storeSettings.address.street}, ${storeSettings.address.area}`,
          addressLocality: storeSettings.address.city,
          addressRegion: storeSettings.address.region,
          postalCode: storeSettings.address.postalCode,
          addressCountry: 'IN'
        }
      } : {}),
      ...(storeSettings.phone.confirmed ? { telephone: storeSettings.phone.display } : {}),
      areaServed: { '@type': 'City', name: storeSettings.address.city }
    }
  ]
};

export default function RootLayout({ children }) {
  return <html lang="en"><head><link rel="preload" as="image" href="/brand/home-desktop.webp" media="(min-width: 768px)" fetchPriority="high"/><link rel="preload" as="image" href="/brand/home-mobile.webp" media="(max-width: 767px)" fetchPriority="high"/></head><body>{children}<LoginModalHost /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} /></body></html>;
}
