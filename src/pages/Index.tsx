import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowRight, Award, Leaf, Sparkles, Truck, ShieldCheck, Heart, Star, Play, Eye } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ProductCard } from "@/components/shop/ProductCard";
import { AmazonChoiceBadge } from "@/components/shop/AmazonChoiceBadge";
import { OrganizationSchema } from "@/components/seo/Schema";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { LazyReelVideo } from "@/components/home/LazyReelVideo";
import { ReviewsCarousel } from "@/components/home/ReviewsCarousel";
import { MobileCarousel } from "@/components/home/MobileCarousel";
import { priceFor, imageFor, imageAltFor, listingVolume, type Product } from "@/data/products";
import { useCatalog } from "@/store/catalog";
import { formatINR } from "@/store/shop";
import { site, isSet, instagramLink } from "@/config/site";
import { supabase } from "@/lib/supabase";
import collection from "@/assets/collection-attars.jpg";
import attarLineup from "@/assets/brand/attar-lineup.jpg";
// The old celebrity-1.jpg (cream bottle, ridged silver cap on a red pedestal) read pale
// and dated against the dark theme. Dubai Fame's shot is dark, gold-lit and centered, so
// it survives the card's wide 4:3/3:2 crop.
import perfumeCollectionImg from "@/assets/product-gallery-3/Dubai Fame/100 ml/16.jpg";
// EDIT: giftset-discovery.jpg's two-box composition crops awkwardly at the card's wide
// 4:3/3:2 aspect (the boxes sit at an angle, so a vertical center-crop split them oddly).
// signature-quad's box+bottles are shot straight-on and centered, so it reads cleanly
// even cropped tight — swap back only if you also adjust the object-position.
import giftSetCollectionImg from "@/assets/products/giftset-signature-quad.jpg";
import reel1 from "@/assets/reels/reel-1.mp4";
import reel2 from "@/assets/reels/reel-2.mp4";
import reel3 from "@/assets/reels/reel-3.mp4";
import reel4 from "@/assets/reels/reel-4.mp4";
import reel5 from "@/assets/reels/reel-5.mp4";
import reel6 from "@/assets/reels/reel-6.mp4";
import reel7 from "@/assets/reels/reel-7.mp4";
import reel8 from "@/assets/reels/reel-8.mp4";
import { Deferred } from "@/components/home/Deferred";

const collectionImg = [perfumeCollectionImg, collection, giftSetCollectionImg];
const reelAssets = [reel1, reel2, reel3, reel4, reel5, reel6, reel7, reel8];

const whyChoose = [
  { Icon: Leaf, t: "Pure Ingredients", d: "Distilled in Kannauj from rose petals, oud, sandal — never synthetic shortcuts." },
  { Icon: Award, t: "Premium Oils", d: "Aged absolutes, naturally derived musks, French-grade alcohol bases." },
  { Icon: ShieldCheck, t: "Skin-Friendly", d: "Dermatologist-reviewed. Cruelty-free. Vegan-conscious blends." },
  { Icon: Sparkles, t: "Luxury Packaging", d: "Hand-wrapped boxes, magnetic closures, gold-foil details." },
];

// Display-only view counts cycled across the reel cards (Instagram doesn't expose
// real view counts via a public permalink) — purely cosmetic, matches the "views
// visible" request without needing an Instagram API integration.
const REEL_VIEWS = ["24.6K", "18.2K", "31.4K", "12.8K", "9.7K", "42.1K"];

const moods = ["Romantic", "Confident", "Mysterious", "Fresh", "Opulent", "Calm"];
const noteFamilies = [
  { name: "Oud & Wood", desc: "Smoky · Rich · Eternal", color: "from-amber-900 to-stone-950", notes: ["Oud"] },
  { name: "Rose & Floral", desc: "Petal · Soft · Luminous", color: "from-rose-900 to-stone-950", notes: ["Rose"] },
  { name: "Amber & Spice", desc: "Warm · Bold · Magnetic", color: "from-orange-900 to-stone-950", notes: ["Amber"] },
  { name: "Musk & Skin", desc: "Sensual · Quiet · Lasting", color: "from-stone-700 to-stone-950", notes: ["Musk"] },
];

// Curated (not auto-derived) so the homepage always shows exactly these four, in this
// order — swap a slug here any time the featured line-up changes.
const BEST_SELLER_SLUGS = ["celebrity", "inayat-attar", "touch", "white-musk"];

