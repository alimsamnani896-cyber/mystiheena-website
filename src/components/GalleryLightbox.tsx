import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { GalleryItem } from '../types';

interface GalleryLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onSelectIndex: (index: number) => void;
  onClose: () => void;
}

export function GalleryLightbox({
  items,
  activeIndex,
  onSelectIndex,
  onClose,
}: GalleryLightboxProps) {
  const prefersReduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const activeItem =
    activeIndex !== null && items[activeIndex] ? items[activeIndex] : null;

  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      videoEl?.pause();
    };
  }, [activeItem?.id]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        onSelectIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, items.length, onClose, onSelectIndex]);

  return (
    <AnimatePresence>
      {activeItem && activeIndex !== null && (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/92 px-3 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={onClose}
        >
          {/* Top Bar: Counter & Close */}
          <div
            className="flex w-full max-w-5xl items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs tracking-[0.18em] text-[#C9A45C] uppercase tabular-nums">
              {activeIndex + 1} / {items.length} · {activeItem.category}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close image viewer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1C0A10]/85 text-[#F5EBDD] transition-colors hover:bg-[#4B1025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Center Media Stage */}
          <div
            className="relative flex w-full max-w-5xl flex-1 items-center justify-center py-2 sm:py-3"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null || items.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
              const delta = endX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(delta) > 45) {
                if (delta < 0) {
                  onSelectIndex((activeIndex + 1) % items.length);
                } else {
                  onSelectIndex((activeIndex - 1 + items.length) % items.length);
                }
              }
            }}
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex - 1 + items.length) % items.length)}
                aria-label="Previous photograph"
                className="absolute left-0 sm:left-2 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1C0A10]/85 text-[#F5EBDD] transition-colors hover:bg-[#4B1025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={activeItem.id}
                initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="flex max-h-[70dvh] w-full flex-col items-center px-2 sm:px-16"
              >
                {activeItem.media_type === 'video' ? (
                  <video
                    ref={videoRef}
                    src={activeItem.media_url}
                    controls
                    playsInline
                    preload="metadata"
                    className="max-h-[54dvh] max-w-[92vw] sm:max-h-[58vh] sm:max-w-full w-auto rounded-sm shadow-2xl"
                  />
                ) : (
                  <img
                    src={activeItem.media_url}
                    alt={activeItem.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[52dvh] max-w-[92vw] sm:max-h-[56vh] sm:max-w-full w-auto rounded-sm object-contain shadow-2xl"
                  />
                )}

                <div className="mt-4 max-w-xl text-center">
                  <h2 className="font-serif text-xl sm:text-2xl text-[#F5EBDD]">
                    {activeItem.title}
                  </h2>
                  {activeItem.caption && (
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#B9A9A0]">
                      {activeItem.caption}
                    </p>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
                aria-label="Next photograph"
                className="absolute right-0 sm:right-2 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1C0A10]/85 text-[#F5EBDD] transition-colors hover:bg-[#4B1025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Small Thumbnails Strip Below */}
          {items.length > 1 && (
            <div
              className="flex max-w-full items-center gap-2.5 overflow-x-auto py-2"
              onClick={(e) => e.stopPropagation()}
            >
              {items.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectIndex(idx)}
                    aria-label={`View ${item.title}`}
                    className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-sm border transition-all ${
                      isActive
                        ? 'scale-105 border-[#E6C98A] opacity-100'
                        : 'border-[#C9A45C]/25 opacity-55 hover:opacity-90'
                    }`}
                  >
                    {item.media_type === 'video' ? (
                      <video
                        src={item.media_url}
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <img
                        src={item.media_url}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
