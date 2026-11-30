export type ProductVariant = {
  label: string;
  price: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  ingredients: string[];
  variants: ProductVariant[];
  stock: number;
  image: string;
  color: string;
  category: string;
  blogSlugs: string[];
};

export const products: Product[] = [
  {
    id: 'daily-immunity',
    slug: 'daily-immunity-tea',
    name: 'Daily Immunity Tea',
    tagline: 'A bright, grounding cup for everyday rituals.',
    description: 'A thoughtfully blended tea for a balanced daily routine. Enjoy as part of a varied lifestyle.',
    ingredients: ['Turmeric', 'Ginger', 'Tulsi', 'Green tea', 'Ashwagandha'],
    variants: [{ label: 'Option A', price: 138 }, { label: 'Option B', price: 600 }],
    stock: 24,
    image: 'botanical-sunrise',
    color: 'saffron',
    category: 'Herbal infusion with green tea',
    blogSlugs: ['a-cup-for-your-morning-ritual', 'a-gentler-evening-tea-ritual'],
  },
  {
    id: 'digestive-fiber',
    slug: 'digestive-fiber-infusion',
    name: 'Digestive Fiber Infusion',
    tagline: 'A light green-tea infusion with bael.',
    description: 'A gently framed herbal tea choice to enjoy alongside mindful everyday habits.',
    ingredients: ['Green tea', 'Bael', 'Other ingredients: To be confirmed'],
    variants: [{ label: 'Option A', price: 138 }, { label: 'Option B', price: 600 }],
    stock: 18,
    image: 'botanical-leaf',
    color: 'sage',
    category: 'Herbal blend with green tea',
    blogSlugs: ['tea-and-the-art-of-slowing-down', 'everyday-herbal-tea-notes'],
  },
  {
    id: 'calm-relax',
    slug: 'calm-relax-herbal-blend',
    name: 'Calm & Relax Herbal Blend',
    tagline: 'A caffeine-free pause in a busy day.',
    description: 'A caffeine-free herbal blend created for a soothing tea moment.',
    ingredients: ['Caffeine-free blend', 'Ingredients: To be confirmed'],
    variants: [{ label: 'Option A', price: 138 }, { label: 'Option B', price: 600 }],
    stock: 16,
    image: 'botanical-moon',
    color: 'lavender',
    category: 'Herbal infusion',
    blogSlugs: ['a-gentler-evening-tea-ritual', 'tea-and-the-art-of-slowing-down'],
  },
  {
    id: 'hair-scalp',
    slug: 'hair-scalp-herbal-blend',
    name: 'Hair & Scalp Herbal Blend',
    tagline: 'Nettle and rosemary in a considered blend.',
    description: 'A botanical tea blend for enjoying as part of your everyday routine.',
    ingredients: ['Nettle', 'Rosemary', 'Other ingredients: To be confirmed'],
    variants: [{ label: 'Option A', price: 310 }, { label: 'Option B', price: 560 }],
    stock: 12,
    image: 'botanical-fern',
    color: 'sage',
    category: 'Herbal tea',
    blogSlugs: ['everyday-herbal-tea-notes', 'a-cup-for-your-morning-ritual'],
  },
  {
    id: 'kashmiri-kahwa',
    slug: 'kashmiri-kahwa',
    name: 'Kashmiri Kahwa',
    tagline: 'A spiced green tea for lingering moments.',
    description: 'A warming spiced green tea inspired by a much-loved tea tradition.',
    ingredients: ['Green tea', 'Spices: To be confirmed'],
    variants: [{ label: 'Option A', price: 129 }, { label: 'Option B', price: 560 }],
    stock: 20,
    image: 'botanical-kahwa',
    color: 'saffron',
    category: 'Green tea',
    blogSlugs: ['tea-and-the-art-of-slowing-down', 'everyday-herbal-tea-notes'],
  },
  {
    id: 'tea-masala',
    slug: 'tea-masala',
    name: 'Tea Masala',
    tagline: 'A fragrant addition to your everyday chai.',
    description: 'A tea-time staple for adding your preferred masala character to chai.',
    ingredients: ['Ingredients: To be confirmed'],
    variants: [{ label: 'Option A', price: 81 }, { label: 'Option B', price: 350 }],
    stock: 30,
    image: 'botanical-spice',
    color: 'saffron',
    category: 'Chai spice',
    blogSlugs: ['everyday-herbal-tea-notes', 'a-cup-for-your-morning-ritual'],
  },
  {
    id: 'kadak-family',
    slug: 'kadak-chai-family-blend',
    name: 'Kadak Chai Family Blend 500 g',
    tagline: 'A bold, familiar cup to share at home.',
    description: 'A full-bodied family chai blend made for everyday tea breaks.',
    ingredients: ['Ingredients: To be confirmed'],
    variants: [{ label: '500 g', price: 610 }],
    stock: 22,
    image: 'botanical-kadak',
    color: 'clay',
    category: 'Chai',
    blogSlugs: ['a-cup-for-your-morning-ritual', 'tea-and-the-art-of-slowing-down'],
  },
  {
    id: 'kadak-hotel',
    slug: 'kadak-chai-hotel-blend',
    name: 'Kadak Chai Hotel Blend 500 g',
    tagline: 'A robust chai made for busy tables.',
    description: 'A strong, satisfying chai blend for shared tea moments.',
    ingredients: ['Ingredients: To be confirmed'],
    variants: [{ label: '500 g', price: 520 }],
    stock: 26,
    image: 'botanical-hotel',
    color: 'clay',
    category: 'Chai',
    blogSlugs: ['a-cup-for-your-morning-ritual', 'everyday-herbal-tea-notes'],
  },
];
