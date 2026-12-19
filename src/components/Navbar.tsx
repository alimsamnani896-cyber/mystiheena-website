import { Menu, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import type { PageRoute } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  currentPath: PageRoute;
  onNavigate: (path: PageRoute) => void;
}

const NAV_LINKS: Array<{ label: string; path: PageRoute }> = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Services', path: '/services' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Reviews', path: '/reviews' },
  { label: 'Spell Booking', path: '/spell-booking' },
  { label: 'Tarot Booking', path: '/tarot-booking' },
  { label: 'Booking Policy', path: '/booking-policy' },
  { label: 'Contact', path: '/contact' },
];

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (path: PageRoute) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C9A45C]/15 bg-[#16090C]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-[max(1rem,env(safe-area-inset-left))] sm:px-6 lg:px-8">
        {/* Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLink('/');
          }}
          className="font-serif text-lg sm:text-xl font-semibold tracking-[0.18em] text-[#E5CC91] transition-colors hover:text-[#F5EBDD] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
        >
          MYSTIHEENA
        </a>

        {/* Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-5">
          {NAV_LINKS.map((item) => {
            const active = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.path);
                }}
                className={`relative py-1 text-[13px] tracking-wide transition-all duration-300 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C] ${
                  active
                    ? 'text-[#E5CC91] [text-shadow:0_0_12px_rgba(201,164,92,0.42)]'
                    : 'text-[#B9A9A0] hover:text-[#F5EBDD]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'nav-active-underline'}
                    aria-hidden="true"
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-[#E5CC91] to-transparent shadow-[0_0_8px_rgba(201,164,92,0.55)]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Primary Consultation CTA & mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('/book')}
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-[#C9A45C] px-4 py-2 text-xs font-medium tracking-[0.06em] text-[#16090C] transition-all duration-300 hover:-translate-y-px hover:bg-[#E5CC91] hover:shadow-[0_4px_18px_rgba(201,164,92,0.28)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5CC91]"
          >
            Book a Consultation
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-[#F5EBDD] transition-colors hover:bg-[#4B1027]/50 xl:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#C9A45C]/15 bg-[#16090C] px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] xl:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLink(item.path);
                  }}
                  className={`flex min-h-[44px] items-center justify-between border-b border-[#C9A45C]/10 px-2 text-base transition-colors ${
                    active ? 'font-medium text-[#E5CC91]' : 'text-[#F5EBDD]/85 hover:text-[#E5CC91]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="text-xs text-[#C9A45C]">Current</span>}
                </a>
              );
            })}
            <div className="space-y-2.5 pt-4">
              <button
                type="button"
                onClick={() => handleLink('/book')}
                className="w-full min-h-[44px] rounded-sm bg-[#C9A45C] px-5 py-3 text-sm font-medium tracking-[0.06em] text-[#16090C] transition-colors hover:bg-[#E5CC91]"
              >
                Book a Consultation
              </button>
              <PWAInstallButton compact />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
