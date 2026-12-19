import { CheckCircle2, MessageCircle, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { api } from '../lib/api';
import type {
  SpellBookingItem,
  SpellBookingStatus,
  TarotBookingItem,
  TarotBookingStatus,
} from '../types';
import { PrivateFilePreview } from './PrivateFilePreview';

interface AdminSpellBookingsPanelProps {
  token: string;
  bookings: SpellBookingItem[];
  onRefresh: () => Promise<void>;
  notify: (type: 'ok' | 'err', text: string) => void;
}

const SPELL_STATUSES: SpellBookingStatus[] = [
  'Awaiting Confirmation',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

function sanitizePhoneForWa(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function AdminSpellBookingsPanel({
  token,
  bookings,
  onRefresh,
  notify,
}: AdminSpellBookingsPanelProps) {
  const [filter, setFilter] = useState<string>('All');
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});

  const filtered =
    filter === 'All' ? bookings : bookings.filter((b) => b.status === filter);

  const handleUpdate = async (
    id: number,
    payload: { status?: SpellBookingStatus; payment_verified?: boolean; admin_notes?: string }
  ) => {
    try {
      await api.updateSpellBooking(token, id, payload);
      await onRefresh();
      notify('ok', 'Spell booking updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to update spell booking.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteSpellBooking(token, id);
      await onRefresh();
      notify('ok', 'Spell booking and private files deleted.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to delete spell booking.');
    }
  };

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#F5EBDD]">Spell Bookings</h2>
          <p className="mt-1 text-xs text-[#B9A9A0]">
            Verify advance payment screenshots, review conditional ritual details, and update status.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', ...SPELL_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`min-h-[36px] rounded-sm px-3 py-1.5 text-xs ${
                filter === st
                  ? 'border border-[#C9A45C]/40 bg-[#4B1027] text-[#E5CC91]'
                  : 'text-[#B9A9A0] hover:text-[#F5EBDD]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-10 text-center text-sm text-[#B9A9A0]">
          No spell bookings in this view.
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {filtered.map((b) => {
            const noteVal = noteDrafts[b.id] ?? b.admin_notes;
            const waPhone = sanitizePhoneForWa(b.contact_number);
            return (
              <div
                key={b.id}
                className="rounded-sm border border-[#C9A45C]/20 bg-[#160B0E] p-6 sm:p-7"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[#C9A45C]/12 pb-5 lg:flex-row lg:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-mono font-semibold text-[#E5CC91]">
                        {b.booking_ref}
                      </span>
                      <span className="rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-2 py-0.5 text-[11px] text-[#C9A45C]">
                        Spell Booking
                      </span>
                      <span className="rounded-sm border border-[#C9A45C]/30 bg-[#240A13] px-2.5 py-0.5 font-medium text-[#E5CC91]">
                        {b.status}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          b.payment_verified === 1 ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {b.payment_verified === 1 ? 'Payment Verified' : 'Payment Unverified'}
                      </span>
                      <span className="text-[#B9A9A0]">Submitted {b.created_at}</span>
                    </div>

                    <h3 className="mt-2 font-serif text-2xl text-[#F5EBDD]">
                      {b.full_name} <span className="text-sm font-sans text-[#B9A9A0]">· DOB: {b.date_of_birth}</span>
                    </h3>
                    <p className="mt-1 text-sm text-[#E5CC91]">
                      {b.service_name} ({b.category_name}) · Duration: <strong>{b.spell_duration}</strong> · Contact:{' '}
                      <span className="tabular-nums">{b.contact_number}</span>
                    </p>
                    <p className="mt-1 text-xs text-[#B9A9A0]">
                      Package: {b.selected_package || 'Custom'} · Total: {b.total_amount || 'Confirmed via Consultation'} · Policy Agreed: {b.policy_accepted === 1 ? 'Yes' : 'No'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleUpdate(b.id, { payment_verified: b.payment_verified !== 1 })}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium ${
                        b.payment_verified === 1
                          ? 'border border-emerald-400/40 bg-emerald-950/40 text-emerald-200'
                          : 'border border-[#C9A45C]/35 text-[#E5CC91] hover:bg-[#4B1027]/50'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {b.payment_verified === 1 ? 'Verified' : 'Verify Payment'}
                    </button>

                    {waPhone && (
                      <a
                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                          `Hello ${b.full_name}, this is Mystiheena regarding your Spell Booking (${b.booking_ref} — ${b.service_name}, ${b.spell_duration}).`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-[#C9A45C]/35 bg-[#240A13]/80 px-3.5 py-1.5 text-xs font-medium text-[#E5CC91] hover:bg-[#C9A45C] hover:text-[#16090C]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Open WhatsApp Conversation
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(b.id)}
                      aria-label={`Delete spell booking ${b.booking_ref}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-red-400/25 text-red-300 hover:bg-red-950/50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Details + Conditional Data */}
                <div className="mt-4 grid gap-6 lg:grid-cols-12">
                  <div className="space-y-3 text-sm text-[#B9A9A0] lg:col-span-7">
                    <p>
                      <span className="text-xs uppercase tracking-wide text-[#C9A45C]">Main Intention: </span>
                      <span className="text-[#F5EBDD]">{b.main_intention}</span>
                    </p>
                    <p>
                      <span className="text-xs uppercase tracking-wide text-[#C9A45C]">Situation: </span>
                      {b.situation_brief}
                    </p>

                    {b.intent_group === 'love' && (b.partner_full_name || b.relationship_status || b.love_situation) && (
                      <div className="rounded-sm border border-[#C9A45C]/15 bg-[#100909] p-3.5 text-xs space-y-1">
                        <p className="font-medium text-[#E5CC91]">Love &amp; Relationship Details</p>
                        {b.partner_full_name && <p>Their Name: {b.partner_full_name}</p>}
                        {b.partner_dob && <p>Their DOB: {b.partner_dob}</p>}
                        {b.relationship_status && <p>Status: {b.relationship_status}</p>}
                        {b.love_situation && <p>Details: {b.love_situation}</p>}
                      </div>
                    )}

                    {b.intent_group === 'money' && (b.business_name || b.money_situation || b.financial_goal) && (
                      <div className="rounded-sm border border-[#C9A45C]/15 bg-[#100909] p-3.5 text-xs space-y-1">
                        <p className="font-medium text-[#E5CC91]">Money &amp; Business Details</p>
                        {b.business_name && <p>Business: {b.business_name}</p>}
                        {b.financial_goal && <p>Goal: {b.financial_goal}</p>}
                        {b.money_situation && <p>Situation: {b.money_situation}</p>}
                      </div>
                    )}

                    {b.intent_group === 'health' && (b.healing_recipient_name || b.healing_intention) && (
                      <div className="rounded-sm border border-[#C9A45C]/15 bg-[#100909] p-3.5 text-xs space-y-1">
                        <p className="font-medium text-[#E5CC91]">Health &amp; Healing Details</p>
                        {b.healing_recipient_name && <p>Recipient: {b.healing_recipient_name}</p>}
                        {b.healing_intention && <p>Intention: {b.healing_intention}</p>}
                        <p>Medical Care Confirmed: {b.medical_care_confirmed === 1 ? 'Yes' : 'No'}</p>
                      </div>
                    )}

                    {b.additional_notes && (
                      <p className="text-xs">
                        <span className="text-[#C9A45C]">Client Notes: </span>
                        {b.additional_notes}
                      </p>
                    )}

                    {/* Status Controls */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      {SPELL_STATUSES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={b.status === st}
                          onClick={() => handleUpdate(b.id, { status: st })}
                          className={`min-h-[34px] rounded-sm px-3 py-1 text-xs font-medium transition-colors ${
                            b.status === st
                              ? 'bg-[#C9A45C] text-[#100909]'
                              : 'border border-[#C9A45C]/25 text-[#F5EBDD] hover:border-[#C9A45C]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>

                    {/* Internal Notes */}
                    <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [b.id]: e.target.value }))}
                        placeholder="Add private practitioner note (start date, candle colour, updates)..."
                        className="flex-1 min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-base sm:text-xs text-[#F5EBDD]"
                      />
                      <button
                        type="button"
                        onClick={() => handleUpdate(b.id, { admin_notes: noteVal })}
                        className="min-h-[44px] shrink-0 rounded-sm bg-[#4B1027] px-4 text-xs font-medium text-[#E5CC91] hover:bg-[#C9A45C] hover:text-[#16090C]"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>

                  {/* Private Uploads */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-2">
                    <PrivateFilePreview
                      token={token}
                      filename={b.recent_photo_file}
                      label="Client Photo"
                    />
                    <PrivateFilePreview
                      token={token}
                      filename={b.payment_screenshot_file}
                      label="Payment Screenshot"
                    />
                    {b.partner_photo_file && (
                      <PrivateFilePreview
                        token={token}
                        filename={b.partner_photo_file}
                        label="Partner Photo"
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

interface AdminTarotBookingsPanelProps {
  token: string;
  bookings: TarotBookingItem[];
  onRefresh: () => Promise<void>;
  notify: (type: 'ok' | 'err', text: string) => void;
}

const TAROT_STATUSES: TarotBookingStatus[] = [
  'Awaiting Confirmation',
  'Confirmed',
  'Completed',
  'Cancelled',
];

export function AdminTarotBookingsPanel({
  token,
  bookings,
  onRefresh,
  notify,
}: AdminTarotBookingsPanelProps) {
  const [filter, setFilter] = useState<string>('All');
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});

  const filtered =
    filter === 'All' ? bookings : bookings.filter((b) => b.status === filter);

  const handleUpdate = async (
    id: number,
    payload: { status?: TarotBookingStatus; payment_verified?: boolean; admin_notes?: string }
  ) => {
    try {
      await api.updateTarotBooking(token, id, payload);
      await onRefresh();
      notify('ok', 'Tarot booking updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to update tarot booking.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteTarotBooking(token, id);
      await onRefresh();
      notify('ok', 'Tarot booking and private files deleted.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to delete tarot booking.');
    }
  };

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#F5EBDD]">Tarot Reading Bookings</h2>
          <p className="mt-1 text-xs text-[#B9A9A0]">
            Manage reading appointments, questions, advance payments, and prevent IST double bookings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', ...TAROT_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`min-h-[36px] rounded-sm px-3 py-1.5 text-xs ${
                filter === st
                  ? 'border border-[#C9A45C]/40 bg-[#4B1027] text-[#E5CC91]'
                  : 'text-[#B9A9A0] hover:text-[#F5EBDD]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-10 text-center text-sm text-[#B9A9A0]">
          No tarot bookings in this view.
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {filtered.map((b) => {
            const noteVal = noteDrafts[b.id] ?? b.admin_notes;
            const waPhone = sanitizePhoneForWa(b.contact_number);
            return (
              <div
                key={b.id}
                className="rounded-sm border border-[#C9A45C]/20 bg-[#160B0E] p-6 sm:p-7"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[#C9A45C]/12 pb-5 lg:flex-row lg:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="font-mono font-semibold text-[#E5CC91]">
                        {b.booking_ref}
                      </span>
                      <span className="rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-2 py-0.5 text-[11px] text-[#C9A45C]">
                        Tarot Reading
                      </span>
                      <span className="rounded-sm border border-[#C9A45C]/30 bg-[#240A13] px-2.5 py-0.5 font-medium text-[#E5CC91]">
                        {b.status}
                      </span>
                      <span className="text-[#F5EBDD] tabular-nums">
                        {b.preferred_date} · {b.preferred_time}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          b.payment_verified === 1 ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {b.payment_verified === 1 ? 'Payment Verified' : 'Payment Unverified'}
                      </span>
                    </div>

                    <h3 className="mt-2 font-serif text-2xl text-[#F5EBDD]">
                      {b.full_name} <span className="text-sm font-sans text-[#B9A9A0]">· DOB: {b.date_of_birth}</span>
                    </h3>
                    <p className="mt-1 text-sm text-[#E5CC91]">
                      {b.reading_type} · {b.question_count} · Contact:{' '}
                      <span className="tabular-nums">{b.contact_number}</span>
                    </p>
                    <p className="mt-1 text-xs text-[#B9A9A0]">
                      Package: {b.selected_package || 'Standard'} · Total: {b.total_amount || 'Confirmed via Consultation'} · Submitted {b.created_at}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleUpdate(b.id, { payment_verified: b.payment_verified !== 1 })}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium ${
                        b.payment_verified === 1
                          ? 'border border-emerald-400/40 bg-emerald-950/40 text-emerald-200'
                          : 'border border-[#C9A45C]/35 text-[#E5CC91] hover:bg-[#4B1027]/50'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {b.payment_verified === 1 ? 'Verified' : 'Verify Payment'}
                    </button>

                    {waPhone && (
                      <a
                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                          `Hello ${b.full_name}, this is Mystiheena regarding your Tarot Reading Booking (${b.booking_ref} — ${b.reading_type} on ${b.preferred_date} at ${b.preferred_time}).`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-[#C9A45C]/35 bg-[#240A13]/80 px-3.5 py-1.5 text-xs font-medium text-[#E5CC91] hover:bg-[#C9A45C] hover:text-[#16090C]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Open WhatsApp Conversation
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(b.id)}
                      aria-label={`Delete tarot booking ${b.booking_ref}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-red-400/25 text-red-300 hover:bg-red-950/50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-6 lg:grid-cols-12">
                  <div className="space-y-3 text-sm text-[#B9A9A0] lg:col-span-8">
                    <p>
                      <span className="text-xs uppercase tracking-wide text-[#C9A45C]">Questions: </span>
                      <span className="text-[#F5EBDD] whitespace-pre-line">{b.questions_text}</span>
                    </p>

                    {(b.partner_full_name || b.relationship_background || b.relationship_questions) && (
                      <div className="rounded-sm border border-[#C9A45C]/15 bg-[#100909] p-3.5 text-xs space-y-1">
                        <p className="font-medium text-[#E5CC91]">Relationship Details</p>
                        {b.partner_full_name && <p>Their Name: {b.partner_full_name}</p>}
                        {b.partner_dob && <p>Their DOB: {b.partner_dob}</p>}
                        {b.relationship_background && <p>Background: {b.relationship_background}</p>}
                        {b.relationship_questions && <p>Specific Questions: {b.relationship_questions}</p>}
                      </div>
                    )}

                    {(b.career_status || b.business_details || b.career_concern) && (
                      <div className="rounded-sm border border-[#C9A45C]/15 bg-[#100909] p-3.5 text-xs space-y-1">
                        <p className="font-medium text-[#E5CC91]">Career / Business Details</p>
                        {b.career_status && <p>Status: {b.career_status}</p>}
                        {b.business_details && <p>Business: {b.business_details}</p>}
                        {b.career_concern && <p>Concern: {b.career_concern}</p>}
                      </div>
                    )}

                    {b.additional_notes && (
                      <p className="text-xs">
                        <span className="text-[#C9A45C]">Client Notes: </span>
                        {b.additional_notes}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-2">
                      {TAROT_STATUSES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={b.status === st}
                          onClick={() => handleUpdate(b.id, { status: st })}
                          className={`min-h-[34px] rounded-sm px-3 py-1 text-xs font-medium transition-colors ${
                            b.status === st
                              ? 'bg-[#C9A45C] text-[#100909]'
                              : 'border border-[#C9A45C]/25 text-[#F5EBDD] hover:border-[#C9A45C]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [b.id]: e.target.value }))}
                        placeholder="Add private practitioner note..."
                        className="flex-1 min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 text-base sm:text-xs text-[#F5EBDD]"
                      />
                      <button
                        type="button"
                        onClick={() => handleUpdate(b.id, { admin_notes: noteVal })}
                        className="min-h-[44px] shrink-0 rounded-sm bg-[#4B1027] px-4 text-xs font-medium text-[#E5CC91] hover:bg-[#C9A45C] hover:text-[#16090C]"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 lg:col-span-4 lg:grid-cols-1">
                    <PrivateFilePreview
                      token={token}
                      filename={b.payment_screenshot_file}
                      label="Payment Screenshot"
                    />
                    {b.recent_photo_file && (
                      <PrivateFilePreview
                        token={token}
                        filename={b.recent_photo_file}
                        label="Client Photo"
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
