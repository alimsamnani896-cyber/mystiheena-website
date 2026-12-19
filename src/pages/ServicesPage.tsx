import { ArrowLeft, Clock, Flame, MessageCircle, Search, ShieldAlert, Sparkles, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import type {
  BookingPackageItem,
  CategoryVisualTheme,
  PageRoute,
  ServiceCategoryItem,
  ServiceItem,
} from '../types';

interface ServicesPageProps {
  categories: ServiceCategoryItem[];
  services: ServiceItem[];
  packages: BookingPackageItem[];
  initialCategorySlug?: string;
  onNavigate: (
    path: PageRoute,
    opts?: { service?: string; category?: string; intentGroup?: string; slug?: string }
  ) => void;
}

const FILTER_TAGS = ['All', 'Love', 'Money', 'Beauty', 'Protection', 'Healing', 'Career', 'General'] as const;

function CategoryEmblem({ theme }: { theme: CategoryVisualTheme }) {
  switch (theme) {
    case 'jar':
      // Bespoke Spell Jar vessel silhouette
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-[#E5CC91]" fill="none" aria-hidden="true">
          <rect x="23" y="8" width="18" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4" fill="#4B1027" fillOpacity="0.6" />
          <path d="M21 15H43L46 21V50C46 53.5 43 56 39.5 56H24.5C21 56 18 53.5 18 50V21L21 15Z" stroke="currentColor" strokeWidth="1.4" fill="#240A13" fillOpacity="0.7" />
          <path d="M19 36C24 33 28 38 33 35C38 32 42 36 45 34" stroke="#C9A45C" strokeWidth="1.2" />
          <path d="M32 23L33.8 27.5L38 29L33.8 30.5L32 35L30.2 30.5L26 29L30.2 27.5Z" fill="#E5CC91" />
        </svg>
      );
    case 'kuber':
      // Wealth lotus & coin crest
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-[#E5CC91]" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" stroke="#C9A45C" strokeWidth="1.3" strokeDasharray="3 3" />
          <circle cx="32" cy="32" r="15" stroke="currentColor" strokeWidth="1.4" fill="#4B1027" fillOpacity="0.5" />
          <path d="M32 19L35 28L44 32L35 36L32 45L29 36L20 32L29 28Z" stroke="currentColor" strokeWidth="1.2" fill="#C9A45C" fillOpacity="0.25" />
          <circle cx="32" cy="32" r="3" fill="#E5CC91" />
        </svg>
      );
    case 'expedite':
      // 9-ray flame & cross emblem
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-[#E5CC91]" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="21" stroke="#C9A45C" strokeOpacity="0.5" strokeWidth="1.2" />
          <path d="M32 12C35 19 39 22 39 27C39 31 36 34 32 34C28 34 25 31 25 27C25 22 29 19 32 12Z" stroke="currentColor" strokeWidth="1.4" fill="#4B1027" />
          <rect x="27" y="34" width="10" height="18" rx="1" stroke="#C9A45C" strokeWidth="1.3" />
          <path d="M19 42H45" stroke="#C9A45C" strokeWidth="1.1" strokeOpacity="0.6" />
        </svg>
      );
    case 'lilith':
      // Crescent crown & obsidian sigil
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-[#E5CC91]" fill="none" aria-hidden="true">
          <circle cx="32" cy="24" r="11" stroke="currentColor" strokeWidth="1.4" />
          <path d="M24 17C27 23 37 23 40 17" stroke="#C9A45C" strokeWidth="1.3" />
          <line x1="32" y1="35" x2="32" y2="54" stroke="currentColor" strokeWidth="1.4" />
          <line x1="23" y1="45" x2="41" y2="45" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'aphrodite':
      // Venusian mirror & rose star
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-[#E5CC91]" fill="none" aria-hidden="true">
          <circle cx="32" cy="25" r="13" stroke="currentColor" strokeWidth="1.4" fill="#4B1027" fillOpacity="0.35" />
          <path d="M32 18C35 22 37 24 37 27C37 30 34.8 32 32 32C29.2 32 27 30 27 27C27 24 29 22 32 18Z" stroke="#C9A45C" strokeWidth="1.1" />
          <line x1="32" y1="38" x2="32" y2="54" stroke="currentColor" strokeWidth="1.4" />
          <line x1="24" y1="46" x2="40" y2="46" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case 'kali':
      // Trident / Moon sacred blade emblem
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-[#E5CC91]" fill="none" aria-hidden="true">
          <path d="M32 10V54" stroke="currentColor" strokeWidth="1.4" />
          <path d="M20 18C20 28 24 33 32 33C40 33 44 28 44 18" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="32" cy="43" r="5" stroke="#C9A45C" strokeWidth="1.2" fill="#4B1027" />
        </svg>
      );
    case 'tarot':
      // Twin Tarot cards & star
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-[#E5CC91]" fill="none" aria-hidden="true">
          <rect x="14" y="13" width="22" height="36" rx="2" transform="rotate(-8 25 31)" stroke="#C9A45C" strokeWidth="1.2" fill="#240A13" />
          <rect x="27" y="13" width="22" height="36" rx="2" transform="rotate(6 38 31)" stroke="currentColor" strokeWidth="1.4" fill="#4B1027" fillOpacity="0.8" />
          <path d="M38 25L39.6 29.4L44 31L39.6 32.6L38 37L36.4 32.6L32 31L36.4 29.4Z" fill="#E5CC91" />
        </svg>
      );
    case 'advanced':
      // Intricate triple astrolabe
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-[#E5CC91]" fill="none" aria-hidden="true">
          <polygon points="32,10 52,44 12,44" stroke="currentColor" strokeWidth="1.3" fill="#4B1027" fillOpacity="0.35" />
          <polygon points="32,54 52,20 12,20" stroke="#C9A45C" strokeWidth="1.1" />
          <circle cx="32" cy="32" r="5" fill="#E5CC91" />
        </svg>
      );
    case 'candle':
    default:
      // Lit dressed candle
      return (
        <svg viewBox="0 0 64 64" className="h-12 w-12 text-[#E5CC91]" fill="none" aria-hidden="true">
          <path d="M32 9C35 15 37 18 37 22C37 25 34.8 27 32 27C29.2 27 27 25 27 22C27 18 29 15 32 9Z" stroke="#E5CC91" strokeWidth="1.3" fill="#C9A45C" fillOpacity="0.35" />
          <rect x="24" y="29" width="16" height="24" rx="1.5" stroke="currentColor" strokeWidth="1.4" fill="#4B1027" fillOpacity="0.6" />
          <path d="M24 35C28 38 31 34 35 37C38 39 40 35 40 35" stroke="#C9A45C" strokeWidth="1.2" />
        </svg>
      );
  }
}

export function ServicesPage({
  categories,
  services,
  packages,
  initialCategorySlug,
  onNavigate,
}: ServicesPageProps) {
  const prefersReduced = useReducedMotion();
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string | null>(
    initialCategorySlug || null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<(typeof FILTER_TAGS)[number]>('All');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  useEffect(() => {
    if (initialCategorySlug) {
      setSelectedCategorySlug(initialCategorySlug);
    }
  }, [initialCategorySlug]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === selectedCategorySlug) || null,
    [categories, selectedCategorySlug]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const svc of services) {
      map.set(svc.category_slug, (map.get(svc.category_slug) || 0) + 1);
    }
    return map;
  }, [services]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearchingGlobally =
    !activeCategory && (normalizedQuery.length > 0 || activeFilter !== 'All');

  const filteredServices = useMemo(() => {
    return services.filter((svc) => {
      if (activeCategory && svc.category_slug !== activeCategory.slug) return false;
      if (activeFilter !== 'All' && svc.filter_tag !== activeFilter) return false;
      if (normalizedQuery) {
        const hay = `${svc.name} ${svc.subcategory} ${svc.category_label} ${svc.filter_tag}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [services, activeCategory, activeFilter, normalizedQuery]);

  // Group filtered services by subcategory (or by category -> subcategory when global search)
  const groupedSections = useMemo(() => {
    const groups: Array<{ key: string; title: string; subtitle?: string; items: ServiceItem[] }> = [];
    const indexMap = new Map<string, number>();
    for (const svc of filteredServices) {
      const groupKey = activeCategory ? svc.subcategory : `${svc.category_label} — ${svc.subcategory}`;
      if (!indexMap.has(groupKey)) {
        indexMap.set(groupKey, groups.length);
        groups.push({
          key: groupKey,
          title: activeCategory ? svc.subcategory : svc.category_label,
          subtitle: activeCategory ? undefined : svc.subcategory,
          items: [],
        });
      }
      groups[indexMap.get(groupKey)!].items.push(svc);
    }
    return groups;
  }, [filteredServices, activeCategory]);

  const handleBookService = (svc: ServiceItem) => {
    const targetRoute: PageRoute = svc.booking_type === 'tarot' ? '/tarot-booking' : '/spell-booking';
    setSelectedService(null);
    onNavigate(targetRoute, {
      category: svc.category_label,
      service: svc.name,
      intentGroup: svc.intent_group,
    });
  };

  const getMatchingPackages = (svc: ServiceItem) => {
    return packages.filter(
      (p) =>
        p.booking_type === svc.booking_type &&
        (!p.category_slug || p.category_slug === svc.category_slug)
    );
  };

  return (
    <div className="bg-transparent py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#C9A45C]/15 pb-10">
          {activeCategory ? (
            <button
              type="button"
              onClick={() => {
                setSelectedCategorySlug(null);
                setSearchQuery('');
                setActiveFilter('All');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mb-6 inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#C9A45C]/30 bg-[#240A13]/70 px-4 py-2 text-xs font-medium tracking-[0.1em] text-[#E5CC91] uppercase transition-colors hover:border-[#E5CC91] hover:bg-[#4B1027]/60"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Services
            </button>
          ) : null}

          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            {activeCategory
              ? activeCategory.booking_type === 'tarot'
                ? 'Tarot Consultation Catalogue'
                : 'Mystiheena Ritual & Spell Catalogue'
              : `${categories.length} Curated Spiritual Catalogues · ${services.length} Offerings`}
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl lg:text-6xl">
            {activeCategory ? activeCategory.name : 'Services & Spiritual Practices'}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#B9A9A0]">
            {activeCategory
              ? activeCategory.short_description
              : 'Explore our nine specialised catalogues spanning Candle Magic, Lilith & Aphrodite Devotional Rituals, Saint Expedite 9-Day Novenas, Maa Kali Workings, Tarot Readings, Spell Jars, Advanced Spells, and Lord Kuber Rituals.'}
          </p>

          {/* Prominent Category Banner Note (especially Saint Expedite 9 Consecutive Days) */}
          {activeCategory && activeCategory.banner_note && (
            <div
              className={`mt-6 rounded-sm border p-5 ${
                activeCategory.visual_theme === 'expedite'
                  ? 'border-[#E5CC91]/55 bg-gradient-to-r from-[#4B1027]/75 to-[#240A13]/90'
                  : activeCategory.visual_theme === 'jar'
                    ? 'border-[#C9A45C]/40 bg-[#240A13]/85'
                    : 'border-[#C9A45C]/25 bg-[#240A13]/70'
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                {activeCategory.visual_theme === 'expedite' ? (
                  <Clock className="h-5 w-5 text-[#E5CC91]" />
                ) : (
                  <Sparkles className="h-4 w-4 text-[#C9A45C]" />
                )}
                <p className="text-sm font-medium text-[#E5CC91] sm:text-base">
                  {activeCategory.banner_note}
                </p>
              </div>
            </div>
          )}

          {/* Search & Thematic Filters */}
          <div className="mt-8 grid gap-4 lg:grid-cols-12 lg:items-center">
            <div className="relative lg:col-span-5">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C9A45C]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeCategory
                    ? `Search inside ${activeCategory.name}...`
                    : 'Search any spell, ritual, jar or tarot reading by name...'
                }
                aria-label="Search services by name"
                className="w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/30 bg-[#240A13]/80 py-2.5 pr-4 pl-10 text-base sm:text-sm text-[#F5EBDD] placeholder:text-[#B9A9A0]/60 focus:border-[#E5CC91] focus:outline-none"
              />
            </div>

            <div
              className="flex flex-wrap gap-2 lg:col-span-7 lg:justify-end"
              role="tablist"
              aria-label="Filter services by theme"
            >
              {FILTER_TAGS.map((tag) => {
                const active = activeFilter === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(tag)}
                    className={`min-h-[38px] rounded-sm px-3.5 py-1.5 text-xs font-medium tracking-[0.08em] uppercase transition-colors ${
                      active
                        ? 'bg-[#C9A45C] text-[#16090C]'
                        : 'border border-[#C9A45C]/25 bg-[#16090C]/60 text-[#B9A9A0] hover:border-[#E5CC91]/60 hover:text-[#F5EBDD]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* MAIN VIEW: 9 CATEGORY CARDS (when not inside a category and not actively searching/filtering) */}
        {!activeCategory && !isSearchingGlobally && (
          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, idx) => {
              const count = categoryCounts.get(cat.slug) || 0;
              const isJar = cat.visual_theme === 'jar';
              const isKuber = cat.visual_theme === 'kuber';
              const isExpedite = cat.visual_theme === 'expedite';

              return (
                <motion.article
                  key={cat.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, delay: (idx % 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-sm border p-7 transition-all duration-300 hover:-translate-y-1 ${
                    isJar
                      ? 'border-[#C9A45C]/40 bg-gradient-to-b from-[#2A0B18] via-[#240A13] to-[#16090C] shadow-[0_8px_30px_rgba(75,16,39,0.28)]'
                      : isKuber
                        ? 'border-[#E5CC91]/40 bg-gradient-to-br from-[#2E0B18] via-[#1C090F] to-[#16090C] shadow-[0_8px_30px_rgba(201,164,92,0.12)]'
                        : 'border-[#C9A45C]/25 bg-gradient-to-b from-[#240A13]/85 to-[#16090C]/95 hover:border-[#E5CC91]/55'
                  }`}
                >
                  {/* Subtle corner filigree glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[#C9A45C]/8 blur-2xl transition-opacity duration-300 group-hover:bg-[#E5CC91]/14"
                  />

                  {/* Category Photograph (when assigned) */}
                  {cat.image_url && (
                    <div className="-mx-7 -mt-7 mb-5 overflow-hidden border-b border-[#C9A45C]/20">
                      <img
                        src={cat.image_url}
                        alt={cat.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex items-start justify-between gap-4">
                      {!cat.image_url ? (
                        <CategoryEmblem theme={cat.visual_theme} />
                      ) : (
                        <span className="text-[11px] font-medium tracking-[0.14em] text-[#C9A45C] uppercase">
                          Featured Catalogue
                        </span>
                      )}
                      <span className="border border-[#C9A45C]/30 bg-[#16090C]/70 px-2.5 py-1 text-[11px] font-medium tracking-[0.12em] text-[#E5CC91] uppercase tabular-nums rounded-sm">
                        {count} {count === 1 ? 'Offering' : 'Offerings'}
                      </span>
                    </div>

                    {isExpedite && (
                      <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] text-[#E5CC91] uppercase">
                        <Clock className="h-3.5 w-3.5 text-[#C9A45C]" />
                        Duration: 9 Consecutive Days
                      </p>
                    )}
                    {isJar && (
                      <p className="mt-4 text-[11px] font-medium tracking-[0.12em] text-[#E5CC91] uppercase">
                        Sealed Botanical &amp; Crystal Vessels
                      </p>
                    )}
                    {isKuber && (
                      <p className="mt-4 text-[11px] font-medium tracking-[0.12em] text-[#E5CC91] uppercase">
                        Sacred Wealth &amp; Abundance Collection
                      </p>
                    )}

                    <h2 className="mt-3 font-serif text-2xl font-medium text-[#F5EBDD] transition-colors group-hover:text-[#E5CC91]">
                      {cat.name}
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-[#B9A9A0]">
                      {cat.short_description}
                    </p>
                  </div>

                  <div className="mt-7 flex items-center justify-between border-t border-[#C9A45C]/15 pt-5">
                    <span className="text-[11px] tracking-[0.12em] text-[#B9A9A0]/80 uppercase">
                      {cat.booking_type === 'tarot' ? 'Tarot Booking' : 'Spell Rituals'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategorySlug(cat.slug);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-sm border border-[#C9A45C]/45 bg-[#4B1027]/50 px-4 py-2 text-xs font-medium tracking-[0.08em] text-[#E5CC91] uppercase transition-colors hover:bg-[#C9A45C] hover:text-[#16090C]"
                    >
                      View Services
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* DETAIL VIEW: CATEGORY SERVICES GROUPED BY SUBCATEGORY OR GLOBAL SEARCH RESULTS */}
        {(activeCategory || isSearchingGlobally) && (
          <div className="mt-12 space-y-14">
            {isSearchingGlobally && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C9A45C]/12 pb-4">
                <p className="text-sm text-[#B9A9A0]">
                  Showing <span className="font-medium text-[#E5CC91] tabular-nums">{filteredServices.length}</span>{' '}
                  matching offerings across all catalogues
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('All');
                  }}
                  className="text-xs text-[#C9A45C] underline underline-offset-4 hover:text-[#E5CC91]"
                >
                  Clear Search &amp; Filters
                </button>
              </div>
            )}

            {groupedSections.length === 0 ? (
              <div className="rounded-sm border border-[#C9A45C]/20 bg-[#240A13]/60 p-12 text-center">
                <p className="font-serif text-2xl text-[#F5EBDD]">No matching services found.</p>
                <p className="mt-2 text-sm text-[#B9A9A0]">
                  Try clearing your filter or searching with a different keyword.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('All');
                  }}
                  className="mt-5 min-h-[42px] rounded-sm border border-[#C9A45C]/40 px-5 py-2 text-xs font-medium text-[#E5CC91] hover:bg-[#4B1027]/40"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              groupedSections.map((group) => (
                <section key={group.key} className="space-y-5">
                  <div className="border-b border-[#C9A45C]/20 pb-3">
                    <h2 className="font-serif text-2xl font-medium text-[#E5CC91] sm:text-3xl">
                      {group.title}
                    </h2>
                    {group.subtitle && (
                      <p className="mt-1 text-xs tracking-[0.14em] text-[#C9A45C] uppercase">
                        {group.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {group.items.map((svc, idx) => (
                      <article
                        key={svc.id}
                        className={`mysti-service-row flex flex-col justify-between rounded-sm border p-6 transition-colors ${
                          svc.category_slug === 'spell-jar-rituals'
                            ? 'border-[#C9A45C]/30 bg-gradient-to-br from-[#280B16]/90 to-[#16090C]/95 hover:border-[#E5CC91]/55'
                            : 'border-[#C9A45C]/18 bg-[#240A13]/55 hover:border-[#C9A45C]/45'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <span className="font-serif text-lg text-[#C9A45C]/75 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="border border-[#C9A45C]/25 bg-[#16090C]/70 px-2.5 py-0.5 text-[10px] tracking-[0.12em] text-[#E5CC91] uppercase rounded-sm">
                              {svc.filter_tag}
                            </span>
                          </div>

                          <h3 className="mt-2 font-serif text-xl font-medium text-[#F5EBDD]">
                            {svc.name}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#B9A9A0]">
                            {svc.short_description}
                          </p>

                          {svc.available_durations.length > 0 && (
                            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#E5CC91]">
                              <Clock className="h-3.5 w-3.5 text-[#C9A45C]" />
                              Duration: {svc.available_durations.join(', ')}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A45C]/12 pt-4">
                          <button
                            type="button"
                            onClick={() => setSelectedService(svc)}
                            className="min-h-[38px] text-xs font-medium tracking-[0.08em] text-[#B9A9A0] underline-offset-4 transition-colors hover:text-[#F5EBDD] hover:underline"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBookService(svc)}
                            className="min-h-[38px] rounded-sm border border-[#C9A45C]/45 bg-[#4B1027]/60 px-4 py-1.5 text-xs font-medium tracking-[0.08em] text-[#E5CC91] transition-colors hover:bg-[#C9A45C] hover:text-[#16090C]"
                          >
                            {svc.booking_type === 'tarot' ? 'Book Reading' : 'Book This Service'}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ))
            )}

            {activeCategory && (
              <div className="border-t border-[#C9A45C]/15 pt-8">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategorySlug(null);
                    setSearchQuery('');
                    setActiveFilter('All');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#C9A45C]/35 px-5 py-2.5 text-xs font-medium tracking-[0.1em] text-[#E5CC91] uppercase transition-colors hover:bg-[#4B1027]/50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Services
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Individual Service Detail Panel / Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-detail-title"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="relative max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-sm border border-[#C9A45C]/35 bg-[#16090C] p-5 sm:p-10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedService(null)}
              aria-label="Close service details"
              className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#B9A9A0] transition-colors hover:bg-[#4B1027]/60 hover:text-[#F5EBDD]"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-xs font-medium tracking-[0.18em] text-[#C9A45C] uppercase">
              {selectedService.category_label} · {selectedService.subcategory}
            </p>
            <h2
              id="service-detail-title"
              className="mt-2 pr-10 font-serif text-3xl font-medium text-[#F5EBDD]"
            >
              {selectedService.name}
            </h2>

            {selectedService.image_url && (
              <div className="mt-6 overflow-hidden rounded-sm border border-[#C9A45C]/20">
                <img
                  src={selectedService.image_url}
                  alt={selectedService.name}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#F5EBDD]/90">
              <div>
                <h3 className="text-xs font-medium tracking-[0.14em] text-[#C9A45C] uppercase">
                  Description
                </h3>
                <p className="mt-1.5 text-base leading-relaxed text-[#F5EBDD]/90">
                  {selectedService.full_description}
                </p>
              </div>

              {selectedService.intention_focus && (
                <div>
                  <h3 className="text-xs font-medium tracking-[0.14em] text-[#C9A45C] uppercase">
                    Purpose &amp; Intention
                  </h3>
                  <p className="mt-1.5 text-[#B9A9A0]">{selectedService.intention_focus}</p>
                </div>
              )}

              <div className="grid gap-4 border-y border-[#C9A45C]/15 py-4 sm:grid-cols-2">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-[#C9A45C] uppercase">
                    {selectedService.booking_type === 'tarot' ? (
                      <Sparkles className="h-3.5 w-3.5" />
                    ) : (
                      <Flame className="h-3.5 w-3.5" />
                    )}
                    Available Duration
                  </h3>
                  <p className="mt-1.5 text-[#F5EBDD]">
                    {selectedService.booking_type === 'tarot'
                      ? 'Scheduled IST Consultation Slot'
                      : selectedService.available_durations.length > 0
                        ? selectedService.available_durations.join(', ')
                        : '1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21 or 41 Days'}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-medium tracking-[0.14em] text-[#C9A45C] uppercase">
                    Configured Packages / Pricing
                  </h3>
                  {(() => {
                    const matching = getMatchingPackages(selectedService);
                    if (matching.length === 0) {
                      return (
                        <p className="mt-1.5 text-[#B9A9A0]">
                          Confirmed during consultation
                        </p>
                      );
                    }
                    return (
                      <ul className="mt-1.5 space-y-1 text-xs text-[#F5EBDD]">
                        {matching.map((pkg) => (
                          <li key={pkg.id}>
                            {pkg.name}
                            {pkg.price_inr !== null ? ` — ₹${pkg.price_inr.toLocaleString('en-IN')}` : ''}
                            {pkg.duration_label ? ` (${pkg.duration_label})` : ''}
                          </li>
                        ))}
                      </ul>
                    );
                  })()}
                </div>
              </div>

              <div className="rounded-sm border border-[#C9A45C]/20 bg-[#240A13]/65 p-4 text-xs leading-relaxed text-[#B9A9A0]">
                <p className="flex items-center gap-1.5 font-medium text-[#E5CC91] uppercase tracking-wider">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#C9A45C]" />
                  Important Information &amp; Disclaimer
                </p>
                <p className="mt-1.5">
                  100% advance payment is mandatory and subject to availability. Spiritual practices
                  do not guarantee specific results and are not a substitute for medical, legal,
                  financial or professional advice. Paid consultation fee is ₹1,100.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <a
                href={`https://wa.me/919811121756?text=${encodeURIComponent(
                  `Hello Mystiheena, I would like to inquire about "${selectedService.name}" (${selectedService.category_label}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-sm border border-[#C9A45C]/30 px-4 py-2 text-xs font-medium text-[#E5CC91] hover:bg-[#4B1027]/40"
              >
                <MessageCircle className="h-4 w-4" />
                Ask via WhatsApp
              </a>

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="min-h-[44px] w-full sm:w-auto px-4 py-2 text-sm text-[#B9A9A0] hover:text-[#F5EBDD]"
                >
                  Back to Services
                </button>
                <button
                  type="button"
                  onClick={() => handleBookService(selectedService)}
                  className="min-h-[44px] w-full sm:w-auto rounded-sm bg-[#C9A45C] px-7 py-2.5 text-sm font-medium text-[#16090C] transition-colors hover:bg-[#E5CC91]"
                >
                  {selectedService.booking_type === 'tarot' ? 'Book Reading' : 'Book This Service'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
