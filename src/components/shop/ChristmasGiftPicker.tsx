import { useMemo, useState } from "react";
import { Check, Gift } from "lucide-react";
import { imageFor, priceFor } from "@/data/products";
import { useShop, formatINR } from "@/store/shop";
import { useCatalog } from "@/store/catalog";
import { XMAS_GIFT_ACTIVE, XMAS_GIFT_GROUPS, XMAS_GIFT_PRICE } from "@/lib/christmasGift";
import sukoonBottle from "@/assets/Product Gallery/Sukoon/20 ml/46.jpg";
import type { Product } from "@/data/products";

// Sukoon's usual 20ml lead photo is a text-heavy fragrance-profile card; the gift tiles
// show a plain bottle shot like the others. Set here so live catalogue rows don't undo it.
const giftImage = (p: Product, volume: string) =>
  p.id === "p-sukoon" && volume === "20ml" ? sukoonBottle : imageFor(p, volume);

/**
 * The Christmas Offer in the cart: a nudge below the minimum, a picker once the cart
 * qualifies, and the chosen gift as a fixed ₹1 row (with "Change") after that.
 * Used by the cart page, the cart drawer and the checkout summary.
 */
export function ChristmasGiftPicker({ compact = false }: { compact?: boolean }) {
  const { cart, giftEligible, giftShortfall, christmasGift, chooseGift } = useShop();
  const { productById } = useCatalog();
  const [editing, setEditing] = useState(false);
  const [groupKey, setGroupKey] = useState(XMAS_GIFT_GROUPS[0].key);

  // Only what's still on sale in that size — a product hidden in the admin drops out.
  const groups = useMemo(
    () =>
      XMAS_GIFT_GROUPS.map((g) => ({
        ...g,
        options: g.ids
          .map((id) => productById(id))
          .filter((p): p is NonNullable<typeof p> => !!p && p.volume.includes(g.volume)),
      })).filter((g) => g.options.length > 0),
    [productById]
  );

  if (!XMAS_GIFT_ACTIVE || cart.length === 0 || groups.length === 0) return null;

  if (!giftEligible) {
    return (
      <div className="rounded-sm border border-primary/40 bg-primary/10 px-3 py-2 text-xs text-primary flex items-center gap-2">
        <Gift className="w-3.5 h-3.5 shrink-0" />
        <span>
          Add <span className="font-semibold">{formatINR(giftShortfall)}</span> more to get a Christmas gift for just {formatINR(XMAS_GIFT_PRICE)} 🎁
        </span>
      </div>
    );
  }

  if (christmasGift && !editing) {
    const { product, volume } = christmasGift;
    const worth = priceFor(product, volume).price;
    return (
      <div className="flex gap-3 items-center rounded-sm border border-primary/40 bg-primary/10 p-3">
        <img src={giftImage(product, volume)} alt={product.name} className={compact ? "w-14 h-16 object-cover rounded-sm" : "w-16 h-20 object-cover rounded-sm"} />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-primary flex items-center gap-1.5"><Gift className="w-3.5 h-3.5 shrink-0" /> Christmas Gift</p>
          <p className="font-serif text-ivory truncate">{product.name} · {volume}</p>
          <button type="button" onClick={() => setEditing(true)} className="text-[11px] text-muted-foreground hover:text-ivory underline">
            Change gift
          </button>
        </div>
        <span className="text-gold font-serif text-right">
          {worth > XMAS_GIFT_PRICE && <span className="block text-[11px] text-muted-foreground line-through">{formatINR(worth)}</span>}
          {formatINR(XMAS_GIFT_PRICE)}
        </span>
      </div>
    );
  }

  const active = groups.find((g) => g.key === groupKey) ?? groups[0];
  return (
    <div className="rounded-sm border border-primary/40 bg-primary/10 p-3 space-y-3">
      <div>
        <p className="font-serif text-lg text-gold flex items-center gap-2">
          <Gift className="w-4 h-4 shrink-0 text-primary" /> Christmas Offer: pick your gift for {formatINR(XMAS_GIFT_PRICE)}
        </p>
        <p className="text-[11px] text-muted-foreground mt-0.5">Your order qualifies. Choose any one below.</p>
      </div>

      {groups.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist">
          {groups.map((g) => (
            <button
              key={g.key}
              type="button"
              role="tab"
              aria-selected={g.key === active.key}
              onClick={() => setGroupKey(g.key)}
              className={`px-3 py-1.5 rounded-sm text-xs border transition-colors ${
                g.key === active.key ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-ivory"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      )}

      <div className={`grid gap-2 overflow-y-auto pr-1 ${compact ? "grid-cols-3 max-h-64" : "grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 max-h-96"}`}>
        {active.options.map((p) => {
          const selected = christmasGift?.product.id === p.id && christmasGift.volume === active.volume;
          const worth = priceFor(p, active.volume).price;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => { chooseGift({ id: p.id, volume: active.volume }); setEditing(false); }}
              className={`relative text-left rounded-sm border bg-background/40 p-1.5 transition-colors ${selected ? "border-primary" : "border-border hover:border-primary/60"}`}
            >
              {selected && <Check className="absolute top-2 right-2 w-4 h-4 text-primary bg-background rounded-full p-0.5" />}
              <img src={giftImage(p, active.volume)} alt={p.name} loading="lazy" className="w-full aspect-[4/5] object-cover rounded-sm" />
              <p className="font-serif text-sm text-ivory leading-tight mt-1 line-clamp-2">{p.name.replace(/ Eau De Parfum$/i, "").replace(/ (Air Freshener|Car Perfume)$/i, "")}</p>
              {worth > 0 && <p className="text-[10px] text-muted-foreground"><span className="line-through">{formatINR(worth)}</span> <span className="text-primary">{formatINR(XMAS_GIFT_PRICE)}</span></p>}
            </button>
          );
        })}
      </div>

      {christmasGift && (
        <button type="button" onClick={() => setEditing(false)} className="text-[11px] text-muted-foreground hover:text-ivory underline">
          Keep {christmasGift.product.name}
        </button>
      )}
    </div>
  );
}
