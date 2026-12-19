import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileImage,
  Lock,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { buildTarotBookingWhatsAppUrl, triggerWhatsAppRedirect } from '../lib/whatsapp';
import type {
  AvailabilityPayload,
  BookingPackageItem,
  IntentGroup,
  ServiceItem,
} from '../types';

interface TarotBookingPageProps {
  services: ServiceItem[];
  packages: BookingPackageItem[];
  preselectedService?: string;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const QUESTION_COUNTS = [
  '1 Question',
  '2 Questions',
  '3 Questions',
  '4–5 Questions',
  'Full In-Depth Reading',
];

function getInitialIstMonth(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
  });
  return formatter.format(new Date()).slice(0, 7);
}

function addMonths(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  const ny = dt.getUTCFullYear();
  const nm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  return `${ny}-${nm}`;
}

function formatReadableDate(ymd: string): string {
  if (!ymd) return '';
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function TarotBookingPage({
  services,
  packages,
  preselectedService,
}: TarotBookingPageProps) {
  const tarotServices = useMemo(
    () => services.filter((s) => s.booking_type === 'tarot'),
    [services]
  );

  const tarotPackages = useMemo(
    () => packages.filter((p) => p.booking_type === 'tarot' && p.is_active === 1),
    [packages]
  );

  const [readingType, setReadingType] = useState<string>(() => {
    if (preselectedService) return preselectedService;
    return tarotServices[0]?.name || 'General Question Reading';
  });

  useEffect(() => {
    if (preselectedService) {
      setReadingType(preselectedService);
    }
  }, [preselectedService]);

  const matchedService = useMemo(
    () => tarotServices.find((s) => s.name === readingType),
    [tarotServices, readingType]
  );

  const intentGroup: IntentGroup = matchedService?.intent_group || 'general';
  const showRelationshipBlock =
    intentGroup === 'love' ||
    /love|ex-lover|relationship|feeling|reconciliation|no contact|marriage|partner|third party|compatibility/i.test(
      readingType
    );
  const showCareerBlock =
    intentGroup === 'money' || /career|job|business|money|finance|education|exam/i.test(readingType);

  // Availability Calendar State
  const [currentMonth, setCurrentMonth] = useState<string>(getInitialIstMonth);
  const [availability, setAvailability] = useState<AvailabilityPayload | null>(null);
  const [loadingAvail, setLoadingAvail] = useState(true);
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoadingAvail(true);
    api
      .getAvailability(currentMonth)
      .then((data) => {
        if (!cancelled) setAvailability(data);
      })
      .catch(() => {
        // handled cleanly
      })
      .finally(() => {
        if (!cancelled) setLoadingAvail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [currentMonth]);

  const istToday = availability?.istToday || `${getInitialIstMonth()}-01`;
  const istMinMonth = istToday.slice(0, 7);

  const calendarDays = useMemo(() => {
    const [year, month] = currentMonth.split('-').map(Number);
    const firstDayWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const cells: Array<{ ymd: string; dayNum: number } | null> = [];
    for (let i = 0; i < firstDayWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) {
      const dd = String(d).padStart(2, '0');
      const mm = String(month).padStart(2, '0');
      cells.push({ ymd: `${year}-${mm}-${dd}`, dayNum: d });
    }
    return cells;
  }, [currentMonth]);

  const getDateState = (ymd: string) => {
    const isPast = ymd < istToday;
    const override = availability?.overrides?.[ymd];
    const isBlocked = Boolean(override?.isBlocked);
    const baseSlots = override?.customSlots ?? availability?.defaultSlots ?? [];
    const confirmed = new Set(availability?.confirmedSlots?.[ymd] ?? []);
    const openSlots = baseSlots.filter((s) => !confirmed.has(s));
    const isAvailable = !isPast && !isBlocked && openSlots.length > 0;
    return { isPast, isBlocked, baseSlots, confirmed, openSlots, isAvailable };
  };

  const selectedDateInfo = preferredDate ? getDateState(preferredDate) : null;
  const [displayYear, displayMonth] = currentMonth.split('-').map(Number);
  const monthHeading = `${MONTH_NAMES[displayMonth - 1]} ${displayYear}`;

  // Customer Details
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [recentPhoto, setRecentPhoto] = useState<File | null>(null);
  const [contactNumber, setContactNumber] = useState('');
  const [questionCount, setQuestionCount] = useState('3 Questions');
  const [questionsText, setQuestionsText] = useState('');

  // Conditional Relationship
  const [partnerFullName, setPartnerFullName] = useState('');
  const [partnerDob, setPartnerDob] = useState('');
  const [relationshipBackground, setRelationshipBackground] = useState('');
  const [relationshipQuestions, setRelationshipQuestions] = useState('');

  // Conditional Career
  const [careerStatus, setCareerStatus] = useState('');
  const [businessDetails, setBusinessDetails] = useState('');
  const [careerConcern, setCareerConcern] = useState('');

  // Payment & Package
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');
  useEffect(() => {
    if (tarotPackages.length > 0 && !tarotPackages.some((p) => String(p.id) === selectedPackageId)) {
      setSelectedPackageId(String(tarotPackages[0].id));
    }
  }, [tarotPackages, selectedPackageId]);

  const selectedPackage = useMemo(
    () => tarotPackages.find((p) => String(p.id) === selectedPackageId) || null,
    [tarotPackages, selectedPackageId]
  );

  const computedTotalAmount = selectedPackage
    ? selectedPackage.price_inr !== null
      ? `₹${selectedPackage.price_inr.toLocaleString('en-IN')}`
      : 'Confirmed via Consultation'
    : 'Confirmed via Consultation';

  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [recentPhotoPreview, setRecentPhotoPreview] = useState<string | null>(null);
  const [paymentPreview, setPaymentPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!recentPhoto) {
      setRecentPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(recentPhoto);
    setRecentPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [recentPhoto]);

  useEffect(() => {
    if (!paymentScreenshot) {
      setPaymentPreview(null);
      return;
    }
    const url = URL.createObjectURL(paymentScreenshot);
    setPaymentPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [paymentScreenshot]);

  const errorRef = useRef<HTMLDivElement | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    booking_ref: string;
    status: string;
    reading_type: string;
    preferred_date: string;
    preferred_time: string;
    created_at: string;
    whatsappUrl: string;
  } | null>(null);

  useEffect(() => {
    if (error) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!preferredDate) {
      setError('Please select an available preferred appointment date.');
      return;
    }
    if (!preferredTime) {
      setError('Please select an open IST appointment time slot.');
      return;
    }
    if (!paymentScreenshot) {
      setError('Please upload your advance payment screenshot.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('full_name', fullName.trim());
      fd.append('date_of_birth', dateOfBirth);
      if (recentPhoto) fd.append('recent_photo', recentPhoto);
      fd.append('contact_number', contactNumber.trim());
      fd.append('reading_type', readingType);
      fd.append('question_count', questionCount);
      fd.append('questions_text', questionsText.trim());
      fd.append('intent_group', intentGroup);

      if (showRelationshipBlock) {
        fd.append('partner_full_name', partnerFullName.trim());
        fd.append('partner_dob', partnerDob);
        fd.append('relationship_background', relationshipBackground.trim());
        fd.append('relationship_questions', relationshipQuestions.trim());
      }
      if (showCareerBlock) {
        fd.append('career_status', careerStatus.trim());
        fd.append('business_details', businessDetails.trim());
        fd.append('career_concern', careerConcern.trim());
      }

      const chosenPackageName = selectedPackage?.name || 'Private Tarot Reading';
      fd.append('selected_package', chosenPackageName);
      fd.append('total_amount', computedTotalAmount);
      fd.append('payment_screenshot', paymentScreenshot);
      fd.append('preferred_date', preferredDate);
      fd.append('preferred_time', preferredTime);
      fd.append('additional_notes', additionalNotes.trim());

      const res = await api.createTarotBooking(fd);

      const whatsappUrl = buildTarotBookingWhatsAppUrl({
        bookingRef: res.booking_ref,
        fullName: fullName.trim(),
        contactNumber: contactNumber.trim(),
        readingType,
        questionCount,
        preferredDate,
        preferredTime,
        selectedPackage: chosenPackageName,
        totalAmount: computedTotalAmount,
      });

      setSubmittedResult({
        booking_ref: res.booking_ref,
        status: res.status,
        reading_type: readingType,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        created_at: res.created_at,
        whatsappUrl,
      });

      // Clear sensitive fields so returning from WhatsApp cannot submit a duplicate booking
      setFullName('');
      setDateOfBirth('');
      setRecentPhoto(null);
      setContactNumber('');
      setQuestionsText('');
      setPartnerFullName('');
      setPartnerDob('');
      setRelationshipBackground('');
      setRelationshipQuestions('');
      setCareerStatus('');
      setBusinessDetails('');
      setCareerConcern('');
      setPaymentScreenshot(null);
      setPreferredDate('');
      setPreferredTime('');
      setAdditionalNotes('');

      window.scrollTo({ top: 0, behavior: 'smooth' });
      triggerWhatsAppRedirect(whatsappUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit tarot booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-transparent py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#C9A45C]/15 pb-10">
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            Private Tarot Consultation · India Standard Time (IST)
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl">
            Tarot Reading Booking – MYSTIHEENA
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#B9A9A0]">
            Select your Tarot reading type, share your questions, pick an open IST date and time
            slot, and upload your advance payment screenshot.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#E5CC91]">
            <Lock className="h-3.5 w-3.5 text-[#C9A45C]" />
            Personal questions, birthdates &amp; payment screenshots are stored privately
          </p>
        </div>

        {/* Post-submit Confirmation Card */}
        {submittedResult ? (
          <div className="mt-10 rounded-sm border border-[#E5CC91]/50 bg-gradient-to-b from-[#4B1027]/65 to-[#16090C] p-7 sm:p-10 shadow-2xl">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-[#E5CC91]" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-sm border border-[#C9A45C]/45 bg-[#16090C] px-3 py-1 text-xs font-medium tracking-[0.14em] text-[#E5CC91] uppercase">
                    {submittedResult.status}
                  </span>
                  <span className="text-xs text-[#B9A9A0] tabular-nums">
                    Submitted {submittedResult.created_at}
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-3xl font-medium text-[#F5EBDD]">
                  Your Booking Has Been Submitted Successfully! ✨
                </h2>

                <div className="mt-4 inline-block rounded-sm border border-[#C9A45C]/35 bg-[#16090C]/90 px-4 py-2.5">
                  <span className="text-xs uppercase tracking-[0.12em] text-[#C9A45C]">
                    Booking Reference:{' '}
                  </span>
                  <span className="font-mono text-base font-semibold text-[#E5CC91]">
                    {submittedResult.booking_ref}
                  </span>
                </div>

                <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-[#F5EBDD]/90">
                  <p>Thank you for choosing Mystiheena.</p>
                  <p>
                    Your Tarot reading request for{' '}
                    <span className="font-medium text-[#E5CC91]">
                      {submittedResult.reading_type}
                    </span>{' '}
                    on{' '}
                    <span className="text-[#F5EBDD]">
                      {formatReadableDate(submittedResult.preferred_date)}
                    </span>{' '}
                    at{' '}
                    <span className="text-[#F5EBDD] tabular-nums">
                      {submittedResult.preferred_time}
                    </span>{' '}
                    has been received. Please continue to WhatsApp to send your booking notification.
                  </p>
                  <p>Our team will review your request and contact you regarding confirmation.</p>
                </div>

                <div className="mt-5 rounded-sm border border-[#C9A45C]/25 bg-[#16090C]/75 p-4 text-xs leading-relaxed text-[#B9A9A0]">
                  <strong className="text-[#E5CC91]">Important Notice:</strong> Submitting this form
                  does not automatically confirm your Tarot appointment. Confirmation takes place
                  only after our team reviews your request and verifies your advance payment and IST
                  slot availability.
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <a
                    href={submittedResult.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-sm bg-[#C9A45C] px-7 py-3 text-sm font-medium text-[#16090C] transition-colors hover:bg-[#E5CC91]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Continue to WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedResult(null)}
                    className="min-h-[46px] rounded-sm border border-[#C9A45C]/30 px-5 py-2.5 text-sm text-[#E5CC91] hover:bg-[#4B1027]/40"
                  >
                    Book Another Reading
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="mt-10 space-y-8 sm:space-y-10">
          {error && (
            <div
              ref={errorRef}
              role="alert"
              className="flex items-start gap-3 rounded-sm border border-red-400/45 bg-red-950/50 p-4 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* A. TAROT READING DETAILS */}
          <section className="rounded-sm border border-[#C9A45C]/25 bg-[#240A13]/65 p-6 sm:p-9">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">
              A. Tarot Reading Details
            </h2>
            <p className="mt-1 text-sm text-[#B9A9A0]">Fields marked with * are required.</p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="tr-name" className="block text-xs font-medium text-[#E5CC91]">
                  1. Full Name *
                </label>
                <input
                  id="tr-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="tr-dob" className="block text-xs font-medium text-[#E5CC91]">
                  2. Date of Birth *
                </label>
                <input
                  id="tr-dob"
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="mt-2 w-full min-w-0 max-w-full min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="tr-photo" className="block text-xs font-medium text-[#E5CC91]">
                  3. Recent Photograph (optional)
                </label>
                <input
                  id="tr-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => setRecentPhoto(e.target.files?.[0] || null)}
                  className="mt-2 block w-full min-w-0 text-xs text-[#B9A9A0] file:mr-3 file:min-h-[40px] file:rounded-sm file:border-0 file:bg-[#4B1027] file:px-3.5 file:py-2 file:text-xs file:font-medium file:text-[#E5CC91]"
                />
                {recentPhoto && (
                  <div className="mt-2 flex items-center gap-2.5">
                    {recentPhotoPreview && (
                      <img
                        src={recentPhotoPreview}
                        alt="Recent photograph preview"
                        className="h-12 w-12 shrink-0 rounded-sm border border-[#C9A45C]/35 object-cover"
                      />
                    )}
                    <p className="min-w-0 truncate flex items-center gap-1 text-xs text-[#E5CC91]">
                      <FileImage className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{recentPhoto.name}</span>
                    </p>
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <label htmlFor="tr-contact" className="block text-xs font-medium text-[#E5CC91]">
                  4. Contact / WhatsApp Number *
                </label>
                <input
                  id="tr-contact"
                  type="tel"
                  inputMode="tel"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] tabular-nums focus:border-[#E5CC91] focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="tr-type" className="block text-xs font-medium text-[#E5CC91]">
                  5. Reading Type *
                </label>
                <select
                  id="tr-type"
                  required
                  value={readingType}
                  onChange={(e) => setReadingType(e.target.value)}
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                >
                  {tarotServices.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label htmlFor="tr-qcount" className="block text-xs font-medium text-[#E5CC91]">
                  6. Number of Questions *
                </label>
                <select
                  id="tr-qcount"
                  required
                  value={questionCount}
                  onChange={(e) => setQuestionCount(e.target.value)}
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                >
                  {QUESTION_COUNTS.map((cnt) => (
                    <option key={cnt} value={cnt}>
                      {cnt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="tr-questions" className="block text-xs font-medium text-[#E5CC91]">
                  7. Your Questions *
                </label>
                <textarea
                  id="tr-questions"
                  required
                  rows={4}
                  maxLength={2500}
                  value={questionsText}
                  onChange={(e) => setQuestionsText(e.target.value)}
                  placeholder="Write your questions clearly..."
                  className="mt-2 w-full min-w-0 rounded-sm border border-[#C9A45C]/30 bg-[#16090C] p-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                />
              </div>
            </div>

            {/* Conditional Relationship / Ex-Lover Block */}
            {showRelationshipBlock && (
              <div className="mt-8 rounded-sm border border-[#C9A45C]/30 bg-[#4B1027]/35 p-5 sm:p-7">
                <h3 className="font-serif text-xl font-medium text-[#E5CC91]">
                  For Relationship / Ex-Lover Readings
                </h3>
                <p className="mt-1 text-xs text-[#B9A9A0]">
                  Your Full Name and Date of Birth above will be included with these partner details.
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="tr-pname" className="block text-xs text-[#E5CC91]">
                      Their Full Name (if available)
                    </label>
                    <input
                      id="tr-pname"
                      type="text"
                      value={partnerFullName}
                      onChange={(e) => setPartnerFullName(e.target.value)}
                      className="mt-1.5 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="tr-pdob" className="block text-xs text-[#E5CC91]">
                      Their Date of Birth (if available)
                    </label>
                    <input
                      id="tr-pdob"
                      type="date"
                      value={partnerDob}
                      onChange={(e) => setPartnerDob(e.target.value)}
                      className="mt-1.5 w-full min-w-0 max-w-full min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0 sm:col-span-2">
                    <label htmlFor="tr-rel-bg" className="block text-xs text-[#E5CC91]">
                      Brief Relationship Background
                    </label>
                    <textarea
                      id="tr-rel-bg"
                      rows={3}
                      value={relationshipBackground}
                      onChange={(e) => setRelationshipBackground(e.target.value)}
                      className="mt-1.5 w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] p-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0 sm:col-span-2">
                    <label htmlFor="tr-rel-qs" className="block text-xs text-[#E5CC91]">
                      Specific Questions You Want Answered
                    </label>
                    <textarea
                      id="tr-rel-qs"
                      rows={2}
                      value={relationshipQuestions}
                      onChange={(e) => setRelationshipQuestions(e.target.value)}
                      className="mt-1.5 w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] p-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Conditional Career / Business Block */}
            {showCareerBlock && (
              <div className="mt-8 rounded-sm border border-[#C9A45C]/30 bg-[#4B1027]/35 p-5 sm:p-7">
                <h3 className="font-serif text-xl font-medium text-[#E5CC91]">
                  For Career / Business Readings
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="tr-cstatus" className="block text-xs text-[#E5CC91]">
                      Your Current Career / Job Status
                    </label>
                    <input
                      id="tr-cstatus"
                      type="text"
                      value={careerStatus}
                      onChange={(e) => setCareerStatus(e.target.value)}
                      className="mt-1.5 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="tr-cbiz" className="block text-xs text-[#E5CC91]">
                      Business Details (if applicable)
                    </label>
                    <input
                      id="tr-cbiz"
                      type="text"
                      value={businessDetails}
                      onChange={(e) => setBusinessDetails(e.target.value)}
                      className="mt-1.5 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0 sm:col-span-2">
                    <label htmlFor="tr-cconcern" className="block text-xs text-[#E5CC91]">
                      Your Main Concern or Question
                    </label>
                    <textarea
                      id="tr-cconcern"
                      rows={3}
                      value={careerConcern}
                      onChange={(e) => setCareerConcern(e.target.value)}
                      className="mt-1.5 w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] p-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* B. APPOINTMENT SCHEDULING & PAYMENT */}
          <section className="rounded-sm border border-[#C9A45C]/25 bg-[#240A13]/65 p-5 sm:p-9">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">
              B. Payment &amp; Booking Confirmation
            </h2>

            {/* Live IST Availability Calendar & Slot Picker */}
            <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="min-w-0 rounded-sm border border-[#C9A45C]/20 bg-[#16090C] p-4 sm:p-5 lg:col-span-7">
                <div className="flex flex-col gap-3 border-b border-[#C9A45C]/12 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0 text-[#C9A45C]" />
                    <h3 className="font-serif text-lg text-[#F5EBDD]">
                      Preferred Appointment Date (IST) *
                    </h3>
                  </div>
                  <div className="flex items-center justify-between gap-1.5 sm:justify-end">
                    <button
                      type="button"
                      disabled={currentMonth <= istMinMonth}
                      onClick={() => setCurrentMonth((m) => addMonths(m, -1))}
                      aria-label="Previous month"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#C9A45C]/25 text-[#F5EBDD] disabled:opacity-30"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="min-w-[116px] text-center text-xs font-medium text-[#E5CC91]">
                      {monthHeading}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
                      aria-label="Next month"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#C9A45C]/25 text-[#F5EBDD]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] text-[#B9A9A0]">
                  {WEEKDAYS.map((day) => (
                    <div key={day} className="py-1 font-medium">
                      {day}
                    </div>
                  ))}
                </div>

                {loadingAvail ? (
                  <div className="py-12 text-center text-xs text-[#B9A9A0]">
                    Loading available dates...
                  </div>
                ) : (
                  <div className="mt-1 grid grid-cols-7 gap-1.5">
                    {calendarDays.map((cell, i) => {
                      if (!cell) return <div key={`e-${i}`} className="h-10" />;
                      const st = getDateState(cell.ymd);
                      const isSelected = preferredDate === cell.ymd;
                      return (
                        <button
                          key={cell.ymd}
                          type="button"
                          disabled={!st.isAvailable}
                          onClick={() => {
                            setPreferredDate(cell.ymd);
                            setPreferredTime('');
                          }}
                          className={`h-10 rounded-sm text-xs tabular-nums transition-colors ${
                            isSelected
                              ? 'bg-[#C9A45C] font-semibold text-[#16090C]'
                              : st.isAvailable
                                ? 'border border-[#C9A45C]/20 bg-[#240A13]/60 text-[#F5EBDD] hover:border-[#E5CC91]'
                                : 'cursor-not-allowed bg-[#16090C]/50 text-[#B9A9A0]/25 line-through'
                          }`}
                        >
                          {cell.dayNum}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="min-w-0 rounded-sm border border-[#C9A45C]/20 bg-[#16090C] p-4 sm:p-5 lg:col-span-5">
                <div className="flex items-center gap-2 border-b border-[#C9A45C]/12 pb-4">
                  <Clock className="h-4 w-4 text-[#C9A45C]" />
                  <h3 className="font-serif text-lg text-[#F5EBDD]">Select IST Slot *</h3>
                </div>
                {!preferredDate ? (
                  <p className="mt-4 text-xs leading-relaxed text-[#B9A9A0]">
                    Choose an open date on the calendar to view available IST reading slots.
                  </p>
                ) : selectedDateInfo && selectedDateInfo.baseSlots.length > 0 ? (
                  <div className="mt-4 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
                    {selectedDateInfo.baseSlots.map((slot) => {
                      const isBooked = selectedDateInfo.confirmed.has(slot);
                      const isSelected = preferredTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setPreferredTime(slot)}
                          className={`min-h-[44px] rounded-sm px-2.5 py-2 text-xs font-medium tabular-nums ${
                            isBooked
                              ? 'cursor-not-allowed border border-[#C9A45C]/10 text-[#B9A9A0]/35 line-through'
                              : isSelected
                                ? 'bg-[#C9A45C] text-[#16090C]'
                                : 'border border-[#C9A45C]/25 text-[#F5EBDD] hover:border-[#E5CC91]'
                          }`}
                        >
                          {isBooked ? `${slot} (Booked)` : slot}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[#B9A9A0]">
                    No slots open on this date.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label className="block text-xs font-medium text-[#E5CC91]">Selected Service</label>
                <div className="mt-2 flex min-h-[44px] items-center rounded-sm border border-[#C9A45C]/20 bg-[#16090C]/90 px-3.5 py-2 text-sm text-[#F5EBDD] break-words">
                  {readingType}
                </div>
              </div>

              <div className="min-w-0">
                <label htmlFor="tr-package" className="block text-xs font-medium text-[#E5CC91]">
                  Selected Package
                </label>
                <select
                  id="tr-package"
                  value={selectedPackageId}
                  onChange={(e) => setSelectedPackageId(e.target.value)}
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                >
                  {tarotPackages.map((pkg) => (
                    <option key={pkg.id} value={String(pkg.id)}>
                      {pkg.name}
                      {pkg.price_inr !== null ? ` — ₹${pkg.price_inr.toLocaleString('en-IN')}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-medium text-[#E5CC91]">Total Amount</label>
                <div className="mt-2 flex min-h-[44px] items-center rounded-sm border border-[#C9A45C]/20 bg-[#16090C]/90 px-3.5 text-sm font-medium text-[#E5CC91] tabular-nums">
                  {computedTotalAmount}
                </div>
              </div>

              <div className="min-w-0">
                <label htmlFor="tr-payment" className="block text-xs font-medium text-[#E5CC91]">
                  Payment Screenshot * (Advance Payment Required)
                </label>
                <input
                  id="tr-payment"
                  type="file"
                  required
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => setPaymentScreenshot(e.target.files?.[0] || null)}
                  className="mt-2 block w-full min-w-0 text-xs text-[#B9A9A0] file:mr-3 file:min-h-[40px] file:rounded-sm file:border-0 file:bg-[#4B1027] file:px-3.5 file:py-2 file:text-xs file:font-medium file:text-[#E5CC91] hover:file:bg-[#C9A45C] hover:file:text-[#16090C]"
                />
                {paymentScreenshot && (
                  <div className="mt-2 flex items-center gap-2.5">
                    {paymentPreview && (
                      <img
                        src={paymentPreview}
                        alt="Payment screenshot preview"
                        className="h-12 w-12 shrink-0 rounded-sm border border-[#C9A45C]/35 object-cover"
                      />
                    )}
                    <p className="min-w-0 truncate flex items-center gap-1 text-xs text-[#E5CC91]">
                      <FileImage className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{paymentScreenshot.name}</span>
                    </p>
                  </div>
                )}
              </div>

              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="tr-notes" className="block text-xs font-medium text-[#E5CC91]">
                  Additional Notes (optional)
                </label>
                <textarea
                  id="tr-notes"
                  rows={2}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  className="mt-2 w-full min-w-0 rounded-sm border border-[#C9A45C]/30 bg-[#16090C] p-3 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* C. IMPORTANT NOTES */}
          <section className="rounded-sm border border-[#C9A45C]/25 bg-[#16090C]/90 p-5 sm:p-9">
            <div className="flex items-center gap-2 text-[#C9A45C]">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">C. Important Notes</h2>
            </div>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#B9A9A0]">
              <li>Complete and accurate information is required.</li>
              <li>Advance payment is mandatory.</li>
              <li>Please send all details together.</li>
              <li>Tarot appointments are subject to availability.</li>
              <li>No free consultations are available.</li>
            </ol>

            <div className="mt-7 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <a
                href={`https://wa.me/919811121756?text=${encodeURIComponent(
                  `Hello Mystiheena, I have a question regarding booking a "${readingType}".`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center sm:justify-start gap-2 text-xs font-medium text-[#E5CC91] hover:underline"
              >
                <MessageCircle className="h-4 w-4" />
                Questions? Contact via WhatsApp
              </a>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] w-full sm:w-auto rounded-sm bg-[#C9A45C] px-8 py-3 text-sm font-medium tracking-[0.06em] text-[#16090C] transition-colors hover:bg-[#E5CC91] disabled:opacity-60"
              >
                {submitting ? 'Submitting Booking...' : 'Submit Tarot Booking'}
              </button>
            </div>
          </section>
        </form>
        )}
      </div>
    </div>
  );
}
