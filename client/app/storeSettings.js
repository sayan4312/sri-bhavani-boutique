export const storeSettings = {
  name: 'Sri Bhavani Designer Boutique',
  tagline: 'Tradition, tailored for your moments.',
  instagramHandle: '@sri_bhavani_designer_boutique',
  instagramUrl: 'https://www.instagram.com/sri_bhavani_designer_boutique/',
  address: {
    street: 'Door No. 1-9-9/1/A/25/1, Near Srinivasa Saree House, Street No. 40, Eseva Lane',
    area: 'Ram Nagar',
    city: 'Hyderabad',
    region: 'Telangana',
    postalCode: '500020',
    confirmed: false
  },
  phone: {
    display: '+91 8048370067',
    e164: '+918048370067',
    confirmed: false
  },
  openingHours: {
    display: '',
    confirmed: false
  }
};

export const pickupLocationLabel = storeSettings.address.confirmed
  ? `${storeSettings.address.area}, ${storeSettings.address.city}`
  : 'Ram Nagar, Hyderabad · full pickup address to be confirmed';

export const pickupAddressText = storeSettings.address.confirmed
  ? `${storeSettings.address.street}, ${storeSettings.address.area}, ${storeSettings.address.city}, ${storeSettings.address.region} ${storeSettings.address.postalCode}`
  : 'Pickup address will be shared after the boutique confirms your order.';

export const phoneHref = storeSettings.phone.confirmed
  ? `tel:${storeSettings.phone.e164}`
  : null;

export const whatsappUrl = storeSettings.phone.confirmed
  ? `https://wa.me/${storeSettings.phone.e164.replace(/\D/g, '')}`
  : null;

export const whatsappPrefillUrl = message =>
  whatsappUrl ? `${whatsappUrl}?text=${encodeURIComponent(message)}` : null;

export const phoneLabel = storeSettings.phone.confirmed
  ? storeSettings.phone.display
  : 'Contact details to be confirmed';

export const directionsUrl = storeSettings.address.confirmed
  ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${storeSettings.name}, ${storeSettings.address.street}, ${storeSettings.address.area}, ${storeSettings.address.city}`)}`
  : null;
