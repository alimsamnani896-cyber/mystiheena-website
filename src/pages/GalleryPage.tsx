import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { GalleryLightbox } from '../components/GalleryLightbox';
import { GalleryPhotoStack } from '../components/GalleryPhotoStack';
import { GalleryVideoSection } from '../components/GalleryVideoSection';
import type { GalleryItem } from '../types';

interface GalleryPageProps {
  items: GalleryItem[];
}

const GALLERY_CATEGORIES = [
  'All',
  'Tarot & Readings',
  'Spells & Rituals',
  'Spiritual Practices',
  'Behind the Scenes',
] as const;

export function GalleryPage({ items }: GalleryPageProps) {
  const prefersReduced = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxState, setLightboxState] = useState<{
    source: 'photos' | 'videos';
    index: number;
  } | null>(null);

  const filteredItems = useMemo(() => {
    return activeCategory === 'All'
      ? items
      : items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  const photos = useMemo(
    () => filteredItems.filter((item) => item.media_type === 'image'),
    [filteredItems]
  );

  const videos = useMemo(
    () => filteredItems.filter((item) => item.media_type === 'video'),
    [filteredItems]
  );

  const lightboxItems = lightboxState?.source === 'videos' ? videos : photos;
  const lightboxIndex = lightboxState ? lightboxState.index : null;

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-[82vh] bg-transparent py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Gallery Header */}
        <header>
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            Visual Portfolio
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl lg:text-6xl">
            A Glimpse Into Our World
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#B9A9A0]">
            Explore the visual world of tarot, spiritual practices, rituals and Mystiheena.
          </p>

          {/* Rectangular Category Filters with thin antique-gold borders */}
          <div className="mt-8 flex flex-wrap gap-2.5" role="tablist" aria-label="Gallery categories">
            {GALLERY_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveCategory(category);
                    setLightboxState(null);
                  }}
                  className={`min-h-[40px] rounded-none border px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C98A] ${
                    active
                      ? 'border-[#C9A45C] bg-[#C9A45C] text-[#100909]'
                      : 'border-[#C9A45C]/35 bg-transparent text-[#F5EBDD]/85 hover:border-[#E6C98A] hover:text-[#E6C98A]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Thin Horizontal Divider below Filters */}
          <div className="mt-8 h-px w-full bg-[#C9A45C]/20" aria-hidden="true" />
        </header>

        {/* Main Overlapping Photo Composition */}
        {photos.length > 0 ? (
          <section className="mt-8" aria-label="Overlapping Photography Exhibition">
            <GalleryPhotoStack
              key={`stack-${activeCategory}-${photos.length}`}
              photos={photos}
              onSelectPhoto={(index) => setLightboxState({ source: 'photos', index })}
            />
          </section>
        ) : (
          <div className="mx-auto my-14 max-w-xl py-8 text-center">
            <p className="font-serif text-2xl font-medium text-[#E6C98A]">
              More Moments Coming Soon
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#B9A9A0]">
              Authentic photographs for {activeCategory} will be shared here soon.
            </p>
          </div>
        )}

        {/* Simple, elegant message when 1–2 real photographs exist */}
        {photos.length > 0 && photos.length < 3 && (
          <div className="mx-auto mt-6 max-w-xl text-center">
            <p className="font-serif text-2xl font-medium text-[#E6C98A]">
              More Moments Coming Soon
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#B9A9A0]">
              Additional authentic photographs from tarot readings and spiritual rituals will be
              added to this exhibition soon.
            </p>
          </div>
        )}

        {/* Separate Video Section Below */}
        <GalleryVideoSection
          videos={videos}
          onSelectVideo={(index) => setLightboxState({ source: 'videos', index })}
        />
      </div>

      {/* Fullscreen Lightbox (returns seamlessly to current scroll position on close) */}
      <GalleryLightbox
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onSelectIndex={(index) =>
          setLightboxState((prev) => (prev ? { ...prev, index } : null))
        }
        onClose={() => setLightboxState(null)}
      />
    </motion.div>
  );
}
