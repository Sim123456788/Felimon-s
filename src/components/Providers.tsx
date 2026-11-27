"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";

/** Restores saved state, closes overlays on navigation and shows toasts. */
export function Providers() {
  const pathname = usePathname();
  const toast = useStore((s) => s.toast);

  useEffect(() => {
    Promise.resolve(useStore.persist.rehydrate()).then(() => useStore.setState({ hydrated: true }));
    useStore.getState().refreshUser();
    // Keep multiple tabs in step.
    const sync = (e: StorageEvent) => e.key === "felimons-store" && void useStore.persist.rehydrate();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    useStore.setState({ cartOpen: false, searchOpen: false });
  }, [pathname]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => useStore.setState({ toast: null }), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-8">
      {toast && (
        <p key={toast.id} className="border-l-4 border-gold bg-ink px-5 py-3 text-sm text-paper shadow-lg">
          {toast.message}
        </p>
      )}
    </div>
  );
}
