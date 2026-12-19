import { CheckCircle2, Star } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type { PublicReview, ServiceItem } from '../types';

interface ReviewsPageProps {
  reviews: PublicReview[];
  services: ServiceItem[];
  onReviewPublished: (review: PublicReview) => void;
  onSyncReviews: (reviews: PublicReview[]) => void;
}

export function ReviewsPage({
  reviews,
  services,
  onReviewPublished,
  onSyncReviews,
}: ReviewsPageProps) {
  const prefersReduced = useReducedMotion();
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState(5);
  const [serviceName, setServiceName] = useState(services[0]?.name || 'Tarot Reading');
  const [reviewText, setReviewText] = useState('');
  const [website, setWebsite] = useState(''); // spam honeypot
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getReviews()
      .then((res) => {
        if (active && Array.isArray(res.reviews)) {
          onSyncReviews(res.reviews);
        }
      })
      .catch(() => {
        // existing state + SSE remain active if transient fetch fails
      });
    return () => {
      active = false;
    };
  }, [onSyncReviews]);

  useEffect(() => {
    if (services.length > 0 && !services.some((s) => s.name === serviceName)) {
      setServiceName(services[0].name);
    }
  }, [services, serviceName]);

  const { totalReviews, averageRating } = useMemo(() => {
    const count = reviews.length;
    if (count === 0) return { totalReviews: 0, averageRating: 0 };
    const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
    return {
      totalReviews: count,
      averageRating: sum / count,
    };
  }, [reviews]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setError(null);
    setSubmittedMsg(null);

    const cleanName = customerName.trim().replace(/\s+/g, ' ');
    const cleanService = serviceName.trim();
    const cleanReview = reviewText.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError('Please select a star rating between 1 and 5.');
      return;
    }
    if (!cleanService) {
      setError('Please select the service you received.');
      return;
    }
    if (cleanReview.length < 10) {
      setError('Please write your review (at least 10 characters).');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await api.submitReview({
        customer_name: cleanName,
        rating,
        service_name: cleanService,
        review_text: cleanReview,
        website,
      });
      if (!res.review || typeof res.review.id !== 'number') {
        throw new Error('Unable to confirm review storage. Please try again.');
      }
      onReviewPublished(res.review);
      setSubmittedMsg(res.message);
      setCustomerName('');
      setRating(5);
      setReviewText('');
      setWebsite('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-transparent py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-between gap-8 border-b border-[#C9A45C]/15 pb-10 lg:flex-row lg:items-end"
        >
          <div>
            <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
              Client Experiences
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl lg:text-6xl">
              Client Reviews
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#B9A9A0]">
              Authentic reflections shared directly by clients after their consultations with
              Mystiheena.
            </p>
          </div>

          <div className="flex flex-col items-start border-l border-[#C9A45C]/25 pl-5 lg:items-end lg:border-l-0 lg:border-r lg:pl-0 lg:pr-5 lg:text-right">
            {totalReviews > 0 ? (
              <>
                <div className="flex items-center gap-2.5">
                  <span className="font-serif text-3xl font-medium text-[#E5CC91] tabular-nums">
                    {averageRating.toFixed(1)}
                  </span>
                  <div
                    className="flex items-center gap-1 text-[#C9A45C]"
                    aria-label={`Average rating ${averageRating.toFixed(1)} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.round(averageRating)
                            ? 'fill-[#C9A45C] text-[#C9A45C]'
                            : 'text-[#B9A9A0]/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-xs tracking-[0.12em] text-[#B9A9A0] uppercase tabular-nums">
                  {totalReviews} {totalReviews === 1 ? 'Published Review' : 'Published Reviews'}
                </p>
              </>
            ) : (
              <p className="text-xs tracking-[0.12em] text-[#B9A9A0] uppercase tabular-nums">
                0 Published Reviews
              </p>
            )}
          </div>
        </motion.div>

        <div className="mt-14 grid gap-14 lg:grid-cols-12">
          {/* Published Reviews */}
          <div className="lg:col-span-7">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">
              Published Reflections
            </h2>

            {reviews.length > 0 ? (
              <div className="mt-6 space-y-6">
                <AnimatePresence initial={false}>
                  {reviews.map((review) => (
                    <motion.article
                      key={review.id}
                      layout={!prefersReduced}
                      initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      className="rounded-sm border border-[#C9A45C]/18 bg-[#1B0B10]/92 p-5 sm:p-7"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-xl font-medium text-[#E5CC91]">
                          {review.customer_name}
                        </h3>
                        <span className="text-xs text-[#B9A9A0] tabular-nums">
                          {review.created_at}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-3">
                        <div
                          className="flex items-center gap-1 text-[#C9A45C]"
                          aria-label={`${review.rating} out of 5 stars`}
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating
                                  ? 'fill-[#C9A45C] text-[#C9A45C]'
                                  : 'text-[#B9A9A0]/25'
                              }`}
                            />
                          ))}
                        </div>
                        <span aria-hidden="true" className="text-xs text-[#C9A45C]/45">
                          ·
                        </span>
                        <span className="text-xs tracking-[0.08em] text-[#B9A9A0] uppercase">
                          {review.service_name}
                        </span>
                      </div>

                      <p className="mt-4 break-words font-serif text-lg sm:text-xl italic leading-relaxed text-[#F5EBDD]">
                        &ldquo;{review.review_text}&rdquo;
                      </p>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="mt-6 rounded-sm border border-[#C9A45C]/15 bg-[#1B0B10]/90 p-10 text-center">
                <p className="font-serif text-2xl text-[#F5EBDD]">
                  Be the first to share your experience.
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#B9A9A0]">
                  If you recently completed a reading, spellwork, or spiritual consultation with
                  Mystiheena, your reflection will be published immediately upon submission.
                </p>
              </div>
            )}
          </div>

          {/* Submit a Review Form */}
          <div className="lg:col-span-5">
            <div className="rounded-sm border border-[#C9A45C]/22 bg-[#1B0B10]/92 p-7 sm:p-8">
              <h2 className="font-serif text-2xl font-medium text-[#F5EBDD]">
                Share Your Experience
              </h2>
              <p className="mt-2 text-sm text-[#B9A9A0]">
                Your reflection is saved securely and published immediately upon submission.
              </p>

              {submittedMsg && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 rounded-sm border border-[#C9A45C]/40 bg-[#2A0B17]/80 p-4 text-sm text-[#F5EBDD]"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C9A45C]" />
                  <p>{submittedMsg}</p>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mt-6 rounded-sm border border-red-400/40 bg-red-950/40 p-4 text-sm text-red-200"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                {/* Honeypot field for spam bots */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="review-website">Website</label>
                  <input
                    id="review-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-name"
                    className="block text-xs font-medium tracking-wide text-[#E5CC91]"
                  >
                    Customer Name *
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your name"
                    className="mt-2 min-h-[44px] w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] placeholder:text-[#B9A9A0]/50 focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium tracking-wide text-[#E5CC91]">
                    Star Rating *
                  </span>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        aria-pressed={rating === value}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#C9A45C]/20 bg-[#16090C] transition-colors hover:border-[#C9A45C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C]"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            value <= rating
                              ? 'fill-[#C9A45C] text-[#C9A45C]'
                              : 'text-[#B9A9A0]/30'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-1 text-xs text-[#B9A9A0] tabular-nums">{rating} / 5</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-service"
                    className="block text-xs font-medium tracking-wide text-[#E5CC91]"
                  >
                    Service Received *
                  </label>
                  <select
                    id="review-service"
                    required
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    className="mt-2 min-h-[44px] w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#C9A45C] focus:outline-none"
                  >
                    {services.length > 0 ? (
                      services.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))
                    ) : (
                      <option value="Tarot Reading">Tarot Reading</option>
                    )}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-xs font-medium tracking-wide text-[#E5CC91]"
                  >
                    Written Review *
                  </label>
                  <textarea
                    id="review-comment"
                    required
                    rows={4}
                    minLength={10}
                    maxLength={1500}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Share your thoughts on your consultation..."
                    className="mt-2 w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] placeholder:text-[#B9A9A0]/50 focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] w-full rounded-sm bg-[#C9A45C] px-6 py-3 text-sm font-medium tracking-[0.06em] text-[#16090C] transition-all duration-300 hover:bg-[#E5CC91] hover:shadow-[0_4px_18px_rgba(201,164,92,0.28)] disabled:opacity-60"
                >
                  {submitting ? 'Publishing...' : 'Submit Review'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
