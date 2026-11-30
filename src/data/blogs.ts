export type Blog = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  productSlug: string;
  related: string[];
  body: string[];
};

export const blogs: Blog[] = [
  {
    slug: 'a-cup-for-your-morning-ritual',
    title: 'A cup for your morning ritual',
    excerpt: 'Make a little room for a considered start, one steep at a time.',
    date: '2026-11-02',
    readTime: '4 min read',
    productSlug: 'daily-immunity-tea',
    related: ['everyday-herbal-tea-notes', 'a-gentler-evening-tea-ritual'],
    body: [
      'A morning ritual does not need to be elaborate. Warm water, a favourite cup and a few minutes without a rush can make tea feel like a small arrival into the day.',
      'Use fresh water and follow the brewing directions on your tea. Let the leaves rest for the suggested time, then take a moment to notice the aroma and warmth before moving on.',
      'Tea is best enjoyed as one part of a varied, balanced lifestyle. Choose the cup that suits your day and remember that individual preferences and responses differ.',
    ],
  },
  {
    slug: 'a-gentler-evening-tea-ritual',
    title: 'A gentler evening tea ritual',
    excerpt: 'A caffeine-free cup can mark a thoughtful transition into evening.',
    date: '2026-11-05',
    readTime: '3 min read',
    productSlug: 'calm-relax-herbal-blend',
    related: ['tea-and-the-art-of-slowing-down', 'a-cup-for-your-morning-ritual'],
    body: [
      'As daylight softens, a familiar cup can become a gentle cue to slow the pace. Choose a comfortable spot and give the kettle a few quiet minutes.',
      'If you prefer to avoid caffeine later in the day, look for a clearly labelled caffeine-free option and check the ingredient information before brewing.',
      'No tea replaces rest or professional care. Let this simple ritual be what it is: a warm pause in an ordinary evening.',
    ],
  },
  {
    slug: 'tea-and-the-art-of-slowing-down',
    title: 'Tea and the art of slowing down',
    excerpt: 'A few mindful details can turn the everyday brew into a moment.',
    date: '2026-11-09',
    readTime: '4 min read',
    productSlug: 'digestive-fiber-infusion',
    related: ['everyday-herbal-tea-notes', 'a-gentler-evening-tea-ritual'],
    body: [
      'Tea travels across settings: a pause at home, a flask on the commute, or a shared pot at the table. The ritual is often in the small details rather than the occasion.',
      'Notice the water temperature, the colour as it develops and the cup you reach for. These simple observations invite attention without making a busy day more complicated.',
      'When trying a new blend, read its ingredients and preparation notes. Herbal ingredients can be unsuitable for some people; ask a qualified professional if you have questions.',
    ],
  },
  {
    slug: 'everyday-herbal-tea-notes',
    title: 'Everyday herbal tea notes',
    excerpt: 'A practical guide to reading a blend and brewing it well.',
    date: '2026-11-12',
    readTime: '5 min read',
    productSlug: 'hair-scalp-herbal-blend',
    related: ['a-cup-for-your-morning-ritual', 'tea-and-the-art-of-slowing-down'],
    body: [
      'Herbal tea is a broad family of infusions made with different leaves, flowers, roots and other botanicals. Each blend has its own flavour and brewing guidance.',
      'Check the label for ingredients, allergens and suggested preparation. When ingredient information is not available, wait for confirmation rather than guessing what is in the cup.',
      'Enjoy tea for its taste and place in daily life. It is not a substitute for medical advice, diagnosis or treatment.',
    ],
  },
  {
    slug: 'a-spiced-cup-for-the-journey',
    title: 'A spiced cup for the journey',
    excerpt: 'Kahwa traditions remind us that a good cup is made for sharing.',
    date: '2026-11-16',
    readTime: '3 min read',
    productSlug: 'kashmiri-kahwa',
    related: ['tea-and-the-art-of-slowing-down', 'everyday-herbal-tea-notes'],
    body: [
      'Across India, tea traditions carry the memory of place and hospitality. Kashmiri kahwa is one such much-loved style, often associated with fragrant spices and green tea.',
      'Recipes and ingredient combinations vary. Check the product label for the exact blend and follow its brewing instructions for the best cup.',
      'A shared pot can make even an ordinary stop feel like a welcome pause. Pack your favourite cup and let the journey set the pace.',
    ],
  },
  {
    slug: 'the-many-moods-of-chai',
    title: 'The many moods of chai',
    excerpt: 'From a quick kitchen cup to a long table conversation.',
    date: '2026-11-20',
    readTime: '4 min read',
    productSlug: 'kadak-chai-family-blend',
    related: ['a-cup-for-your-morning-ritual', 'a-spiced-cup-for-the-journey'],
    body: [
      'Chai belongs to the rhythm of everyday life. It might be the first pot in the morning or the cup offered to a visitor who has just arrived.',
      'Every household has its own way with strength, milk, water and spice. Start with the pack guidance, then adjust the brew to your taste.',
      'The best chai is the one shared at your own table. Take a moment, pour another cup and enjoy the company.',
    ],
  },
];
