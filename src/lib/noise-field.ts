/**
 * The fragments that make up the noise field on the homepage.
 *
 * These are written, not scraped. Real quotes would read as mockery of
 * specific people, and the argument isn't about any particular person —
 * it's about the shape of the whole thing. Every line here should be
 * recognisable as feed within a glance. That recognition is the entire
 * gamble of the page: if the field reads as *feed* the visitor stays, and
 * if it reads as *rendering error* they leave.
 */

type FragmentKind = 'engagement' | 'chrome' | 'phrase' | 'you' | 'final';

const ENGAGEMENT = [
  '12.4K likes',
  '847 comments',
  '2.1M views',
  '3.7K reposts',
  '1.2M plays',
  '94.2K shares',
  '18K saves',
  '512 replies',
  '6.8K bookmarks',
  '327K impressions',
];

const CHROME = [
  'sponsored',
  'promoted',
  'ad',
  'suggested for you',
  'because you watched',
  'people also asked',
  'trending now',
  'autoplay on',
  'skip in 5',
  '1 of 12',
  'continue watching',
  'recommended',
];

const PHRASES = [
  'unpopular opinion:',
  'a thread 🧵',
  "nobody's talking about this",
  'this changed my life',
  "here's why that matters",
  'let that sink in',
  'hot take:',
  'read this twice',
  'steal this framework',
  '10 lessons from',
  'the 1% do this',
  "you're doing it wrong",
  'excited to announce',
  'thrilled to share',
  'humbled to be named',
  'big news',
  'we raised',
  'day 1 of 100',
  'grateful for this team',
  'breaking:',
  'developing story',
  "you won't believe",
  'what happens next',
  'the truth about',
  'everything you need to know',
  '5 new',
  '47 unread',
  'someone tagged you',
  '3 people viewed your profile',
  'still watching?',
  "you're missing out",
  '12 new stories',
  'just posted',
  'live now',
  'replying to',
  'see more',
];

/**
 * The only fragments that are about the reader rather than about someone
 * else. The runtime keeps these alive longest — when everything borrowed
 * has gone, what's left on screen is the cost.
 */
const YOU = [
  '4h 12m today',
  'screen time up 18%',
  'picked up 74 times',
  '2h 48m yesterday',
  'first pickup 6:41 am',
];

export type Fragment = {
  text: string;
  kind: FragmentKind;
  /** viewport percentages */
  x: number;
  y: number;
  /** rem */
  size: number;
  opacity: number;
  /** removal order, 0 = deleted first */
  order: number;
  /** vector toward the centre, so deletion reads as an inhale */
  dx: number;
  dy: number;
};

/** mulberry32 — small, fast, and identical on server and client. */
function seeded(seed: number) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TOTAL = 264;

export function buildNoiseField(): Fragment[] {
  const rand = seeded(20260803);
  const fragments: Fragment[] = [];

  for (let i = 0; i < TOTAL; i += 1) {
    const roll = rand();
    let kind: FragmentKind;
    let text: string;

    if (roll < 0.26) {
      kind = 'engagement';
      text = ENGAGEMENT[Math.floor(rand() * ENGAGEMENT.length)];
    } else if (roll < 0.44) {
      kind = 'chrome';
      text = CHROME[Math.floor(rand() * CHROME.length)];
    } else {
      kind = 'phrase';
      text = PHRASES[Math.floor(rand() * PHRASES.length)];
    }

    const x = rand() * 104 - 2;
    const y = rand() * 104 - 2;

    fragments.push({
      text,
      kind,
      x,
      y,
      size: 0.62 + rand() * 0.66,
      opacity: 0.16 + rand() * 0.34,
      order: rand(),
      dx: (50 - x) * 0.5,
      dy: (50 - y) * 0.5,
    });
  }

  // The reader's own numbers, scattered and set to outlive the rest.
  YOU.forEach((text, i) => {
    const x = 12 + ((i * 37 + 9) % 76);
    const y = 14 + ((i * 53 + 21) % 72);
    fragments.push({
      text,
      kind: 'you',
      x,
      y,
      size: 1.05,
      opacity: 0.86,
      order: 0.94 + i * 0.012,
      dx: (50 - x) * 0.5,
      dy: (50 - y) * 0.5,
    });
  });

  // The survivor. Two hundred and sixty-nine things were competing for this
  // person's attention; the counter stops at one, and this is the one. It is
  // also where colour enters the page for the first time.
  fragments.push({
    text: 'you',
    kind: 'final',
    x: 50,
    y: 50,
    size: 1,
    opacity: 1,
    order: 2,
    dx: 0,
    dy: 0,
  });

  // Sorted by removal order so the runtime can delete by index. The visual
  // scatter is unaffected — position and order are independent.
  return fragments.sort((a, b) => a.order - b.order);
}
