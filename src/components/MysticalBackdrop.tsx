import { useMemo } from 'react';

export type BackdropVariant =
  | 'home'
  | 'about'
  | 'services'
  | 'gallery'
  | 'reviews'
  | 'book'
  | 'contact'
  | 'admin';

interface MysticalBackdropProps {
  variant: BackdropVariant;
}

interface DustSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

const DUST_SPECS: DustSpec[] = [
  { id: 1, left: '6%', top: '14%', size: 2, duration: '11s', delay: '0s', opacity: 0.42 },
  { id: 2, left: '14%', top: '68%', size: 1.5, duration: '14s', delay: '-3s', opacity: 0.34 },
  { id: 3, left: '22%', top: '32%', size: 2.5, duration: '16s', delay: '-6s', opacity: 0.48 },
  { id: 4, left: '31%', top: '82%', size: 1.5, duration: '13s', delay: '-2s', opacity: 0.3 },
  { id: 5, left: '42%', top: '18%', size: 2, duration: '15s', delay: '-8s', opacity: 0.36 },
  { id: 6, left: '53%', top: '58%', size: 1.5, duration: '12s', delay: '-4s', opacity: 0.28 },
  { id: 7, left: '64%', top: '24%', size: 2.5, duration: '17s', delay: '-5s', opacity: 0.44 },
  { id: 8, left: '72%', top: '76%', size: 2, duration: '13.5s', delay: '-9s', opacity: 0.35 },
  { id: 9, left: '81%', top: '40%', size: 1.5, duration: '15.5s', delay: '-1s', opacity: 0.4 },
  { id: 10, left: '89%', top: '16%', size: 2, duration: '12.5s', delay: '-7s', opacity: 0.46 },
  { id: 11, left: '93%', top: '66%', size: 2.5, duration: '16.5s', delay: '-10s', opacity: 0.38 },
  { id: 12, left: '19%', top: '49%', size: 1.5, duration: '14.5s', delay: '-11s', opacity: 0.26 },
  { id: 13, left: '48%', top: '88%', size: 2, duration: '18s', delay: '-3.5s', opacity: 0.32 },
  { id: 14, left: '77%', top: '88%', size: 1.5, duration: '11.5s', delay: '-6.5s', opacity: 0.34 },
  { id: 15, left: '36%', top: '44%', size: 2, duration: '19s', delay: '-12s', opacity: 0.25 },
  { id: 16, left: '8%', top: '88%', size: 2, duration: '14s', delay: '-5.5s', opacity: 0.36 },
];

