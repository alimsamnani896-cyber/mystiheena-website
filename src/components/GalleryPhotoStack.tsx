import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import type { GalleryItem } from '../types';

interface GalleryPhotoStackProps {
  photos: GalleryItem[];
  onSelectPhoto: (photoIndex: number) => void;
}

interface PhotoSlotLayout {
  widthClass: string;
  aspectClass: string;
  offsetClass: string;
  restingRotate: number;
  hoverRotate: number;
  baseZ: number;
  enterFrom: { x: number; y: number; rotate: number };
  delay: number;
}

export function GalleryPhotoStack({ photos, onSelectPhoto }: GalleryPhotoStackProps) {
  const prefersReduced = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const featuredPhotos = photos.slice(0, 3);
  const surroundingPhotos = photos.slice(3);
  const count = featuredPhotos.length;

  const getLayout = (index: number): PhotoSlotLayout => {
    if (count === 1) {
      return {
        widthClass: 'w-[270px] sm:w-[340px] md:w-[390px]',
        aspectClass: 'aspect-[3/4]',
        offsetClass: 'mx-auto',
        restingRotate: -2,
        hoverRotate: 0,
        baseZ: 20,
        enterFrom: { x: -40, y: 18, rotate: -6 },
        delay: 0.45,
      };
    }

    if (count === 2) {
      if (index === 0) {
        return {
          widthClass: 'w-[240px] sm:w-[300px] md:w-[340px]',
          aspectClass: 'aspect-[3/4]',
          offsetClass:
            '-translate-x-4 sm:-translate-x-10 md:-translate-x-28 md:-translate-y-4',
          restingRotate: -6,
          hoverRotate: -1.5,
          baseZ: 10,
          enterFrom: { x: -85, y: 14, rotate: -12 },
          delay: 0.48,
        };
      }
      return {
        widthClass: 'w-[250px] sm:w-[310px] md:w-[365px]',
        aspectClass: 'aspect-[4/5]',
        offsetClass:
          '-mt-12 translate-x-5 sm:translate-x-10 md:mt-0 md:translate-x-24 md:translate-y-7',
        restingRotate: 5.5,
        hoverRotate: 1.5,
        baseZ: 20,
        enterFrom: { x: 85, y: 18, rotate: 11 },
        delay: 0.66,
      };
    }

    // 3 overlapping photographs: left tilted CCW, right tilted CW, third behind/above
    if (index === 0) {
      return {
        widthClass: 'w-[210px] min-[375px]:w-[230px] sm:w-[275px] md:w-[325px]',
        aspectClass: 'aspect-[3/4]',
        offsetClass:
          '-translate-x-4 min-[375px]:-translate-x-5 sm:-translate-x-12 md:-translate-x-48 md:translate-y-6',
        restingRotate: -6.5,
        hoverRotate: -1.5,
        baseZ: 20,
        enterFrom: { x: -90, y: 16, rotate: -12 },
        delay: 0.48,
      };
    }
    if (index === 1) {
      return {
        widthClass: 'w-[215px] min-[375px]:w-[235px] sm:w-[285px] md:w-[340px]',
        aspectClass: 'aspect-[4/5]',
        offsetClass:
          '-mt-10 translate-x-4 min-[375px]:translate-x-6 sm:translate-x-12 md:mt-0 md:translate-x-44 md:translate-y-10',
        restingRotate: 5.5,
        hoverRotate: 1.5,
        baseZ: 30,
        enterFrom: { x: 90, y: 20, rotate: 11 },
        delay: 0.66,
      };
    }
    return {
        widthClass: 'w-[205px] min-[375px]:w-[225px] sm:w-[265px] md:w-[305px]',
        aspectClass: 'aspect-[4/5]',
        offsetClass: '-mt-10 md:mt-0 md:translate-x-0 md:-translate-y-10',
        restingRotate: -1.8,
        hoverRotate: 0,
        baseZ: 10,
        enterFrom: { x: 0, y: -65, rotate: 3 },
        delay: 0.84,
      };
    };

  return (
    <div className="relative overflow-x-clip py-8 sm:py-14">
      {/* STEP 2 & 3: Antique-gold circular illustration + crescent moon & celestial details */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <motion.svg
          viewBox="0 0 560 560"
          className="h-[270px] w-[270px] min-[375px]:h-[330px] min-[375px]:w-[330px] sm:h-[490px] sm:w-[490px] md:h-[560px] md:w-[560px] text-[#C9A45C]"
          fill="none"
          initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.95, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Delicate circular astrolabe rings */}
          <g className="animate-slow-orbit" style={{ transformOrigin: '280px 280px' }}>
            <circle cx="280" cy="280" r="258" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.85" />
            <circle
              cx="280"
              cy="280"
              r="218"
              stroke="currentColor"
              strokeOpacity="0.24"
              strokeWidth="0.8"
              strokeDasharray="2 7"
            />
            <circle cx="280" cy="280" r="168" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.75" />
            {/* Cardinal star markers */}
            <path d="M280 14L283 26L280 38L277 26Z" fill="currentColor" fillOpacity="0.45" />
            <path d="M280 522L283 534L280 546L277 534Z" fill="currentColor" fillOpacity="0.45" />
            <path d="M14 280L26 277L38 280L26 283Z" fill="currentColor" fillOpacity="0.45" />
            <path d="M522 280L534 277L546 280L534 283Z" fill="currentColor" fillOpacity="0.45" />
          </g>

          {/* Crescent moon and subtle celestial stars fading in at Step 3 */}
          <motion.g
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.35, ease: 'easeOut' }}
          >
            {/* Crescent Moon top-right */}
            <path
              d="M440 112C429 114 422 125 425 136C428 147 439 154 450 151C438 157 423 152 417 140C411 128 416 113 428 107C432 105 436 107 440 112Z"
              fill="#E6C98A"
              fillOpacity="0.48"
            />
            {/* Four-point celestial star bottom-left */}
            <path
              d="M114 416L117 426L127 429L117 432L114 442L111 432L101 429L111 426Z"
              fill="#E6C98A"
              fillOpacity="0.48"
            />
            <circle cx="132" cy="136" r="1.8" fill="#E6C98A" fillOpacity="0.45" />
            <circle cx="446" cy="410" r="1.8" fill="#E6C98A" fillOpacity="0.45" />
            <circle cx="280" cy="64" r="1.5" fill="#C9A45C" fillOpacity="0.5" />
          </motion.g>
        </motion.svg>
      </div>

      {/* STEPS 4-7: Asymmetrical Overlapping Exhibition Stage */}
      <div className="relative z-10 mx-auto flex min-h-[420px] max-w-5xl flex-col items-center justify-center md:min-h-[550px]">
        {featuredPhotos.map((photo, idx) => {
          const layout = getLayout(idx);
          const isHovered = hoveredId === photo.id;

          return (
            <motion.figure
              key={photo.id}
              initial={
                prefersReduced
                  ? false
                  : {
                      opacity: 0,
                      x: layout.enterFrom.x,
                      y: layout.enterFrom.y,
                      rotate: layout.enterFrom.rotate,
                      scale: 0.96,
                    }
              }
              animate={{
                opacity: 1,
                x: 0,
                y: isHovered ? -10 : 0,
                rotate: isHovered ? layout.hoverRotate : layout.restingRotate,
                scale: isHovered ? 1.045 : 1,
              }}
              transition={{
                duration: isHovered ? 0.35 : 0.95,
                delay: isHovered ? 0 : layout.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ zIndex: isHovered ? 40 : layout.baseZ }}
              onMouseEnter={() => setHoveredId(photo.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === photo.id ? null : prev))}
              className={`relative md:absolute ${layout.offsetClass}`}
            >
              <button
                type="button"
                onClick={() => onSelectPhoto(idx)}
                onFocus={() => setHoveredId(photo.id)}
                onBlur={() => setHoveredId((prev) => (prev === photo.id ? null : prev))}
                className={`group relative block overflow-hidden rounded-[2px] border border-[#C9A45C]/30 bg-[#180A0E] text-left transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C98A] ${
                  isHovered
                    ? 'border-[#E6C98A]/65 shadow-[0_32px_70px_rgba(0,0,0,0.88)]'
                    : 'shadow-[0_20px_50px_rgba(0,0,0,0.68)]'
                } ${layout.widthClass} ${layout.aspectClass}`}
              >
                <img
                  src={photo.media_url}
                  alt={photo.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />

                {/* Small elegant caption displayed on hover/focus (and readable on touch) */}
                <figcaption
                  className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-4 sm:p-5 transition-opacity duration-300 ${
                    isHovered ? 'opacity-100' : 'opacity-90 md:opacity-0'
                  }`}
                >
                  <p className="text-[10px] tracking-[0.16em] text-[#E6C98A] uppercase">
                    {photo.category}
                  </p>
                  <p className="mt-1 font-serif text-lg sm:text-xl font-medium text-[#F5EBDD]">
                    {photo.title}
                  </p>
                  {photo.caption && (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#F5EBDD]/85">
                      {photo.caption}
                    </p>
                  )}
                </figcaption>
              </button>
            </motion.figure>
          );
        })}
      </div>

      {/* Additional Photographs (4+) arranged naturally around the composition */}
      {surroundingPhotos.length > 0 && (
        <div className="relative z-10 mx-auto mt-16 grid max-w-5xl items-center gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {surroundingPhotos.map((photo, idx) => {
            const globalIndex = idx + 3;
            const naturalTilt = idx % 2 === 0 ? -2.5 : 2.5;
            const isHovered = hoveredId === photo.id;
            return (
              <motion.figure
                key={photo.id}
                initial={prefersReduced ? false : { opacity: 0, y: 24, rotate: naturalTilt }}
                whileInView={{
                  opacity: 1,
                  y: isHovered ? -8 : idx % 2 === 1 ? 14 : 0,
                  rotate: isHovered ? 0 : naturalTilt,
                  scale: isHovered ? 1.04 : 1,
                }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: isHovered ? 0.35 : 0.75,
                  delay: isHovered ? 0 : (idx % 3) * 0.12,
                  ease: [0.16, 1, 0.3, 1],
                }}
                onMouseEnter={() => setHoveredId(photo.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === photo.id ? null : prev))}
                className="relative mx-auto w-full max-w-[260px] min-[375px]:max-w-[290px] sm:max-w-[300px]"
                style={{ zIndex: isHovered ? 40 : 10 }}
              >
                <button
                  type="button"
                  onClick={() => onSelectPhoto(globalIndex)}
                  className={`group relative block w-full overflow-hidden rounded-[2px] border border-[#C9A45C]/30 bg-[#180A0E] text-left transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C98A] ${
                    idx % 2 === 0 ? 'aspect-[3/4]' : 'aspect-[4/5]'
                  } ${
                    isHovered
                      ? 'border-[#E6C98A]/65 shadow-[0_28px_60px_rgba(0,0,0,0.85)]'
                      : 'shadow-[0_18px_45px_rgba(0,0,0,0.62)]'
                  }`}
                >
                  <img
                    src={photo.media_url}
                    alt={photo.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <figcaption
                    className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-4 transition-opacity duration-300 ${
                      isHovered ? 'opacity-100' : 'opacity-90 md:opacity-0'
                    }`}
                  >
                    <p className="text-[10px] tracking-[0.16em] text-[#E6C98A] uppercase">
                      {photo.category}
                    </p>
                    <p className="mt-1 font-serif text-lg font-medium text-[#F5EBDD]">
                      {photo.title}
                    </p>
                  </figcaption>
                </button>
              </motion.figure>
            );
          })}
        </div>
      )}
    </div>
  );
}
