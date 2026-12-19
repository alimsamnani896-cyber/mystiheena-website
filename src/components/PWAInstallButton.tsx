import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-[#C9A45C]/45 bg-[#240A13]/85 text-xs font-medium tracking-[0.06em] text-[#E5CC91] transition-colors hover:border-[#E5CC91] hover:bg-[#4B1025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C] ${
          compact ? 'w-full px-4 py-2.5' : 'px-4 py-2'
        }`}
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>Add Mystiheena App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-[#C9A45C]/40 bg-[#240A13]/85 text-xs font-medium tracking-[0.06em] text-[#E5CC91] transition-colors hover:border-[#E5CC91] hover:bg-[#4B1025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C] ${
            compact ? 'w-full px-4 py-2.5' : 'px-4 py-2'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5 shrink-0" />
          <span>Add to iPhone Home</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add Mystiheena to iPhone Home Screen"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="relative w-full max-w-sm rounded-sm border border-[#C9A45C]/40 bg-[#16090C] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close installation guide"
                className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#B9A9A0] hover:text-[#F5EBDD]"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="text-[11px] font-medium tracking-[0.18em] text-[#C9A45C] uppercase">
                iOS Web App
              </p>
              <h3 className="mt-2 pr-8 font-serif text-2xl font-medium text-[#F5EBDD]">
                Add Mystiheena to Home Screen
              </h3>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#B9A9A0]">
                <li className="flex items-start gap-2.5">
                  <span className="font-medium text-[#E5CC91]">1.</span>
                  <span>
                    Tap the <strong className="inline-flex items-center gap-1 text-[#F5EBDD]"><Share className="h-3.5 w-3.5 text-[#C9A45C]" /> Share</strong>{' '}
                    button in Safari&rsquo;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-medium text-[#E5CC91]">2.</span>
                  <span>
                    Scroll down and select <strong className="text-[#F5EBDD]">Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-sm bg-[#C9A45C] py-2.5 text-sm font-medium text-[#16090C] transition-colors hover:bg-[#E5CC91]"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-50 flex items-center gap-2 rounded-sm border border-[#C9A45C]/45 bg-[#240A13]/95 px-3.5 py-2 text-xs font-medium text-[#E5CC91] shadow-xl backdrop-blur-sm"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#C9A45C]" />
      <span>Offline Mode — Showing cached pages</span>
    </div>
  );
}
