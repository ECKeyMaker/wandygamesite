/**
 * All site copy, links and media paths live here.
 * Edit this file to change text or swap placeholder videos/images — no component changes needed.
 *
 * Video files go in /public/videos. Run raw recordings through scripts/compress-video.sh first;
 * it outputs <name>.mp4, <name>.webm and <name>.jpg (poster) with the names used below.
 */

export type Clip = {
  /** Base path without extension, e.g. "/videos/hero" → hero.mp4, hero.webm, hero.jpg */
  src: string;
  alt: string;
};

export const site = {
  name: 'Wandy',
  url: 'https://wandygame.com', // TODO: your real domain (used for social share cards)
  tagline: 'A tiny wanderer. A world full of wonder.', // TODO
  description:
    'Wandy is an upcoming mobile adventure for iOS and Android. Explore, discover, and get lost in a hand-crafted world.', // TODO
  status: 'Coming soon to iOS & Android',

  hero: {
    video: { src: '/videos/hero', alt: 'Wandy gameplay footage' } satisfies Clip,
    cta: { label: 'Get notified at launch', href: '#signup' },
    secondaryCta: { label: 'Watch the trailer', href: '#trailer' },
  },

  about: {
    eyebrow: 'Meet Wandy',
    title: 'Small hero.',
    titleHighlight: 'Big adventure.',
    // TODO: replace with your pitch
    paragraphs: [
      'Wandy is a cozy-but-clever adventure built for the phone in your hand. Every swipe moves you deeper into a world packed with secrets, quirky characters and puzzles that reward curiosity.',
      'Play in short bursts on the bus or lose an evening exploring — Wandy is designed to feel great in one hand, with no ads in your way.',
    ],
  },

  features: [
    // TODO: replace titles/text and drop matching clips in /public/videos
    {
      title: 'Explore a living world',
      text: 'Wander through hand-crafted biomes that change with the time of day.',
      video: { src: '/videos/feature-1', alt: 'Exploring the world' },
    },
    {
      title: 'One-thumb controls',
      text: 'Simple to pick up, satisfying to master. Built for mobile from day one.',
      video: { src: '/videos/feature-2', alt: 'Touch controls in action' },
    },
    {
      title: 'Puzzles & secrets',
      text: 'Hidden paths, clever puzzles and collectibles in every corner.',
      video: { src: '/videos/feature-3', alt: 'Solving a puzzle' },
    },
  ] satisfies { title: string; text: string; video: Clip }[],

  trailer: {
    eyebrow: 'Gameplay',
    title: 'See Wandy in action',
    video: { src: '/videos/trailer', alt: 'Wandy gameplay trailer' } satisfies Clip,
    /** 'portrait' shows it in a phone frame; 'landscape' for a classic 16:9 trailer. */
    aspect: 'portrait' as 'portrait' | 'landscape',
    text: 'Real, unedited gameplay captured on a phone. Tap play — sound on recommended.', // TODO
  },

  gallery: {
    title: 'Screenshots',
    // Portrait phone screenshots in /public/images. TODO: replace placeholders.
    images: [
      { src: '/images/screenshot-1.jpg', alt: 'Wandy screenshot 1' },
      { src: '/images/screenshot-2.jpg', alt: 'Wandy screenshot 2' },
      { src: '/images/screenshot-3.jpg', alt: 'Wandy screenshot 3' },
      { src: '/images/screenshot-4.jpg', alt: 'Wandy screenshot 4' },
    ],
  },

  signup: {
    title: 'Be the first to play',
    text: 'Drop your email and we’ll let you know the moment Wandy lands on the App Store and Google Play. No spam, ever.',
    /** Cloudflare Turnstile site key. Leave empty to disable the bot check. */
    turnstileSiteKey: '',
  },

  stores: {
    // Set to the real store URLs at launch; while empty, badges show as "Coming soon".
    appStore: '',
    googlePlay: '',
  },

  footer: {
    email: 'hello@wandygame.com', // TODO
    socials: [
      // TODO: fill in or remove
      { label: 'TikTok', href: '' },
      { label: 'Instagram', href: '' },
      { label: 'X', href: '' },
      { label: 'Discord', href: '' },
    ],
  },
};
