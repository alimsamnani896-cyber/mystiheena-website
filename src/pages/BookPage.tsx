import { Calendar, CheckCircle2, ChevronLeft, ChevronRight, Clock, MessageCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import type { AvailabilityPayload, ServiceItem } from '../types';

interface BookPageProps {
  services: ServiceItem[];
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

export function BookPage({ services, preselectedService }: BookPageProps) {
  const [currentMonth, setCurrentMonth] = useState<string>(getInitialIstMonth);
  const [availability, setAvailability] = useState<AvailabilityPayload | null>(null);
  const [loadingAvail, setLoadingAvail] = useState(true);

  const [customerName, setCustomerName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [selectedService, setSelectedService] = useState(
    preselectedService || services[0]?.name || 'Tarot Reading'
  );
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRequest, setConfirmedRequest] = useState<{
    whatsappUrl: string;
    bookingId: number;
    date: string;
    time: string;
    service: string;
  } | null>(null);

  const whatsappAnchorRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setSelectedService(preselectedService);
    }
  }, [preselectedService]);

  useEffect(() => {
    let cancelled = false;
    setLoadingAvail(true);
    api
      .getAvailability(currentMonth)
      .then((data) => {
        if (!cancelled) {
          setAvailability(data);
        }
      })
      .catch(() => {
        // handled cleanly in UI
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
    for (let i = 0; i < firstDayWeekday; i += 1) {
      cells.push(null);
    }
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

  const selectedDateInfo = selectedDate ? getDateState(selectedDate) : null;

  const [displayYear, displayMonth] = currentMonth.split('-').map(Number);
  const monthHeading = `${MONTH_NAMES[displayMonth - 1]} ${displayYear}`;

  const buildWhatsAppUrl = (details: {
    name: string;
    phone: string;
    service: string;
    date: string;
    time: string;
    msg: string;
  }) => {
    const text = [
      'Hello Mystiheena,',
      '',
      'I would like to request a consultation.',
      '',
      `Name: ${details.name}`,
      '',
      `WhatsApp Number: ${details.phone}`,
      '',
      `Service: ${details.service}`,
      '',
      `Preferred Date: ${formatReadableDate(details.date)} (${details.date})`,
      '',
      `Preferred Time: ${details.time}`,
      '',
      `Additional Message: ${details.msg || 'None'}`,
      '',
      'Please confirm my appointment.',
      '',
      'Thank you.',
    ].join('\n');

    return `https://wa.me/919811121756?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedDate) {
      setError('Please select a preferred consultation date from the calendar.');
      return;
    }
    if (!selectedTime) {
      setError('Please select an available IST time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createBooking({
        customer_name: customerName.trim(),
        whatsapp_number: whatsappNumber.trim(),
        service_name: selectedService,
        booking_date: selectedDate,
        booking_time: selectedTime,
        message: message.trim(),
      });

      const whatsappUrl = buildWhatsAppUrl({
        name: customerName.trim(),
        phone: whatsappNumber.trim(),
        service: selectedService,
        date: selectedDate,
        time: selectedTime,
        msg: message.trim(),
      });

      setConfirmedRequest({
        whatsappUrl,
        bookingId: res.id,
        date: selectedDate,
        time: selectedTime,
        service: selectedService,
      });

      // Trigger anchor click smoothly after React commits the updated href
      setTimeout(() => {
        whatsappAnchorRef.current?.click();
      }, 60);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-transparent py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#C9A45C]/15 pb-10">
          <p className="text-xs font-medium tracking-[0.22em] text-[#C9A45C] uppercase">
            Private Consultations · India Standard Time (IST)
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#F5EBDD] sm:text-5xl lg:text-6xl">
            Book Your Consultation
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#B9A9A0]">
            Choose your preferred service, date and time to request a private consultation.
            Requesting a consultation is free and confirmed personally via WhatsApp.
          </p>
        </div>

        {confirmedRequest && (
          <div className="mt-10 border border-[#C9A45C]/45 bg-[#230B14] p-7 sm:p-9 rounded-sm">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-[#C9A45C]" />
              <div className="flex-1">
                <h2 className="font-serif text-2xl font-medium text-[#F5EBDD]">
                  Consultation Request Saved (Pending Confirmation)
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#B9A9A0]">
                  Your request for <span className="text-[#F5EBDD]">{confirmedRequest.service}</span>{' '}
                  on{' '}
                  <span className="text-[#F5EBDD]">{formatReadableDate(confirmedRequest.date)}</span>{' '}
                  at <span className="text-[#F5EBDD] tabular-nums">{confirmedRequest.time}</span>{' '}
                  has been recorded. Please send the pre-filled message on WhatsApp so Mystiheena
                  can confirm your appointment.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <a
                    ref={whatsappAnchorRef}
                    href={confirmedRequest.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2.5 rounded-sm bg-[#C9A45C] px-7 py-3 text-sm font-medium text-[#100909] transition-colors hover:bg-[#E6C98A]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send Pre-Filled Request on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedRequest(null);
                      setSelectedTime('');
                    }}
                    className="min-h-[44px] px-4 py-2 text-sm text-[#B9A9A0] hover:text-[#F5EBDD]"
                  >
                    Make Another Request
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Left Column: Interactive Calendar & IST Slots */}
          <div className="space-y-8 lg:col-span-6">
            <div className="rounded-sm border border-[#C9A45C]/20 bg-[#1B0B10]/92 p-4 sm:p-8">
              <div className="flex flex-col gap-3 border-b border-[#C9A45C]/12 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-[#C9A45C]" />
                  <h2 className="font-serif text-xl font-medium text-[#F5EBDD]">
                    Select Date (IST)
                  </h2>
                </div>

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <button
                    type="button"
                    disabled={currentMonth <= istMinMonth}
                    onClick={() => setCurrentMonth((m) => addMonths(m, -1))}
                    aria-label="Previous month"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#C9A45C]/25 text-[#F5EBDD] transition-colors hover:border-[#C9A45C] disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-[120px] text-center text-sm font-medium text-[#E6C98A]">
                    {monthHeading}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
                    aria-label="Next month"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#C9A45C]/25 text-[#F5EBDD] transition-colors hover:border-[#C9A45C]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-7 gap-1.5 text-center text-xs text-[#B9A9A0]">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-1.5 font-medium">
                    {day}
                  </div>
                ))}
              </div>

              {loadingAvail ? (
                <div className="py-16 text-center text-sm text-[#B9A9A0]">
                  Loading available dates...
                </div>
              ) : (
                <div className="mt-2 grid grid-cols-7 gap-1.5">
                  {calendarDays.map((cell, i) => {
                    if (!cell) {
                      return <div key={`empty-${i}`} className="h-11" />;
                    }
                    const state = getDateState(cell.ymd);
                    const isSelected = selectedDate === cell.ymd;
                    const isToday = cell.ymd === istToday;
                    return (
                      <button
                        key={cell.ymd}
                        type="button"
                        disabled={!state.isAvailable}
                        onClick={() => {
                          setSelectedDate(cell.ymd);
                          setSelectedTime('');
                        }}
                        className={`relative flex h-11 items-center justify-center rounded-sm text-sm tabular-nums transition-colors ${
                          isSelected
                            ? 'bg-[#C9A45C] font-semibold text-[#100909]'
                            : state.isAvailable
                              ? 'border border-[#C9A45C]/20 bg-[#100909] text-[#F5EBDD] hover:border-[#E6C98A] hover:bg-[#4B1025]/45'
                              : 'cursor-not-allowed bg-[#100909]/40 text-[#B9A9A0]/25 line-through'
                        }`}
                      >
                        {cell.dayNum}
                        {isToday && !isSelected && (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-1 h-1 w-1 rounded-full bg-[#C9A45C]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="mt-5 text-xs text-[#B9A9A0]">
                Today in IST: <span className="text-[#F5EBDD] tabular-nums">{istToday}</span> ·
                Past or unavailable dates are disabled.
              </p>
            </div>

            {/* Time Slots */}
            <div className="rounded-sm border border-[#C9A45C]/20 bg-[#1B0B10]/92 p-4 sm:p-8">
              <div className="flex items-center gap-2.5 border-b border-[#C9A45C]/12 pb-4">
                <Clock className="h-4 w-4 text-[#C9A45C]" />
                <h2 className="font-serif text-xl font-medium text-[#F5EBDD]">
                  Select Time Slot (IST)
                </h2>
              </div>

              {!selectedDate ? (
                <p className="mt-5 text-sm text-[#B9A9A0]">
                  Please select an available date on the calendar first to view open time slots.
                </p>
              ) : selectedDateInfo && selectedDateInfo.baseSlots.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 sm:grid-cols-3">
                  {selectedDateInfo.baseSlots.map((slot) => {
                    const isBooked = selectedDateInfo.confirmed.has(slot);
                    const isSelected = selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setSelectedTime(slot)}
                        className={`min-h-[44px] rounded-sm px-3 py-2.5 text-xs font-medium tabular-nums transition-colors ${
                          isBooked
                            ? 'cursor-not-allowed border border-[#C9A45C]/10 bg-[#100909]/40 text-[#B9A9A0]/35 line-through'
                            : isSelected
                              ? 'bg-[#C9A45C] text-[#100909]'
                              : 'border border-[#C9A45C]/25 bg-[#100909] text-[#F5EBDD] hover:border-[#E6C98A] hover:bg-[#4B1025]/45'
                        }`}
                      >
                        {isBooked ? `${slot} (Booked)` : slot}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-5 text-sm text-[#B9A9A0]">
                  No slots are open on this date. Please choose another date.
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Customer Details & Review */}
          <div className="lg:col-span-6">
            <div className="rounded-sm border border-[#C9A45C]/20 bg-[#1B0B10]/92 p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-medium text-[#F5EBDD]">
                Consultation Details
              </h2>
              <p className="mt-1.5 text-sm text-[#B9A9A0]">
                All fields marked with * are required to prepare your WhatsApp request.
              </p>

              {error && (
                <div className="mt-5 border border-red-400/40 bg-red-950/40 p-4 text-sm text-red-200 rounded-sm">
                  {error}
                </div>
              )}

              <div className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="book-name"
                    className="block text-xs font-medium tracking-wide text-[#E6C98A]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="book-name"
                    type="text"
                    required
                    maxLength={120}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] placeholder:text-[#B9A9A0]/50 focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="book-whatsapp"
                    className="block text-xs font-medium tracking-wide text-[#E6C98A]"
                  >
                    WhatsApp Number *
                  </label>
                  <input
                    id="book-whatsapp"
                    type="tel"
                    required
                    maxLength={40}
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] placeholder:text-[#B9A9A0]/50 focus:border-[#C9A45C] focus:outline-none tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="book-service"
                    className="block text-xs font-medium tracking-wide text-[#E6C98A]"
                  >
                    Select Service *
                  </label>
                  <select
                    id="book-service"
                    required
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#C9A45C] focus:outline-none"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.category_label})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="book-message"
                    className="block text-xs font-medium tracking-wide text-[#E6C98A]"
                  >
                    Additional Message (optional)
                  </label>
                  <textarea
                    id="book-message"
                    rows={3}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Briefly share your intention or preferred consultation format..."
                    className="mt-2 w-full min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] placeholder:text-[#B9A9A0]/50 focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>

                {/* Live Summary */}
                <div className="border-t border-b border-[#C9A45C]/15 py-4 text-sm">
                  <p className="text-xs font-medium tracking-[0.14em] text-[#C9A45C] uppercase">
                    Booking Summary
                  </p>
                  <dl className="mt-3 space-y-1.5 text-[#B9A9A0]">
                    <div className="flex justify-between gap-4">
                      <dt>Service</dt>
                      <dd className="text-right text-[#F5EBDD]">{selectedService}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Date (IST)</dt>
                      <dd className="text-right text-[#F5EBDD]">
                        {selectedDate ? formatReadableDate(selectedDate) : 'Not selected'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Time</dt>
                      <dd className="text-right text-[#F5EBDD] tabular-nums">
                        {selectedTime || 'Not selected'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-sm bg-[#C9A45C] px-7 py-3.5 text-sm font-medium tracking-[0.06em] text-[#100909] transition-colors hover:bg-[#E6C98A] disabled:opacity-60"
                >
                  <MessageCircle className="h-4 w-4" />
                  {submitting ? 'Saving Request...' : 'Confirm Booking on WhatsApp'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
