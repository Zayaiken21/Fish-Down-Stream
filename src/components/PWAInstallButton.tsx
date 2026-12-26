import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-300/40 text-cyan-100 text-sm font-semibold hover:bg-cyan-500/30 active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer ${className}`}
      >
        <Download className="w-4 h-4" />
        Add to Home
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowIOSGuide(true)}
        className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-teal-50 text-sm font-semibold hover:bg-white/15 active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer ${className}`}
      >
        {isIOS ? <Share className="w-4 h-4" /> : <Download className="w-4 h-4" />}
        {isIOS ? 'Bookmark Home' : 'Add to Home'}
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#093842] border border-cyan-400/25 p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-display text-xl font-bold">Play from Your Home Screen</h3>
              <button
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] -mt-2 -mr-2 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-teal-100 leading-relaxed list-decimal list-inside">
                <li>Tap the <strong>Share</strong> button in Safari&apos;s toolbar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch full-screen anytime, even offline.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-teal-100 leading-relaxed list-decimal list-inside">
                <li>Open your browser menu (three dots or share icon).</li>
                <li>Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                <li>Enjoy full-screen offline play on mobile or desktop.</li>
              </ol>
            )}
            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-cyan-400 text-[#052930] font-bold text-sm hover:bg-cyan-300 transition cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
