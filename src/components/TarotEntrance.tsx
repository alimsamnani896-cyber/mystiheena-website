import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState, type MouseEvent } from 'react';
import { ENTRANCE_TAROT_CARDS, type EntranceTarotCard } from '../data/tarotCards';
import { TarotCardFlip } from './TarotCardFlip';

interface TarotEntranceProps {
  onComplete: () => void;
}

export function TarotEntrance({ onComplete }: TarotEntranceProps) {
  const prefersReduced = useReducedMotion();
  const [selectedCard, setSelectedCard] = useState<EntranceTarotCard | null>(null);
  const [isEntering, setIsEntering] = useState(false);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setGaze({ x: nx * 5, y: ny * 3 });
  };

  const handleEnter = () => {
    if (isEntering) return;
    setIsEntering(true);
    setTimeout(
      () => {
        onComplete();
      },
      prefersReduced ? 120 : 760
    );
  };

  return (
    <motion.div
      onMouseMove={handlePointerMove}
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: isEntering ? 0 : 1 }}
      transition={{ duration: prefersReduced ? 0.15 : 0.75, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label="Mystiheena Interactive Tarot Entrance"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-x-clip overflow-y-auto bg-[#100909] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-[#F5EBDD]"
    >
      {/* Deep Burgundy & Vintage Texture Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(75, 16, 37, 0.85) 0%, rgba(56, 12, 28, 0.55) 40%, rgba(16, 9, 9, 0.98) 84%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(230, 201, 138, 0.4) 0.75px, transparent 0.75px)',
          backgroundSize: '22px 22px',
        }}
      />

      {/* Top Bar: Brand + Graceful Skip */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-[max(1rem,env(safe-area-inset-left))] py-4 sm:px-8 sm:py-5">
        <span className="font-serif text-lg font-semibold tracking-[0.2em] text-[#E6C98A]">
          MYSTIHEENA
        </span>
        <button
          type="button"
          onClick={handleEnter}
          className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-medium tracking-[0.14em] text-[#B9A9A0] uppercase transition-colors hover:text-[#E6C98A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
        >
          <span>Skip</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main Centered Experience */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 pb-10 pt-2 text-center">
        {/* Golden Circular Artwork + Mystical Eye */}
        <motion.div
          animate={
            isEntering && !prefersReduced
              ? { scale: 2.15, opacity: 0 }
              : { scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex items-center justify-center"
        >
          {/* Thin animated golden circular design */}
          <svg
            viewBox="0 0 260 260"
            aria-hidden="true"
            className="h-36 w-36 sm:h-44 sm:w-44 text-[#C9A45C]"
            fill="none"
          >
            <g className="animate-slow-orbit" style={{ transformOrigin: '130px 130px' }}>
              <circle cx="130" cy="130" r="120" stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.8" />
              <circle
                cx="130"
                cy="130"
                r="104"
                stroke="currentColor"
                strokeOpacity="0.4"
                strokeWidth="0.75"
                strokeDasharray="2 6"
              />
              <path d="M130 4L132.5 14L130 24L127.5 14Z" fill="currentColor" fillOpacity="0.65" />
              <path d="M130 236L132.5 246L130 256L127.5 246Z" fill="currentColor" fillOpacity="0.65" />
            </g>
            <g className="animate-reverse-orbit" style={{ transformOrigin: '130px 130px' }}>
              <circle cx="130" cy="130" r="84" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.7" />
            </g>
          </svg>

          {/* Mystical Eye Illustration in Centre */}
          <motion.svg
            viewBox="0 0 150 84"
            aria-hidden="true"
            className="absolute h-16 w-32 sm:h-20 sm:w-36 text-[#E6C98A]"
            fill="none"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <path
              d="M14 42C36 16 114 16 136 42C114 68 36 68 14 42Z"
              stroke="#C9A45C"
              strokeWidth="1.25"
              fill="#260812"
              fillOpacity="0.78"
            />
            <g
              style={{
                transform: `translate(${gaze.x}px, ${gaze.y}px)`,
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <circle cx="75" cy="42" r="15" stroke="#E6C98A" strokeOpacity="0.8" strokeWidth="0.95" />
              <circle cx="75" cy="42" r="9" fill="#4B1025" stroke="#C9A45C" strokeWidth="0.95" />
              <path d="M75 35L76.8 40.2L82 42L76.8 43.8L75 49L73.2 43.8L68 42L73.2 40.2Z" fill="#E6C98A" />
            </g>
          </motion.svg>
        </motion.div>

        {/* Prompt Instruction */}
        <motion.p
          animate={{ opacity: isEntering ? 0 : 1 }}
          transition={{ duration: 0.35 }}
          className="mt-3 font-serif text-xl sm:text-2xl italic text-[#E6C98A]"
        >
          {selectedCard
            ? `${selectedCard.name} — ${selectedCard.subtitle}`
            : 'Choose a card to discover your reflection.'}
        </motion.p>

        {/* Three Interactive Tarot Cards */}
        <motion.div
          animate={{
            opacity: isEntering ? 0 : 1,
            y: isEntering && !prefersReduced ? 16 : 0,
          }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 sm:mt-8 flex min-h-[240px] sm:min-h-[340px] w-full items-center justify-center gap-1.5 min-[375px]:gap-2.5 sm:gap-7"
        >
          {ENTRANCE_TAROT_CARDS.map((card, idx) => (
            <TarotCardFlip
              key={card.id}
              card={card}
              index={idx}
              isSelected={selectedCard?.id === card.id}
              hasSelection={Boolean(selectedCard)}
              onSelect={(chosen) => setSelectedCard(chosen)}
            />
          ))}
        </motion.div>

        {/* Reveal Message + Enter Mystiheena Button */}
        {selectedCard ? (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: isEntering ? 0 : 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-col items-center"
          >
            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleEnter}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-sm bg-[#C9A45C] px-8 py-3 text-sm font-medium tracking-[0.08em] text-[#100909] shadow-[0_10px_30px_rgba(201,164,92,0.28)] transition-colors hover:bg-[#E6C98A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C98A]"
              >
                <span>Enter Mystiheena</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="min-h-[44px] px-4 py-2 text-xs font-medium tracking-[0.12em] text-[#B9A9A0] uppercase transition-colors hover:text-[#E6C98A]"
              >
                Choose Another Card
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.p
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="mt-7 text-xs tracking-[0.18em] text-[#B9A9A0]/80 uppercase"
          >
            Tap any card above · Delhi, India
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
