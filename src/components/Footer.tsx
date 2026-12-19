import { ArrowUpRight } from 'lucide-react';
import type { PageRoute } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  onNavigate: (path: PageRoute) => void;
}

const QUICK_LINKS: Array<{ label: string; path: PageRoute }> = [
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

export function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-[#C9A45C]/15 bg-[#12070A]/95 text-[#B9A9A0]">
      <div className="mx-auto max-w-6xl px-4 pt-16 pb-[max(4rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="font-serif text-2xl font-semibold tracking-[0.18em] text-[#E5CC91]"
            >
              MYSTIHEENA
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#B9A9A0]">
              Tarot, Spiritual Guidance &amp; Personalised Mystical Experiences.
            </p>
            <p className="mt-4 text-xs tracking-wide text-[#B9A9A0]/80">
              Delhi, India · Over 1,000 Clients Served
            </p>
          </div>

          {/* Quick links */}
          <div className="md:col-span-3">
            <h2 className="font-serif text-lg font-medium text-[#F5EBDD]">Quick Links</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-1">
              {QUICK_LINKS.map((link) => (
                <li key={link.path}>
                  <a
                    href={link.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.path);
                    }}
                    className="transition-colors hover:text-[#E5CC91]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/book"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/book');
                  }}
                  className="text-[#C9A45C] transition-colors hover:text-[#E5CC91]"
                >
                  Book a Consultation
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <h2 className="font-serif text-lg font-medium text-[#F5EBDD]">Consultations &amp; Inquiries</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#B9A9A0]/70">WhatsApp</dt>
                <dd className="mt-0.5">
                  <a
                    href="https://wa.me/919811121756"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#F5EBDD] transition-colors hover:text-[#E5CC91] tabular-nums"
                  >
                    +91 98111 21756
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#C9A45C]" />
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#B9A9A0]/70">Location</dt>
                <dd className="mt-0.5 text-[#F5EBDD]">Delhi, India</dd>
              </div>
              <div>
                <dt className="text-xs text-[#B9A9A0]/70">Instagram</dt>
                <dd className="mt-0.5">
                  <a
                    href="https://www.instagram.com/mystiheena/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#F5EBDD] transition-colors hover:text-[#E5CC91]"
                  >
                    @mystiheena
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#C9A45C]" />
                  </a>
                </dd>
              </div>
            </dl>
            <div className="mt-5">
              <PWAInstallButton />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#C9A45C]/10 pt-8 text-xs text-[#B9A9A0]/70 sm:flex-row sm:items-center">
          <p>&copy; {currentYear} Mystiheena. All rights reserved.</p>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin');
            }}
            className="transition-colors hover:text-[#E5CC91]"
          >
            Practitioner Portal
          </a>
        </div>
      </div>
    </footer>
  );
}
