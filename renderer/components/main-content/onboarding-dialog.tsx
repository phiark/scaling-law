import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import SelectTheme from "@/components/sidebar/settings-tab/select-theme";
import LanguageSwitcher from "../sidebar/settings-tab/language-switcher";

export function OnboardingDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("showOnboarding");
    setOpen(stored === null ? true : JSON.parse(stored));
  }, []);

  const finish = () => {
    setOpen(false);
    localStorage.setItem("showOnboarding", JSON.stringify(false));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex max-w-2xl flex-col gap-6">
        <DialogHeader>
          <DialogTitle className="text-3xl">Welcome to Scaling Law</DialogTitle>
          <DialogDescription className="text-base text-base-content/70">
            Enhance images through local model pipelines on your Mac. Scaling
            Law does not use accounts, telemetry, cloud processing, or startup
            network requests.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 rounded-sm bg-primary p-6 md:grid-cols-2">
          <LanguageSwitcher hideLabel />
          <SelectTheme hideLabel />
        </div>
        <div className="rounded-btn border border-base-content/10 p-4 text-sm">
          The bundled NCNN adapter is ready now. Future adapters may use a
          signed managed runtime, an external CLI, or a loopback-only local
          service. Downloads always require an explicit action.
        </div>
        <DialogFooter>
          <button onClick={finish} className="btn btn-secondary">
            Get started
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
