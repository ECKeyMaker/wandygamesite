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

export type Feature = { title: string; text: string; video: Clip };
export type Gallery = { title: string; images: { src: string; alt: string }[] };

/*
 * Optional sections: `features` and `gallery` are commented out below for now.
 * While commented out, the section (and its nav link) is left off the page.
 * To bring one back, just uncomment it — no other changes needed.
 */
export const site = {
  name: 'Wandy',
  url: 'https://wandygame.com', // TODO: your real domain (used for social share cards)
  tagline: 'Turn your phone into a musical magic wand', // TODO
  description:
    'Wandy is a magical rhythm game for iOS and Android.', // TODO
  status: 'Coming soon to iOS & Android',

  hero: {
    video: { src: '/videos/hero', alt: 'Wandy gameplay footage' } satisfies Clip,
    cta: { label: 'Get notified at launch', href: '#signup' },
    secondaryCta: { label: 'Watch the trailer', href: '#trailer' },
  },

  about: {
    eyebrow: 'Wandy',
    title: 'Musical Magic.',
    titleHighlight: 'No Ads.',
    // TODO: replace with your pitch
    paragraphs: [
      'Swish your phone like a musical magic wand to create enchanting melodies.',
      'The most magical rhythm game on mobile. Feel like a magical wizard as you cast musical spells.',
    ],
  },

  trailer: {
    eyebrow: 'Gameplay',
    title: 'See Wandy in action',
    video: { src: '/videos/trailer', alt: 'Wandy gameplay trailer' } satisfies Clip,
    /** 'portrait' shows it in a phone frame; 'landscape' for a classic 16:9 trailer. */
    aspect: 'portrait' as 'portrait' | 'landscape',
    text: 'Real, unedited gameplay captured on a phone. Tap play — sound on recommended.', // TODO
  },

  // ---- Features: commented out for now — uncomment to show the section again ----
  // features: [
  //   // TODO: replace titles/text and drop matching clips in /public/videos
  //   {
  //     title: 'Move the phone like a wand',
  //     text: 'Swish your phone like a wand to cast musical spells and create enchanting melodies.',
  //     video: { src: '/videos/feature-1', alt: 'Casting musical spells' },
  //   },
  //   {
  //     title: 'One-thumb controls',
  //     text: 'Simple to pick up, satisfying to master. Built for mobile from day one.',
  //     video: { src: '/videos/feature-2', alt: 'Touch controls in action' },
  //   },
  //   {
  //     title: 'Global Leaderboard Coming Soon',
  //     text: 'Compete with players worldwide and see who can cast the most enchanting musical spells.',
  //     video: { src: '/videos/feature-3', alt: 'Global leaderboard in action' },
  //   },
  // ] satisfies Feature[],

  // ---- Screenshots gallery: commented out for now — uncomment to show the section again ----
  // gallery: {
  //   title: 'Screenshots',
  //   // Portrait phone screenshots in /public/images. TODO: replace placeholders.
  //   images: [
  //     { src: '/images/screenshot-1.jpg', alt: 'Wandy screenshot 1' },
  //     { src: '/images/screenshot-2.jpg', alt: 'Wandy screenshot 2' },
  //     { src: '/images/screenshot-3.jpg', alt: 'Wandy screenshot 3' },
  //     { src: '/images/screenshot-4.jpg', alt: 'Wandy screenshot 4' },
  //   ],
  // } satisfies Gallery,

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
