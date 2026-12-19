import {
  Calendar,
  Check,
  Flame,
  Image as ImageIcon,
  Inbox,
  Lock,
  LogOut,
  Moon,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AdminCatalogueTab } from '../components/AdminCatalogueTab';
import { AdminSpellBookingsPanel, AdminTarotBookingsPanel } from '../components/AdminSpellTarotTabs';
import { api } from '../lib/api';
import type {
  AdminReview,
  BookingItem,
  BookingPackageItem,
  GalleryItem,
  InquiryItem,
  PractitionerPortrait,
  ServiceCategoryItem,
  ServiceItem,
  SpellBookingItem,
  TarotBookingItem,
} from '../types';

interface AdminPageProps {
  onDataChange: () => Promise<void>;
}

type AdminTab =
  | 'bookings'
  | 'spell-bookings'
  | 'tarot-bookings'
  | 'availability'
  | 'reviews'
  | 'gallery'
  | 'services'
  | 'inquiries';

const GALLERY_CATEGORIES: GalleryItem['category'][] = [
  'Tarot & Readings',
  'Spells & Rituals',
  'Spiritual Practices',
  'Behind the Scenes',
];

export function AdminPage({ onDataChange }: AdminPageProps) {
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'env' | 'claimed' | 'unclaimed' | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');
  const [statusBanner, setStatusBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Admin datasets
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [spellBookings, setSpellBookings] = useState<SpellBookingItem[]>([]);
  const [tarotBookings, setTarotBookings] = useState<TarotBookingItem[]>([]);
  const [bookingFilter, setBookingFilter] = useState<string>('All');
  const [defaultSlots, setDefaultSlots] = useState<string[]>([]);
  const [newSlotInput, setNewSlotInput] = useState('');
  const [overrides, setOverrides] = useState<
    Array<{ date: string; isBlocked: boolean; customSlots: string[] | null }>
  >([]);
  const [overrideDate, setOverrideDate] = useState('');
  const [overrideBlocked, setOverrideBlocked] = useState(true);
  const [overrideCustomSlots, setOverrideCustomSlots] = useState('');

  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [reviewFilter, setReviewFilter] = useState<string>('all');
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [portrait, setPortrait] = useState<PractitionerPortrait | null>(null);
  const [categories, setCategories] = useState<ServiceCategoryItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [packages, setPackages] = useState<BookingPackageItem[]>([]);

  // Gallery upload form
  const [galTitle, setGalTitle] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galCategory, setGalCategory] = useState<GalleryItem['category']>('Tarot & Readings');
  const [galFeatured, setGalFeatured] = useState(true);
  const [galFile, setGalFile] = useState<File | null>(null);
  const [galUploading, setGalUploading] = useState(false);

  // Gallery edit state
  const [editingGalleryId, setEditingGalleryId] = useState<number | null>(null);
  const [editGalTitle, setEditGalTitle] = useState('');
  const [editGalCaption, setEditGalCaption] = useState('');
  const [editGalCategory, setEditGalCategory] = useState<GalleryItem['category']>('Tarot & Readings');

  // Practitioner portrait upload
  const [portraitFile, setPortraitFile] = useState<File | null>(null);
  const [portraitCaption, setPortraitCaption] = useState('Mystiheena · Delhi, India');
  const [portraitUploading, setPortraitUploading] = useState(false);

  useEffect(() => {
    api
      .getAuthStatus(token)
      .then((res) => {
        setAuthMode(res.mode);
      })
      .catch(() => {
        setAuthMode('claimed');
      })
      .finally(() => setAuthLoading(false));
  }, [token]);

  const loadAllAdminData = useCallback(async (authToken: string) => {
    const [bRes, sbRes, tbRes, aRes, rRes, iRes, gRes, catRes, mRes] = await Promise.all([
      api.getAdminBookings(authToken),
      api.getAdminSpellBookings(authToken),
      api.getAdminTarotBookings(authToken),
      api.getAdminAvailability(authToken),
      api.getAdminReviews(authToken),
      api.getAdminInquiries(authToken),
      api.getGallery(),
      api.getAdminCatalogue(authToken),
      api.getSiteMedia(),
    ]);
    setBookings(bRes.bookings);
    setSpellBookings(sbRes.bookings);
    setTarotBookings(tbRes.bookings);
    setDefaultSlots(aRes.defaultSlots);
    setOverrides(aRes.overrides);
    setReviews(rRes.reviews);
    setInquiries(iRes.inquiries);
    setGallery(gRes.items);
    setCategories(catRes.categories);
    setServices(catRes.services);
    setPackages(catRes.packages);
    setPortrait(mRes.practitionerPortrait);
  }, []);

  useEffect(() => {
    if (!token) return;
    loadAllAdminData(token).catch((err) => {
      setStatusBanner({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to load dashboard data.',
      });
    });
  }, [token, loadAllAdminData]);

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusBanner({ type, text });
  };

  const handleClaim = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Please choose a password of at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    try {
      const res = await api.claimAdmin(password);
      setToken(res.token);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await api.loginAdmin(password);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  // --- Booking Handlers ---
  const handleBookingStatus = async (
    id: number,
    status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed'
  ) => {
    if (!token) return;
    try {
      await api.updateBookingStatus(token, id, status);
      await loadAllAdminData(token);
      notify('ok', `Booking #${id} updated to ${status}.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update booking.');
    }
  };

  const handleBookingDelete = async (id: number) => {
    if (!token) return;
    try {
      await api.deleteBooking(token, id);
      await loadAllAdminData(token);
      notify('ok', 'Booking removed.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to remove booking.');
    }
  };

  // --- Availability Handlers ---
  const handleAddSlot = async () => {
    if (!token) return;
    const trimmed = newSlotInput.trim();
    if (!trimmed) return;
    const updated = Array.from(new Set([...defaultSlots, trimmed]));
    try {
      const res = await api.updateDefaultSlots(token, updated);
      setDefaultSlots(res.defaultSlots);
      setNewSlotInput('');
      notify('ok', 'Default time slots updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update slots.');
    }
  };

  const handleRemoveSlot = async (slot: string) => {
    if (!token) return;
    const updated = defaultSlots.filter((s) => s !== slot);
    try {
      const res = await api.updateDefaultSlots(token, updated);
      setDefaultSlots(res.defaultSlots);
      notify('ok', 'Time slot removed.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to remove slot.');
    }
  };

  const handleSaveOverride = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !overrideDate) return;
    const parsedSlots = overrideBlocked
      ? null
      : overrideCustomSlots
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    try {
      await api.updateDateOverride(token, {
        date: overrideDate,
        isBlocked: overrideBlocked,
        customSlots: parsedSlots && parsedSlots.length > 0 ? parsedSlots : null,
      });
      await loadAllAdminData(token);
      setOverrideDate('');
      setOverrideCustomSlots('');
      notify('ok', 'Date availability saved.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to save override.');
    }
  };

  const handleClearOverride = async (date: string) => {
    if (!token) return;
    try {
      await api.updateDateOverride(token, { date, clear: true });
      await loadAllAdminData(token);
      notify('ok', `Override cleared for ${date}.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to clear override.');
    }
  };

  // --- Review Handlers ---
  const handleReviewStatus = async (id: number, status: 'published' | 'pending' | 'hidden') => {
    if (!token) return;
    try {
      await api.updateReviewStatus(token, id, status);
      await loadAllAdminData(token);
      await onDataChange();
      const label = status === 'published' ? 'published' : status === 'hidden' ? 'hidden from public view' : 'marked pending';
      notify('ok', `Review #${id} ${label}.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update review.');
    }
  };

  const handleReviewDelete = async (id: number) => {
    if (!token) return;
    try {
      await api.deleteReview(token, id);
      await loadAllAdminData(token);
      await onDataChange();
      notify('ok', 'Review deleted.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to delete review.');
    }
  };

  // --- Gallery & Portrait Handlers ---
  const handlePortraitUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !portraitFile) return;
    setPortraitUploading(true);
    try {
      const fd = new FormData();
      fd.append('media', portraitFile);
      fd.append('caption', portraitCaption);
      await api.uploadPractitionerPhoto(token, fd);
      setPortraitFile(null);
      await loadAllAdminData(token);
      await onDataChange();
      notify('ok', 'Practitioner portrait updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Portrait upload failed.');
    } finally {
      setPortraitUploading(false);
    }
  };

  const handlePortraitRemove = async () => {
    if (!token) return;
    try {
      await api.deletePractitionerPhoto(token);
      await loadAllAdminData(token);
      await onDataChange();
      notify('ok', 'Practitioner portrait removed.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to remove portrait.');
    }
  };

  const handleGalleryUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !galFile) return;
    setGalUploading(true);
    try {
      const fd = new FormData();
      fd.append('media', galFile);
      fd.append('title', galTitle.trim() || 'Mystiheena Archive');
      fd.append('caption', galCaption.trim());
      fd.append('category', galCategory);
      fd.append('featured', String(galFeatured));
      await api.uploadGalleryItem(token, fd);
      setGalTitle('');
      setGalCaption('');
      setGalFile(null);
      await loadAllAdminData(token);
      await onDataChange();
      notify('ok', 'Media added to gallery.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      setGalUploading(false);
    }
  };

  const handleSaveGalleryEdit = async (id: number) => {
    if (!token) return;
    try {
      await api.updateGalleryItem(token, id, {
        title: editGalTitle,
        caption: editGalCaption,
        category: editGalCategory,
      });
      setEditingGalleryId(null);
      await loadAllAdminData(token);
      await onDataChange();
      notify('ok', 'Gallery item updated.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update gallery item.');
    }
  };

  const handleGalleryDelete = async (id: number) => {
    if (!token) return;
    try {
      await api.deleteGalleryItem(token, id);
      await loadAllAdminData(token);
      await onDataChange();
      notify('ok', 'Gallery item deleted.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to delete gallery item.');
    }
  };

  // --- Inquiry Handlers ---
  const handleInquiryStatus = async (id: number, status: 'unread' | 'read' | 'resolved') => {
    if (!token) return;
    try {
      await api.updateInquiryStatus(token, id, status);
      await loadAllAdminData(token);
      notify('ok', `Inquiry marked as ${status}.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  };

  const handleInquiryDelete = async (id: number) => {
    if (!token) return;
    try {
      await api.deleteInquiry(token, id);
      await loadAllAdminData(token);
      notify('ok', 'Inquiry deleted.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Failed to delete inquiry.');
    }
  };

  // --- AUTH SCREENS ---
  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#100909] text-sm text-[#B9A9A0]">
        Preparing Practitioner Portal...
      </div>
    );
  }

  if (!token) {
    return (
      <div className="bg-[#100909] py-20 sm:py-28">
        <div className="mx-auto max-w-md px-4">
          <div className="border border-[#C9A45C]/25 bg-[#160B0E] p-8 sm:p-10 rounded-sm">
            <div className="flex items-center gap-3 text-[#C9A45C]">
              <Lock className="h-5 w-5" />
              <p className="text-xs font-medium tracking-[0.18em] uppercase">
                Practitioner Portal
              </p>
            </div>

            {authMode === 'unclaimed' ? (
              <>
                <h1 className="mt-4 font-serif text-3xl font-medium text-[#F5EBDD]">
                  Set Up Admin Access
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#B9A9A0]">
                  Create your private practitioner password to manage bookings, availability,
                  gallery uploads, reviews, and inquiries.
                </p>

                {authError && (
                  <div className="mt-5 border border-red-400/40 bg-red-950/40 p-3.5 text-sm text-red-200 rounded-sm">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleClaim} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="claim-pass"
                      className="block text-xs font-medium text-[#E6C98A]"
                    >
                      New Admin Password (min. 8 characters)
                    </label>
                    <input
                      id="claim-pass"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="claim-confirm"
                      className="block text-xs font-medium text-[#E6C98A]"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="claim-confirm"
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-sm bg-[#C9A45C] px-6 py-3 text-sm font-medium text-[#100909] transition-colors hover:bg-[#E6C98A]"
                  >
                    Create Admin Password &amp; Enter
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1 className="mt-4 font-serif text-3xl font-medium text-[#F5EBDD]">
                  Admin Sign In
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#B9A9A0]">
                  Enter your practitioner passcode to access Mystiheena&rsquo;s management
                  dashboard.
                </p>

                {authError && (
                  <div className="mt-5 border border-red-400/40 bg-red-950/40 p-3.5 text-sm text-red-200 rounded-sm">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleLogin} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="login-pass"
                      className="block text-xs font-medium text-[#E6C98A]"
                    >
                      Admin Passcode
                    </label>
                    <input
                      id="login-pass"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 py-2.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[44px] rounded-sm bg-[#C9A45C] px-6 py-3 text-sm font-medium text-[#100909] transition-colors hover:bg-[#E6C98A]"
                  >
                    Sign In
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const filteredBookings =
    bookingFilter === 'All'
      ? bookings
      : bookings.filter((b) => b.status === bookingFilter);

  const filteredReviews =
    reviewFilter === 'all'
      ? reviews
      : reviews.filter((r) => r.status === reviewFilter);

  const tabs: Array<{ key: AdminTab; label: string; count?: number; icon: typeof Calendar }> = [
    {
      key: 'bookings',
      label: 'Consultations',
      count: bookings.filter((b) => b.status === 'Pending').length,
      icon: Calendar,
    },
    {
      key: 'spell-bookings',
      label: 'Spell Bookings',
      count: spellBookings.filter((b) => b.status === 'Awaiting Confirmation').length,
      icon: Flame,
    },
    {
      key: 'tarot-bookings',
      label: 'Tarot Bookings',
      count: tarotBookings.filter((b) => b.status === 'Awaiting Confirmation').length,
      icon: Moon,
    },
    { key: 'availability', label: 'Availability', icon: Calendar },
    {
      key: 'reviews',
      label: 'Reviews',
      count: reviews.filter((r) => r.status === 'pending').length,
      icon: Star,
    },
    { key: 'gallery', label: 'Gallery & Portrait', icon: ImageIcon },
    { key: 'services', label: 'Catalogue & Pricing', icon: Sparkles },
    {
      key: 'inquiries',
      label: 'Inquiries',
      count: inquiries.filter((i) => i.status === 'unread').length,
      icon: Inbox,
    },
  ];

  return (
    <div className="bg-[#100909] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Dashboard Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#C9A45C]/15 pb-8 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-[#C9A45C] uppercase">
              Mystiheena Management
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#F5EBDD] sm:text-4xl">
              Practitioner Dashboard
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setToken(null)}
            className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-sm border border-[#C9A45C]/30 px-4 py-2 text-xs font-medium text-[#F5EBDD] transition-colors hover:border-[#C9A45C] sm:self-auto"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* Status Notification */}
        {statusBanner && (
          <div
            className={`mt-6 flex items-center justify-between gap-4 border p-4 text-sm rounded-sm ${
              statusBanner.type === 'ok'
                ? 'border-[#C9A45C]/40 bg-[#230B14] text-[#F5EBDD]'
                : 'border-red-400/40 bg-red-950/50 text-red-200'
            }`}
          >
            <span>{statusBanner.text}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              aria-label="Dismiss notification"
              className="text-current opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-[#C9A45C]/15 pb-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-sm px-3.5 py-2 text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#C9A45C] text-[#100909]'
                    : 'border border-[#C9A45C]/20 text-[#B9A9A0] hover:border-[#C9A45C]/50 hover:text-[#F5EBDD]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="tabular-nums opacity-85">({tab.count})</span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: BOOKINGS */}
        {activeTab === 'bookings' && (
          <section className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-2xl text-[#F5EBDD]">Consultation Requests</h2>
              <div className="flex flex-wrap gap-2">
                {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setBookingFilter(st)}
                    className={`min-h-[36px] rounded-sm px-3 py-1.5 text-xs ${
                      bookingFilter === st
                        ? 'bg-[#4B1025] text-[#E6C98A] border border-[#C9A45C]/40'
                        : 'text-[#B9A9A0] hover:text-[#F5EBDD]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="mt-6 border border-[#C9A45C]/15 bg-[#160B0E] p-10 text-center text-sm text-[#B9A9A0] rounded-sm">
                No booking requests in this view.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {filteredBookings.map((b) => (
                  <div
                    key={b.id}
                    className="border border-[#C9A45C]/15 bg-[#160B0E] p-6 rounded-sm"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#C9A45C]">
                          <span className="font-medium uppercase">{b.status}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {b.booking_date} · {b.booking_time}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B9A9A0]">Submitted {b.created_at}</span>
                        </div>
                        <h3 className="mt-2 font-serif text-2xl text-[#F5EBDD]">
                          {b.customer_name}
                        </h3>
                        <p className="mt-1 text-sm text-[#E6C98A]">
                          {b.service_name} · WhatsApp: <span className="tabular-nums">{b.whatsapp_number}</span>
                        </p>
                        {b.message && (
                          <p className="mt-3 text-sm text-[#B9A9A0]">Message: {b.message}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {(['Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map(
                          (nextStatus) => (
                            <button
                              key={nextStatus}
                              type="button"
                              disabled={b.status === nextStatus}
                              onClick={() => handleBookingStatus(b.id, nextStatus)}
                              className={`min-h-[36px] rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                                b.status === nextStatus
                                  ? 'bg-[#C9A45C] text-[#100909]'
                                  : 'border border-[#C9A45C]/25 text-[#F5EBDD] hover:border-[#C9A45C]'
                              }`}
                            >
                              {nextStatus}
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => handleBookingDelete(b.id)}
                          aria-label={`Delete booking ${b.id}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-red-400/25 text-red-300 hover:bg-red-950/50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 1B: SPELL BOOKINGS */}
        {activeTab === 'spell-bookings' && (
          <AdminSpellBookingsPanel
            token={token}
            bookings={spellBookings}
            onRefresh={async () => {
              await loadAllAdminData(token);
              await onDataChange();
            }}
            notify={notify}
          />
        )}

        {/* TAB 1C: TAROT BOOKINGS */}
        {activeTab === 'tarot-bookings' && (
          <AdminTarotBookingsPanel
            token={token}
            bookings={tarotBookings}
            onRefresh={async () => {
              await loadAllAdminData(token);
              await onDataChange();
            }}
            notify={notify}
          />
        )}

        {/* TAB 2: AVAILABILITY */}
        {activeTab === 'availability' && (
          <section className="mt-8 grid gap-10 lg:grid-cols-2">
            <div className="border border-[#C9A45C]/15 bg-[#160B0E] p-7 rounded-sm">
              <h2 className="font-serif text-2xl text-[#F5EBDD]">Default Daily Slots (IST)</h2>
              <p className="mt-1.5 text-sm text-[#B9A9A0]">
                These time slots appear on all open dates unless overridden.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {defaultSlots.map((slot) => (
                  <div
                    key={slot}
                    className="inline-flex items-center gap-2 border border-[#C9A45C]/30 bg-[#100909] px-3 py-2 text-xs text-[#F5EBDD] tabular-nums rounded-sm"
                  >
                    <span>{slot}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(slot)}
                      aria-label={`Remove ${slot}`}
                      className="text-[#B9A9A0] hover:text-red-300"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={newSlotInput}
                  onChange={(e) => setNewSlotInput(e.target.value)}
                  placeholder="e.g. 09:30 PM IST"
                  className="flex-1 min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#C9A45C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm bg-[#C9A45C] px-5 text-xs font-medium text-[#100909] hover:bg-[#E6C98A]"
                >
                  <Plus className="h-4 w-4" />
                  Add Slot
                </button>
              </div>
            </div>

            <div className="border border-[#C9A45C]/15 bg-[#160B0E] p-7 rounded-sm">
              <h2 className="font-serif text-2xl text-[#F5EBDD]">Date-Specific Availability</h2>
              <p className="mt-1.5 text-sm text-[#B9A9A0]">
                Block a specific date or assign custom IST slots for that day.
              </p>

              <form onSubmit={handleSaveOverride} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="ov-date" className="block text-xs font-medium text-[#E6C98A]">
                    Date (YYYY-MM-DD)
                  </label>
                  <input
                    id="ov-date"
                    type="date"
                    required
                    value={overrideDate}
                    onChange={(e) => setOverrideDate(e.target.value)}
                    className="mt-2 w-full max-w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-sm text-[#F5EBDD]">
                  <input
                    type="checkbox"
                    checked={overrideBlocked}
                    onChange={(e) => setOverrideBlocked(e.target.checked)}
                    className="h-5 w-5 accent-[#C9A45C]"
                  />
                  Block entire date (unavailable for booking)
                </label>

                {!overrideBlocked && (
                  <div>
                    <label
                      htmlFor="ov-slots"
                      className="block text-xs font-medium text-[#E6C98A]"
                    >
                      Custom IST Slots (comma separated)
                    </label>
                    <input
                      id="ov-slots"
                      type="text"
                      value={overrideCustomSlots}
                      onChange={(e) => setOverrideCustomSlots(e.target.value)}
                      placeholder="11:00 AM IST, 05:00 PM IST"
                      className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 text-base sm:text-sm text-[#F5EBDD] focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="min-h-[42px] rounded-sm bg-[#C9A45C] px-6 py-2.5 text-xs font-medium text-[#100909] hover:bg-[#E6C98A]"
                >
                  Save Date Override
                </button>
              </form>

              {overrides.length > 0 && (
                <div className="mt-8 border-t border-[#C9A45C]/15 pt-5">
                  <h3 className="text-xs font-medium tracking-wide text-[#C9A45C] uppercase">
                    Active Date Overrides
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm">
                    {overrides.map((ov) => (
                      <li
                        key={ov.date}
                        className="flex items-center justify-between border border-[#C9A45C]/12 bg-[#100909] px-3.5 py-2.5 rounded-sm"
                      >
                        <div>
                          <span className="font-medium text-[#F5EBDD] tabular-nums">{ov.date}</span>
                          <span className="ml-3 text-xs text-[#B9A9A0]">
                            {ov.isBlocked
                              ? 'Blocked'
                              : ov.customSlots?.join(', ') || 'Default slots'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleClearOverride(ov.date)}
                          className="text-xs text-red-300 hover:underline"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 3: REVIEWS */}
        {activeTab === 'reviews' && (
          <section className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl text-[#F5EBDD]">Review Management</h2>
                <p className="mt-1 text-xs text-[#B9A9A0] tabular-nums">
                  {reviews.length} total · {reviews.filter((r) => r.status === 'published').length} published ·{' '}
                  {reviews.filter((r) => r.status === 'hidden').length} hidden
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['all', 'published', 'pending', 'hidden'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setReviewFilter(st)}
                    className={`min-h-[36px] rounded-sm px-3 py-1.5 text-xs capitalize ${
                      reviewFilter === st
                        ? 'border border-[#C9A45C]/40 bg-[#4B1025] text-[#E6C98A]'
                        : 'text-[#B9A9A0] hover:text-[#F5EBDD]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {filteredReviews.length === 0 ? (
              <div className="mt-6 rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-10 text-center text-sm text-[#B9A9A0]">
                No reviews in this category.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {filteredReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-sm border border-[#C9A45C]/15 bg-[#160B0E] p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span
                            className={`font-medium uppercase ${
                              rev.status === 'published'
                                ? 'text-[#C9A45C]'
                                : rev.status === 'hidden'
                                  ? 'text-red-300'
                                  : 'text-[#E6C98A]'
                            }`}
                          >
                            {rev.status}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#E6C98A] tabular-nums">{rev.rating} / 5 Stars</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B9A9A0] tabular-nums">{rev.created_at}</span>
                        </div>
                        <h3 className="mt-2 font-serif text-xl text-[#F5EBDD]">
                          {rev.customer_name} — <span className="text-[#E6C98A]">{rev.service_name}</span>
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#B9A9A0]">
                          {rev.review_text}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {rev.status !== 'published' && (
                          <button
                            type="button"
                            onClick={() => handleReviewStatus(rev.id, 'published')}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm bg-[#C9A45C] px-3.5 py-1.5 text-xs font-medium text-[#100909] hover:bg-[#E6C98A]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {rev.status === 'pending' ? 'Approve & Publish' : 'Publish'}
                          </button>
                        )}
                        {rev.status !== 'hidden' && (
                          <button
                            type="button"
                            onClick={() => handleReviewStatus(rev.id, 'hidden')}
                            className="min-h-[36px] rounded-sm border border-[#C9A45C]/25 px-3 py-1.5 text-xs text-[#F5EBDD] hover:border-[#C9A45C]"
                          >
                            Hide
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleReviewDelete(rev.id)}
                          aria-label={`Delete review ${rev.id}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-red-400/25 text-red-300 hover:bg-red-950/50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 4: GALLERY & PRACTITIONER PORTRAIT */}
        {activeTab === 'gallery' && (
          <section className="mt-8 space-y-10">
            {/* Practitioner Portrait */}
            <div className="grid gap-8 border border-[#C9A45C]/15 bg-[#160B0E] p-7 rounded-sm lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="font-serif text-2xl text-[#F5EBDD]">Practitioner Portrait</h2>
                <p className="mt-1.5 text-sm text-[#B9A9A0]">
                  Displayed on the Homepage and About page. Leave empty to display the Coming Soon
                  placeholder.
                </p>
                {portrait?.media_url && (
                  <div className="mt-4 space-y-3">
                    <img
                      src={portrait.media_url}
                      alt="Practitioner Portrait"
                      referrerPolicy="no-referrer"
                      className="aspect-[3/4] w-44 rounded-sm object-cover"
                    />
                    <button
                      type="button"
                      onClick={handlePortraitRemove}
                      className="text-xs text-red-300 hover:underline"
                    >
                      Remove Portrait
                    </button>
                  </div>
                )}
              </div>

              <form onSubmit={handlePortraitUpload} className="space-y-4 lg:col-span-8">
                <div>
                  <label htmlFor="p-file" className="block text-xs font-medium text-[#E6C98A]">
                    Upload Authentic Portrait Photograph
                  </label>
                  <input
                    id="p-file"
                    type="file"
                    required
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => setPortraitFile(e.target.files?.[0] || null)}
                    className="mt-2 block w-full text-sm text-[#B9A9A0] file:mr-4 file:rounded-sm file:border-0 file:bg-[#4B1025] file:px-4 file:py-2 file:text-xs file:font-medium file:text-[#E6C98A]"
                  />
                </div>
                <div>
                  <label htmlFor="p-caption" className="block text-xs font-medium text-[#E6C98A]">
                    Caption
                  </label>
                  <input
                    id="p-caption"
                    type="text"
                    value={portraitCaption}
                    onChange={(e) => setPortraitCaption(e.target.value)}
                    className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 text-base sm:text-sm text-[#F5EBDD]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={portraitUploading || !portraitFile}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#C9A45C] px-6 py-2.5 text-xs font-medium text-[#100909] hover:bg-[#E6C98A] disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" />
                  {portraitUploading ? 'Uploading...' : 'Save Practitioner Portrait'}
                </button>
              </form>
            </div>

            {/* Gallery Upload */}
            <div className="border border-[#C9A45C]/15 bg-[#160B0E] p-7 rounded-sm">
              <h2 className="font-serif text-2xl text-[#F5EBDD]">Upload Gallery Photo or Video</h2>
              <p className="mt-1.5 text-sm text-[#B9A9A0]">
                Upload authentic photographs or short ritual films (JPG, PNG, WebP, MP4, WebM, MOV · up to 60MB).
              </p>

              <form onSubmit={handleGalleryUpload} className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="g-title" className="block text-xs font-medium text-[#E6C98A]">
                    Title *
                  </label>
                  <input
                    id="g-title"
                    type="text"
                    required
                    value={galTitle}
                    onChange={(e) => setGalTitle(e.target.value)}
                    placeholder="e.g. Evening Candle Ritual"
                    className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 text-base sm:text-sm text-[#F5EBDD]"
                  />
                </div>

                <div>
                  <label htmlFor="g-cat" className="block text-xs font-medium text-[#E6C98A]">
                    Category *
                  </label>
                  <select
                    id="g-cat"
                    value={galCategory}
                    onChange={(e) => setGalCategory(e.target.value as GalleryItem['category'])}
                    className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 text-base sm:text-sm text-[#F5EBDD]"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="g-caption" className="block text-xs font-medium text-[#E6C98A]">
                    Caption
                  </label>
                  <input
                    id="g-caption"
                    type="text"
                    value={galCaption}
                    onChange={(e) => setGalCaption(e.target.value)}
                    placeholder="Short description of the photograph or ritual moment..."
                    className="mt-2 w-full min-h-[44px] min-w-0 rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3.5 text-base sm:text-sm text-[#F5EBDD]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="g-file" className="block text-xs font-medium text-[#E6C98A]">
                    Photograph or Video File *
                  </label>
                  <input
                    id="g-file"
                    type="file"
                    required
                    accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
                    onChange={(e) => setGalFile(e.target.files?.[0] || null)}
                    className="mt-2 block w-full text-sm text-[#B9A9A0] file:mr-4 file:rounded-sm file:border-0 file:bg-[#4B1025] file:px-4 file:py-2 file:text-xs file:font-medium file:text-[#E6C98A]"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4">
                  <label className="flex items-center gap-2 text-sm text-[#F5EBDD]">
                    <input
                      type="checkbox"
                      checked={galFeatured}
                      onChange={(e) => setGalFeatured(e.target.checked)}
                      className="h-4 w-4 accent-[#C9A45C]"
                    />
                    Feature on Homepage
                  </label>

                  <button
                    type="submit"
                    disabled={galUploading || !galFile}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#C9A45C] px-7 py-2.5 text-xs font-medium text-[#100909] hover:bg-[#E6C98A] disabled:opacity-50"
                  >
                    <Upload className="h-4 w-4" />
                    {galUploading ? 'Uploading...' : 'Upload to Gallery'}
                  </button>
                </div>
              </form>
            </div>

            {/* Existing Gallery Items */}
            <div>
              <h3 className="font-serif text-2xl text-[#F5EBDD]">
                Uploaded Gallery Media ({gallery.length})
              </h3>
              {gallery.length === 0 ? (
                <p className="mt-3 text-sm text-[#B9A9A0]">
                  No photographs or videos uploaded yet. Uploaded items appear immediately on the
                  Gallery page and Homepage.
                </p>
              ) : (
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.map((item) => (
                    <div
                      key={item.id}
                      className="border border-[#C9A45C]/15 bg-[#160B0E] p-4 rounded-sm"
                    >
                      {item.media_type === 'video' ? (
                        <video
                          src={item.media_url}
                          controls
                          className="aspect-[4/3] w-full rounded-sm object-cover"
                        />
                      ) : (
                        <img
                          src={item.media_url}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full rounded-sm object-cover"
                        />
                      )}

                      {editingGalleryId === item.id ? (
                        <div className="mt-4 space-y-2.5">
                          <input
                            type="text"
                            value={editGalTitle}
                            onChange={(e) => setEditGalTitle(e.target.value)}
                            className="w-full rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 py-1.5 text-sm text-[#F5EBDD]"
                          />
                          <input
                            type="text"
                            value={editGalCaption}
                            onChange={(e) => setEditGalCaption(e.target.value)}
                            placeholder="Caption"
                            className="w-full rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 py-1.5 text-sm text-[#F5EBDD]"
                          />
                          <select
                            value={editGalCategory}
                            onChange={(e) =>
                              setEditGalCategory(e.target.value as GalleryItem['category'])
                            }
                            className="w-full rounded-sm border border-[#C9A45C]/25 bg-[#100909] px-3 py-1.5 text-sm text-[#F5EBDD]"
                          >
                            {GALLERY_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveGalleryEdit(item.id)}
                              className="rounded-sm bg-[#C9A45C] px-3 py-1.5 text-xs font-medium text-[#100909]"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingGalleryId(null)}
                              className="px-3 py-1.5 text-xs text-[#B9A9A0]"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4">
                          <p className="text-xs text-[#C9A45C]">{item.category}</p>
                          <h4 className="mt-1 font-serif text-lg text-[#F5EBDD]">{item.title}</h4>
                          <p className="mt-1 text-xs text-[#B9A9A0]">{item.caption || 'No caption'}</p>
                          <div className="mt-4 flex items-center justify-between border-t border-[#C9A45C]/12 pt-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGalleryId(item.id);
                                setEditGalTitle(item.title);
                                setEditGalCaption(item.caption);
                                setEditGalCategory(item.category);
                              }}
                              className="text-xs text-[#E6C98A] hover:underline"
                            >
                              Edit Caption
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGalleryDelete(item.id)}
                              className="text-xs text-red-300 hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 5: CATALOGUE & PRICING */}
        {activeTab === 'services' && (
          <AdminCatalogueTab
            token={token}
            categories={categories}
            services={services}
            packages={packages}
            onRefresh={async () => {
              await loadAllAdminData(token);
              await onDataChange();
            }}
            notify={notify}
          />
        )}

        {/* TAB 6: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <section className="mt-8">
            <h2 className="font-serif text-2xl text-[#F5EBDD]">Contact Inquiries</h2>
            {inquiries.length === 0 ? (
              <div className="mt-6 border border-[#C9A45C]/15 bg-[#160B0E] p-10 text-center text-sm text-[#B9A9A0] rounded-sm">
                No inquiries received yet.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="border border-[#C9A45C]/15 bg-[#160B0E] p-6 rounded-sm"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="font-medium text-[#C9A45C] uppercase">{inq.status}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#E6C98A]">{inq.interested_service}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B9A9A0]">{inq.created_at}</span>
                        </div>
                        <h3 className="mt-2 font-serif text-xl text-[#F5EBDD]">{inq.full_name}</h3>
                        <p className="mt-1 text-sm text-[#E6C98A]">{inq.contact_info}</p>
                        <p className="mt-3 text-sm leading-relaxed text-[#B9A9A0]">{inq.message}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {(['unread', 'read', 'resolved'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleInquiryStatus(inq.id, st)}
                            className={`min-h-[36px] rounded-sm px-3 py-1.5 text-xs capitalize ${
                              inq.status === st
                                ? 'bg-[#C9A45C] text-[#100909] font-medium'
                                : 'border border-[#C9A45C]/25 text-[#F5EBDD]'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleInquiryDelete(inq.id)}
                          aria-label={`Delete inquiry ${inq.id}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-red-400/25 text-red-300 hover:bg-red-950/50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
