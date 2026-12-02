export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  readTime: string;
  coverImage: string;
  excerpt: string;
  body: string[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'quiet-architecture-of-chanderi-organza',
    title: 'The Quiet Architecture of Handwoven Chanderi & Organza',
    category: 'Textile Craft',
    publishedAt: 'November 2026',
    readTime: '4 min read',
    coverImage:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'Why translucent silk-cotton weaves remain at the heart of Aavira’s contemporary Indian silhouettes.',
    body: [
      'Across contemporary Indian occasionwear, true elegance rarely announces itself through weight. Instead, it lives in how a fabric catches late-afternoon light and settles effortlessly against the collarbone.',
      'Chanderi and silk organza share an architectural lightness that allows Aavira patternmakers to build volume without bulk. Unbleached warp threads lend warmth to ivory palettes, ensuring every fold retains subtle natural texture rather than synthetic sheen.',
      'When paired with restrained tonal zardozi or hand-knotted French resham, these weaves transition seamlessly from sunlit courtyard ceremonies to intimate evening receptions.',
    ],
  },
  {
    slug: 'dressing-with-restraint-for-intimate-celebrations',
    title: 'Dressing with Restraint: The Modern Festive Wardrobe',
    category: 'Styling Notes',
    publishedAt: 'October 2026',
    readTime: '3 min read',
    coverImage:
      'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'Balancing heirloom silhouettes, monochrome rosewood palettes, and versatile separates designed to be re-worn.',
    body: [
      'Modern celebrations call for garments that move gracefully through multi-hour gatherings. Rather than relying on heavy all-over embellishment, Aavira focuses on clean tailoring, fluid bias-cut skirts, and breathable linings.',
      'Separates such as a structured tussar wrap blouse or a crushed tissue skirt can be styled together for a festive evening and worn independently for gallery dinners or travel.',
      'Choosing muted rose, champagne, and espresso tones ensures each silhouette feels timeless long after a single season.',
    ],
  },
  {
    slug: 'caring-for-heirloom-silks-and-hand-embroidery',
    title: 'Preserving Delicate Tissue, Silk & Artisanal Zardozi',
    category: 'Atelier Care',
    publishedAt: 'September 2026',
    readTime: '3 min read',
    coverImage:
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'Essential storage, airing, and dry-cleaning practices to keep hand-finished Indian couture luminous for decades.',
    body: [
      'Natural protein and cellulose fibres breathe best when stored in unbleached cotton or muslin bags rather than plastic covers, which can trap ambient humidity.',
      'After wearing an embroidered saree or lehenga, air the garment in a shaded room for a few hours before folding along fresh creases with acid-free tissue paper between metallic threadwork layers.',
      'Always entrust handwoven zari and delicate resham ensembles to specialist dry cleaners familiar with fine Indian textiles.',
    ],
  },
];
