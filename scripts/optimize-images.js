#!/usr/bin/env node

const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const assetsDir = path.join(__dirname, "../assets/images");
const imagesToOptimize = [
  "icon.png",
  "splash-icon.png",
  "favicon.png",
  "android-icon-foreground.png",
];

async function optimizeImages() {
  for (const image of imagesToOptimize) {
    const filePath = path.join(assetsDir, image);
    if (!fs.existsSync(filePath)) continue;

    try {
      const stats = fs.statSync(filePath);
      const sizeBefore = stats.size / 1024;

      // Resize and compress
      await sharp(filePath)
        .resize(1024, 1024, {
          fit: "contain",
          background: { r: 255, g: 255, b: 255, alpha: 0 },
        })
        .png({ quality: 80, compressionLevel: 9 })
        .toFile(filePath + ".tmp");

      // Replace original
      fs.renameSync(filePath + ".tmp", filePath);

      const statsAfter = fs.statSync(filePath);
      const sizeAfter = statsAfter.size / 1024;

      console.log(
        `✓ ${image}: ${sizeBefore.toFixed(1)}KB → ${sizeAfter.toFixed(1)}KB`
      );
    } catch (error) {
      console.error(`✗ Failed to optimize ${image}:`, error.message);
    }
  }

  console.log("\nImage optimization complete!");
}

optimizeImages();
