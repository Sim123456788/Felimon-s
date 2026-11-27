import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/Page";
import { RewardsCard } from "@/components/RewardsCard";
import { siteConfig } from "@/lib/siteConfig";

export const metadata: Metadata = { title: "Felimon’s Rewards", description: "Members save on full-priced items and earn points on every order." };

export default function RewardsPage() {
  const perks = [
    [`${siteConfig.memberDiscount * 100}% off`, "Select full-priced items, applied at checkout."],
    ["1 point", "For every ₱100 you spend."],
    ["500 points", "Unlocks your next member reward."],
  ];
  return (
    <Page title="Felimon’s Rewards" intro="Free to join. Sign in and your member price appears in your bag.">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <RewardsCard />
        <ul className="grid gap-3">
          {perks.map(([big, text]) => <li key={big} className="flex flex-col justify-center bg-ink p-5 text-paper md:flex-row md:items-center md:justify-between md:gap-4"><p className="display text-3xl text-gold">{big}</p><p className="mt-1 text-sm md:mt-0 md:max-w-[14rem] md:text-right">{text}</p></li>)}
        </ul>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/account?tab=register" className="btn btn-accent">Join free</Link>
        <Link href="/account" className="btn btn-secondary">Login</Link>
      </div>
      <p className="mt-4 text-xs text-stone">Discounts do not stack and exclude sale items and gift cards.</p>
    </Page>
  );
}
