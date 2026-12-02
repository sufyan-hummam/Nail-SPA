export const BUSINESS_INFO = {
  name: 'Posh Nail Spa',
  city: 'Garner, North Carolina',
  shortLocation: 'Garner, NC',
  addressLine1: '1241 US-70',
  addressLine2: 'Garner, NC 27529',
  fullAddress: '1241 US-70, Garner, NC 27529, USA',
  phoneDisplay: '(919) 740-6159',
  phoneHref: 'tel:+19197406159',
  bookingUrl: 'https://lacquer.beauty/posh-nail-spa-garner',
  mapsUrl: 'https://maps.google.com/?cid=16366944179063529936',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=1241+US-70%2C+Garner%2C+NC+27529%2C+USA',
  hours: [
    { days: 'Monday – Saturday', time: '10:00 AM – 7:00 PM' },
    { days: 'Sunday', time: '11:00 AM – 4:00 PM' },
  ],
} as const;

export const NAV_LINKS = [
  { label: 'Atelier', href: '#introduction' },
  { label: 'Services', href: '#services' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Experience', href: '#experience' },
  { label: 'Visit', href: '#location' },
] as const;

export interface ServiceItem {
  id: string;
  index: string;
  name: string;
  category: string;
  finishNote: string;
  swatchHex: string;
  swatchAccent: string;
  imageUrl: string;
  imageAlt: string;
}

// Note: No invented service prices, treatment durations, or unverified claims.
// Clients view full current offerings & availability via the official booking portal.
export const SIGNATURE_SERVICES: ServiceItem[] = [
  {
    id: 'manicure',
    index: '01',
    name: 'Manicure',
    category: 'Natural Nail Care',
    finishNote: 'Clean shaping, cuticle refinement & timeless polish finish',
    swatchHex: '#D8C5B4',
    swatchAccent: '#B99A68',
    imageUrl: '/gallery/posh-gallery-07.webp',
    imageAlt: 'Sheer milky-white manicure with champagne shimmer at Posh Nail Spa',
  },
  {
    id: 'pedicure',
    index: '02',
    name: 'Pedicure',
    category: 'Restorative Care',
    finishNote: 'Unrushed foot care designed for comfort and enduring polish',
    swatchHex: '#B18A77',
    swatchAccent: '#E7DCCF',
    imageUrl: '/images/editorial-intro.jpg',
    imageAlt: 'Warm travertine stone and burgundy silk still-life editorial mood',
  },
  {
    id: 'gel-polish',
    index: '03',
    name: 'Gel Polish',
    category: 'High-Gloss Color',
    finishNote: 'Luminous mirror shine with curated seasonal and classic tones',
    swatchHex: '#551E2C',
    swatchAccent: '#8C3047',
    imageUrl: '/gallery/posh-hero-01.webp',
    imageAlt: 'Velvet olive-gold cat-eye gel manicure crafted at Posh Nail Spa',
  },
  {
    id: 'acrylic-extensions',
    index: '04',
    name: 'Acrylic Extensions',
    category: 'Sculpted Length',
    finishNote: 'Custom silhouette, structured apex & seamless finish',
    swatchHex: '#8E6857',
    swatchAccent: '#D4BC91',
    imageUrl: '/gallery/posh-gallery-01.webp',
    imageAlt: 'Almond sculpted extensions with crimson and gold filigree accents',
  },
  {
    id: 'dipping-powder',
    index: '05',
    name: 'Dipping Powder',
    category: 'Lightweight Strength',
    finishNote: 'Smooth pigment coverage with refined everyday resilience',
    swatchHex: '#C8A594',
    swatchAccent: '#F1E9DF',
    imageUrl: '/gallery/posh-gallery-07.webp',
    imageAlt: 'Soft luminous milky nail finish with fine gold shimmer',
  },
  {
    id: 'gel-x-extensions',
    index: '06',
    name: 'Gel-X Extensions',
    category: 'Soft-Gel Architecture',
    finishNote: 'Weightless full-coverage tips tailored to your natural nail bed',
    swatchHex: '#6B2436',
    swatchAccent: '#B99A68',
    imageUrl: '/gallery/posh-gallery-05.webp',
    imageAlt: 'Botanical marble and sculpted pearl detail extensions at Posh Nail Spa',
  },
  {
    id: 'nail-art',
    index: '07',
    name: 'Nail Art',
    category: 'Bespoke Detail',
    finishNote: 'Chrome accents, sculpted dimension, fine brushwork & custom palettes',
    swatchHex: '#5C5B38',
    swatchAccent: '#C9B178',
    imageUrl: '/gallery/posh-gallery-03.webp',
    imageAlt: 'Dimensional olive chrome nail artistry from Posh Nail Spa',
  },
  {
    id: 'waxing',
    index: '08',
    name: 'Waxing',
    category: 'Finishing Touches',
    finishNote: 'Gentle precision grooming to complement your visit',
    swatchHex: '#B99A68',
    swatchAccent: '#F1E9DF',
    imageUrl: '/images/editorial-experience.jpg',
    imageAlt: 'Serene sunlit travertine and warm plaster sanctuary mood',
  },
];

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  detail: string;
  aspectClass: string;
  offsetClass: string;
  parallaxSpeed: number;
}

// 100% genuine publicly published salon gallery images from Posh Nail Spa Garner
export const SALON_GALLERY: GalleryPhoto[] = [
  {
    id: 'posh-01',
    src: '/gallery/posh-hero-01.webp',
    title: 'Gilded Velvet Cat-Eye',
    detail: 'Magnetic olive-bronze shimmer with sculpted metallic tip relief',
    aspectClass: 'aspect-[4/5]',
    offsetClass: 'md:mt-0',
    parallaxSpeed: -24,
  },
  {
    id: 'posh-02',
    src: '/gallery/posh-gallery-05.webp',
    title: 'Jade Marble & Pearl',
    detail: 'Swirled botanical marble, 3D shell sculpture & gold chrome framing',
    aspectClass: 'aspect-[4/4]',
    offsetClass: 'md:mt-24',
    parallaxSpeed: 32,
  },
  {
    id: 'posh-03',
    src: '/gallery/posh-gallery-07.webp',
    title: 'Milky Quartz & Gold Cuff',
    detail: 'Sheer porcelain square finish accented with micro champagne leaf',
    aspectClass: 'aspect-[4/5]',
    offsetClass: 'md:-mt-8',
    parallaxSpeed: -18,
  },
  {
    id: 'posh-04',
    src: '/gallery/posh-gallery-01.webp',
    title: 'Crimson Baroque Filigree',
    detail: 'Glossy ruby relief work with hand-traced gold scrollwork on almond',
    aspectClass: 'aspect-[5/4]',
    offsetClass: 'md:mt-16',
    parallaxSpeed: 28,
  },
  {
    id: 'posh-05',
    src: '/gallery/posh-gallery-03.webp',
    title: 'Sculpted Matcha Chrome',
    detail: 'Dimensional chrome ribbons & celestial starbursts over sheer blush',
    aspectClass: 'aspect-[4/5]',
    offsetClass: 'md:-mt-12',
    parallaxSpeed: -22,
  },
  {
    id: 'posh-06',
    src: '/gallery/posh-gallery-02.webp',
    title: 'Garnet Shimmer & Silk',
    detail: 'Deep ruby glass-glaze with fine graphic linework & luminous depth',
    aspectClass: 'aspect-[4/4]',
    offsetClass: 'md:mt-12',
    parallaxSpeed: 22,
  },
];
