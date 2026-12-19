import { motion, useReducedMotion } from 'motion/react';
import type { PageRoute, PractitionerPortrait } from '../types';

interface AboutPageProps {
  practitionerPortrait: PractitionerPortrait | null;
  onNavigate: (path: PageRoute) => void;
}

export function AboutPage({ practitionerPortrait, onNavigate }: AboutPageProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="bg-transparent py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="border-b border-[#C9A45C]/15 pb-10"
        >
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            Delhi, India · Over 1,000 Clients Served
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl lg:text-6xl">
            About Mystiheena
          </h1>
        </motion.div>

        <div className="mt-14 grid items-stretch gap-12 lg:grid-cols-12">
          {/* Authentic Practitioner Photograph or Coming Soon Placeholder */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-sm lg:col-span-5"
          >
            {practitionerPortrait?.media_url ? (
              <figure className="h-full">
                <img
                  src={practitionerPortrait.media_url}
                  alt={practitionerPortrait.caption || 'Mystiheena Practitioner'}
                  referrerPolicy="no-referrer"
                  className="h-full min-h-[420px] w-full rounded-sm border border-[#C9A45C]/20 object-cover"
                />
                {practitionerPortrait.caption && (
                  <figcaption className="mt-3 text-xs tracking-wide text-[#B9A9A0]">
                    {practitionerPortrait.caption}
                  </figcaption>
                )}
              </figure>
            ) : (
              <figure className="flex h-full flex-col justify-between rounded-sm border border-[#C9A45C]/25 bg-[#16090C]/70 p-3">
                <div className="overflow-hidden rounded-sm">
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.27.35_8fd6cf02.jpeg"
                    alt="Mystiheena Tarot deck wall and sacred ritual altar"
                    referrerPolicy="no-referrer"
                    className="aspect-[3/4] h-full min-h-[420px] w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                  />
                </div>
                <figcaption className="mt-3 px-1 text-xs tracking-wide text-[#B9A9A0]">
                  Inside the Mystiheena Sanctuary · Tarot &amp; Sacred Altar Workings
                </figcaption>
              </figure>
            )}
          </motion.div>

          {/* Verbatim Personal Story & Practice Overview */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7 lg:pl-6"
          >
            <div className="rounded-sm border border-[#C9A45C]/25 bg-gradient-to-b from-[#240A13]/85 to-[#16090C]/92 p-7 sm:p-10 shadow-xl">
              <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
                Personal Journey
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium text-[#E5CC91] sm:text-4xl">
                The Story of Mystiheena ✦
              </h2>
              <div className="mt-5 h-px w-16 bg-[#C9A45C]/45" />

              <div className="mt-6 space-y-5 text-base leading-relaxed text-[#F5EBDD]/90 sm:text-[17px]">
                <p>
                  My journey began at the age of 16 with a simple Tarot deck and an endless curiosity
                  for the mystical world. What started with Tarot gradually blossomed into a deeper
                  exploration of spellcraft, ancient traditions, herbs, rituals and connections with
                  different deities.
                </p>
                <p>
                  Over the years, my passion grew into a beautiful journey of learning, practising
                  and discovering the many layers of spirituality.
                </p>
                <p>
                  Mystiheena is a reflection of that journey — where Tarot meets magic, ancient
                  wisdom meets intuition, and the mystical is never forgotten.
                </p>
                <p className="font-serif text-lg italic text-[#E5CC91]">
                  And the journey is still unfolding… 🌙
                </p>
                <p className="pt-1 font-serif text-base font-medium tracking-[0.16em] text-[#C9A45C]">
                  🔮 MYSTIHEENA
                </p>
              </div>
            </div>

            <div className="mt-10 grid gap-6 border-y border-[#C9A45C]/15 py-6 sm:grid-cols-3">
              <div>
                <p className="text-xs tracking-[0.14em] text-[#C9A45C] uppercase">Offerings</p>
                <p className="mt-1.5 font-serif text-lg text-[#F5EBDD]">
                  Tarot, Spellcraft &amp; Rituals
                </p>
              </div>
              <div>
                <p className="text-xs tracking-[0.14em] text-[#C9A45C] uppercase">Approach</p>
                <p className="mt-1.5 font-serif text-lg text-[#F5EBDD]">
                  Private &amp; Personalised Work
                </p>
              </div>
              <div>
                <p className="text-xs tracking-[0.14em] text-[#C9A45C] uppercase">Location</p>
                <p className="mt-1.5 font-serif text-lg text-[#F5EBDD]">Delhi, India</p>
              </div>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="min-h-[44px] rounded-sm bg-[#C9A45C] px-7 py-3 text-sm font-medium tracking-[0.06em] text-[#16090C] transition-colors hover:bg-[#E5CC91]"
              >
                Explore Services
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/tarot-booking')}
                className="min-h-[44px] rounded-sm border border-[#C9A45C]/40 px-6 py-3 text-sm font-medium text-[#F5EBDD] transition-colors hover:border-[#E5CC91] hover:bg-[#4B1027]/40"
              >
                Book Tarot Reading
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/spell-booking')}
                className="min-h-[44px] rounded-sm border border-[#C9A45C]/40 px-6 py-3 text-sm font-medium text-[#E5CC91] transition-colors hover:border-[#E5CC91] hover:bg-[#4B1027]/40"
              >
                Book a Spell Ritual
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
