"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { priceCart } from "@/lib/pricing";
import { siteConfig } from "@/lib/siteConfig";
import { useStore } from "@/lib/store";
import { CartLines, ShippingProgress, Summary } from "./CartLines";
import { Dialog } from "./Dialog";

export function CartDrawer() {
  const open = useStore((s) => s.cartOpen);
  const cart = useStore((s) => s.cart);
  const user = useStore((s) => s.user);
  const code = useStore((s) => s.code);
  const setOpen = useStore((s) => s.setCartOpen);
  const close = () => setOpen(false);
  const totals = priceCart(cart, { member: Boolean(user), code });

  return (
    <Dialog open={open} onClose={close} label="Felimon’s Bag" className="drawer">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-4 py-2">
          <h2 className="display text-lg">Felimon’s Bag ({cart.reduce((n, l) => n + l.qty, 0)})</h2>
          <button type="button" className="icon-btn" aria-label="Close bag" onClick={close}><X /></button>
        </div>
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p>Your bag is currently empty.</p>
            <Link href="/collections/all" onClick={close} className="btn btn-primary">Start shopping</Link>
            <p className="flex gap-6 text-sm">
              <Link href="/collections/retro-classics" onClick={close} className="gold-rule py-3">Retro Classics</Link>
              <Link href="/brands" onClick={close} className="gold-rule py-3">Brands</Link>
            </p>
          </div>
        ) : (
          <>
            <div className="border-b border-line px-4 py-3"><ShippingProgress totals={totals} /></div>
            <div className="flex-1 overflow-y-auto px-4"><CartLines /></div>
            <div className="space-y-3 border-t border-line bg-white p-4">
              <Summary totals={totals} />
              {!user && (
                <p className="text-xs text-stone">
                  <Link href="/account" onClick={close} className="underline">Sign in</Link> to get {siteConfig.memberDiscount * 100}% off full-priced items.
                </p>
              )}
              <Link href="/checkout" onClick={close} className="btn btn-primary w-full">Checkout</Link>
              <Link href="/cart" onClick={close} className="btn btn-secondary w-full">View Bag</Link>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
