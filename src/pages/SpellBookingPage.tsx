import { AlertCircle, CheckCircle2, FileImage, Lock, MessageCircle, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { SPELL_DURATIONS } from '../data/catalogueSeed';
import { api } from '../lib/api';
import { buildSpellBookingWhatsAppUrl, triggerWhatsAppRedirect } from '../lib/whatsapp';
import type { BookingPackageItem, IntentGroup, PageRoute, ServiceItem } from '../types';

interface SpellBookingPageProps {
  services: ServiceItem[];
  packages: BookingPackageItem[];
  preselectedService?: string;
  preselectedCategory?: string;
  onNavigate: (path: PageRoute) => void;
}

export function SpellBookingPage({
  services,
  packages,
  preselectedService,
  preselectedCategory,
  onNavigate,
}: SpellBookingPageProps) {
  const spellServices = useMemo(
    () => services.filter((s) => s.booking_type === 'spell'),
    [services]
  );

  const spellPackages = useMemo(
    () => packages.filter((p) => p.booking_type === 'spell' && p.is_active === 1),
    [packages]
  );

  const [selectedServiceName, setSelectedServiceName] = useState<string>(() => {
    if (preselectedService) return preselectedService;
    return spellServices[0]?.name || 'Love Attraction Spell';
  });

  useEffect(() => {
    if (preselectedService) {
      setSelectedServiceName(preselectedService);
    }
  }, [preselectedService]);

  const matchedService = useMemo(() => {
    return (
      spellServices.find(
        (s) =>
          s.name === selectedServiceName &&
          (!preselectedCategory || s.category_label === preselectedCategory)
      ) || spellServices.find((s) => s.name === selectedServiceName)
    );
  }, [spellServices, selectedServiceName, preselectedCategory]);

  const categoryLabel = matchedService?.category_label || preselectedCategory || 'Candle Magic Rituals';
  const intentGroup: IntentGroup = matchedService?.intent_group || 'general';
  const isSaintExpedite = matchedService?.category_slug === 'saint-expedite-novena';

  // Form fields
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [recentPhoto, setRecentPhoto] = useState<File | null>(null);
  const [contactNumber, setContactNumber] = useState('');
  const [spellDuration, setSpellDuration] = useState<string>(() =>
    isSaintExpedite ? '9 Days' : '7 Days'
  );
  const [mainIntention, setMainIntention] = useState('');
  const [situationBrief, setSituationBrief] = useState('');

  // Conditional Love & Relationship
  const [partnerFullName, setPartnerFullName] = useState('');
  const [partnerDob, setPartnerDob] = useState('');
  const [partnerPhoto, setPartnerPhoto] = useState<File | null>(null);
  const [relationshipStatus, setRelationshipStatus] = useState('');
  const [loveSituation, setLoveSituation] = useState('');

  // Conditional Money & Business
  const [businessName, setBusinessName] = useState('');
  const [moneySituation, setMoneySituation] = useState('');
  const [financialGoal, setFinancialGoal] = useState('');

  // Conditional Health & Healing
  const [healingRecipientName, setHealingRecipientName] = useState('');
  const [healingIntention, setHealingIntention] = useState('');
  const [medicalCareConfirmed, setMedicalCareConfirmed] = useState(false);

  // Payment & Package
  const applicablePackages = useMemo(() => {
    const slug = matchedService?.category_slug;
    return spellPackages.filter((p) => !p.category_slug || p.category_slug === slug);
  }, [spellPackages, matchedService]);

  const [selectedPackageId, setSelectedPackageId] = useState<string>('');
  useEffect(() => {
    if (applicablePackages.length > 0 && !applicablePackages.some((p) => String(p.id) === selectedPackageId)) {
      setSelectedPackageId(String(applicablePackages[0].id));
    }
  }, [applicablePackages, selectedPackageId]);

  useEffect(() => {
    if (isSaintExpedite) {
      setSpellDuration('9 Days');
    } else if (
      matchedService?.available_durations &&
      matchedService.available_durations.length > 0 &&
      !matchedService.available_durations.includes(spellDuration)
    ) {
      setSpellDuration(matchedService.available_durations[0]);
    }
  }, [isSaintExpedite, matchedService, spellDuration]);

  const selectedPackage = useMemo(
    () => applicablePackages.find((p) => String(p.id) === selectedPackageId) || null,
    [applicablePackages, selectedPackageId]
  );

  const computedTotalAmount = selectedPackage
    ? selectedPackage.price_inr !== null
      ? `₹${selectedPackage.price_inr.toLocaleString('en-IN')}`
      : 'Confirmed via Consultation'
    : 'Confirmed via Consultation';

  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const [recentPhotoPreview, setRecentPhotoPreview] = useState<string | null>(null);
  const [partnerPhotoPreview, setPartnerPhotoPreview] = useState<string | null>(null);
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
    if (!partnerPhoto) {
      setPartnerPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(partnerPhoto);
    setPartnerPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [partnerPhoto]);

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
    service_name: string;
    spell_duration: string;
    created_at: string;
    whatsappUrl: string;
  } | null>(null);

  useEffect(() => {
    if (error) {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error]);

  const durationChoices =
    matchedService?.available_durations && matchedService.available_durations.length > 0
      ? matchedService.available_durations
      : SPELL_DURATIONS;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!recentPhoto) {
      setError('Please upload your recent photograph before submitting.');
      return;
    }
    if (!paymentScreenshot) {
      setError('Please upload your advance payment screenshot before submitting.');
      return;
    }
    if (intentGroup === 'health' && !medicalCareConfirmed) {
      setError('Please confirm that appropriate medical care is being followed.');
      return;
    }
    if (!policyAccepted) {
      setError('You must read and agree to the Spell Booking Policy & Terms.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('full_name', fullName.trim());
      fd.append('date_of_birth', dateOfBirth);
      fd.append('recent_photo', recentPhoto);
      fd.append('contact_number', contactNumber.trim());
      fd.append('category_name', categoryLabel);
      fd.append('service_name', selectedServiceName);
      fd.append('spell_duration', spellDuration);
      fd.append('main_intention', mainIntention.trim());
      fd.append('situation_brief', situationBrief.trim());
      fd.append('intent_group', intentGroup);

      if (intentGroup === 'love') {
        fd.append('partner_full_name', partnerFullName.trim());
        fd.append('partner_dob', partnerDob);
        if (partnerPhoto) fd.append('partner_photo', partnerPhoto);
        fd.append('relationship_status', relationshipStatus.trim());
        fd.append('love_situation', loveSituation.trim());
      } else if (intentGroup === 'money') {
        fd.append('business_name', businessName.trim());
        fd.append('money_situation', moneySituation.trim());
        fd.append('financial_goal', financialGoal.trim());
      } else if (intentGroup === 'health') {
        fd.append('healing_recipient_name', healingRecipientName.trim());
        fd.append('healing_intention', healingIntention.trim());
        fd.append('medical_care_confirmed', String(medicalCareConfirmed));
      }

      const chosenPackageName = selectedPackage?.name || 'Custom Spell Working';
      fd.append('selected_package', chosenPackageName);
      fd.append('total_amount', computedTotalAmount);
      fd.append('payment_screenshot', paymentScreenshot);
      fd.append('additional_notes', additionalNotes.trim());
      fd.append('policy_accepted', 'true');

      const res = await api.createSpellBooking(fd);

      const whatsappUrl = buildSpellBookingWhatsAppUrl({
        bookingRef: res.booking_ref,
        fullName: fullName.trim(),
        contactNumber: contactNumber.trim(),
        categoryName: categoryLabel,
        serviceName: selectedServiceName,
        spellDuration,
        shortIntentionSummary: mainIntention.trim(),
        selectedPackage: chosenPackageName,
        totalAmount: computedTotalAmount,
      });

      setSubmittedResult({
        booking_ref: res.booking_ref,
        status: res.status,
        service_name: selectedServiceName,
        spell_duration: spellDuration,
        created_at: res.created_at,
        whatsappUrl,
      });

      // Reset sensitive form inputs so returning from WhatsApp cannot trigger duplicate submissions
      setFullName('');
      setDateOfBirth('');
      setRecentPhoto(null);
      setContactNumber('');
      setMainIntention('');
      setSituationBrief('');
      setPartnerFullName('');
      setPartnerDob('');
      setPartnerPhoto(null);
      setRelationshipStatus('');
      setLoveSituation('');
      setBusinessName('');
      setMoneySituation('');
      setFinancialGoal('');
      setHealingRecipientName('');
      setHealingIntention('');
      setMedicalCareConfirmed(false);
      setPaymentScreenshot(null);
      setAdditionalNotes('');
      setPolicyAccepted(false);

      window.scrollTo({ top: 0, behavior: 'smooth' });
      triggerWhatsAppRedirect(whatsappUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit spell booking.');
    } finally {
      setSubmitting(false);
    }
  };

  // Group spell services cleanly by category for the select dropdown
  const groupedServiceOptions = useMemo(() => {
    const map = new Map<string, ServiceItem[]>();
    for (const s of spellServices) {
      const list = map.get(s.category_label) || [];
      list.push(s);
      map.set(s.category_label, list);
    }
    return Array.from(map.entries());
  }, [spellServices]);

  return (
    <div className="bg-transparent py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[#C9A45C]/15 pb-10">
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            Sacred Ritual Submission · Private &amp; Confidential
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl">
            Spell Booking – MYSTIHEENA
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#B9A9A0]">
            Please provide the following information before booking your spell or ritual.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#E5CC91]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#C9A45C]" />
              Photos &amp; payment screenshots are stored privately and never displayed publicly
            </span>
          </div>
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
                    Your booking request for{' '}
                    <span className="font-medium text-[#E5CC91]">
                      {submittedResult.service_name}
                    </span>{' '}
                    ({submittedResult.spell_duration}) has been received. Please continue to
                    WhatsApp to send your booking notification.
                  </p>
                  <p>Our team will review your request and contact you regarding confirmation.</p>
                </div>

                <div className="mt-5 rounded-sm border border-[#C9A45C]/25 bg-[#16090C]/75 p-4 text-xs leading-relaxed text-[#B9A9A0]">
                  <strong className="text-[#E5CC91]">Important Notice:</strong> Submitting this form
                  does not automatically confirm your spell or ritual booking. Confirmation takes
                  place only after our team reviews your request and verifies your advance payment
                  and ritual schedule availability.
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
                    Submit Another Booking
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

          {/* A. SPELL BOOKING DETAILS */}
          <section className="rounded-sm border border-[#C9A45C]/25 bg-[#240A13]/65 p-6 sm:p-9">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">
              A. Spell Booking Details
            </h2>
            <p className="mt-1 text-sm text-[#B9A9A0]">
              Fields marked with * are mandatory.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="sp-name" className="block text-xs font-medium text-[#E5CC91]">
                  1. Full Name *
                </label>
                <input
                  id="sp-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="sp-dob" className="block text-xs font-medium text-[#E5CC91]">
                  2. Date of Birth *
                </label>
                <input
                  id="sp-dob"
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="mt-2 w-full min-w-0 max-w-full min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="sp-photo" className="block text-xs font-medium text-[#E5CC91]">
                  3. Recent Photograph * (Private)
                </label>
                <input
                  id="sp-photo"
                  type="file"
                  required
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => setRecentPhoto(e.target.files?.[0] || null)}
                  className="mt-2 block w-full min-w-0 text-xs text-[#B9A9A0] file:mr-3 file:min-h-[40px] file:rounded-sm file:border-0 file:bg-[#4B1027] file:px-3.5 file:py-2 file:text-xs file:font-medium file:text-[#E5CC91] hover:file:bg-[#C9A45C] hover:file:text-[#16090C]"
                />
                {recentPhoto && (
                  <div className="mt-2 flex items-center gap-2.5">
                    {recentPhotoPreview && (
                      <img
                        src={recentPhotoPreview}
                        alt="Uploaded recent photograph preview"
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
                <label htmlFor="sp-contact" className="block text-xs font-medium text-[#E5CC91]">
                  4. Contact / WhatsApp Number *
                </label>
                <input
                  id="sp-contact"
                  type="tel"
                  inputMode="tel"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] tabular-nums focus:border-[#E5CC91] focus:outline-none"
                />
              </div>

              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="sp-service" className="block text-xs font-medium text-[#E5CC91]">
                  5. Spell / Ritual Name *
                </label>
                <select
                  id="sp-service"
                  required
                  value={selectedServiceName}
                  onChange={(e) => setSelectedServiceName(e.target.value)}
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                >
                  {groupedServiceOptions.map(([catName, items]) => (
                    <optgroup key={catName} label={catName}>
                      {items.map((svc) => (
                        <option key={svc.id} value={svc.name}>
                          {svc.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-[#B9A9A0]">
                  Category: <span className="text-[#E5CC91]">{categoryLabel}</span>
                </p>
              </div>

              <div className="min-w-0 sm:col-span-2">
                <label className="block text-xs font-medium text-[#E5CC91]">
                  6. Spell Duration *
                </label>
                {isSaintExpedite && (
                  <p className="mt-1 text-xs text-[#E5CC91]">
                    Saint Expedite – 9-Day Novena Catalogue requires 9 Consecutive Days.
                  </p>
                )}
                <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {durationChoices.map((dur) => {
                    const active = spellDuration === dur;
                    return (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setSpellDuration(dur)}
                        className={`min-h-[44px] rounded-sm border px-2 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#E5CC91] bg-[#C9A45C] text-[#16090C]'
                            : 'border-[#C9A45C]/25 bg-[#16090C] text-[#F5EBDD] hover:border-[#E5CC91]/60'
                        }`}
                      >
                        {dur}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="sp-intention" className="block text-xs font-medium text-[#E5CC91]">
                  7. Main Intention / Purpose *
                </label>
                <input
                  id="sp-intention"
                  type="text"
                  required
                  maxLength={400}
                  value={mainIntention}
                  onChange={(e) => setMainIntention(e.target.value)}
                  placeholder="State clearly what you wish to manifest or resolve"
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                />
              </div>

              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="sp-situation" className="block text-xs font-medium text-[#E5CC91]">
                  8. Brief Explanation of Your Situation *
                </label>
                <textarea
                  id="sp-situation"
                  required
                  rows={4}
                  maxLength={2500}
                  value={situationBrief}
                  onChange={(e) => setSituationBrief(e.target.value)}
                  placeholder="Share essential background context clearly..."
                  className="mt-2 w-full min-w-0 rounded-sm border border-[#C9A45C]/30 bg-[#16090C] p-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                />
              </div>
            </div>

            {/* CONDITIONAL BLOCK 1: LOVE & RELATIONSHIP */}
            {intentGroup === 'love' && (
              <div className="mt-8 rounded-sm border border-[#C9A45C]/30 bg-[#4B1027]/35 p-5 sm:p-7">
                <h3 className="font-serif text-xl font-medium text-[#E5CC91]">
                  For Love &amp; Relationship Spells
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="sp-partner-name" className="block text-xs text-[#E5CC91]">
                      Their Full Name
                    </label>
                    <input
                      id="sp-partner-name"
                      type="text"
                      value={partnerFullName}
                      onChange={(e) => setPartnerFullName(e.target.value)}
                      className="mt-1.5 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="sp-partner-dob" className="block text-xs text-[#E5CC91]">
                      Their Date of Birth (if available)
                    </label>
                    <input
                      id="sp-partner-dob"
                      type="date"
                      value={partnerDob}
                      onChange={(e) => setPartnerDob(e.target.value)}
                      className="mt-1.5 w-full min-w-0 max-w-full min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="sp-partner-photo" className="block text-xs text-[#E5CC91]">
                      Their Recent Photograph (if available)
                    </label>
                    <input
                      id="sp-partner-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(e) => setPartnerPhoto(e.target.files?.[0] || null)}
                      className="mt-1.5 block w-full min-w-0 text-xs text-[#B9A9A0] file:mr-3 file:min-h-[40px] file:rounded-sm file:border-0 file:bg-[#4B1027] file:px-3 file:py-1.5 file:text-xs file:text-[#E5CC91]"
                    />
                    {partnerPhoto && (
                      <div className="mt-2 flex items-center gap-2">
                        {partnerPhotoPreview && (
                          <img
                            src={partnerPhotoPreview}
                            alt="Uploaded partner photograph preview"
                            className="h-11 w-11 shrink-0 rounded-sm border border-[#C9A45C]/30 object-cover"
                          />
                        )}
                        <span className="truncate text-xs text-[#E5CC91]">{partnerPhoto.name}</span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="sp-rel-status" className="block text-xs text-[#E5CC91]">
                      Your Current Relationship Status
                    </label>
                    <input
                      id="sp-rel-status"
                      type="text"
                      value={relationshipStatus}
                      onChange={(e) => setRelationshipStatus(e.target.value)}
                      placeholder="e.g. No contact, Separated, Partnered, Marriage"
                      className="mt-1.5 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0 sm:col-span-2">
                    <label htmlFor="sp-love-sit" className="block text-xs text-[#E5CC91]">
                      Brief Details of Your Situation
                    </label>
                    <textarea
                      id="sp-love-sit"
                      rows={3}
                      value={loveSituation}
                      onChange={(e) => setLoveSituation(e.target.value)}
                      className="mt-1.5 w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] p-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* CONDITIONAL BLOCK 2: MONEY & BUSINESS */}
            {intentGroup === 'money' && (
              <div className="mt-8 rounded-sm border border-[#C9A45C]/30 bg-[#4B1027]/35 p-5 sm:p-7">
                <h3 className="font-serif text-xl font-medium text-[#E5CC91]">
                  For Money &amp; Business Spells
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="sp-biz-name" className="block text-xs text-[#E5CC91]">
                      Business / Company Name (if applicable)
                    </label>
                    <input
                      id="sp-biz-name"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="mt-1.5 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="sp-fin-goal" className="block text-xs text-[#E5CC91]">
                      Main Financial or Business Goal
                    </label>
                    <input
                      id="sp-fin-goal"
                      type="text"
                      value={financialGoal}
                      onChange={(e) => setFinancialGoal(e.target.value)}
                      className="mt-1.5 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div className="min-w-0 sm:col-span-2">
                    <label htmlFor="sp-money-sit" className="block text-xs text-[#E5CC91]">
                      Current Situation
                    </label>
                    <textarea
                      id="sp-money-sit"
                      rows={3}
                      value={moneySituation}
                      onChange={(e) => setMoneySituation(e.target.value)}
                      className="mt-1.5 w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] p-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* CONDITIONAL BLOCK 3: HEALTH & HEALING */}
            {intentGroup === 'health' && (
              <div className="mt-8 rounded-sm border border-[#C9A45C]/30 bg-[#4B1027]/35 p-5 sm:p-7">
                <h3 className="font-serif text-xl font-medium text-[#E5CC91]">
                  For Health &amp; Healing Spells
                </h3>
                <div className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="sp-heal-name" className="block text-xs text-[#E5CC91]">
                      Name of the person for whom the ritual is intended
                    </label>
                    <input
                      id="sp-heal-name"
                      type="text"
                      value={healingRecipientName}
                      onChange={(e) => setHealingRecipientName(e.target.value)}
                      className="mt-1.5 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/25 bg-[#16090C] px-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <div>
                    <label htmlFor="sp-heal-intent" className="block text-xs text-[#E5CC91]">
                      Brief description of the intention
                    </label>
                    <textarea
                      id="sp-heal-intent"
                      rows={3}
                      value={healingIntention}
                      onChange={(e) => setHealingIntention(e.target.value)}
                      className="mt-1.5 w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] p-3 text-base sm:text-sm text-[#F5EBDD]"
                    />
                  </div>
                  <label className="flex min-h-[44px] items-start gap-3 text-sm text-[#F5EBDD]">
                    <input
                      type="checkbox"
                      required
                      checked={medicalCareConfirmed}
                      onChange={(e) => setMedicalCareConfirmed(e.target.checked)}
                      className="mt-1 h-5 w-5 shrink-0 accent-[#C9A45C]"
                    />
                    <span>
                      I confirm that appropriate medical care is being followed and understand
                      spiritual work does not replace medical treatment. *
                    </span>
                  </label>
                </div>
              </div>
            )}
          </section>

          {/* B. PAYMENT & BOOKING CONFIRMATION */}
          <section className="rounded-sm border border-[#C9A45C]/25 bg-[#240A13]/65 p-5 sm:p-9">
            <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">
              B. Payment &amp; Booking Confirmation
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label className="block text-xs font-medium text-[#E5CC91]">Selected Service</label>
                <div className="mt-2 flex min-h-[44px] items-center rounded-sm border border-[#C9A45C]/20 bg-[#16090C]/90 px-3.5 py-2 text-sm text-[#F5EBDD] break-words">
                  {selectedServiceName}
                </div>
              </div>

              <div className="min-w-0">
                <label htmlFor="sp-package" className="block text-xs font-medium text-[#E5CC91]">
                  Selected Package
                </label>
                <select
                  id="sp-package"
                  value={selectedPackageId}
                  onChange={(e) => setSelectedPackageId(e.target.value)}
                  className="mt-2 w-full min-w-0 min-h-[44px] rounded-sm border border-[#C9A45C]/30 bg-[#16090C] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                >
                  {applicablePackages.map((pkg) => (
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
                <label htmlFor="sp-payment" className="block text-xs font-medium text-[#E5CC91]">
                  Payment Screenshot * (Advance Payment Required)
                </label>
                <input
                  id="sp-payment"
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
                <label htmlFor="sp-notes" className="block text-xs font-medium text-[#E5CC91]">
                  Additional Notes (optional)
                </label>
                <textarea
                  id="sp-notes"
                  rows={2}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  className="mt-2 w-full min-w-0 rounded-sm border border-[#C9A45C]/30 bg-[#16090C] p-3 text-base sm:text-sm text-[#F5EBDD] focus:border-[#E5CC91] focus:outline-none"
                />
              </div>
            </div>

            {/* Final Booking Summary */}
            <div className="mt-7 rounded-sm border border-[#C9A45C]/25 bg-[#16090C] p-5">
              <p className="text-xs font-medium tracking-[0.14em] text-[#C9A45C] uppercase">
                Booking Summary
              </p>
              <dl className="mt-3 space-y-2 text-sm text-[#B9A9A0]">
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0">Category</dt>
                  <dd className="min-w-0 break-words text-right text-[#F5EBDD]">{categoryLabel}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0">Selected Service</dt>
                  <dd className="min-w-0 break-words text-right font-medium text-[#E5CC91]">{selectedServiceName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0">Spell Duration</dt>
                  <dd className="text-right text-[#F5EBDD]">{spellDuration}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0">Selected Package</dt>
                  <dd className="min-w-0 break-words text-right text-[#F5EBDD]">{selectedPackage?.name || 'Custom Spell Working'}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-[#C9A45C]/15 pt-2">
                  <dt className="font-medium text-[#F5EBDD]">Total Amount</dt>
                  <dd className="text-right font-medium text-[#E5CC91]">{computedTotalAmount}</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* C. IMPORTANT NOTES & POLICY CHECKBOX */}
          <section className="rounded-sm border border-[#C9A45C]/25 bg-[#16090C]/90 p-5 sm:p-9">
            <div className="flex items-center gap-2 text-[#C9A45C]">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="font-serif text-2xl font-medium text-[#E5CC91]">C. Important Notes</h2>
            </div>

            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#B9A9A0]">
              <li>Complete and accurate information is required for your booking.</li>
              <li>Advance payment is mandatory.</li>
              <li>Please send all details together in one submission.</li>
              <li>Spell bookings are subject to availability.</li>
              <li>No free consultations are available.</li>
            </ol>

            <div className="mt-6 border-t border-[#C9A45C]/15 pt-5">
              <label className="flex min-h-[44px] items-start gap-3 text-sm text-[#F5EBDD]">
                <input
                  type="checkbox"
                  required
                  checked={policyAccepted}
                  onChange={(e) => setPolicyAccepted(e.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-[#C9A45C]"
                />
                <span>
                  I have read and agree to the Spell Booking Policy &amp; Terms.{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('/booking-policy')}
                    className="text-[#E5CC91] underline underline-offset-4 hover:text-[#F5EBDD]"
                  >
                    Read Spell Booking Policy &amp; Terms
                  </button>
                </span>
              </label>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <a
                href={`https://wa.me/919811121756?text=${encodeURIComponent(
                  `Hello Mystiheena, I have a question regarding booking "${selectedServiceName}".`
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
                disabled={submitting || !policyAccepted}
                className="min-h-[48px] w-full sm:w-auto rounded-sm bg-[#C9A45C] px-8 py-3 text-sm font-medium tracking-[0.06em] text-[#16090C] transition-colors hover:bg-[#E5CC91] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {submitting ? 'Submitting Booking...' : 'Submit Spell Booking'}
              </button>
            </div>
          </section>
        </form>
        )}
      </div>
    </div>
  );
}
