// Christmas Offer (Dec 2026) — on orders of XMAS_GIFT_MIN_ORDER or more the shopper picks
// ONE gift from XMAS_GIFT_GROUPS and it is added to the order for XMAS_GIFT_PRICE.
//
// Mirrored in api/_lib/christmasGift.ts: the server re-checks the threshold against its own
// prices and only accepts a gift that is on these lists, so edit BOTH files together.
//
// To end the offer: set XMAS_GIFT_ACTIVE to false here AND in api/_lib/christmasGift.ts.
// Replaces the Diwali free-10ml-attar gift (src/lib/freeGift.ts, removed Dec 2026).

export const XMAS_GIFT_ACTIVE = true;

/** Cart value (after automatic offers, before promo codes; the gift itself not counted). */
export const XMAS_GIFT_MIN_ORDER = 600;
export const XMAS_GIFT_PRICE = 1;

export type GiftGroup = { key: string; label: string; volume: string; ids: string[] };

/** What the shopper can pick from. Each group is one size of one kind of product, so the
 *  picker only has to ask "which scent". A product hidden in the admin drops out of the
 *  picker automatically (and the server refuses it), so these lists can stay generous. */
export const XMAS_GIFT_GROUPS: GiftGroup[] = [
  {
    key: "car",
    // The banner lists "Car Perfume" and "Air Freshener" separately; in this catalogue they
    // are the same hanging car fresheners, so one tab carries both names.
    label: "Car Perfume / Air Freshener",
    volume: "50ml",
    ids: [
      "h-aqua-cool-air-freshener", "h-darbar-attar-air-freshener", "h-divine-mogra-air-freshener",
      "h-floral-fantasy-air-freshener", "h-fresh-forest-air-freshener", "h-fruit-basket-air-freshener",
      "h-garden-of-eden-air-freshener", "h-lavenderous-air-freshener", "h-true-lemon-air-freshener",
    ],
  },
  {
    key: "perfume",
    label: "20ml Perfume",
    volume: "20ml",
    ids: [
      "p-celebrity", "p-sukoon", "p-touch", "p-white-musk", "p-temptation", "p-legend",
      "p-choco-blast", "p-chemistry", "p-flora", "p-oud-forest", "p-srk-eau-de-parfum-100-ml",
      "p-white-oud-eau-de-parfum-100-ml", "p-magnet-eau-de-parfum-100-ml",
      "p-secret-crush-eau-de-parfum-100-ml", "p-gold-chandan-eau-de-parfum-100-ml",
      "p-feelings-eau-de-parfum-100-ml",
    ],
  },
];

export type GiftChoice = { id: string; volume: string };

export const isValidGiftChoice = (c: GiftChoice | null | undefined): c is GiftChoice =>
  !!c && XMAS_GIFT_GROUPS.some((g) => g.volume === c.volume && g.ids.includes(c.id));

export const qualifiesForXmasGift = (base: number) => XMAS_GIFT_ACTIVE && base >= XMAS_GIFT_MIN_ORDER;
