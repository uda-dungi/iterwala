import { useMemo, useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Filter, ShieldCheck, X } from "lucide-react";
import { priceFor, listingVolume, DIVINE_COLLECTION_CATEGORY, DIVINE_COLLECTION_SLUGS, WINTER_SPECIALS_CATEGORY, WINTER_SPECIALS_SLUGS, type Product } from "@/data/products";
import { useCatalog } from "@/store/catalog";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const genders = ["Men", "Women", "Unisex"];
// "Divine Series" is a virtual category (see DIVINE_COLLECTION_SLUGS) — a curated slug
// list rather than a `category` value, so its products stay Gift Sets too. It is listed
// unconditionally; if the slug list is ever emptied, the grid below says "coming soon"
// instead of the generic "adjust your filters", which would blame the shopper.
const categories = [
  WINTER_SPECIALS_CATEGORY, "Perfume", "Attar", "Gift Set", "New Launch", "Collector's Edition", DIVINE_COLLECTION_CATEGORY,
  "Car Perfume", "Air Freshener", "Camphor", "Resin", "Floral Water",
];
const noteList = ["Oud", "Rose", "Saffron", "Amber", "Sandalwood", "Musk", "Vanilla", "Jasmine"];
const occasions = ["Evening", "Daily Wear", "Date Night", "Office", "Formal", "Festive"];