export function MysticalBackdrop({ variant }: MysticalBackdropProps) {
  const dustCount = useMemo(() => {
    switch (variant) {
      case 'home':
      case 'gallery':
        return 16;
      case 'about':
      case 'services':
        return 12;
      case 'reviews':
      case 'book':
        return 8;
      case 'contact':
        return 10;
      case 'admin':
        return 0;
    }
  }, [variant]);

  const activeDust = useMemo(() => DUST_SPECS.slice(0, dustCount), [dustCount]);

  if (variant === 'admin') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#16090C]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{
        backgroundColor: '#16090C',
      }}
    >
      {/* Layer 1: Deep Vintage Burgundy & Wine Radial Atmosphere */}
      <div
        className="animate-radial-breathe absolute inset-0"
        style={{
          background:
            variant === 'gallery'
              ? 'radial-gradient(ellipse 76% 58% at 50% 28%, rgba(75, 16, 39, 0.62) 0%, rgba(36, 10, 19, 0.78) 48%, rgba(22, 9, 12, 0.98) 100%)'
              : variant === 'home'
                ? 'radial-gradient(ellipse 82% 60% at 50% 22%, rgba(75, 16, 39, 0.52) 0%, rgba(36, 10, 19, 0.76) 50%, rgba(22, 9, 12, 0.98) 100%)'
                : variant === 'contact'
                  ? 'radial-gradient(ellipse 70% 55% at 24% 30%, rgba(75, 16, 39, 0.38) 0%, rgba(36, 10, 19, 0.68) 52%, rgba(22, 9, 12, 0.98) 100%)'
                  : 'radial-gradient(ellipse 78% 58% at 50% 24%, rgba(75, 16, 39, 0.44) 0%, rgba(36, 10, 19, 0.74) 50%, rgba(22, 9, 12, 0.98) 100%)',
        }}
      />

      {/* Secondary warm antique-gold radial whisper */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          background:
            variant === 'reviews'
              ? 'radial-gradient(circle 480px at 82% 20%, rgba(201, 164, 92, 0.055), transparent 72%)'
              : variant === 'book'
                ? 'radial-gradient(circle 520px at 50% 18%, rgba(201, 164, 92, 0.065), transparent 72%)'
                : 'radial-gradient(circle 560px at 78% 18%, rgba(201, 164, 92, 0.07), transparent 72%), radial-gradient(circle 460px at 18% 78%, rgba(75, 16, 39, 0.36), transparent 70%)',
        }}
      />

      {/* Layer 2: Signature Flowing SVG Golden Lines & Celestial Elements */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="mystiGoldFlowA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C9A45C" stopOpacity="0" />
            <stop offset="28%" stopColor="#C9A45C" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#E5CC91" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#C9A45C" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="mystiGoldFlowB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E5CC91" stopOpacity="0" />
            <stop offset="35%" stopColor="#C9A45C" stopOpacity="0.38" />
            <stop offset="70%" stopColor="#E5CC91" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#C9A45C" stopOpacity="0" />
          </linearGradient>

          <filter id="mystiGoldSoftGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Home & Gallery: Rich sweeping celestial ribbons + constellation linework */}
        {(variant === 'home' || variant === 'gallery') && (
          <g filter="url(#mystiGoldSoftGlow)">
            <path
              d="M -120 210 C 260 95, 580 340, 960 220 C 1220 138, 1380 210, 1560 155"
              fill="none"
              stroke="url(#mystiGoldFlowA)"
              strokeWidth="1.05"
              pathLength="100"
              className="mysti-gold-thread mysti-thread-slow"
              opacity={variant === 'gallery' ? 0.55 : 0.48}
            />
            <path
              d="M -100 660 C 310 740, 620 480, 1020 620 C 1260 704, 1410 565, 1560 595"
              fill="none"
              stroke="url(#mystiGoldFlowB)"
              strokeWidth="0.9"
              pathLength="100"
              className="mysti-gold-thread-reverse mysti-thread-med"
              opacity={variant === 'gallery' ? 0.52 : 0.42}
            />
            <path
              d="M 110 -60 C 280 250, 1140 520, 1360 960"
              fill="none"
              stroke="url(#mystiGoldFlowA)"
              strokeWidth="0.7"
              pathLength="100"
              className="mysti-gold-thread mysti-thread-drift"
              opacity="0.32"
            />
          </g>
        )}

        {/* About & Reviews: Graceful flowing golden twin threads */}
        {(variant === 'about' || variant === 'reviews') && (
          <g filter="url(#mystiGoldSoftGlow)">
            <path
              d="M -110 280 C 290 170, 640 385, 1040 240 C 1260 160, 1400 220, 1550 185"
              fill="none"
              stroke="url(#mystiGoldFlowA)"
              strokeWidth="0.95"
              pathLength="100"
              className="mysti-gold-thread mysti-thread-slow"
              opacity={variant === 'reviews' ? 0.34 : 0.44}
            />
            <path
              d="M -90 690 C 340 570, 760 770, 1150 615 C 1320 550, 1440 590, 1550 560"
              fill="none"
              stroke="url(#mystiGoldFlowB)"
              strokeWidth="0.8"
              pathLength="100"
              className="mysti-gold-thread-reverse mysti-thread-med"
              opacity={variant === 'reviews' ? 0.28 : 0.38}
            />
          </g>
        )}

        {/* Services & Booking: Architectural celestial horizon arc + delicate corner lines */}
        {(variant === 'services' || variant === 'book') && (
          <g filter="url(#mystiGoldSoftGlow)">
            <path
              d="M -80 185 Q 720 65 1520 195"
              fill="none"
              stroke="url(#mystiGoldFlowA)"
              strokeWidth="0.9"
              pathLength="100"
              className="mysti-gold-thread mysti-thread-slow"
              opacity="0.38"
            />
            <path
              d="M -80 740 Q 720 845 1520 715"
              fill="none"
              stroke="url(#mystiGoldFlowB)"
              strokeWidth="0.8"
              pathLength="100"
              className="mysti-gold-thread-reverse mysti-thread-med"
              opacity="0.34"
            />
            {/* Delicate orbital ring arc on booking & services margins */}
            <circle
              cx="1320"
              cy="170"
              r="145"
              fill="none"
              stroke="#C9A45C"
              strokeWidth="0.6"
              strokeDasharray="6 10"
              opacity="0.16"
            />
          </g>
        )}

        {/* Contact: Minimalist tranquil horizon filament */}
        {variant === 'contact' && (
          <g filter="url(#mystiGoldSoftGlow)">
            <path
              d="M -80 460 C 320 390, 760 530, 1160 445 C 1320 412, 1440 430, 1520 420"
              fill="none"
              stroke="url(#mystiGoldFlowA)"
              strokeWidth="0.85"
              pathLength="100"
              className="mysti-gold-thread mysti-thread-slow"
              opacity="0.34"
            />
          </g>
        )}

        {/* Subtle Celestial Details: Crescent moon, 4-point star & constellation motif */}
        {(variant === 'home' || variant === 'about' || variant === 'gallery') && (
          <g opacity={variant === 'home' ? 0.34 : 0.25} className="animate-celestial-float">
            {/* Crescent moon top-right margin */}
            <path
              d="M 1312 108 A 22 22 0 1 0 1332 138 A 17 17 0 1 1 1312 108 Z"
              fill="none"
              stroke="#E5CC91"
              strokeWidth="0.85"
            />
            {/* Editorial 4-point star */}
            <path
              d="M 1272 132 Q 1277 132 1277 127 Q 1277 132 1282 132 Q 1277 132 1277 137 Q 1277 132 1272 132 Z"
              fill="#E5CC91"
            />
          </g>
        )}

        {(variant === 'home' || variant === 'gallery' || variant === 'services' || variant === 'book') && (
          <g opacity="0.22">
            {/* Subtle constellation diagram bottom-left margin */}
            <polyline
              points="76,735 128,708 172,748 228,718"
              fill="none"
              stroke="#C9A45C"
              strokeWidth="0.6"
              strokeDasharray="3 5"
            />
            <circle cx="76" cy="735" r="1.8" fill="#E5CC91" />
            <circle cx="128" cy="708" r="2.2" fill="#E5CC91" />
            <circle cx="172" cy="748" r="1.6" fill="#C9A45C" />
            <circle cx="228" cy="718" r="2" fill="#E5CC91" />
          </g>
        )}

        {variant === 'reviews' && (
          <g opacity="0.2">
            <path
              d="M 1345 142 Q 1351 142 1351 136 Q 1351 142 1357 142 Q 1351 142 1351 148 Q 1351 142 1345 142 Z"
              fill="#E5CC91"
            />
            <path
              d="M 96 765 Q 100 765 100 761 Q 100 765 104 765 Q 100 765 100 769 Q 100 765 96 765 Z"
              fill="#C9A45C"
            />
          </g>
        )}
      </svg>

      {/* Layer 3: Lightweight Slow-Moving Golden Dust Particles */}
      {activeDust.map((dot) => (
        <span
          key={dot.id}
          className="animate-golden-dust absolute rounded-full bg-[#E5CC91]"
          style={{
            left: dot.left,
            top: dot.top,
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            opacity: dot.opacity,
            boxShadow: '0 0 6px rgba(229, 204, 145, 0.55)',
            animationDuration: dot.duration,
            animationDelay: dot.delay,
          }}
        />
      ))}

      {/* Layer 4: Subtle Vignette Edge Finish */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 58%, rgba(16, 9, 9, 0.72) 100%)',
        }}
      />
    </div>
  );
}
