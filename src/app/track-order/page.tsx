import type { Metadata } from "next";
import { Suspense } from "react";
import { Page as ContentPage } from "@/components/Page";
import { TrackOrder } from "@/components/OrderViews";

export const metadata: Metadata = { title: "Track Your Order", description: "Check the status of your Felimon’s order with your order number and email." };

export default function Page() {
  return (
    <ContentPage title="Track Your Order" intro="Enter your order number and the email you used at checkout." narrow>
      <Suspense><TrackOrder /></Suspense>
    </ContentPage>
  );
}
