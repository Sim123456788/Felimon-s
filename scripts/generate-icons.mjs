// Renders the PNG app icons from the supplied brand mark (the SVG is used unaltered).
import sharp from "sharp";

const mark = "public/brand/felimons-mark.svg";
await sharp(mark, { density: 300 }).resize(512, 512).png().toFile("public/brand/favicon-512.png");
await sharp(mark, { density: 300 }).resize(180, 180).png().toFile("src/app/apple-icon.png");
console.log("icons written");
