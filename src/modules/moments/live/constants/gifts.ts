type LottieSource = any;

export type LiveGiftItem = {
  id: string;
  name: string;
  price: number;
  animationSource: LottieSource;
};

const toDisplayName = (id: string) => id.replace(/\b\w/g, c => c.toUpperCase());

const normalizeGiftKey = (value?: string) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

const DEFAULT_GIFT_ANIMATION = require('../../../../../assets/Animated Gifts/heart-emoji.json');

const GIFT_ANIMATION_MAP: Record<string, LottieSource> = {
  apples: require('../../../../../assets/Animated Gifts/apple.json'),
  'ice cream': require('../../../../../assets/Animated Gifts/ice-cream.json'),
  'ice cream cone': require('../../../../../assets/Animated Gifts/ice-cream (1).json'),
  rose: require('../../../../../assets/Animated Gifts/rose.json'),
  'money gun': require('../../../../../assets/Animated Gifts/money-gun.json'),
  'big money gun': require('../../../../../assets/Animated Gifts/dollar-money-gun (1).json'),
  'muscle emoji': require('../../../../../assets/Animated Gifts/muscle-emoji.json'),
  'i love you kisses': require('../../../../../assets/Animated Gifts/love-and-kisses.json'),
  clap: require('../../../../../assets/Animated Gifts/clap.json'),
  peace: require('../../../../../assets/Animated Gifts/No Stress Emoji.json'),
  toast: require('../../../../../assets/Animated Gifts/toast-for-love.json'),
  bouquet: require('../../../../../assets/Animated Gifts/rose-bouquet.json'),
  'marry me': require('../../../../../assets/Animated Gifts/engagement-ring.json'),
  'money pot': require('../../../../../assets/Animated Gifts/Money Pot.json'),
  cake: require('../../../../../assets/Animated Gifts/Flowers1.json'),
  donut: require('../../../../../assets/Animated Gifts/donut.json'),
  crown: require('../../../../../assets/Animated Gifts/Super Like.json'),
  'animated heart': require('../../../../../assets/Animated Gifts/heart-emoji.json'),
  kiss: require('../../../../../assets/Animated Gifts/smiling-with-hearts-emoji.json'),
  'clapping emoji': require('../../../../../assets/Animated Gifts/clapping-emoji.json'),
  'toast of love': require('../../../../../assets/Animated Gifts/toast-for-love.json'),
  'rose in mouth': require('../../../../../assets/Animated Gifts/flower-in-mouth-emoji.json'),
  'rose teddy': require('../../../../../assets/Animated Gifts/heart-bouquet.json'),
  'love bouquet': require('../../../../../assets/Animated Gifts/colorful-bouquet.json'),
  princess: require('../../../../../assets/Animated Gifts/bow-headband.json'),
  buffet: require('../../../../../assets/Animated Gifts/eating-popcorn.json'),
  'champagne fireworks': require('../../../../../assets/Animated Gifts/balloons-bunch.json'),
  'heart fireworks': require('../../../../../assets/Animated Gifts/Love Rain.json'),
  'get rich': require('../../../../../assets/Animated Gifts/flying-money-coins-and-bills.json'),
  'money machine': require('../../../../../assets/Animated Gifts/Tripple Money Pot.json'),
  'sweet rose': require('../../../../../assets/Animated Gifts/rose (1).json'),
  'golden star': require('../../../../../assets/Animated Gifts/Super Like.json'),
  'declaration of love': require('../../../../../assets/Animated Gifts/heart-hands.json'),
  'njorku elephant': require('../../../../../assets/Animated Gifts/usa-carnival.json'),
  'super eagle': require('../../../../../assets/Animated Gifts/united-kingdom-flag.json'),
  'african holidays': require('../../../../../assets/Animated Gifts/Bafana Bafana.json'),
  'sports car': require('../../../../../assets/Animated Gifts/airplane-emoji.json'),
  lion: require('../../../../../assets/Animated Gifts/Too Hot.json'),
  hypersonic: require('../../../../../assets/Animated Gifts/airplane-emoji.json'),
  'white dragon': require('../../../../../assets/Animated Gifts/Too Hot.json'),
  'lion castle': require('../../../../../assets/Animated Gifts/usa-carnival.json'),
  'tiger temple': require('../../../../../assets/Animated Gifts/usa-carnival.json'),
  'military alliance': require('../../../../../assets/Animated Gifts/united-kingdom-flag.json'),
};

const GIFT_PRICES: Array<{ id: string; price: number }> = [
  { id: 'apples', price: 2 },
  { id: 'ice cream', price: 25 },
  { id: 'ice cream cone', price: 15 },
  { id: 'rose', price: 5 },
  { id: 'money gun', price: 300 },
  { id: 'big money gun', price: 1000 },
  { id: 'muscle emoji', price: 25 },
  { id: 'i love you kisses', price: 20 },
  { id: 'clap', price: 5 },
  { id: 'peace', price: 5 },
  { id: 'toast', price: 50 },
  { id: 'bouquet', price: 100 },
  { id: 'marry me', price: 20 },
  { id: 'money pot', price: 200 },
  { id: 'cake', price: 100 },
  { id: 'donut', price: 20 },
  { id: 'crown', price: 200 },
  { id: 'animated heart', price: 100 },
  { id: 'kiss', price: 3 },
  { id: 'clapping emoji', price: 25 },
  { id: 'toast of love', price: 50 },
  { id: 'rose in mouth', price: 50 },
  { id: 'rose teddy', price: 350 },
  { id: 'love bouquet', price: 500 },
  { id: 'princess', price: 500 },
  { id: 'buffet', price: 20 },
  { id: 'champagne fireworks', price: 25 },
  { id: 'heart fireworks', price: 200 },
  { id: 'get rich', price: 450 },
  { id: 'money machine', price: 1000 },
  { id: 'sweet rose', price: 50 },
  { id: 'golden star', price: 25 },
  { id: 'declaration of love', price: 50 },
  { id: 'njorku elephant', price: 8000 },
  { id: 'super eagle', price: 4500 },
  { id: 'african holidays', price: 7000 },
  { id: 'sports car', price: 5000 },
  { id: 'lion', price: 100000 },
  { id: 'hypersonic', price: 25000 },
  { id: 'white dragon', price: 100000 },
  { id: 'lion castle', price: 70000 },
  { id: 'tiger temple', price: 50000 },
  { id: 'military alliance', price: 80000 },
];

export const getGiftAnimationSource = (giftId?: string): LottieSource => {
  const normalizedId = normalizeGiftKey(giftId);
  return GIFT_ANIMATION_MAP[normalizedId] ?? DEFAULT_GIFT_ANIMATION;
};

export const LIVE_GIFT_ITEMS: ReadonlyArray<LiveGiftItem> = GIFT_PRICES.map(item => ({
  id: item.id,
  name: toDisplayName(item.id),
  price: item.price,
  animationSource: getGiftAnimationSource(item.id),
}));
