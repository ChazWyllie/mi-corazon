// Writes compressed WebP copies of every photo in photos/ to public/photos/:
//   <name>.webp     1080 px wide, for full-screen cards
//   <name>-sm.webp  512 px wide, for picture frames in the 3D garden
// Originals stay untouched. Skips copies that are already up to date.
//
//   npm run photos
//
// Runs automatically before `npm run dev` and `npm run build`.
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'photos';
const OUT = 'public/photos';
const SIZES = [
  { suffix: '', width: 1080, quality: 80 }, // about 360 CSS px at 3x
  { suffix: '-sm', width: 512, quality: 78 }, // a 3D frame never fills the screen
];

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp|heic|heif)$/i.test(f));

let made = 0;
let inBytes = 0;
let outBytes = 0;
for (const file of files) {
  const src = path.join(SRC, file);
  const srcStat = await stat(src);
  inBytes += srcStat.size;
  for (const size of SIZES) {
    const out = path.join(OUT, file.replace(/\.[^.]+$/, '') + size.suffix + '.webp');
    const outStat = await stat(out).catch(() => null);
    if (!outStat || outStat.mtimeMs < srcStat.mtimeMs) {
      await sharp(src)
        .rotate() // apply EXIF orientation, then metadata is dropped
        .resize({ width: size.width, withoutEnlargement: true })
        .webp({ quality: size.quality })
        .toFile(out);
      made++;
    }
    if (size.suffix === '') outBytes += (await stat(out)).size;
  }
}

const mb = (n) => (n / 1024 / 1024).toFixed(1) + ' MB';
console.log(`photos: ${files.length} files, ${made} rebuilt, ${mb(inBytes)} -> ${mb(outBytes)}`);
