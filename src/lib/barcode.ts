/** Code 39: a barcode that ordinary store scanners read. Each character is 9 bars and spaces, 3 of them wide. */
const CODE39: Record<string, string> = {
  "0": "nnnwwnwnn", "1": "wnnwnnnnw", "2": "nnwwnnnnw", "3": "wnwwnnnnn", "4": "nnnwwnnnw",
  "5": "wnnwwnnnn", "6": "nnwwwnnnn", "7": "nnnwnnwnw", "8": "wnnwnnwnn", "9": "nnwwnnwnn",
  "*": "nwnnwnwnn",
};

/** Returns the black bars for a string of digits, as [x, width] pairs, plus the total width. */
export function code39(digits: string) {
  const bars: [number, number][] = [];
  let x = 0;
  for (const char of `*${digits}*`) {
    const pattern = CODE39[char];
    if (!pattern) throw new Error(`Unsupported barcode character: ${char}`);
    [...pattern].forEach((p, i) => {
      const width = p === "w" ? 3 : 1;
      if (i % 2 === 0) bars.push([x, width]);
      x += width;
    });
    x += 1; // gap between characters
  }
  return { bars, width: x - 1 };
}
