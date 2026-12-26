import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const buttonClasses = compact
    ? `inline-flex items-center justify-center min-h-[38px] min-w-[38px] px-2.5 gap-1.5 rounded-xl bg-black/25 hover:bg-black/40 border border-white/20 backdrop-blur-md text-white text-xs font-semibold active:scale-[0.96] transition whitespace-nowrap shrink-0 cursor-pointer ${className}`
    : `inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 py-2 rounded-xl bg-white/12 border border-white/25 backdrop-blur-md text-teal-50 text-xs sm:text-sm font-semibold hover:bg-white/20 active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer ${className}`;

  if (isInstallable) {
    return (
      <button
        onClick={install}
        aria-label="Add to Home Screen"
        title="Add to Home Screen"
        className={`${buttonClasses} ${isInstallable ? 'border-cyan-300/45 text-cyan-100' : ''}`}
      >
        <Download className="w-4 h-4" />
        <span className={compact ? 'hidden sm:inline' : ''}>Add to Home</span>
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowIOSGuide(true)}
        aria-label={isIOS ? 'Bookmark to Home Screen' : 'Add to Home Screen'}
        title={isIOS ? 'Bookmark to Home Screen' : 'Add to Home Screen'}
        className={buttonClasses}
      >
        {isIOS ? <Share className="w-4 h-4" /> : <Download className="w-4 h-4" />}
        <span className={compact ? 'hidden sm:inline' : ''}>
          {isIOS ? 'Bookmark' : 'Install'}
        </span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-xs rounded-2xl bg-[#093842] border border-cyan-400/25 p-5 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-lg font-bold">Play from Home Screen</h3>
              <button
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close"
                className="min-h-[36px] min-w-[36px] -mt-1.5 -mr-1.5 flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="mt-3 space-y-2 text-xs sm:text-sm text-teal-100 leading-relaxed list-decimal list-inside">
                <li>Tap the <strong>Share</strong> button in Safari&apos;s toolbar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch full-screen anytime, even offline.</li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-xs sm:text-sm text-teal-100 leading-relaxed list-decimal list-inside">
                <li>Open your browser menu (three dots or share icon).</li>
                <li>Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                <li>Enjoy full-screen offline play on mobile or desktop.</li>
              </ol>
            )}
            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[42px] rounded-xl bg-cyan-400 text-[#052930] font-bold text-sm hover:bg-cyan-300 transition cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
