import { Play } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { GalleryItem } from '../types';

interface GalleryVideoSectionProps {
  videos: GalleryItem[];
  onSelectVideo: (videoIndex: number) => void;
}

export function GalleryVideoSection({ videos, onSelectVideo }: GalleryVideoSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      className="mt-20 border-t border-[#C9A45C]/15 pt-16"
      aria-labelledby="gallery-video-heading"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div>
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            Ritual Films
          </p>
          <h2
            id="gallery-video-heading"
            className="mt-3 font-serif text-3xl font-medium text-[#F5EBDD] sm:text-4xl lg:text-5xl"
          >
            Moments Beyond the Ordinary
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#B9A9A0]">
          Step inside the mystical world of Mystiheena — explore tarot, rituals, spiritual
          practices and moments behind the scenes.
        </p>
      </motion.div>

      {videos.length > 0 ? (
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:gap-10">
          {videos.map((video, idx) => {
            const isFirst = idx % 2 === 0;
            return (
              <motion.figure
                key={video.id}
                initial={
                  prefersReduced
                    ? false
                    : isFirst
                      ? { opacity: 0, y: 26, scale: 0.96 }
                      : { opacity: 0, y: 26, x: 24 }
                }
                whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  duration: 0.8,
                  delay: idx === 0 ? 0.05 : idx * 0.16,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group overflow-hidden rounded-[2px] border border-[#C9A45C]/25 bg-[#160A0D] shadow-[0_18px_46px_rgba(0,0,0,0.58)] transition-all duration-500 hover:border-[#C9A45C]/70 hover:shadow-[0_24px_56px_rgba(0,0,0,0.68),0_0_26px_rgba(201,164,92,0.18)]"
              >
                <button
                  type="button"
                  onClick={() => onSelectVideo(idx)}
                  aria-label={`Watch video: ${video.title}`}
                  className="relative block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C98A]"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#270D17]">
                    <video
                      src={`${video.media_url}#t=0.5`}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />

                    {/* Soft dark overlay that deepens smoothly on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#160A0D]/85 via-black/20 to-black/25 transition-colors duration-500 group-hover:from-[#160A0D]/90 group-hover:via-black/35 group-hover:to-black/30" />

                    {/* Centered Antique Gold Play Button & Watch Video label */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3.5">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E6C98A]/70 bg-[#160A0D]/75 text-[#E6C98A] shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-sm transition-all duration-400 group-hover:scale-110 group-hover:border-[#E6C98A] group-hover:bg-[#C9A45C] group-hover:text-[#160A0D]">
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </span>
                      <span className="text-[11px] font-medium tracking-[0.22em] text-[#F5EBDD] uppercase opacity-90 transition-all duration-300 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
                        Watch Video
                      </span>
                    </div>
                  </div>

                  <figcaption className="border-t border-[#C9A45C]/15 bg-[#160A0D] p-6 sm:p-7">
                    <p className="text-xs tracking-[0.14em] text-[#C9A45C] uppercase">
                      {video.category}
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#F5EBDD]">
                      {video.title}
                    </h3>
                    {video.caption && (
                      <p className="mt-2 text-sm leading-relaxed text-[#B9A9A0]">
                        {video.caption}
                      </p>
                    )}
                  </figcaption>
                </button>
              </motion.figure>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 rounded-[2px] border border-[#C9A45C]/15 bg-[#160A0D]/80 p-10 text-center">
          <p className="font-serif text-2xl text-[#F5EBDD]">
            No ritual films in this category yet.
          </p>
          <p className="mt-2 text-sm text-[#B9A9A0]">
            Select &ldquo;All&rdquo; or another category to explore Mystiheena&rsquo;s ritual films.
          </p>
        </div>
      )}
    </section>
  );
}
