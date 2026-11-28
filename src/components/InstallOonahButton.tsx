import { useBranding } from "@/components/BrandingProvider";
import { brandingValue } from "@/lib/branding";
import { useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { InstallOonahModal } from "@/components/InstallOonahModal";
import { usePwaInstall, trackInstallEvent } from "@/hooks/use-pwa-install";

type Props = {
  className?: string;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "secondary" | "outline" | "ghost";
  label?: string;
  /** When true, hides the button once the app is already installed. */
  hideWhenInstalled?: boolean;
};

export function InstallOonahButton({
  className,
  size = "default",
  variant = "default",
  label,
  hideWhenInstalled = true,
}: Props) {
  const { branding } = useBranding();
  const appName = brandingValue(branding, "app_name");
  const [open, setOpen] = useState(false);
  const { isInstalled } = usePwaInstall();

  if (hideWhenInstalled && isInstalled) return null;

  return (
    <>
      <Button
        size={size}
        variant={variant}
        className={cn("rounded-xl gap-2", className)}
        onClick={() => {
          trackInstallEvent("install_button_click", { source: "button" });
          setOpen(true);
        }}
      >
        <Download className="h-4 w-4" />
        {label ?? `Install ${appName}`}
      </Button>
      <InstallOonahModal open={open} onOpenChange={setOpen} />
    </>
  );
}
