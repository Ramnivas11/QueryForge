import React, { useState } from 'react';
import { Download, X, Share, PlusSquare, Check } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AnvilSparkIcon, useModalAccessibility } from './ForgeUI';

interface PWAInstallButtonProps {
  isDark?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [installedSuccess, setInstalledSuccess] = useState(false);

  const modalRef = useModalAccessibility(showGuide, () => setShowGuide(false));

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setInstalledSuccess(true);
        setTimeout(() => setInstalledSuccess(false), 3000);
      }
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={isInstallable ? 'Install QueryForge app' : 'Install QueryForge PWA'}
        title={isInstallable ? 'Install QueryForge desktop or mobile app' : 'Install QueryForge PWA'}
        className={`min-h-[44px] min-w-[44px] lg:min-h-[28px] lg:min-w-0 h-9 lg:h-7 px-2.5 lg:px-2 flex items-center justify-center gap-1.5 text-xs font-mono border transition-colors cursor-pointer ${
          installedSuccess
            ? 'bg-olive-500/15 text-olive-500 border-olive-500/40'
            : 'text-ide-secondary hover:text-ide-primary bg-ide-editor border-ide-hairline hover:border-flame-500/50'
        }`}
      >
        {installedSuccess ? (
          <>
            <Check className="w-3.5 h-3.5 text-olive-500" />
            <span className="hidden xl:inline">Installed</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5 text-flame-500" />
            <span className="hidden xl:inline">Install</span>
          </>
        )}
      </button>

      {/* Guide Modal for iOS Safari or manual install guidance */}
      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install QueryForge"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75"
          onClick={() => setShowGuide(false)}
        >
          <div
            ref={modalRef}
            data-lenis-prevent
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto stamp bg-ide-editor text-ide-primary p-5 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 ledger-rule">
              <div className="flex items-center gap-2">
                <AnvilSparkIcon className="w-5 h-5" />
                <h3 className="text-sm font-display font-bold tracking-tight">
                  Install QueryForge
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="min-h-[44px] min-w-[44px] sm:min-h-[32px] sm:min-w-[32px] flex items-center justify-center p-1 text-ide-muted hover:text-ide-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs text-ide-secondary">
              {isIOS ? (
                <>
                  <p className="font-medium text-ide-primary">
                    To install QueryForge on your iPhone or iPad:
                  </p>
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-start gap-2.5">
                      <div className="w-6 h-6 bg-ide-surface border border-ide-hairline flex items-center justify-center text-flame-500 shrink-0">
                        <Share className="w-3.5 h-3.5" />
                      </div>
                      <span className="leading-relaxed">
                        1. Tap the <strong className="text-ide-primary">Share</strong> icon in the Safari navigation bar at the bottom.
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="w-6 h-6 bg-ide-surface border border-ide-hairline flex items-center justify-center text-flame-500 shrink-0">
                        <PlusSquare className="w-3.5 h-3.5" />
                      </div>
                      <span className="leading-relaxed">
                        2. Scroll down and tap <strong className="text-ide-primary">Add to Home Screen</strong>.
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="leading-relaxed">
                    QueryForge is a Progressive Web App that runs entirely offline with local WebAssembly SQLite.
                  </p>
                  <p className="leading-relaxed">
                    To install on Chrome or Edge desktop, click the <strong className="text-ide-primary">Install icon (⊕ or ↓)</strong> in your browser address bar, or open the browser menu (⋮) and select <strong className="text-ide-primary">Install QueryForge</strong>.
                  </p>
                </>
              )}

              <div className="p-2.5 border border-ide-hairline bg-ide-surface text-[11px] font-mono text-ide-primary">
                ✓ Offline practice ready: SQLite WASM &amp; all questions precached.
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] sm:min-h-[36px] text-xs font-mono btn-forge-primary cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
