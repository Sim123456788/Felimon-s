import type { Metadata } from "next";
import { Page, Prose } from "@/components/Page";
import { SizeFinder } from "@/components/SizeChart";

export const metadata: Metadata = { title: "Size Chart", description: "Find your shoe size with the Size Finder and EU, US, UK and CM conversions." };

export default function SizeChartPage() {
  return (
    <Page title="Size Chart" intro="Measure your longer foot from heel to toe, then drag the slider." narrow>
      <SizeFinder />
      <Prose sections={[["How to measure", ["Stand on a sheet of paper in your usual socks", "Mark the back of your heel and the tip of your longest toe", "Measure the distance in centimeters", "Between sizes? Choose the larger one for running shoes"]]]} />
    </Page>
  );
}
