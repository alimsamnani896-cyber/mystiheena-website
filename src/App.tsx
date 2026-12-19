import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { MysticalBackdrop, type BackdropVariant } from './components/MysticalBackdrop';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/PWAInstallButton';
import { TarotEntrance } from './components/TarotEntrance';
import { api } from './lib/api';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { BookingPolicyPage } from './pages/BookingPolicyPage';
import { BookPage } from './pages/BookPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { ReviewsPage } from './pages/ReviewsPage';
import { ServicesPage } from './pages/ServicesPage';
import { SpellBookingPage } from './pages/SpellBookingPage';
import { TarotBookingPage } from './pages/TarotBookingPage';
import type {
  BookingPackageItem,
  GalleryItem,
  PageRoute,
  PractitionerPortrait,
  PublicReview,
  ServiceCategoryItem,
  ServiceItem,
} from './types';

const VALID_ROUTES = new Set<PageRoute>([
  '/',
  '/about',
  '/services',
  '/gallery',
  '/reviews',
  '/spell-booking',
  '/tarot-booking',
  '/booking-policy',
  '/contact',
  '/book',
  '/admin',
]);

function normalizePath(pathname: string): PageRoute {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return VALID_ROUTES.has(clean as PageRoute) ? (clean as PageRoute) : '/';
}

