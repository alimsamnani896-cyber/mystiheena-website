export const MYSTIHEENA_WHATSAPP_NUMBER = '919811121756';
export const MYSTIHEENA_WHATSAPP_BASE_URL = `https://wa.me/${MYSTIHEENA_WHATSAPP_NUMBER}`;

export interface SpellWhatsAppSummary {
  bookingRef: string;
  fullName: string;
  contactNumber: string;
  categoryName: string;
  serviceName: string;
  spellDuration: string;
  shortIntentionSummary: string;
  selectedPackage?: string;
  totalAmount?: string;
}

export interface TarotWhatsAppSummary {
  bookingRef: string;
  fullName: string;
  contactNumber: string;
  readingType: string;
  questionCount: string;
  preferredDate: string;
  preferredTime?: string;
  selectedPackage?: string;
  totalAmount?: string;
}

function sanitizeShortSummary(text?: string, maxLen = 120): string {
  const cleaned = (text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Personal spiritual intention';
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 1)}…` : cleaned;
}

export function buildSpellBookingWhatsAppUrl(summary: SpellWhatsAppSummary): string {
  const packageText =
    summary.selectedPackage && summary.selectedPackage.trim()
      ? summary.selectedPackage.trim()
      : 'Custom Spell Working';

  const amountText =
    summary.totalAmount && summary.totalAmount.trim()
      ? summary.totalAmount.trim()
      : 'Confirmed via Consultation';

  // Privacy-safe summary only: excludes DOB, photos, situation details, partner/health data, and payment screenshot.
  const lines = [
    'Hello Mystiheena! 🔮',
    '',
    'I have submitted a new Spell Booking through your website.',
    '',
    `Booking Reference: ${summary.bookingRef}`,
    '',
    `Customer Name: ${summary.fullName}`,
    '',
    `Contact Number: ${summary.contactNumber}`,
    '',
    `Selected Category: ${summary.categoryName}`,
    '',
    `Selected Spell / Ritual: ${summary.serviceName}`,
    '',
    `Selected Duration: ${summary.spellDuration}`,
    '',
    `Main Intention: ${sanitizeShortSummary(summary.shortIntentionSummary)}`,
    '',
    `Selected Package: ${packageText}`,
    '',
    `Total Amount: ${amountText}`,
    '',
    'Payment Status: Awaiting Verification',
    '',
    'I have submitted my booking details through the website. Please review my request and confirm the next steps.',
    '',
    'Thank you!',
    '',
    'With Love & Light,',
    'MYSTIHEENA 🔮',
  ];

  return `${MYSTIHEENA_WHATSAPP_BASE_URL}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildTarotBookingWhatsAppUrl(summary: TarotWhatsAppSummary): string {
  const packageText =
    summary.selectedPackage && summary.selectedPackage.trim()
      ? summary.selectedPackage.trim()
      : 'Private Tarot Reading';

  const amountText =
    summary.totalAmount && summary.totalAmount.trim()
      ? summary.totalAmount.trim()
      : 'Confirmed via Consultation';

  const dateLine = summary.preferredTime
    ? `${summary.preferredDate} (${summary.preferredTime})`
    : summary.preferredDate;

  // Privacy-safe summary only: excludes DOB, photos, Tarot questions text, relationship/career details, and payment screenshot.
  const lines = [
    'Hello Mystiheena! 🔮',
    '',
    'I have submitted a new Tarot Reading Booking through your website.',
    '',
    `Booking Reference: ${summary.bookingRef}`,
    '',
    `Customer Name: ${summary.fullName}`,
    '',
    `Contact Number: ${summary.contactNumber}`,
    '',
    `Selected Reading Type: ${summary.readingType}`,
    '',
    `Number of Questions: ${summary.questionCount}`,
    '',
    `Preferred Appointment Date: ${dateLine}`,
    '',
    `Selected Package: ${packageText}`,
    '',
    `Total Amount: ${amountText}`,
    '',
    'Payment Status: Awaiting Verification',
    '',
    'I have submitted my Tarot booking details through the website. Please review my request and confirm the appointment availability.',
    '',
    'Thank you!',
    '',
    'With Love & Light,',
    'MYSTIHEENA 🔮',
  ];

  return `${MYSTIHEENA_WHATSAPP_BASE_URL}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Triggers a new-tab navigation to WhatsApp using a temporary anchor element
 * (avoiding window.open). Always pair with a visible "Continue to WhatsApp" link
 * in case browsers/iframes block async tab openings.
 */
export function triggerWhatsAppRedirect(url: string): void {
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } catch {
    // Fallback handled gracefully by the visible "Continue to WhatsApp" button.
  }
}
