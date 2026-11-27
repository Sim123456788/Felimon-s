import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Felimon’s Footwear: Step Into Your Best Pair.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/brand/felimons-logo-reversed.svg"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0b0b0c", color: "#f6f3ec" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" src={`data:image/svg+xml;base64,${logo}`} width={900} height={250} />
        <div style={{ display: "flex", marginTop: 40, fontSize: 44, color: "#c9a24b" }}>Step Into Your Best Pair.</div>
      </div>
    ),
    size,
  );
}
