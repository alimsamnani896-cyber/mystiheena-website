import { motion, useReducedMotion } from 'motion/react';
import { useState, type MouseEvent } from 'react';
import type { PageRoute } from '../types';

interface TarotHeroAnimationProps {
  onNavigate: (path: PageRoute) => void;
  onReplayEntrance?: () => void;
}

interface ArcanaCard {
  id: string;
  numeral: string;
  title: string;
  aspect: string;
  reflection: string;
  rotateResting: number;
  offsetY: number;
  delay: number;
}

const ARCANA_CARDS: ArcanaCard[] = [
  {
    id: 'moon',
    numeral: 'XVIII',
    title: 'The Moon',
    aspect: 'Intuition & Unseen Currents',
    reflection: 'Trust the quiet wisdom rising beneath the surface of your present questions.',
    rotateResting: -8,
    offsetY: 16,
    delay: 0.75,
  },
  {
    id: 'priestess',
    numeral: 'II',
    title: 'The High Priestess',
    aspect: 'Akashic Clarity & Stillness',
    reflection: 'Pause between action and answer; what is meant for you reveals itself in stillness.',
    rotateResting: 0,
    offsetY: -8,
    delay: 0.9,
  },
  {
    id: 'star',
    numeral: 'XVII',
    title: 'The Star',
    aspect: 'Renewal & Intentional Grace',
    reflection: 'Gentle restoration follows honest reflection. Align your intention with quiet hope.',
    rotateResting: 8,
    offsetY: 18,
    delay: 1.05,
  },
];

const GOLD_MOTES = [
  { id: 1, top: '14%', left: '12%', size: 3, delay: '0s' },
  { id: 2, top: '24%', left: '84%', size: 2, delay: '1.1s' },
  { id: 3, top: '68%', left: '8%', size: 2.5, delay: '0.6s' },
  { id: 4, top: '76%', left: '90%', size: 3, delay: '2.2s' },
  { id: 5, top: '38%', left: '48%', size: 2, delay: '1.7s' },
  { id: 6, top: '18%', left: '58%', size: 2.5, delay: '2.8s' },
  { id: 7, top: '82%', left: '36%', size: 2, delay: '0.9s' },
  { id: 8, top: '52%', left: '92%', size: 2.5, delay: '1.9s' },
  { id: 9, top: '46%', left: '16%', size: 2, delay: '2.4s' },
  { id: 10, top: '88%', left: '66%', size: 3, delay: '0.4s' },
];

