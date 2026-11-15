import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const icons = [
  ["public/icon.svg", 192, "public/icons/icon-192.png"],
  ["public/icon.svg", 512, "public/icons/icon-512.png"],
  ["public/icon-maskable.svg", 512, "public/icons/icon-maskable-512.png"],
  ["public/icon.svg", 180, "public/icons/apple-touch-icon.png"],
];

await mkdir("public/icons", { recursive: true });

await Promise.all(
  icons.map(([source, size, destination]) =>
    sharp(source).resize(size, size).png({ compressionLevel: 9 }).toFile(destination),
  ),
);

console.log("Generated TripSplit app icons.");
