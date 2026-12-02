// Mirror of src/lib/christmasGift.ts — keep in sync.
//
// Christmas Offer: on orders of XMAS_GIFT_MIN_ORDER+ (after automatic offers, before promo
// codes) the shopper's chosen gift is added to the order for XMAS_GIFT_PRICE.

export const XMAS_GIFT_ACTIVE = true;
export const XMAS_GIFT_MIN_ORDER = 600;
export const XMAS_GIFT_PRICE = 1;

const XMAS_GIFT_GROUPS: { volume: string; ids: string[] }[] = [
  {
    volume: "50ml",
    ids: [
      "h-aqua-cool-air-freshener", "h-darbar-attar-air-freshener", "h-divine-mogra-air-freshener",
      "h-floral-fantasy-air-freshener", "h-fresh-forest-air-freshener", "h-fruit-basket-air-freshener",
      "h-garden-of-eden-air-freshener", "h-lavenderous-air-freshener", "h-true-lemon-air-freshener",
    ],
  },
  {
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

/**
 * The ₹1 order line for the chosen gift, or null when the order doesn't qualify or the gift
 * isn't on the list. The line is priced here; the browser only names which gift it wants.
 * No catalogue lookup on purpose: the allow-list above is the guard, and a failed price
 * read must never silently drop a gift the shopper was shown in their cart.
 */
export function christmasGiftLine(choice: any, giftName: unknown, discountedSubtotal: number) {
  if (!XMAS_GIFT_ACTIVE || discountedSubtotal < XMAS_GIFT_MIN_ORDER) return null;
  const id = typeof choice?.id === "string" ? choice.id : "";
  const volume = typeof choice?.volume === "string" ? choice.volume : "";
  if (!XMAS_GIFT_GROUPS.some((g) => g.volume === volume && g.ids.includes(id))) return null;
  const name = typeof giftName === "string" ? giftName.replace(/[^\x20-\x7E]/g, "").trim().slice(0, 60) : "";
  return {
    id,
    volume,
    name: `CHRISTMAS GIFT - ${name || id} (${volume})`,
    price: XMAS_GIFT_PRICE,
    qty: 1,
    gift: true,
  };
}
