import { useEffect, useState } from "react";
import { X, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { InstallOonahModal } from "@/components/InstallOonahModal";
import { usePwaInstall, trackInstallEvent } from "@/hooks/use-pwa-install";

const DISMISS_KEY = "oonah:install-banner-dismissed-at";
const DISMISS_DAYS = 7;

function wasRecentlyDismissed() {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export function InstallHeroBanner() {
  const { isInstalled } = usePwaInstall();
  const [modalOpen, setModalOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDismissed(wasRecentlyDismissed());
  }, []);

  if (!mounted || isInstalled || dismissed) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    trackInstallEvent("install_modal_dismissed", { source: "hero_banner" });
    setDismissed(true);
  };

  const openLearnMore = () => {
    trackInstallEvent("install_button_click", { source: "hero_learn_more" });
    setModalOpen(true);
  };

  const openInstall = () => {
    trackInstallEvent("install_button_click", { source: "hero_primary" });
    setModalOpen(true);
  };

  return (
    <>
      <section
        aria-label="Install CIVIQUE"
        className="relative mx-auto w-full"
      >
        <div className="relative border-y border-border py-5 pr-10">

          <Button
            size="icon"
            variant="ghost"
            type="button"
            onClick={dismiss}
            aria-label="Dismiss install banner"
            className="absolute top-3 right-0 h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>

          <div className="relative flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-foreground">
                Your community, close by.
              </h2>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                CIVIQUE on your home screen.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={openInstall}
                  className="h-9 px-3 gap-2"
                >
                  <Download className="h-4 w-4" />
                  Install CIVIQUE
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={openLearnMore}
                  className="h-9 px-3"
                >
                  Learn More
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <InstallOonahModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}