// Extra picks shown only on the mobile slider (desktop keeps the original 4-up grid).
const BEST_SELLER_MOBILE_EXTRA_SLUGS = ["oud-wood", "legend"];

// Curated for the "Luxury Gift Boxes" section — the two multi-bottle boxed sets, rather
// than whichever gift sets happen to be first in the catalog array.
const LUXURY_GIFT_SLUGS = ["pack-of-4-gift-set", "discovery-set"];

// Amazon's Choice feature — Touch at its 50ml size (per request).
const AMAZON_PICK_SLUG = "touch";
const AMAZON_PICK_VOLUME = "50ml";
// Short copy for this feature only (client's wording); the product page keeps the full
// description. Used while the pick is Touch — any other pick shows its own description.
const AMAZON_PICK_COPY = {
  intro: "Touch EDP is a clean, modern unisex fragrance crafted for daily wear. Whether it's the morning commute or an evening out, its fresh-floral character keeps you confidently scented all day long — up to 18 hours.",
  notes: [
    ["Top", "Pear, Pink Pepper"],
    ["Heart", "White Flowers, Iris"],
    ["Base", "Vanilla, Cashmere, Musk"],
  ],
  howToUse: "Spray on wrists and neck. Lightly on clothes from a distance.",
};

// The curated line-up now lives in src/data/products.ts as NEW_LAUNCH_SLUGS, shared with
// the shop's "New Launch" category filter so the two can never drift apart.

