/** Cart maths. Discounts never stack: each line gets the single best offer it qualifies for. */
import { siteConfig } from "./siteConfig";
import type { CartLine } from "./types";

export interface Offers {
  member: boolean;
  code?: string;
  /** Used to expire the slide promo; defaults to now. */
  now?: Date;
}

export function priceCart(lines: CartLine[], { member, code, now = new Date() }: Offers, deliveryId = "standard") {
  const { memberDiscount, welcomeCode, welcomeDiscount, slidePromo, freeShippingThreshold, delivery } = siteConfig;
  const slidePairs = lines.filter((l) => l.category === "slides-sandals").reduce((n, l) => n + l.qty, 0);
  const slideDeal = slidePairs >= slidePromo.minPairs && now <= new Date(slidePromo.ends);

  let subtotal = 0;
  const discounts = new Map<string, number>();
  for (const l of lines) {
    const amount = l.price * l.qty;
    subtotal += amount;
    if (l.department === "gift-cards") continue;
    const offers: [string, number][] = [];
    if (slideDeal && l.category === "slides-sandals") offers.push(["Slide deal (20% off)", slidePromo.discount]);
    // Member and welcome offers apply to full-priced items only.
    if (!l.compareAt) {
      if (member) offers.push(["Member discount", memberDiscount]);
      if (code === welcomeCode) offers.push([`Code ${welcomeCode}`, welcomeDiscount]);
    }
    const best = offers.sort((a, b) => b[1] - a[1])[0];
    if (best) discounts.set(best[0], (discounts.get(best[0]) ?? 0) + Math.round(amount * best[1]));
  }

  const discount = [...discounts.values()].reduce((a, b) => a + b, 0);
  const merchandise = subtotal - discount;
  const shippable = lines.filter((l) => l.department !== "gift-cards");
  const shippableValue = merchandise - lines.filter((l) => l.department === "gift-cards").reduce((n, l) => n + l.price * l.qty, 0);
  const method = delivery.find((d) => d.id === deliveryId) ?? delivery[0];
  const freeShipping = shippableValue >= freeShippingThreshold;
  const shipping = !shippable.length || (method.freeEligible && freeShipping) ? 0 : method.fee;

  return {
    subtotal,
    discountLines: [...discounts.entries()],
    discount,
    shipping,
    total: merchandise + shipping,
    freeShipping,
    remainingForFreeShipping: Math.max(0, freeShippingThreshold - shippableValue),
    shippingProgress: Math.min(1, shippableValue / freeShippingThreshold),
    needsShipping: shippable.length > 0,
  };
}

export const memberPrice = (price: number) => Math.round(price * (1 - siteConfig.memberDiscount));
