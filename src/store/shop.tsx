import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { Product, products, priceFor, listingVolume } from "@/data/products";
import { qualifiesForXmasGift, isValidGiftChoice, XMAS_GIFT_PRICE, XMAS_GIFT_MIN_ORDER, GiftChoice } from "@/lib/christmasGift";
import { computeOffers, offerNudge, OfferLine } from "@/lib/offers";
import { clearReservation } from "@/lib/cartReservation";
import { computeCoupon, CouponResult } from "@/lib/coupons";
import { trackAddToCart } from "@/lib/pixel";
import { useCatalog } from "@/store/catalog";

type CartItem = { product: Product; qty: number; volume: string };
/** A cart line is identified by product + size, so 50ml and 100ml of the same fragrance
 *  are tracked (and priced) separately instead of merging into one line. */
const lineKey = (id: string, volume: string) => `${id}::${volume}`;
type Ctx = {
  cart: CartItem[];
  wishlist: string[];
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  addToCart: (p: Product, qty?: number, volume?: string) => void;
  removeFromCart: (id: string, volume: string) => void;
  updateQty: (id: string, volume: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  subtotal: number;
  /** Friendship Sale auto-discount (subtotal is pre-discount; total = subtotal − offerDiscount). */
  offerDiscount: number;
  offers: OfferLine[];
  /** Copy nudging the shopper to complete/extend an offer, or null. */
  offerNudge: string | null;
  itemCount: number;
  /** Christmas Offer: true while the cart (after automatic offers) is at/above the minimum. */
  giftEligible: boolean;
  /** Rupees still needed to unlock the gift (0 once eligible or with an empty cart). */
  giftShortfall: number;
  /** The shopper's chosen ₹1 gift — only set while eligible. Not a cart line: it has no
   *  quantity control, and checkout sends it separately for the server to price. */
  christmasGift: { product: Product; volume: string } | null;
  /** XMAS_GIFT_PRICE while a gift is chosen and eligible, else 0 — add it to the total. */
  giftCharge: number;
  chooseGift: (choice: GiftChoice | null) => void;
  /** Promo code the shopper entered (kept here so it survives cart → checkout). */
  coupon: string;
  setCoupon: (code: string) => void;
  /** Optimistic discount for display. The server re-validates before charging — it alone
   *  can check the first-order-only rule, which needs a database lookup. */
  couponDiscount: number;
  couponResult: CouponResult;
};

const ShopCtx = createContext<Ctx | null>(null);

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("itr_cart") || "[]") as CartItem[];
      // Carts saved before size-aware pricing shipped won't have a `volume` — backfill
      // with the listing size (matches the bottle photo) so old sessions don't crash.
      // Product objects are re-resolved by id: the saved copy carries image URLs hashed by
      // an older build, which 404 as broken images once a deploy changes the filenames.
      return raw.map(i => ({ ...i, product: products.find(p => p.id === i.product.id) ?? i.product, volume: i.volume || listingVolume(i.product) }));
    } catch { return []; }
  });
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("itr_wish") || "[]"); } catch { return []; }
  });
  const [cartOpen, setCartOpen] = useState(false);
  // Keep cart lines pointing at the live catalogue's product (fresh images, prices, names).
  const { productById } = useCatalog();
  useEffect(() => {
    setCart(prev => {
      if (!prev.some(i => { const f = productById(i.product.id); return f && f !== i.product; })) return prev;
      return prev.map(i => ({ ...i, product: productById(i.product.id) ?? i.product }));
    });
  }, [productById]);
  const [coupon, setCoupon] = useState<string>(() => {
    try { return localStorage.getItem("itr_coupon") || ""; } catch { return ""; }
  });

  useEffect(() => { localStorage.setItem("itr_coupon", coupon); }, [coupon]);
  useEffect(() => { localStorage.setItem("itr_cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("itr_wish", JSON.stringify(wishlist)); }, [wishlist]);

  const addToCart = (p: Product, qty = 1, volume?: string) => {
    const vol = volume || listingVolume(p);
    setCart(prev => {
      const ex = prev.find(i => lineKey(i.product.id, i.volume) === lineKey(p.id, vol));
      if (ex) return prev.map(i => lineKey(i.product.id, i.volume) === lineKey(p.id, vol) ? { ...i, qty: i.qty + qty } : i);
      return [...prev, { product: p, qty, volume: vol }];
    });
    setCartOpen(true);
    // Tracked here rather than at each button, so every add-to-cart entry point
    // (shop card, product page, sticky mobile CTA) reports without duplication.
    trackAddToCart({ id: p.id, name: p.name, category: p.category, price: priceFor(p, vol).price, qty });
  };
  const removeFromCart = (id: string, volume: string) =>
    setCart(prev => prev.filter(i => lineKey(i.product.id, i.volume) !== lineKey(id, volume)));
  const updateQty = (id: string, volume: string, qty: number) =>
    setCart(prev => qty <= 0
      ? prev.filter(i => lineKey(i.product.id, i.volume) !== lineKey(id, volume))
      : prev.map(i => lineKey(i.product.id, i.volume) === lineKey(id, volume) ? { ...i, qty } : i));
  // Also drops the reservation countdown — an emptied cart (checkout completed, or the
  // shopper cleared it) has nothing left to reserve.
  const clearCart = () => {
    clearReservation();
    setCoupon("");
    setGiftChoice(null);
    setCart([]);
  };
  const toggleWishlist = (id: string) =>
    setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const subtotal = useMemo(() => cart.reduce((s, i) => s + priceFor(i.product, i.volume).price * i.qty, 0), [cart]);
  const itemCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  // Friendship Sale offers — computed from the same line prices the cart displays; the
  // server re-derives the identical discount in api/checkout/initiate for the real charge.
  const offerState = useMemo(() => {
    const lines = cart.map(i => ({ id: i.product.id, qty: i.qty, unitPrice: priceFor(i.product, i.volume).price }));
    return { ...computeOffers(lines), nudge: offerNudge(lines) };
  }, [cart]);

  // Promo code lives here rather than in Cart's local state so it survives the trip to
  // checkout — it used to be a useState inside the cart page, so the discount the shopper
  // was shown silently vanished on the next screen and they were charged full price.
  const discountedSubtotal = Math.max(0, subtotal - offerState.discount);
  const couponResult = useMemo(
    () => computeCoupon(coupon, discountedSubtotal, offerState.discount),
    [coupon, discountedSubtotal, offerState.discount]
  );
  // Optimistic: the server still has the last word (first-order-only can't be checked here).
  const couponDiscount = couponResult.valid ? couponResult.discount : 0;

  // Christmas Offer: the shopper picks the gift. The choice is remembered (and survives a
  // reload) even if the cart dips under the minimum, so it comes back by itself when they
  // add something — but it's only applied, shown and charged while the cart qualifies.
  const [giftChoice, setGiftChoice] = useState<GiftChoice | null>(() => {
    try {
      const c = JSON.parse(localStorage.getItem("itr_xmas_gift") || "null");
      return isValidGiftChoice(c) ? c : null;
    } catch { return null; }
  });
  useEffect(() => {
    try { giftChoice ? localStorage.setItem("itr_xmas_gift", JSON.stringify(giftChoice)) : localStorage.removeItem("itr_xmas_gift"); } catch { /* storage unavailable */ }
  }, [giftChoice]);
  const chooseGift = (choice: GiftChoice | null) => setGiftChoice(isValidGiftChoice(choice) ? { id: choice.id, volume: choice.volume } : null);
  const giftEligible = cart.length > 0 && qualifiesForXmasGift(discountedSubtotal);
  const giftShortfall = cart.length > 0 && !giftEligible ? Math.max(0, XMAS_GIFT_MIN_ORDER - discountedSubtotal) : 0;
  const giftProduct = giftEligible && giftChoice ? productById(giftChoice.id) ?? null : null;
  const christmasGift = giftProduct && giftChoice ? { product: giftProduct, volume: giftChoice.volume } : null;
  const giftCharge = christmasGift ? XMAS_GIFT_PRICE : 0;

  return (
    <ShopCtx.Provider value={{ cart, wishlist, cartOpen, setCartOpen, addToCart, removeFromCart, updateQty, clearCart, toggleWishlist, subtotal, offerDiscount: offerState.discount, offers: offerState.offers, offerNudge: offerState.nudge, itemCount, giftEligible, giftShortfall, christmasGift, giftCharge, chooseGift, coupon, setCoupon, couponDiscount, couponResult }}>
      {children}
    </ShopCtx.Provider>
  );
}

export const useShop = () => {
  const c = useContext(ShopCtx);
  if (!c) throw new Error("useShop must be inside ShopProvider");
  return c;
};

export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;