export default function Shop() {
  const { products, newLaunchSlugs, tradingSince, loaded } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState(params.get("sort") || "popular");
  const [price, setPrice] = useState<[number]>([4000]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedNotes, setSelectedNotes] = useState<string[]>(() => {
    const notes = params.get("notes");
    return notes ? notes.split(",").filter(Boolean).map(decodeURIComponent) : [];
  });
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState(() => params.get("search") || "");

  useEffect(() => {
    const notes = params.get("notes");
    setSelectedNotes(notes ? notes.split(",").filter(Boolean).map(decodeURIComponent) : []);
  }, [params.toString()]);

  useEffect(() => {
    setSearchInput(params.get("search") || "");
  }, [params.toString()]);

  // The navbar's "New Launches" link points at /shop?sort=new. When the user is
  // already on /shop, React Router swaps the query string without remounting this
  // component, so a mount-only useState left the grid on "popular" and the click
  // appeared to do nothing.
  useEffect(() => {
    setSort(params.get("sort") || "popular");
  }, [params.toString()]);

  const selectedGender = params.get("gender");
  const selectedCategory = params.get("category");
  const selectedMood = params.get("mood");
  const search = searchInput;

  const toggleParam = (key: string, val: string) => {
    const next = new URLSearchParams(params);
    if (next.get(key) === val) next.delete(key); else next.set(key, val);
    setParams(next, { replace: true });
  };

  const updateNotesParam = (nextNotes: string[]) => {
    const next = new URLSearchParams(params);
    if (nextNotes.length) next.set("notes", nextNotes.map(encodeURIComponent).join(","));
    else next.delete("notes");
    setParams(next, { replace: true });
  };

  const toggleInList = (list: string[], val: string, setList: (v: string[]) => void) => {
    const next = list.includes(val) ? list.filter(v => v !== val) : [...list, val];
    setList(next);
    if (setList === setSelectedNotes) {
      updateNotesParam(next);
    }
  };

  const setSearch = (val: string) => {
    setSearchInput(val);
    const next = new URLSearchParams(params);
    if (val) next.set("search", val); else next.delete("search");
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matchesSearch = (p: Product) =>
      !q || [
        p.name, p.tagline, p.category, p.gender, p.description,
        ...p.notes.top, ...p.notes.heart, ...p.notes.base,
        ...p.moods, ...p.occasions,
      ].some(s => s.toLowerCase().includes(q));

    const allNotes = (p: Product) => [...p.notes.top, ...p.notes.heart, ...p.notes.base].map(n => n.toLowerCase());

    const matchesGender = (productGender: Product["gender"]) => {
      if (!selectedGender) return true;
      if (selectedGender === "Unisex") return true;
      return productGender === selectedGender || productGender === "Unisex";
    };

    // "New Launch" is a virtual category: no product carries it as its `category`
    // (they're all Perfume/Attar/Gift Set/Collector's Edition), so matching on the
    // category string returned an empty grid. It maps to the same curated line-up the
    // homepage New Arrivals strip shows — NOT the `newArrival` flag, which is set on 58
    // of 79 products and would hand back most of the catalogue.
    const matchesCategory = (p: Product) => {
      if (!selectedCategory) return true;
      if (selectedCategory === "New Launch") return newLaunchSlugs.includes(p.slug);
      // Same virtual-category treatment: curated slug list, not a `category` value.
      if (selectedCategory === DIVINE_COLLECTION_CATEGORY) return DIVINE_COLLECTION_SLUGS.includes(p.slug);
      if (selectedCategory === WINTER_SPECIALS_CATEGORY) return WINTER_SPECIALS_SLUGS.includes(p.slug);
      return p.category === selectedCategory;
    };

    let r = products.filter(p => {
      const priceForDefault = priceFor(p, listingVolume(p)).price;
      return (
        matchesGender(p.gender) &&
        matchesCategory(p) &&
        (!selectedMood || p.moods.some(m => m.toLowerCase() === selectedMood.toLowerCase())) &&
        priceForDefault <= price[0] &&
        (selectedNotes.length === 0 || selectedNotes.some(n => allNotes(p).some(pn => pn.includes(n.toLowerCase())))) &&
        (selectedOccasions.length === 0 || selectedOccasions.some(o => p.occasions.some(po => po.toLowerCase() === o.toLowerCase()))) &&
        matchesSearch(p)
      );
    });
    if (sort === "price-low") r = [...r].sort((a, b) => priceFor(a, listingVolume(a)).price - priceFor(b, listingVolume(b)).price);
    if (sort === "price-high") r = [...r].sort((a, b) => priceFor(b, listingVolume(b)).price - priceFor(a, listingVolume(a)).price);
    if (sort === "new") r = r.filter(p => p.newArrival).concat(r.filter(p => !p.newArrival));
    if (sort === "best") r = r.filter(p => p.bestSeller).concat(r.filter(p => !p.bestSeller));
    return r;
    // `products` and `newLaunchSlugs` belong here: the catalogue starts as the bundled
    // snapshot and is replaced when the live fetch resolves. Without them this memo
    // keeps serving the snapshot forever, so admin edits never reach the shop grid.
  }, [products, newLaunchSlugs, selectedGender, selectedCategory, selectedMood, price, search, sort, selectedNotes, selectedOccasions]);

  // Mounting all ~80 cards (each with images, stars and buttons) in one go is what froze
  // phones on this page — especially when returning to it after adding to cart. Render a
  // first screenful and extend as the shopper nears the bottom.
  const PAGE_SIZE = 12;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [filtered]);
  const hasMore = visibleCount < filtered.length;
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const io = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) setVisibleCount(c => c + PAGE_SIZE); },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, visibleCount]);

  const Filters = () => (
    <aside className="space-y-8">
      <div>
        <h3 className="text-xs tracking-luxe uppercase text-primary mb-3">Search</h3>
        <Input placeholder="Find a scent..." value={searchInput} onChange={e => setSearch(e.target.value)} />
      </div>
      <FilterGroup title="Gender">
        {genders.map(g => (
          <FilterCheck key={g} label={g} checked={selectedGender === g} onClick={() => toggleParam("gender", g)} />
        ))}
      </FilterGroup>
      <FilterGroup title="Category">
        {categories.map(c => (
          <FilterCheck key={c} label={c} checked={selectedCategory === c} onClick={() => toggleParam("category", c)} />
        ))}
      </FilterGroup>
      <FilterGroup title="Price">
        <Slider value={price} onValueChange={(v) => setPrice(v as [number])} max={4000} step={100} className="mt-4" />
        <p className="text-xs text-muted-foreground mt-2">Up to ₹{price[0].toLocaleString("en-IN")}</p>
      </FilterGroup>
      <FilterGroup title="Fragrance Notes">
        <div className="flex flex-wrap gap-2">
          {noteList.map(n => (
            <button key={n} onClick={() => toggleInList(selectedNotes, n, setSelectedNotes)}
              className={`text-xs px-3 py-1 border rounded-sm transition-colors ${selectedNotes.includes(n) ? "border-primary text-primary bg-primary/10" : "border-border hover:border-primary hover:text-primary"}`}>
              {n}
            </button>
          ))}
        </div>
      </FilterGroup>
      <FilterGroup title="Occasion">
        <div className="flex flex-wrap gap-2">
          {occasions.map(o => (
            <button key={o} onClick={() => toggleInList(selectedOccasions, o, setSelectedOccasions)}
              className={`text-xs px-3 py-1 border rounded-sm transition-colors ${selectedOccasions.includes(o) ? "border-primary text-primary bg-primary/10" : "border-border hover:border-primary hover:text-primary"}`}>
              {o}
            </button>
          ))}
        </div>
      </FilterGroup>
      {(selectedNotes.length > 0 || selectedOccasions.length > 0 || selectedGender || selectedCategory || price[0] < 4000) && (
        <button
          onClick={() => {
            setSelectedNotes([]); setSelectedOccasions([]); setPrice([4000]);
            const next = new URLSearchParams(params);
            next.delete("gender"); next.delete("category"); next.delete("notes");
            setParams(next, { replace: true });
          }}
          className="text-xs text-primary hover:text-gold underline underline-offset-2"
        >
          Clear all filters
        </button>
      )}
    </aside>
  );

  return (
    <div>
      {/* Page header */}
      {/* The Winter Specials banner lands here (?category=Winter Specials), so the header
          carries the banner's own headline instead of the generic one. */}
      <section className="container pt-8 pb-6 sm:pt-12 sm:pb-10 text-center">
        {selectedCategory === WINTER_SPECIALS_CATEGORY ? (
          <>
            <p className="text-[10px] tracking-[0.5em] uppercase text-primary">Winter Specials</p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-7xl text-ivory mt-3">
              Warm Notes for a <span className="italic font-serif text-gold">Colder Season</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto mt-3 sm:mt-4">
              Rich, deep scents of oud, tobacco, vanilla, amber and cinnamon that stay with you all day.
            </p>
          </>
        ) : (
          <>
            <p className="text-[10px] tracking-[0.5em] uppercase text-primary">The Collection</p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-7xl text-ivory mt-3">Shop Fragrances</h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto mt-3 sm:mt-4">
              Explore our complete library of perfumes, attars, and gift sets — composed for every mood and moment.
            </p>
          </>
        )}
        <div className="gold-divider w-24 mx-auto mt-4 sm:mt-6" />
      </section>

      <div className="container pb-14 sm:pb-24 grid lg:grid-cols-[260px_1fr] gap-6 lg:gap-10">
        <div className="hidden lg:block sticky top-32 self-start max-h-[calc(100vh-9rem)] overflow-y-auto pr-1">
          {Filters()}
        </div>

        <div>
          <div className="flex items-center justify-between mb-5 sm:mb-8 gap-3 flex-wrap">
            <p className="text-xs sm:text-sm text-muted-foreground">{filtered.length} fragrances</p>
            <div className="flex items-center gap-2 sm:gap-3">
              <Button variant="outline-gold" size="sm" className="lg:hidden" onClick={() => setFilterOpen(true)}>
                <Filter className="w-4 h-4 mr-1" /> Filter
              </Button>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-36 sm:w-44 border-border text-xs sm:text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Popularity</SelectItem>
                  <SelectItem value="new">New Arrivals</SelectItem>
                  <SelectItem value="best">Best Sellers</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Trust badge — same gold band, shield icon, and copy as the Collector's
              Edition page's trust line (src/components/product/CollectorStory.tsx),
              adapted to sit inside this column rather than full-bleed. Links to the
              homepage reviews section. */}
          <a
            href="/#reviews"
            className="mb-5 sm:mb-8 flex items-center justify-center gap-3 md:gap-4 rounded-sm bg-gradient-gold px-4 py-4 md:py-5 text-center text-primary-foreground transition-opacity hover:opacity-90"
          >
            <ShieldCheck className="w-5 h-5 md:w-6 md:h-6 shrink-0" strokeWidth={1.5} />
            <p className="font-serif text-base sm:text-xl md:text-2xl tracking-wide">
              Trusted by online customers since {tradingSince}
            </p>
          </a>

          {filtered.length === 0 && !loaded ? (
            // Only a handful of products ship in the bundle; the rest arrive from the live
            // catalogue, so an empty filter result before that is "not loaded yet", not "none".
            <p className="text-center py-14 sm:py-24 text-muted-foreground" aria-busy="true">Loading the collection…</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-14 sm:py-24">
              {selectedCategory === DIVINE_COLLECTION_CATEGORY && DIVINE_COLLECTION_SLUGS.length === 0 ? (
                <>
                  <p className="font-serif text-xl sm:text-2xl text-ivory">The Divine Series is coming soon</p>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">
                    Our Janmashtami line-up is being curated. In the meantime, explore our{" "}
                    <Link to="/shop?category=Attar" className="text-primary underline underline-offset-2">alcohol-free attars</Link>.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-serif text-xl sm:text-2xl text-ivory">No fragrances found</p>
                  <p className="text-sm sm:text-base text-muted-foreground mt-2">Try adjusting your filters.</p>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {filtered.slice(0, visibleCount).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}
          {filtered.length > 0 && hasMore && (
            <div ref={sentinelRef} className="flex justify-center py-8">
              <Button variant="outline-gold" size="sm" onClick={() => setVisibleCount(c => c + PAGE_SIZE)}>Show more</Button>
            </div>
          )}
        </div>
      </div>

      {filterOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-background/80" onClick={() => setFilterOpen(false)} />
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} className="absolute right-0 top-0 h-full w-[85vw] max-w-sm bg-card p-5 sm:p-6 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-2xl text-gold">Filters</h3>
              <button onClick={() => setFilterOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            {Filters()}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs tracking-luxe uppercase text-primary mb-3">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
function FilterCheck({ label, checked, onClick }: { label: string; checked: boolean; onClick: () => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer text-sm hover:text-primary transition-colors">
      <Checkbox checked={checked} onCheckedChange={onClick} />
      {label}
    </label>
  );
}
