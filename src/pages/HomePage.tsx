import { ArrowRight, ArrowUpRight, MapPin, MessageCircle, Star } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { EditorialPlaceholder } from '../components/EditorialPlaceholder';
import { TarotHeroAnimation } from '../components/TarotHeroAnimation';
import type {
  GalleryItem,
  PageRoute,
  PractitionerPortrait,
  PublicReview,
  ServiceCategoryItem,
  ServiceItem,
} from '../types';

interface HomePageProps {
  categories: ServiceCategoryItem[];
  services: ServiceItem[];
  gallery: GalleryItem[];
  reviews: PublicReview[];
  practitionerPortrait: PractitionerPortrait | null;
  onNavigate: (
    path: PageRoute,
    opts?: { service?: string; category?: string; slug?: string }
  ) => void;
  onReplayEntrance?: () => void;
}

const FALLBACK_GALLERY_SLOTS = [
  { title: 'Tarot & Readings', category: 'Tarot & Readings' },
  { title: 'Spells & Rituals', category: 'Spells & Rituals' },
  { title: 'Spiritual Practices', category: 'Spiritual Practices' },
  { title: 'Behind the Scenes', category: 'Behind the Scenes' },
];

export function HomePage({
  categories,
  services,
  gallery,
  reviews,
  practitionerPortrait,
  onNavigate,
  onReplayEntrance,
}: HomePageProps) {
  const prefersReduced = useReducedMotion();

  const featuredServices = services.filter((s) => s.featured === 1);
  const displayedServices = (featuredServices.length > 0 ? featuredServices : services).slice(0, 4);
  const displayedGallery = gallery.slice(0, 4);
  const displayedReviews = reviews.slice(0, 3);

  return (
    <div>
      {/* 1. Hero Section (Animated Tarot Entrance & Trio) */}
      <TarotHeroAnimation
        onNavigate={(path) => onNavigate(path)}
        onReplayEntrance={onReplayEntrance}
      />

      {/* 2. About Mystiheena Preview */}
      <section className="border-b border-[#C9A45C]/12 bg-[#16090C]/76 py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-stretch gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="overflow-hidden rounded-sm lg:col-span-5">
            {practitionerPortrait?.media_url ? (
              <img
                src={practitionerPortrait.media_url}
                alt={practitionerPortrait.caption || 'Mystiheena Practitioner Portrait'}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full min-h-[320px] sm:min-h-[360px] w-full rounded-sm border border-[#C9A45C]/20 object-cover"
              />
            ) : (
              <EditorialPlaceholder
                title="Mystiheena"
                subtitle="Practitioner Portrait Coming Soon"
                aspectClass="aspect-[3/4] lg:h-full"
                variant="portrait"
              />
            )}
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7 lg:pl-6"
          >
            <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
              The Story of Mystiheena ✦
            </p>
            <h2
              className="mt-3 font-serif text-3xl font-medium text-[#F5EBDD] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Where Tarot Meets Magic, Ancient Wisdom &amp; Intuition
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[#B9A9A0]">
              My journey began at the age of 16 with a simple Tarot deck and an endless curiosity
              for the mystical world. What started with Tarot gradually blossomed into a deeper
              exploration of spellcraft, ancient traditions, herbs, rituals and connections with
              different deities.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#B9A9A0]">
              Mystiheena is a reflection of that journey — where Tarot meets magic, ancient wisdom
              meets intuition, and the mystical is never forgotten. And the journey is still
              unfolding…
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="min-h-[44px] rounded-sm border border-[#C9A45C]/40 px-6 py-2.5 text-sm font-medium text-[#F5EBDD] transition-colors hover:border-[#E5CC91] hover:bg-[#4B1027]/45"
              >
                Read Mystiheena&rsquo;s Story
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/booking-policy')}
                className="min-h-[44px] px-4 py-2.5 text-sm font-medium text-[#E5CC91] transition-colors hover:text-[#F5EBDD]"
              >
                Booking Policy &amp; Terms &rarr;
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Featured Service Categories (9 Catalogues) */}
      <section className="border-b border-[#C9A45C]/12 bg-[#240A13]/48 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#C9A45C]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-[#C9A45C] uppercase">
                Nine Sacred Catalogues
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium text-[#F5EBDD] sm:text-4xl">
                Explore Service Categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#E5CC91] transition-colors hover:text-[#F5EBDD] whitespace-nowrap shrink-0"
            >
              Browse All 9 Categories
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, idx) => (
              <motion.button
                key={cat.id}
                type="button"
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: (idx % 3) * 0.05 }}
                onClick={() => onNavigate('/services', { slug: cat.slug })}
                className="group flex flex-col justify-between rounded-sm border border-[#C9A45C]/22 bg-[#16090C]/85 p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#E5CC91]/55 hover:bg-[#240A13]/85"
              >
                <div>
                  <p className="text-[11px] font-medium tracking-[0.14em] text-[#C9A45C] uppercase">
                    {cat.booking_type === 'tarot' ? 'Tarot Readings' : 'Ritual Catalogue'}
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-medium text-[#F5EBDD] group-hover:text-[#E5CC91]">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#B9A9A0] line-clamp-2">
                    {cat.short_description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#E5CC91]">
                  View Services
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Rituals and Tarot Readings */}
      <section className="border-b border-[#C9A45C]/12 bg-[#16090C]/76 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#C9A45C]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-[#C9A45C] uppercase">
                Curated Offerings
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium text-[#F5EBDD] sm:text-4xl">
                Featured Rituals &amp; Tarot Readings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#E5CC91] transition-colors hover:text-[#F5EBDD] whitespace-nowrap shrink-0"
            >
              View Full Service Catalogue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-2">
            {displayedServices.map((service, idx) => (
              <motion.article
                key={service.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="group grid gap-5 border-b border-[#C9A45C]/12 pb-8 sm:grid-cols-12 sm:items-center"
              >
                <div className="overflow-hidden rounded-sm sm:col-span-5">
                  {service.image_url ? (
                    <img
                      src={service.image_url}
                      alt={service.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <EditorialPlaceholder
                      title={service.name}
                      subtitle={service.category_label}
                      aspectClass="aspect-[4/3]"
                      variant="service"
                    />
                  )}
                </div>

                <div className="sm:col-span-7">
                  <p className="text-xs tracking-[0.14em] text-[#C9A45C] uppercase">
                    {service.category_label}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-medium text-[#F5EBDD]">
                    {service.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B9A9A0]">
                    {service.short_description}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(
                          service.booking_type === 'tarot' ? '/tarot-booking' : '/spell-booking',
                          { service: service.name, category: service.category_label }
                        )
                      }
                      className="inline-flex min-h-[44px] items-center text-xs font-medium tracking-[0.12em] text-[#E5CC91] uppercase transition-colors hover:text-[#F5EBDD]"
                    >
                      {service.booking_type === 'tarot' ? 'Book Reading →' : 'Book This Service →'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('/services', { slug: service.category_slug })}
                      className="inline-flex min-h-[44px] items-center text-xs text-[#B9A9A0] underline-offset-4 transition-colors hover:text-[#F5EBDD] hover:underline"
                    >
                      Explore Category
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Gallery Preview */}
      <section className="border-b border-[#C9A45C]/12 bg-[#240A13]/42 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#C9A45C]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-[#C9A45C] uppercase">
                Visual Archive
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium text-[#F5EBDD] sm:text-4xl">
                A Glimpse Into Our World
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#E5CC91] transition-colors hover:text-[#F5EBDD] whitespace-nowrap shrink-0"
            >
              Open Full Gallery
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div
            className={`mt-12 grid gap-6 sm:grid-cols-2 ${
              displayedGallery.length === 2 || displayedGallery.length === 3
                ? 'lg:grid-cols-3'
                : 'lg:grid-cols-4'
            }`}
          >
            {displayedGallery.length > 0
              ? displayedGallery.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate('/gallery')}
                    className="group relative overflow-hidden rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden bg-[#1D0B12]">
                      {item.media_type === 'video' ? (
                        <video
                          src={item.media_url}
                          muted
                          playsInline
                          loop
                          autoPlay
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <img
                          src={item.media_url}
                          alt={item.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <div className="mt-3">
                      <p className="text-xs text-[#C9A45C]">{item.category}</p>
                      <h3 className="mt-1 font-serif text-lg font-medium text-[#F5EBDD]">
                        {item.title}
                      </h3>
                    </div>
                  </button>
                ))
              : FALLBACK_GALLERY_SLOTS.map((slot) => (
                  <button
                    key={slot.title}
                    type="button"
                    onClick={() => onNavigate('/gallery')}
                    className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
                  >
                    <div className="overflow-hidden rounded-sm transition-transform duration-300 group-hover:-translate-y-1">
                      <EditorialPlaceholder
                        title={slot.title}
                        subtitle="Archive Coming Soon"
                        aspectClass="aspect-[3/4]"
                        variant="gallery"
                      />
                    </div>
                  </button>
                ))}
          </div>
        </div>
      </section>

      {/* 6. Customer Reviews */}
      <section className="border-b border-[#C9A45C]/12 bg-[#16090C]/75 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-[#C9A45C]/15 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-[#C9A45C] uppercase">
                Client Reflections
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium text-[#F5EBDD] sm:text-4xl">
                Words From Our Clients
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/reviews')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#E5CC91] transition-colors hover:text-[#F5EBDD] whitespace-nowrap shrink-0"
            >
              Read &amp; Share Reviews
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {displayedReviews.length > 0 ? (
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {displayedReviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-7"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 text-[#C9A45C]"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < review.rating ? 'fill-[#C9A45C] text-[#C9A45C]' : 'text-[#B9A9A0]/25'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-5 font-serif text-lg italic leading-relaxed text-[#F5EBDD]">
                      &ldquo;{review.review_text}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 border-t border-[#C9A45C]/12 pt-4">
                    <p className="text-sm font-medium text-[#E5CC91]">{review.customer_name}</p>
                    <p className="mt-0.5 text-xs text-[#B9A9A0]">{review.service_name}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-sm border border-[#C9A45C]/15 bg-[#150A0D] p-10 text-center">
              <p className="font-serif text-2xl text-[#F5EBDD]">
                Be the first to share your experience.
              </p>
              <p className="mx-auto mt-2 max-w-lg text-sm text-[#B9A9A0]">
                Authentic reflections from Mystiheena consultations appear here immediately after
                submission.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/reviews')}
                className="mt-6 inline-flex min-h-[44px] items-center rounded-sm border border-[#C9A45C]/40 px-6 py-2.5 text-sm font-medium text-[#E5CC91] transition-colors hover:border-[#E5CC91] hover:bg-[#4B1027]/40"
              >
                Share Your Experience
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 7. Booking Call to Action */}
      <section
        className="border-b border-[#C9A45C]/12 py-24 sm:py-28"
        style={{
          background:
            'radial-gradient(ellipse 80% 90% at 50% 50%, rgba(75, 16, 39, 0.55) 0%, rgba(22, 9, 12, 1) 80%)',
        }}
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            Private Consultations &amp; Rituals · IST
          </p>
          <h2
            className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Your Journey Begins Here
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#B9A9A0]">
            Choose a dedicated Spell Ritual booking form, schedule a 1-on-1 Tarot Reading in India
            Standard Time, or connect for a general consultation.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/spell-booking')}
              className="min-h-[44px] rounded-sm bg-[#C9A45C] px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-[#16090C] transition-colors hover:bg-[#E5CC91]"
            >
              Spell Booking Form
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/tarot-booking')}
              className="min-h-[44px] rounded-sm border border-[#C9A45C]/50 bg-[#240A13]/80 px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-[#E5CC91] transition-colors hover:border-[#E5CC91] hover:bg-[#4B1027]/60"
            >
              Tarot Reading Booking
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/book')}
              className="min-h-[44px] rounded-sm border border-[#C9A45C]/30 px-6 py-3.5 text-sm font-medium text-[#F5EBDD] transition-colors hover:border-[#E5CC91]"
            >
              Consultation Calendar
            </button>
          </div>
        </div>
      </section>

      {/* 8. Contact & Social Links */}
      <section className="bg-[#16090C]/90 py-16 sm:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-[#C9A45C] uppercase">
              Connect Directly
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#F5EBDD]">
              Delhi, India · Mystiheena
            </h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-[#B9A9A0]">
              <MapPin className="h-4 w-4 text-[#C9A45C]" />
              <span>Private spiritual consultations available worldwide via WhatsApp</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`https://wa.me/919811121756?text=${encodeURIComponent(
                'Hello Mystiheena, I would like to inquire about a consultation or ritual.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#C9A45C] px-6 py-3 text-sm font-medium text-[#16090C] transition-colors hover:bg-[#E5CC91]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp +91 98111 21756
            </a>
            <a
              href="https://www.instagram.com/mystiheena/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#C9A45C]/35 px-5 py-3 text-sm font-medium text-[#E5CC91] transition-colors hover:bg-[#4B1027]/40"
            >
              @mystiheena
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
