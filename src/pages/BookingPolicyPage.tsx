import { ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { PageRoute } from '../types';

interface BookingPolicyPageProps {
  onNavigate: (path: PageRoute) => void;
}

export function BookingPolicyPage({ onNavigate }: BookingPolicyPageProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="bg-transparent py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="border-b border-[#C9A45C]/15 pb-10"
        >
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            MYSTIHEENA · Sacred Boundaries &amp; Client Guidelines
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl">
            Spell Booking Policy &amp; Terms
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#B9A9A0]">
            Please read every section carefully prior to submitting any spell booking, advance
            payment, or consultation request.
          </p>
        </motion.div>

        <div className="mt-12 space-y-8">
          <section className="rounded-sm border border-[#C9A45C]/20 bg-[#240A13]/65 p-7 sm:p-9">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">Duration of Spells</h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#F5EBDD]/90 sm:text-base">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Available durations: 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21 and 41 days.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Work continues for the selected duration.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>The start date will be communicated before the work begins.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>
                  Daily updates may include photos, videos or voice messages, subject to the
                  schedule and availability.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Updates do not guarantee results.</span>
              </li>
            </ul>
          </section>

          <section className="rounded-sm border border-[#C9A45C]/20 bg-[#1B090E]/85 p-7 sm:p-9">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">Payment Policy</h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#F5EBDD]/90 sm:text-base">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>100% advance payment is mandatory.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>No booking is accepted without payment.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Payments are non-refundable once made.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>No cancellations or refunds after payment.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Clients must share payment screenshots for verification.</span>
              </li>
            </ul>
          </section>

          <section className="rounded-sm border border-[#C9A45C]/20 bg-[#240A13]/65 p-7 sm:p-9">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">Consultation Policy</h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#F5EBDD]/90 sm:text-base">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span className="font-medium text-[#E5CC91]">Paid consultation fee: ₹1,100.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>
                  Consultation charges are separate from spell charges unless otherwise agreed.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>No free consultations through DMs.</span>
              </li>
            </ul>
          </section>

          <section className="rounded-sm border border-[#C9A45C]/20 bg-[#1B090E]/85 p-7 sm:p-9">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">Communication Policy</h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#F5EBDD]/90 sm:text-base">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Clients are requested to remain patient.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Repeated calls and messages do not speed up the work.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Please respect working hours.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Harassment or abusive behaviour may result in blocking.</span>
              </li>
            </ul>
          </section>

          <section className="rounded-sm border border-[#C9A45C]/20 bg-[#240A13]/65 p-7 sm:p-9">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">Booking Conditions</h2>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#F5EBDD]/90 sm:text-base">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Choose your spell and duration carefully.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Duration changes require approval.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Provide accurate information.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Do not combine conflicting spells without discussing them first.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>All bookings are subject to availability.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Mystiheena confirms the start date and duration.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Mystiheena reserves the right to refuse inappropriate bookings.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 text-[#C9A45C]">✦</span>
                <span>Private ritual media must not be publicly shared without permission.</span>
              </li>
            </ul>
          </section>

          <section className="rounded-sm border border-[#C9A45C]/30 bg-[#1B090E]/90 p-7 sm:p-9">
            <div className="flex items-center gap-2.5 text-[#C9A45C]">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">Important Disclaimer</h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#F5EBDD]/90 sm:text-base">
              Spiritual practices do not guarantee specific results and are not a substitute for
              medical, legal, financial or other professional advice. Health-related clients should
              continue appropriate medical care.
            </p>
          </section>

          <section className="rounded-sm border border-[#C9A45C]/35 bg-gradient-to-b from-[#4B1027]/45 to-[#16090C] p-8 sm:p-10 text-center">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">Acceptance</h2>
            <p className="mx-auto mt-3 max-w-xl text-base text-[#F5EBDD]">
              By completing payment, the client confirms acceptance of these terms.
            </p>
            <p className="mt-6 font-serif text-lg font-medium text-[#E5CC91]">
              Respect the work. Respect the process. Respect the boundaries.
            </p>
            <p className="mt-4 text-sm text-[#B9A9A0]">With Love &amp; Light,</p>
            <p className="mt-1 font-serif text-lg tracking-[0.14em] text-[#C9A45C]">
              🔮 MYSTIHEENA
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/spell-booking')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#C9A45C] px-7 py-3 text-sm font-medium text-[#16090C] transition-colors hover:bg-[#E5CC91]"
              >
                <span>Proceed to Spell Booking</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/tarot-booking')}
                className="min-h-[44px] rounded-sm border border-[#C9A45C]/40 px-6 py-3 text-sm font-medium text-[#F5EBDD] transition-colors hover:border-[#E5CC91] hover:bg-[#4B1027]/40"
              >
                Tarot Booking Form
              </button>
              <a
                href={`https://wa.me/919811121756?text=${encodeURIComponent(
                  'Hello Mystiheena, I have read your Booking Policy & Terms and would like to clarify a question.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#C9A45C]/30 px-5 py-3 text-sm text-[#E5CC91] transition-colors hover:bg-[#4B1027]/35"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Inquiry
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