export function TarotHeroAnimation({ onNavigate, onReplayEntrance }: TarotHeroAnimationProps) {
  const prefersReduced = useReducedMotion();
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [gaze, setGaze] = useState({ x: 0, y: 0 });

  const toggleCard = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePointerMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setGaze({ x: nx * 5.5, y: ny * 3.5 });
  };

  const resetGaze = () => setGaze({ x: 0, y: 0 });

  return (
    <section
      onMouseMove={handlePointerMove}
      onMouseLeave={resetGaze}
      className="relative overflow-hidden border-b border-[#C9A45C]/15 bg-[#100909]"
    >
      {/* 1. Deep burgundy atmospheric gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 78% 70% at 68% 42%, rgba(75, 16, 37, 0.72) 0%, rgba(100, 21, 47, 0.28) 42%, rgba(16, 9, 9, 0.98) 82%)',
        }}
      />

      {/* 8. Subtle glowing gold dust particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {GOLD_MOTES.map((mote) => (
          <span
            key={mote.id}
            className="animate-mote absolute rounded-full bg-[#E6C98A]"
            style={{
              top: mote.top,
              left: mote.left,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
              boxShadow: '0 0 8px rgba(230, 201, 138, 0.55)',
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-24">
        {/* Left: Staggered Editorial Copy & Actions */}
        <div className="lg:col-span-6">
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs font-medium tracking-[0.22em] text-[#C9A45C]"
          >
            DELHI, INDIA · 1000+ CLIENTS
          </motion.p>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#F5EBDD] sm:text-5xl lg:text-6xl"
            style={{ textWrap: 'balance' }}
          >
            Discover the Mysteries Within.
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#B9A9A0] sm:text-lg"
          >
            Explore tarot readings, spiritual guidance and personalised mystical experiences created
            around your intentions and journey.
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <button
              type="button"
              onClick={() => onNavigate('/book')}
              className="min-h-[44px] rounded-sm bg-[#C9A45C] px-7 py-3 text-sm font-medium tracking-[0.06em] text-[#100909] transition-colors duration-200 hover:bg-[#E6C98A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C98A]"
            >
              Book a Consultation
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="min-h-[44px] rounded-sm border border-[#C9A45C]/40 bg-transparent px-7 py-3 text-sm font-medium tracking-[0.06em] text-[#F5EBDD] transition-colors duration-200 hover:border-[#E6C98A] hover:bg-[#4B1025]/40 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
            >
              Explore Services
            </button>
          </motion.div>

          {onReplayEntrance && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.9 }}
              className="mt-5"
            >
              <button
                type="button"
                onClick={onReplayEntrance}
                className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#C9A45C] uppercase underline-offset-4 transition-colors hover:text-[#E6C98A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
              >
                <span aria-hidden="true">&#10022;</span>
                <span>Discover Your Card</span>
              </button>
            </motion.div>
          )}
        </div>

        {/* Right: Mystical Animated Experience (Astrolabe + Eye + Celestial Elements + Interactive Tarot Trio) */}
        <div className="relative flex flex-col items-center lg:col-span-6">
          <div className="relative flex w-full max-w-[540px] flex-col items-center py-4">
            {/* 2 & 4. Subtle antique-gold circular astrolabe & moving celestial moons/stars */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center"
            >
              <svg
                viewBox="0 0 420 420"
                className="h-[270px] w-[270px] min-[375px]:h-[320px] min-[375px]:w-[320px] sm:h-[420px] sm:w-[420px] text-[#C9A45C]"
                fill="none"
              >
                <g className="animate-slow-orbit origin-center" style={{ transformOrigin: '210px 210px' }}>
                  <circle cx="210" cy="210" r="196" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.8" />
                  <circle
                    cx="210"
                    cy="210"
                    r="176"
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="0.8"
                    strokeDasharray="2 7"
                  />
                  {/* Cardinal star points */}
                  <path d="M210 8L213 20L210 32L207 20Z" fill="currentColor" fillOpacity="0.45" />
                  <path d="M210 388L213 400L210 412L207 400Z" fill="currentColor" fillOpacity="0.45" />
                  <path d="M8 210L20 207L32 210L20 213Z" fill="currentColor" fillOpacity="0.45" />
                  <path d="M388 210L400 207L412 210L400 213Z" fill="currentColor" fillOpacity="0.45" />
                </g>

                <g className="animate-reverse-orbit origin-center" style={{ transformOrigin: '210px 210px' }}>
                  <circle cx="210" cy="210" r="144" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.75" />
                  {/* Crescent moon top-right */}
                  <path
                    d="M324 102C317 104 313 111 315 118C317 125 324 129 331 127C324 131 314 128 310 120C306 112 309 102 317 98C319 97 322 97 324 102Z"
                    fill="currentColor"
                    fillOpacity="0.5"
                  />
                  {/* Four-point star bottom-left */}
                  <path
                    d="M96 300L99 309L108 312L99 315L96 324L93 315L84 312L93 309Z"
                    fill="currentColor"
                    fillOpacity="0.55"
                  />
                </g>
              </svg>
            </motion.div>

            {/* 3. Mystical Eye Illustration revealing itself at the apex */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 mb-5 flex flex-col items-center"
            >
              <svg
                viewBox="0 0 180 96"
                className="h-20 w-40 sm:h-24 sm:w-44 text-[#E6C98A]"
                fill="none"
                aria-hidden="true"
              >
                {/* Radiating brow rays */}
                <line x1="90" y1="6" x2="90" y2="18" stroke="#C9A45C" strokeOpacity="0.55" strokeWidth="1" />
                <line x1="60" y1="12" x2="65" y2="23" stroke="#C9A45C" strokeOpacity="0.4" strokeWidth="0.9" />
                <line x1="120" y1="12" x2="115" y2="23" stroke="#C9A45C" strokeOpacity="0.4" strokeWidth="0.9" />
                <line x1="36" y1="24" x2="44" y2="33" stroke="#C9A45C" strokeOpacity="0.3" strokeWidth="0.8" />
                <line x1="144" y1="24" x2="136" y2="33" stroke="#C9A45C" strokeOpacity="0.3" strokeWidth="0.8" />

                {/* Eye outer almond */}
                <motion.path
                  d="M18 48C40 20 140 20 162 48C140 76 40 76 18 48Z"
                  stroke="#C9A45C"
                  strokeWidth="1.35"
                  fill="#240913"
                  fillOpacity="0.72"
                  initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.1, delay: 0.35, ease: 'easeOut' }}
                />

                {/* Inner iris & moving pupil */}
                <g
                  style={{
                    transform: `translate(${gaze.x}px, ${gaze.y}px)`,
                    transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <circle cx="90" cy="48" r="18" stroke="#E6C98A" strokeOpacity="0.75" strokeWidth="1" />
                  <circle cx="90" cy="48" r="11" fill="#4B1025" stroke="#C9A45C" strokeWidth="1" />
                  {/* Starlight pupil */}
                  <path
                    d="M90 40L92.2 45.8L98 48L92.2 50.2L90 56L87.8 50.2L82 48L87.8 45.8Z"
                    fill="#E6C98A"
                  />
                </g>

                {/* Lower teardrop dot */}
                <circle cx="90" cy="83" r="2.2" fill="#C9A45C" fillOpacity="0.7" />
              </svg>
            </motion.div>

            {/* 5, 6, 7. Three Interactive Tarot Cards entering and flipping on interaction */}
            <div className="relative z-10 flex items-center justify-center gap-1.5 min-[375px]:gap-2.5 sm:gap-4 px-1">
              {ARCANA_CARDS.map((card, index) => {
                const isFlipped = Boolean(flippedIds[card.id]);
                return (
                  <motion.div
                    key={card.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 38, rotate: 0 }}
                    animate={{
                      opacity: 1,
                      y: card.offsetY,
                      rotate: isFlipped ? 0 : card.rotateResting,
                    }}
                    transition={{
                      duration: 0.85,
                      delay: card.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`perspective-1200 ${
                      index === 1 ? 'z-20' : 'z-10'
                    }`}
                  >
                    <div className="animate-gentle-float" style={{ animationDelay: `${index * 0.8}s` }}>
                      <button
                        type="button"
                        onClick={() => toggleCard(card.id)}
                        aria-pressed={isFlipped}
                        aria-label={`${card.title} tarot card — click to ${
                          isFlipped ? 'turn face down' : 'reveal front face'
                        }`}
                        className="group relative h-[152px] w-[86px] min-[375px]:h-[176px] min-[375px]:w-[100px] sm:h-[248px] sm:w-[144px] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C98A] rounded-sm"
                      >
                        <div
                          className={`preserve-3d relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isFlipped ? 'rotate-y-180' : 'group-hover:-translate-y-1.5'
                          }`}
                        >
                          {/* Card Back */}
                          <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-between rounded-sm border border-[#C9A45C]/45 bg-gradient-to-b from-[#3A0C1D] via-[#240812] to-[#14070A] p-1.5 sm:p-2.5 shadow-2xl">
                            <div className="flex h-full w-full flex-col items-center justify-between border border-[#C9A45C]/25 p-1.5 sm:p-2">
                              <span className="text-[8px] sm:text-[9px] tracking-[0.2em] text-[#C9A45C]/80">
                                {card.numeral}
                              </span>

                              {/* Card Back Sacred Seal */}
                              <svg viewBox="0 0 80 110" className="h-16 w-14 min-[375px]:h-20 min-[375px]:w-16 sm:h-24 sm:w-20 text-[#C9A45C]" fill="none">
                                <rect
                                  x="6"
                                  y="6"
                                  width="68"
                                  height="98"
                                  rx="2"
                                  stroke="currentColor"
                                  strokeOpacity="0.35"
                                  strokeWidth="0.75"
                                />
                                <circle cx="40" cy="55" r="22" stroke="currentColor" strokeOpacity="0.6" strokeWidth="0.9" />
                                <circle
                                  cx="40"
                                  cy="55"
                                  r="14"
                                  stroke="currentColor"
                                  strokeOpacity="0.4"
                                  strokeDasharray="2 3"
                                  strokeWidth="0.8"
                                />
                                <path
                                  d="M40 24L43 52L68 55L43 58L40 86L37 58L12 55L37 52Z"
                                  stroke="currentColor"
                                  strokeWidth="0.9"
                                />
                                <path
                                  d="M32 22C36 25 44 25 48 22"
                                  stroke="currentColor"
                                  strokeOpacity="0.6"
                                  strokeWidth="0.8"
                                />
                                <path
                                  d="M32 88C36 85 44 85 48 88"
                                  stroke="currentColor"
                                  strokeOpacity="0.6"
                                  strokeWidth="0.8"
                                />
                              </svg>

                              <span className="text-[9px] tracking-[0.16em] text-[#E6C98A]/75 uppercase">
                                Reveal
                              </span>
                            </div>
                          </div>

                          {/* Card Front (revealed on click) */}
                          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-sm border border-[#E6C98A]/60 bg-gradient-to-b from-[#1E0A11] via-[#2C0B17] to-[#12080A] p-1.5 sm:p-2.5 shadow-2xl">
                            <div className="flex h-full w-full flex-col justify-between border border-[#C9A45C]/30 p-1.5 sm:p-2.5 text-center">
                              <div>
                                <p className="text-[8px] sm:text-[9px] tracking-[0.2em] text-[#C9A45C]">{card.numeral}</p>
                                <h3 className="mt-0.5 sm:mt-1 font-serif text-xs sm:text-base font-semibold leading-tight text-[#F5EBDD]">
                                  {card.title}
                                </h3>
                              </div>

                              <div className="my-1 border-y border-[#C9A45C]/20 py-1 sm:py-2">
                                <p className="text-[8px] sm:text-[10px] font-medium leading-tight text-[#E6C98A]">{card.aspect}</p>
                                <p className="mt-1 hidden min-[375px]:block text-[9px] sm:text-[10px] leading-snug sm:leading-relaxed text-[#B9A9A0] line-clamp-3 sm:line-clamp-4">
                                  {card.reflection}
                                </p>
                              </div>

                              <span className="text-[8px] sm:text-[9px] tracking-[0.14em] text-[#C9A45C] uppercase">
                                Mystiheena
                              </span>
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.3 }}
              className="relative z-10 mt-10 text-xs tracking-[0.14em] text-[#B9A9A0]/80 uppercase"
            >
              Select any card to reveal its reflection
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