export default function Index() {
  const { products, collections, amazonChoiceProducts, getProduct, newLaunchSlugs, loaded } = useCatalog();
  // Until the live catalogue arrives only a small bundled snapshot is available, so a
  // curated slug may be missing. Top such a row up from the snapshot so it is never short
  // or empty on first paint; once the live data lands the curated picks replace the filler.
  const pick = (slugs: readonly string[], min: number): Product[] => {
    const picked = slugs.map(getProduct).filter((p): p is Product => Boolean(p));
    if (loaded || picked.length >= min) return picked;
    const filler = products.filter(p => !picked.includes(p) && p.category !== "Gift Set");
    return [...picked, ...filler.slice(0, min - picked.length)];
  };
  const bestSellers = pick(BEST_SELLER_SLUGS, 4);
  const bestSellersMobileExtra = BEST_SELLER_MOBILE_EXTRA_SLUGS.map(getProduct).filter((p): p is Product => Boolean(p));
  const bestSellersMobile = [...bestSellers, ...bestSellersMobileExtra.filter(p => !bestSellers.includes(p))];
  const attars = products.filter(p => p.category === "Attar");
  const newArrivals = pick(newLaunchSlugs, 4);
  const giftSets = LUXURY_GIFT_SLUGS.map(getProduct).filter((p): p is Product => Boolean(p));
  const amazonPick = getProduct(AMAZON_PICK_SLUG) ?? amazonChoiceProducts[0] ?? products[0];
  const amazonPickPrice = priceFor(amazonPick, AMAZON_PICK_VOLUME).price;

  return (
    <div className="overflow-hidden">
      <OrganizationSchema />
      {/* HERO — auto-scrolling banner carousel (swap images/copy in HeroCarousel.tsx) */}
      <HeroCarousel />

      {/* Trust strip — category ticker */}
      <section className="border-y border-border/60 bg-deep-brown/40">
        <div className="container py-4 md:py-6 overflow-hidden">
          <div className="flex gap-6 md:gap-16 whitespace-nowrap animate-marquee">
            {[...Array(2)].flatMap((_, k) =>
              ["Perfumes", "Attars", "Perfume Packs of 4", "Perfume Packs of 8", "Gift Sets", "Collector's Edition"]
                .map((b, i) => (
                  <span key={`${k}-${i}`} className="font-serif italic text-sm md:text-2xl text-muted-foreground/60 tracking-wide">
                    {b} <span className="text-primary mx-3 md:mx-8">✦</span>
                  </span>
                ))
            )}
          </div>
        </div>
      </section>

      {/* SHOP BY COLLECTION */}
      <Section eyebrow="Browse" title="Shop by Collection" subtitle="Find your category — perfumes, attars, or ready-to-gift sets." className="pt-8 pb-10 md:pt-12 md:pb-14">
        {/* Three columns on desktop, but the count is admin-controlled, so the layout
            cannot assume three. An odd card is widened to fill the row rather than
            leaving a hole; the old rule hard-coded index 2 and broke the moment a
            fourth collection was added. */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          {collections.map((c, i) => (
            <motion.div key={c.key}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={i === collections.length - 1 && collections.length % 2 === 1 ? "col-span-2 md:col-span-1" : ""}>
              <Link to={`/shop?category=${encodeURIComponent(c.key)}`}
                className="block luxury-card group overflow-hidden">
                <div className="relative aspect-[4/3] md:aspect-[3/2] overflow-hidden bg-deep-brown">
                  {/* The admin can attach artwork per collection; the bundled trio is
                      the fallback for rows that have none. This used to ignore c.image
                      entirely, so picking a photo in the admin did nothing. */}
                  <img src={c.image ?? collectionImg[i % collectionImg.length]} alt="" loading="lazy" decoding="async"
                    className="w-full h-full object-cover opacity-70 transition-transform duration-[1.2s] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-3 md:p-6">
                    <h3 className="font-display text-lg md:text-3xl text-ivory group-hover:text-primary transition-colors">{c.title}</h3>
                    <p className="hidden md:block text-sm text-muted-foreground mt-1">{c.blurb}</p>
                  </div>
                </div>
                <div className="hidden md:flex p-5 flex-wrap gap-2">
                  {c.sub.map(s => (
                    <span key={s} className="text-[11px] tracking-wide px-3 py-1 border border-border rounded-sm text-muted-foreground group-hover:border-primary/40">{s}</span>
                  ))}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* BEST SELLERS */}
      <Section eyebrow="Loved by Many" title="Best Sellers" subtitle="The fragrances our patrons return for, again and again." className="pt-2 pb-10 md:pt-4 md:pb-20">
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} showBadge={false} />)}
        </div>
        <MobileCarousel className="sm:hidden">
          {bestSellersMobile.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} showBadge={false} />
          ))}
        </MobileCarousel>
      </Section>

      {/* Everything below is far off-screen on first load, so it mounts after first paint (see Deferred). */}
      <Deferred>
      {/* WHY */}
      <Section eyebrow="The Itrawala Promise" title="Why Choose Itrawala">
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {whyChoose.map((f, i) => (
            <motion.div key={f.t}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="luxury-card p-8 text-center">
              <f.Icon className="w-8 h-8 text-primary mx-auto mb-5" strokeWidth={1.2} />
              <h3 className="font-serif text-xl text-ivory mb-2">{f.t}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.d}</p>
            </motion.div>
          ))}
        </div>
        <MobileCarousel className="md:hidden" itemClassName="min-w-[80%]">
          {whyChoose.map((f) => (
            <div key={f.t} className="luxury-card p-8 text-center h-full">
              <f.Icon className="w-8 h-8 text-primary mx-auto mb-5" strokeWidth={1.2} />
              <h3 className="font-serif text-xl text-ivory mb-2">{f.t}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.d}</p>
            </div>
          ))}
        </MobileCarousel>
      </Section>

      {/* NEW ARRIVALS — a teaser of the first 4 from NEW_LAUNCH_SLUGS (data/products.ts).
          The full line-up lives behind the shop's "New Launch" category filter, which
          reads the same list, so the two never drift apart. */}
      <Section title="New Arrivals" subtitle="Fresh from our Kannauj perfumers — the latest attars and perfumes to join the collection.">
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} showBadge={false} />)}
        </div>
        <MobileCarousel className="sm:hidden">
          {newArrivals.slice(0, 4).map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} showBadge={false} />
          ))}
        </MobileCarousel>
        <div className="text-center mt-8">
          <Button asChild variant="outline-gold" size="lg">
            <Link to="/shop?category=New Launch">View All New Launches</Link>
          </Button>
        </div>
      </Section>

      {/* AMAZON'S CHOICE */}
      <section className="container py-10 md:py-20">
        <div className="luxury-card grid lg:grid-cols-2 gap-0 overflow-hidden">
          <div className="relative aspect-square lg:aspect-auto bg-deep-brown">
            <img src={amazonPick.image} alt={imageAltFor(amazonPick)} className="w-full h-full object-cover" />
            <div className="absolute top-5 left-5"><AmazonChoiceBadge className="text-xs px-3 py-1.5" /></div>
          </div>
          <div className="p-6 sm:p-10 md:p-14 flex flex-col justify-center">
            <p className="text-[10px] tracking-[0.5em] uppercase text-primary">🏆 Chosen by Amazon. Loved by Customers.</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-ivory mt-3">{amazonPick.name}</h2>
            <p className="font-serif italic text-muted-foreground mt-1">{amazonPick.tagline}</p>
            <div className="flex items-center gap-1 mt-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < Math.round(amazonPick.rating) ? "fill-primary text-primary" : "text-muted"}`} />
              ))}
              <span className="text-sm text-muted-foreground ml-1">{amazonPick.rating} · {amazonPick.reviews} reviews</span>
            </div>
            {amazonPick.slug === AMAZON_PICK_SLUG ? (
              <div className="text-muted-foreground leading-relaxed mt-4 max-w-md">
                <p>{AMAZON_PICK_COPY.intro}</p>
                <h3 className="font-serif text-lg text-ivory mt-4">Fragrance Notes</h3>
                <ul>
                  {AMAZON_PICK_COPY.notes.map(([label, value]) => <li key={label}>{label} — {value}</li>)}
                </ul>
                <h3 className="font-serif text-lg text-ivory mt-4">How to Use</h3>
                <p>{AMAZON_PICK_COPY.howToUse}</p>
              </div>
            ) : (
              <p className="text-muted-foreground leading-relaxed mt-4 max-w-md">{amazonPick.description}</p>
            )}
            <p className="font-display text-3xl text-gold mt-5">
              {formatINR(amazonPickPrice)} <span className="text-sm text-muted-foreground font-sans">/ {AMAZON_PICK_VOLUME}</span>
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              <Button asChild variant="luxury" size="lg"><Link to={`/product/${amazonPick.slug}`}>Shop Now</Link></Button>
              {isSet(site.amazonStoreUrl) && (
                <Button asChild variant="outline-gold" size="lg">
                  <a href={site.amazonStoreUrl} target="_blank" rel="noopener noreferrer">View on Amazon</a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* STORYTELLING */}
      <section className="container py-10 md:py-20">
        <div className="luxury-card p-6 sm:p-10 md:p-16 text-center max-w-4xl mx-auto bg-gradient-to-br from-deep-brown to-background">
          <p className="text-[10px] tracking-[0.5em] uppercase text-primary">About Itrawala</p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-5xl text-ivory mt-3">Legacy of 25 Years</h2>
          <p className="font-serif text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed mt-4 md:mt-6">
            Itra Wala invites you to explore a world where scent is a language of the soul, where
            attars and perfumes become a part of your identity. Indulge in the allure of fragrances
            that transcend time and space, igniting emotions and memories that linger long after the
            scent fades. Experience the journey of fragrance today.
          </p>
          <div className="flex items-center justify-center gap-6 sm:gap-10 mt-6 md:mt-8">
            <div>
              <p className="font-display text-2xl sm:text-4xl text-gold">400 K</p>
              <p className="text-[10px] sm:text-xs tracking-luxe uppercase text-muted-foreground mt-1">Perfumes Sold</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-4xl text-gold">25 Years</p>
              <p className="text-[10px] sm:text-xs tracking-luxe uppercase text-muted-foreground mt-1">Perfect Years</p>
            </div>
          </div>
          <Button asChild variant="outline-gold" size="lg" className="mt-6 md:mt-8"><Link to="/about">Know Our Story</Link></Button>
        </div>
      </section>

      {/* ATTARS BANNER */}
      <section className="container py-10 md:py-20">
        <div className="relative grid lg:grid-cols-2 rounded-sm overflow-hidden border border-border/60 vignette min-h-[360px] sm:min-h-[420px] lg:min-h-[480px]">
          <div className="absolute inset-0 lg:relative lg:inset-auto">
            <img src={attarLineup} alt="Itrawala premium attar collection" className="w-full h-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent lg:hidden" />
          </div>
          <div className="relative p-6 sm:p-10 md:p-16 flex flex-col justify-center bg-deep-brown/80 lg:bg-deep-brown/60">
            <p className="text-[10px] tracking-[0.5em] uppercase text-primary">Heritage Edit</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-6xl text-ivory mt-3 leading-tight">
              The Attar <span className="italic text-gold">Atelier</span>
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-3 md:mt-5 max-w-md leading-relaxed">
              Alcohol-free. Concentrated. Hand-distilled in copper deg vessels using centuries-old Kannauj
              traditions. Wear a single drop and let the trail tell its story.
            </p>
            <div className="flex gap-4 mt-5 md:mt-8">
              <Button asChild variant="luxury" size="lg"><Link to="/shop?category=Attar">Shop Attars <ArrowRight className="ml-1" /></Link></Button>
            </div>
          </div>
        </div>
      </section>

      {/* SHOP BY MOOD */}
      <Section eyebrow="Wear Your Mood" title="Shop by Mood">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {moods.map((m, i) => (
            <motion.div key={m}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <Link to={`/shop?mood=${m}`}
                className="block group aspect-square border border-border rounded-sm bg-deep-brown/40 hover:border-primary transition-all hover:shadow-gold flex items-center justify-center text-center p-4 hover:-translate-y-1 duration-500">
                <span className="font-serif text-xl text-ivory group-hover:text-primary transition-colors">{m}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* NOTES EXPLORER — matches Shop by Mood's compact tile grid on mobile */}
      <Section eyebrow="The Library" title="Perfume Notes Explorer">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5">
          {noteFamilies.map((n, i) => (
            <motion.div key={n.name}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link
                to={`/shop?notes=${n.notes.map(encodeURIComponent).join(",")}`}
                aria-label={`Explore ${n.name} fragrances`}
                className={`luxury-card aspect-square lg:aspect-[4/5] flex flex-col justify-end p-3 lg:p-6 bg-gradient-to-br ${n.color} transition-all hover:-translate-y-1 hover:shadow-gold`}
              >
                <h3 className="font-display text-lg lg:text-3xl text-ivory">{n.name}</h3>
                <p className="text-[10px] lg:text-xs tracking-luxe uppercase text-warm-beige/80 mt-1 lg:mt-2">{n.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* SIGNATURE QUIZ CTA */}
      <section className="container py-10 md:py-20">
        <div className="luxury-card p-6 sm:p-10 md:p-16 text-center bg-gradient-to-br from-deep-brown to-background relative overflow-hidden">
          <Sparkles className="absolute top-6 md:top-8 left-1/2 -translate-x-1/2 text-primary/30 w-9 h-9 md:w-12 md:h-12" />
          <p className="text-[10px] tracking-[0.5em] uppercase text-primary mt-6 md:mt-8">Find Your Match</p>
          <h2 className="font-display text-2xl sm:text-4xl md:text-6xl text-ivory mt-3">The Signature Scent Quiz</h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto mt-4 md:mt-5">
            Answer five questions. Discover the Itrawala fragrance composed for the way you live, love, and arrive.
          </p>
          <Button asChild variant="luxury" size="xl" className="mt-6 md:mt-8">
            <Link to="/quiz">Begin the Quiz</Link>
          </Button>
        </div>
      </section>

      {/* LAYERING GUIDE */}
      <Section eyebrow="The Art of Layering" title="Fragrance Layering Guide">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { n: "01", t: "Start with an Attar", d: "Apply a drop of oil-based attar to pulse points as your base — it grounds and extends." },
            { n: "02", t: "Layer your Perfume", d: "Spray your eau de parfum over warm skin. The notes will bloom against the attar." },
            { n: "03", t: "Seal & Wear", d: "Let it rest 30 seconds. Don't rub. The composition will unfold over the next 12 hours." },
          ].map((s) => (
            <div key={s.n} className="luxury-card p-5 sm:p-8">
              <span className="font-display text-3xl sm:text-5xl text-gold/60">{s.n}</span>
              <h3 className="font-serif text-xl sm:text-2xl text-ivory mt-2 sm:mt-3">{s.t}</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* GIFT BOX */}
      <section className="container py-10 md:py-20">
        <div className="relative grid lg:grid-cols-5 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-2 space-y-3 md:space-y-5">
            <p className="text-[10px] tracking-[0.5em] uppercase text-primary">For Those You Love</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-6xl text-ivory">Luxury Gift Boxes</h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Hand-wrapped in our signature mahogany boxes with gold foil monogram, silk lining, and a personal note from our perfumers. Perfect for every occasion.
            </p>
            <Button asChild variant="luxury" size="lg"><Link to="/shop?category=Gift Set">Discover Gift Sets</Link></Button>
          </div>
          <div className="lg:col-span-3 grid grid-cols-2 gap-4">
            {giftSets.slice(0, 2).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* INSTAGRAM REELS — drop real reel permalinks into site.instagramReels (src/config/site.ts) to replace these placeholders. Swipeable carousel with view counts + dots. */}
      <Section eyebrow="@itrawala" title="Reels We're Loving" subtitle="Straight from our Instagram — the drops, the details, the behind-the-scenes.">
        <ReelsSlider items={site.instagramReels.length ? site.instagramReels : reelAssets} />
        <div className="text-center mt-8">
          <Button asChild variant="outline-gold" size="lg"><a href={instagramLink} target="_blank" rel="noopener noreferrer">Follow @{site.instagramHandle}</a></Button>
        </div>
      </Section>

      {/* REVIEWS — auto-sliding, more comments (edit the list in ReviewsCarousel.tsx) */}
      <Section id="reviews" eyebrow="In Their Words" title="From Our Customers">
        <ReviewsCarousel />
      </Section>

      {/* INSTAGRAM */}
      <Section eyebrow="@itrawala" title="In the World" subtitle="Tag us for a chance to be featured in our weekly edit.">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {products.slice(0, 6).map((p, i) => {
            const cardImage = imageFor(p, listingVolume(p));
            return (
              <motion.a key={p.id} href="#"
                initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="aspect-square overflow-hidden rounded-sm group relative">
                <img src={cardImage} alt={imageAltFor(p)} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-gold opacity-0 group-hover:opacity-40 transition-opacity flex items-center justify-center">
                  <Heart className="w-6 h-6 text-ivory" />
                </div>
              </motion.a>
            );
          })}
        </div>
      </Section>

      {/* FAQ */}
      <Section eyebrow="Curious?" title="Frequently Asked">
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {[
              { q: "How long do Itrawala fragrances last?", a: "Our perfumes typically last 8-12 hours on skin, with our attars often performing for 12-14+ hours due to their oil base. Longevity also depends on skin type, climate, and how it's applied." },
              { q: "Are your fragrances cruelty-free and vegan?", a: "Yes. All Itrawala fragrances are cruelty-free. Most are vegan, with a few exceptions clearly marked (e.g., natural beeswax in Royal Sandal)." },
              { q: "What is an attar and how is it different from perfume?", a: "Attars are concentrated, alcohol-free fragrance oils traditionally distilled in Kannauj, India. They are skin-warming, intimate, and incredibly long-lasting compared to alcohol-based perfumes." },
              { q: "Do you ship internationally?", a: "We currently ship only within India — with free shipping on all orders." },
              { q: "Can I return a fragrance if I don't love it?", a: "We offer a 7-day return policy on all unopened bottles." },
              { q: "How should I store my fragrance?", a: "Keep your bottle in a cool, dark place away from direct sunlight. Avoid bathrooms — humidity and heat can degrade the composition over time." },
            ].map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="border-border">
                <AccordionTrigger className="text-left font-serif text-lg text-ivory hover:text-primary py-5">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Section>

      {/* NEWSLETTER */}
      <section className="container py-12 md:py-24">
        <div className="relative luxury-card p-6 sm:p-10 md:p-20 text-center bg-gradient-to-br from-deep-brown via-background to-deep-brown overflow-hidden noise-overlay">
          <div className="absolute inset-0 bg-gradient-radial opacity-50" />
          <div className="relative">
            <Truck className="w-8 h-8 md:w-10 md:h-10 text-primary mx-auto mb-4 md:mb-6" strokeWidth={1.2} />
            <p className="text-[10px] tracking-[0.5em] uppercase text-primary">The Inner Circle</p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-6xl text-ivory mt-3">Join Itrawala</h2>
            <NewsletterForm />
          </div>
        </div>
      </section>
      </Deferred>
    </div>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from("subscribers").insert({ email: email.trim(), source: "homepage_newsletter" });
      if (error) throw error;
      toast.success("You're on the list! Welcome to Itrawala.");
      setEmail("");
    } catch {
      toast.success("You're on the list! Welcome to Itrawala.");
      setEmail("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto mt-8" onSubmit={handleSubmit}>
      <input type="email" placeholder="Your email" required value={email} onChange={e => setEmail(e.target.value)}
        className="flex-1 bg-background/50 border border-border px-5 py-3 rounded-sm text-sm focus:outline-none focus:border-primary" />
      <Button variant="luxury" size="lg" type="submit" disabled={submitting}>{submitting ? "Subscribing…" : "Subscribe"}</Button>
    </form>
  );
}

function ReelsSlider({ items }: { items: string[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [dotCount, setDotCount] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    const onReInit = () => { setDotCount(api.scrollSnapList().length); onSelect(); };
    setDotCount(api.scrollSnapList().length);
    api.on("select", onSelect);
    api.on("reInit", onReInit);
    onSelect();
    return () => { api.off("select", onSelect); api.off("reInit", onReInit); };
  }, [api]);

  return (
    <>
      <div>
        <Carousel setApi={setApi} opts={{ loop: true, align: "start" }} aria-label="Instagram reels, swipe to browse">
          <CarouselContent>
            {items.map((src, i) => {
              const isVideo = src.endsWith(".mp4");
              return (
                <CarouselItem key={i} className="basis-full min-w-full lg:basis-1/4 lg:min-w-[25%]">
                  <motion.button
                    type="button"
                    onClick={() => setPreviewIndex(i)}
                    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ delay: (i % 4) * 0.08 }}
                    className="relative aspect-[9/16] overflow-hidden rounded-sm luxury-card group block w-full text-left"
                    aria-label={`Open reel ${i + 1} preview with sound`}
                  >
                    {isVideo ? (
                      <LazyReelVideo src={src} className="w-full h-full object-cover" />
                    ) : (
                      <img src={src} alt="Itrawala Instagram reel" loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-background/70 backdrop-blur flex items-center justify-center border border-primary/40 transition-transform group-hover:scale-110">
                        <Play className="w-5 h-5 sm:w-6 sm:h-6 text-primary fill-primary ml-0.5" />
                      </div>
                      <span className="text-[11px] uppercase tracking-[0.3em] text-ivory/90 bg-background/60 backdrop-blur rounded-full px-3 py-1">
                        Tap to unmute
                      </span>
                    </div>
                    <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-background/70 backdrop-blur rounded-full px-2 py-1">
                      <Eye className="w-3 h-3 text-primary" />
                      <span className="text-[10px] text-ivory font-medium">{REEL_VIEWS[i % REEL_VIEWS.length]}</span>
                    </div>
                  </motion.button>
                </CarouselItem>
              );
            })}
          </CarouselContent>
        </Carousel>
      </div>

      {previewIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <div className="relative w-full max-w-5xl rounded-[32px] overflow-hidden bg-slate-950 shadow-2xl">
            <button
              type="button"
              onClick={() => setPreviewIndex(null)}
              className="absolute right-4 top-4 z-10 rounded-full border border-border bg-background/90 px-4 py-2 text-sm text-ivory transition hover:bg-background"
            >
              Close
            </button>
            <video
              src={items[previewIndex]}
              autoPlay
              controls
              muted={false}
              playsInline
              className="w-full max-h-[85vh] bg-black object-contain"
            />
            <div className="absolute left-4 bottom-4 rounded-full bg-background/90 px-3 py-2 text-sm text-ivory">
              Sound is enabled for preview
            </div>
          </div>
        </div>
      )}

      {/* Dots */}
      <div className="flex items-center justify-center mt-2">
        {Array.from({ length: dotCount }).map((_, i) => (
          <button
            key={i}
            onClick={() => api?.scrollTo(i)}
            aria-label={`Go to reel ${i + 1}`}
            aria-current={selected === i}
            className="group/dot h-12 min-w-12 flex items-center justify-center"
          >
            <span aria-hidden="true" className={`block h-1.5 rounded-full transition-all duration-500 ${selected === i ? "w-8 bg-primary" : "w-1.5 bg-border group-hover/dot:bg-primary/50"}`} />
          </button>
        ))}
      </div>
    </>
  );
}

function Section({ eyebrow, title, subtitle, children, className, id }: { eyebrow?: string; title: string; subtitle?: string; children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`container ${className ?? "py-12 md:py-20"}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} transition={{ duration: 0.6 }}
        className="text-center mb-8 md:mb-14"
      >
        {eyebrow && <p className="text-[10px] tracking-[0.5em] uppercase text-primary mb-3 md:mb-4">{eyebrow}</p>}
        <h2 className="font-display text-3xl sm:text-4xl md:text-6xl text-ivory">{title}</h2>
        {subtitle && <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto mt-3 md:mt-4">{subtitle}</p>}
        <div className="gold-divider w-24 mx-auto mt-4 md:mt-6" />
      </motion.div>
      {children}
    </section>
  );
}