export default function App() {
  const prefersReduced = useReducedMotion();
  const [currentPath, setCurrentPath] = useState<PageRoute>(() =>
    normalizePath(window.location.pathname)
  );
  const [preselectedService, setPreselectedService] = useState<string | undefined>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('service') || undefined;
  });
  const [preselectedCategory, setPreselectedCategory] = useState<string | undefined>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('category') || undefined;
  });
  const [initialServiceSlug, setInitialServiceSlug] = useState<string | undefined>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('cat') || undefined;
  });

  const [categories, setCategories] = useState<ServiceCategoryItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [packages, setPackages] = useState<BookingPackageItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [practitionerPortrait, setPractitionerPortrait] = useState<PractitionerPortrait | null>(
    null
  );
  const [loaded, setLoaded] = useState(false);

  const [showEntrance, setShowEntrance] = useState<boolean>(() => {
    const initialPath = normalizePath(window.location.pathname);
    if (initialPath !== '/') return false;
    try {
      return window.sessionStorage.getItem('mystiheena_entered') !== 'true';
    } catch {
      return true;
    }
  });
  const [heroRevealKey, setHeroRevealKey] = useState(0);

  const handleEntranceComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem('mystiheena_entered', 'true');
    } catch {
      // ignore storage restrictions
    }
    setShowEntrance(false);
    setHeroRevealKey((k) => k + 1);
  }, []);

  const handleReplayEntrance = useCallback(() => {
    setShowEntrance(true);
  }, []);

  const loadPublicData = useCallback(async () => {
    try {
      const [sRes, gRes, rRes, mRes] = await Promise.all([
        api.getServices(),
        api.getGallery(),
        api.getReviews(),
        api.getSiteMedia(),
      ]);
      setCategories(sRes.categories || []);
      setServices(sRes.services || []);
      setPackages(sRes.packages || []);
      setGallery(gRes.items);
      setReviews(rRes.reviews);
      setPractitionerPortrait(mRes.practitionerPortrait);
    } finally {
      setLoaded(true);
    }
  }, []);

  const upsertPublishedReview = useCallback((incoming: PublicReview) => {
    setReviews((prev) => {
      const next = [incoming, ...prev.filter((r) => r.id !== incoming.id)];
      next.sort((a, b) => b.id - a.id);
      return next;
    });
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    if (typeof EventSource === 'undefined') return;
    const source = new EventSource('/api/reviews/stream');

    const handlePublished = (event: MessageEvent) => {
      try {
        const parsed = JSON.parse(event.data) as PublicReview;
        if (parsed && typeof parsed.id === 'number') {
          upsertPublishedReview(parsed);
        }
      } catch {
        // ignore malformed event payload
      }
    };

    const handleRemoved = (event: MessageEvent) => {
      try {
        const parsed = JSON.parse(event.data) as { id?: number };
        if (typeof parsed.id === 'number') {
          setReviews((prev) => prev.filter((r) => r.id !== parsed.id));
        }
      } catch {
        // ignore malformed event payload
      }
    };

    source.addEventListener('review:published', handlePublished as EventListener);
    source.addEventListener('review:removed', handleRemoved as EventListener);

    return () => {
      source.removeEventListener('review:published', handlePublished as EventListener);
      source.removeEventListener('review:removed', handleRemoved as EventListener);
      source.close();
    };
  }, [upsertPublishedReview]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      const params = new URLSearchParams(window.location.search);
      setPreselectedService(params.get('service') || undefined);
      setPreselectedCategory(params.get('category') || undefined);
      setInitialServiceSlug(params.get('cat') || undefined);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (
      path: PageRoute,
      opts?: { service?: string; category?: string; slug?: string }
    ) => {
      const qs = new URLSearchParams();
      if (opts?.service) qs.set('service', opts.service);
      if (opts?.category) qs.set('category', opts.category);
      if (opts?.slug) qs.set('cat', opts.slug);
      const qStr = qs.toString();
      const url = qStr ? `${path}?${qStr}` : path;

      window.history.pushState({}, '', url);
      setCurrentPath(path);
      setPreselectedService(opts?.service);
      setPreselectedCategory(opts?.category);
      setInitialServiceSlug(opts?.slug);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    []
  );

  const backdropVariant: BackdropVariant =
    currentPath === '/'
      ? 'home'
      : currentPath === '/about'
        ? 'about'
        : currentPath === '/services'
          ? 'services'
          : currentPath === '/gallery'
            ? 'gallery'
            : currentPath === '/reviews'
              ? 'reviews'
              : currentPath === '/book' ||
                  currentPath === '/spell-booking' ||
                  currentPath === '/tarot-booking' ||
                  currentPath === '/booking-policy'
                ? 'book'
                : currentPath === '/contact'
                  ? 'contact'
                  : 'admin';

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#16090C] text-[#F5EBDD]">
      <MysticalBackdrop variant={backdropVariant} />

      <Navbar currentPath={currentPath} onNavigate={(path) => navigate(path)} />

      <main className="relative z-10 flex-1">
        {!loaded && services.length === 0 ? (
          <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#B9A9A0]">
            Entering Mystiheena...
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPath}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentPath === '/' && (
                <HomePage
                  key={`home-${heroRevealKey}`}
                  categories={categories}
                  services={services}
                  gallery={gallery}
                  reviews={reviews}
                  practitionerPortrait={practitionerPortrait}
                  onNavigate={navigate}
                  onReplayEntrance={handleReplayEntrance}
                />
              )}
              {currentPath === '/about' && (
                <AboutPage
                  practitionerPortrait={practitionerPortrait}
                  onNavigate={(path) => navigate(path)}
                />
              )}
              {currentPath === '/services' && (
                <ServicesPage
                  categories={categories}
                  services={services}
                  packages={packages}
                  initialCategorySlug={initialServiceSlug}
                  onNavigate={navigate}
                />
              )}
              {currentPath === '/gallery' && <GalleryPage items={gallery} />}
              {currentPath === '/reviews' && (
                <ReviewsPage
                  reviews={reviews}
                  services={services}
                  onReviewPublished={upsertPublishedReview}
                  onSyncReviews={setReviews}
                />
              )}
              {currentPath === '/spell-booking' && (
                <SpellBookingPage
                  services={services}
                  packages={packages}
                  preselectedService={preselectedService}
                  preselectedCategory={preselectedCategory}
                  onNavigate={(path) => navigate(path)}
                />
              )}
              {currentPath === '/tarot-booking' && (
                <TarotBookingPage
                  services={services}
                  packages={packages}
                  preselectedService={preselectedService}
                />
              )}
              {currentPath === '/booking-policy' && (
                <BookingPolicyPage onNavigate={(path) => navigate(path)} />
              )}
              {currentPath === '/contact' && <ContactPage services={services} />}
              {currentPath === '/book' && (
                <BookPage services={services} preselectedService={preselectedService} />
              )}
              {currentPath === '/admin' && <AdminPage onDataChange={loadPublicData} />}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      <Footer onNavigate={(path) => navigate(path)} />

      <OfflineIndicator />

      <AnimatePresence>
        {showEntrance && <TarotEntrance onComplete={handleEntranceComplete} />}
      </AnimatePresence>
    </div>
  );
}
