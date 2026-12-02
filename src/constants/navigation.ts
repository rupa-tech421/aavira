export interface NavLinkItem {
  label: string;
  to: string;
}

export const INITIAL_CATEGORIES: NavLinkItem[] = [
  { label: 'Sarees', to: '/categories/sarees' },
  { label: 'Lehengas', to: '/categories/lehengas' },
  { label: 'Kurta Sets', to: '/categories/kurta-sets' },
  { label: 'Dresses', to: '/categories/dresses' },
  { label: 'Gowns', to: '/categories/gowns' },
  { label: 'Co-ord Sets', to: '/categories/co-ord-sets' },
  { label: 'Tops', to: '/categories/tops' },
  { label: 'Skirts', to: '/categories/skirts' },
  { label: 'Jumpsuits', to: '/categories/jumpsuits' },
  { label: 'Ethnic Wear', to: '/categories/ethnic-wear' },
];

export const INITIAL_COLLECTIONS: NavLinkItem[] = [
  { label: 'Udaipur Dusk', to: '/collections/udaipur-dusk' },
  { label: 'Ivory Looms', to: '/collections/ivory-looms' },
  { label: 'Rosewood Festive', to: '/collections/rosewood-festive' },
  { label: 'Atelier Resort', to: '/collections/atelier-resort' },
];

export const EXPLORE_LINKS: NavLinkItem[] = [
  { label: 'About Aavira', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Blog', to: '/blog' },
  { label: 'Our Store', to: '/our-store' },
];

export const POLICY_LINKS: NavLinkItem[] = [
  { label: 'Refund Policy', to: '/policies/refund' },
  { label: 'Delivery & Shipping Policy', to: '/policies/shipping' },
  { label: 'Terms & Conditions', to: '/policies/terms' },
  { label: 'Privacy Policy', to: '/policies/privacy' },
];
