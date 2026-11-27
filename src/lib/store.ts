"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { toCartLine } from "./product";
import type { CartLine, Product, User, Variant } from "./types";

interface State {
  cart: CartLine[];
  wishlist: string[];
  recent: string[];
  code: string;
  // Not persisted. The account lives on the server behind an httpOnly session cookie.
  user: User | null;
  authChecked: boolean;
  hydrated: boolean;
  cartOpen: boolean;
  searchOpen: boolean;
  toast: { id: number; message: string } | null;

  addToCart: (p: Product, v: Variant, size: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  removeLine: (id: string) => void;
  removeLines: (ids: string[]) => void;
  toggleWishlist: (handle: string, name: string) => void;
  viewed: (handle: string) => void;
  refreshUser: () => Promise<void>;
  setUser: (user: User | null) => void;
  setCode: (code: string) => void;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  notify: (message: string) => void;
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      recent: [],
      code: "",
      user: null,
      authChecked: false,
      hydrated: false,
      cartOpen: false,
      searchOpen: false,
      toast: null,

      addToCart: (p, v, size, qty = 1) => {
        const id = `${p.handle}|${v.color}|${size}`;
        const existing = get().cart.find((l) => l.id === id);
        const line = toCartLine(p, v, size, (existing?.qty ?? 0) + qty);
        if (!line) return;
        if (existing && existing.qty >= line.max) get().notify(`You already have all ${line.max} available in your bag.`);
        set((s) => ({
          cart: existing ? s.cart.map((l) => (l.id === id ? line : l)) : [...s.cart, line],
          cartOpen: true,
          searchOpen: false,
        }));
      },
      setQty: (id, qty) => set((s) => ({ cart: s.cart.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(l.max, qty)) } : l)) })),
      removeLine: (id) => set((s) => ({ cart: s.cart.filter((l) => l.id !== id) })),
      removeLines: (ids) => set((s) => ({ cart: s.cart.filter((l) => !ids.includes(l.id)), code: "" })),
      toggleWishlist: (handle, name) => {
        const has = get().wishlist.includes(handle);
        set((s) => ({ wishlist: has ? s.wishlist.filter((h) => h !== handle) : [handle, ...s.wishlist] }));
        get().notify(has ? `Removed ${name} from your wishlist.` : `Saved ${name} to your wishlist.`);
      },
      viewed: (handle) => set((s) => ({ recent: [handle, ...s.recent.filter((h) => h !== handle)].slice(0, 8) })),
      refreshUser: async () => {
        try {
          const res = await fetch("/api/auth/me", { cache: "no-store" });
          const data = res.ok ? await res.json() : { user: null };
          set({ user: data.user, authChecked: true });
        } catch {
          set({ authChecked: true });
        }
      },
      setUser: (user) => set({ user, authChecked: true }),
      setCode: (code) => set({ code }),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      notify: (message) => set({ toast: { id: Date.now(), message } }),
    }),
    {
      name: "felimons-store",
      version: 2,
      // Version 1 kept a mock account and orders in the browser; those now live on the server.
      migrate: (old) => {
        const s = (old ?? {}) as Partial<State>;
        return { cart: s.cart ?? [], wishlist: s.wishlist ?? [], recent: s.recent ?? [], code: s.code ?? "" } as State;
      },
      // Rehydrated after mount so server and client markup match.
      skipHydration: true,
      partialize: (s) => ({ cart: s.cart, wishlist: s.wishlist, recent: s.recent, code: s.code }),
    },
  ),
);

/** POSTs JSON to an API route and returns the parsed body, throwing the server's message on failure. */
export async function api<T = Record<string, unknown>>(url: string, body?: unknown, method = "POST"): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? "Something went wrong. Please try again."), { field: data.field as string | undefined });
  return data as T;
}
