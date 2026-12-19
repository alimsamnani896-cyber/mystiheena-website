import { motion, useReducedMotion } from 'motion/react';
import type { EntranceTarotCard } from '../data/tarotCards';

interface TarotCardFlipProps {
  card: EntranceTarotCard;
  index: number;
  isSelected: boolean;
  hasSelection: boolean;
  onSelect: (card: EntranceTarotCard) => void;
}

function CardFrontArtwork({ type }: { type: EntranceTarotCard['artwork'] }) {
  if (type === 'moon') {
    return (
      <svg viewBox="0 0 120 130" className="h-24 w-24 sm:h-28 sm:w-28 text-[#E6C98A]" fill="none">
        <circle cx="60" cy="54" r="36" stroke="#C9A45C" strokeOpacity="0.3" strokeWidth="0.8" />
        {/* Crescent Moon */}
        <path
          d="M72 30C58 30 47 41 47 55C47 69 58 80 72 80C62 84 49 81 42 71C35 61 36 47 44 38C51 30 62 27 72 30Z"
          fill="#E6C98A"
          fillOpacity="0.22"
          stroke="#E6C98A"
          strokeWidth="1.2"
        />
        {/* Stars */}
        <path d="M84 40L86 45L91 47L86 49L84 54L82 49L77 47L82 45Z" fill="#C9A45C" />
        <circle cx="34" cy="36" r="1.5" fill="#E6C98A" />
        {/* Reflecting Water */}
        <path d="M22 96C38 92 50 92 60 96C70 100 82 100 98 96" stroke="#C9A45C" strokeOpacity="0.7" strokeWidth="1" />
        <path d="M30 106C44 103 54 103 62 106C70 109 78 109 90 106" stroke="#C9A45C" strokeOpacity="0.4" strokeWidth="0.9" />
      </svg>
    );
  }

  if (type === 'priestess') {
    return (
      <svg viewBox="0 0 120 130" className="h-24 w-24 sm:h-28 sm:w-28 text-[#E6C98A]" fill="none">
        {/* Pillars */}
        <line x1="26" y1="22" x2="26" y2="108" stroke="#C9A45C" strokeOpacity="0.55" strokeWidth="1.2" />
        <line x1="94" y1="22" x2="94" y2="108" stroke="#C9A45C" strokeOpacity="0.55" strokeWidth="1.2" />
        <line x1="20" y1="22" x2="100" y2="22" stroke="#C9A45C" strokeOpacity="0.35" strokeWidth="0.8" />
        {/* Triple Lunar Crown */}
        <circle cx="60" cy="46" r="12" fill="#E6C98A" fillOpacity="0.18" stroke="#E6C98A" strokeWidth="1.2" />
        <path d="M42 36C36 41 36 51 42 56" stroke="#C9A45C" strokeWidth="1.2" />
        <path d="M78 36C84 41 84 51 78 56" stroke="#C9A45C" strokeWidth="1.2" />
        {/* Veil & Chalice Geometry */}
        <path d="M40 72L60 106L80 72Z" stroke="#C9A45C" strokeOpacity="0.75" strokeWidth="1" fill="#4B1025" fillOpacity="0.4" />
        <circle cx="60" cy="84" r="3" fill="#E6C98A" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 130" className="h-24 w-24 sm:h-28 sm:w-28 text-[#E6C98A]" fill="none">
      {/* Halo rings */}
      <circle cx="60" cy="52" r="34" stroke="#C9A45C" strokeOpacity="0.28" strokeWidth="0.8" strokeDasharray="2 4" />
      {/* Eight-pointed Star */}
      <path
        d="M60 16L65 44L92 52L65 60L60 88L55 60L28 52L55 44Z"
        fill="#E6C98A"
        fillOpacity="0.2"
        stroke="#E6C98A"
        strokeWidth="1.2"
      />
      <path d="M40 32L56 48M80 32L64 48M40 72L56 56M80 72L64 56" stroke="#C9A45C" strokeOpacity="0.7" strokeWidth="0.9" />
      {/* Celestial Waves */}
      <path d="M26 102C40 97 52 105 60 102C68 99 80 97 94 102" stroke="#C9A45C" strokeOpacity="0.65" strokeWidth="1" />
      <circle cx="32" cy="40" r="1.5" fill="#E6C98A" />
      <circle cx="88" cy="40" r="1.5" fill="#E6C98A" />
    </svg>
  );
}

export function TarotCardFlip({
  card,
  index,
  isSelected,
  hasSelection,
  onSelect,
}: TarotCardFlipProps) {
  const prefersReduced = useReducedMotion();

  const isMiddle = index === 1;
  const restingRotate = index === 0 ? -7 : index === 2 ? 7 : 0;
  const restingY = isMiddle ? -10 : 12;
  const restingScale = isMiddle ? 1.06 : 0.96;

  // When a card is selected, unselected cards fade smoothly out while the selected one centres
  const hiddenByOtherSelection = hasSelection && !isSelected;

  return (
    <motion.div
      layout
      initial={
        prefersReduced
          ? false
          : { opacity: 0, y: 36, rotate: restingRotate * 1.4, scale: 0.92 }
      }
      animate={{
        opacity: hiddenByOtherSelection ? 0 : 1,
        y: isSelected ? 0 : restingY,
        rotate: isSelected ? 0 : restingRotate,
        scale: isSelected ? 1.08 : restingScale,
      }}
      transition={{
        duration: hasSelection ? 0.65 : 0.85,
        delay: hasSelection ? 0 : 0.45 + index * 0.14,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`perspective-1200 ${
        hiddenByOtherSelection ? 'pointer-events-none hidden sm:block sm:w-0 sm:overflow-hidden sm:opacity-0' : ''
      } ${isMiddle || isSelected ? 'z-20' : 'z-10'}`}
    >
      <button
        type="button"
        onClick={() => onSelect(card)}
        aria-pressed={isSelected}
        aria-label={`Select ${card.name} tarot card`}
        className={`group relative block cursor-pointer rounded-sm text-left transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C98A] ${
          isSelected
            ? 'h-[296px] w-[192px] sm:h-[348px] sm:w-[224px]'
            : 'h-[158px] w-[88px] min-[375px]:h-[180px] min-[375px]:w-[102px] sm:h-[268px] sm:w-[158px] hover:-translate-y-3 hover:scale-[1.04]'
        }`}
      >
        <div
          className={`preserve-3d relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isSelected ? 'rotate-y-180' : ''
          }`}
        >
          {/* Card Back */}
          <div
            className={`backface-hidden absolute inset-0 flex flex-col items-center justify-between rounded-sm border bg-gradient-to-b from-[#3E0D1F] via-[#260913] to-[#12070A] p-1.5 sm:p-2.5 transition-shadow duration-300 ${
              isMiddle
                ? 'border-[#E6C98A]/65 shadow-[0_14px_40px_rgba(201,164,92,0.18)]'
                : 'border-[#C9A45C]/45 shadow-[0_14px_34px_rgba(0,0,0,0.6)]'
            } group-hover:border-[#E6C98A] group-hover:shadow-[0_20px_50px_rgba(201,164,92,0.28)]`}
          >
            <div className="flex h-full w-full flex-col items-center justify-between border border-[#C9A45C]/30 p-1.5 sm:p-2.5">
              <span className="text-[8px] sm:text-[10px] tracking-[0.22em] text-[#C9A45C]">{card.numeral}</span>

              <svg viewBox="0 0 80 112" className="h-16 w-14 min-[375px]:h-20 min-[375px]:w-16 sm:h-28 sm:w-20 text-[#C9A45C]" fill="none">
                <rect x="6" y="6" width="68" height="100" rx="2" stroke="currentColor" strokeOpacity="0.32" strokeWidth="0.75" />
                <circle cx="40" cy="56" r="22" stroke="currentColor" strokeOpacity="0.65" strokeWidth="0.9" />
                <circle cx="40" cy="56" r="14" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="2 3" strokeWidth="0.8" />
                <path d="M40 24L43 53L68 56L43 59L40 88L37 59L12 56L37 53Z" stroke="currentColor" strokeWidth="0.9" />
                <path d="M31 20C36 24 44 24 49 20" stroke="currentColor" strokeOpacity="0.6" strokeWidth="0.8" />
                <path d="M31 92C36 88 44 88 49 92" stroke="currentColor" strokeOpacity="0.6" strokeWidth="0.8" />
              </svg>

              <span className="text-[9px] tracking-[0.18em] text-[#E6C98A]/80 uppercase">
                Reveal
              </span>
            </div>
          </div>

          {/* Card Front (revealed on click) */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-sm border border-[#E6C98A]/75 bg-gradient-to-b from-[#230913] via-[#340D1B] to-[#12070A] p-3 shadow-[0_24px_65px_rgba(201,164,92,0.28)]">
            <div className="flex h-full w-full flex-col items-center justify-between border border-[#C9A45C]/35 px-3 py-4 text-center">
              <div>
                <p className="text-[10px] tracking-[0.24em] text-[#C9A45C]">{card.numeral}</p>
                <h2 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#F5EBDD]">
                  {card.name}
                </h2>
                <p className="mt-0.5 text-[10px] tracking-[0.12em] text-[#E6C98A]/85 uppercase">
                  {card.subtitle}
                </p>
              </div>

              <div className="my-2 flex items-center justify-center">
                <CardFrontArtwork type={card.artwork} />
              </div>

              <div className="w-full border-t border-[#C9A45C]/25 pt-3">
                <p className="font-serif text-sm sm:text-base italic leading-snug text-[#F5EBDD]">
                  &ldquo;{card.message}&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </button>
    </motion.div>
  );
}
