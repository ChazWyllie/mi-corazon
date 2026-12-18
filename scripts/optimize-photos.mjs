// Writes a compressed WebP copy of every photo in photos/ to public/photos/.
// Originals stay untouched. Skips files whose copy is already up to date.
//
//   npm run photos
//
// Runs automatically before `npm run dev` and `npm run build`.
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'photos';
const OUT = 'public/photos';
const MAX_WIDTH = 1080; // about 360 CSS px at 3x, wider than any photo frame
const QUALITY = 80;

await mkdir(OUT, { recursive: true });
const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp|heic|heif)$/i.test(f));

let made = 0;
let inBytes = 0;
let outBytes = 0;
for (const file of files) {
  const src = path.join(SRC, file);
  const out = path.join(OUT, file.replace(/\.[^.]+$/, '') + '.webp');
  const srcStat = await stat(src);
  const outStat = await stat(out).catch(() => null);
  if (!outStat || outStat.mtimeMs < srcStat.mtimeMs) {
    await sharp(src)
      .rotate() // apply EXIF orientation, then metadata is dropped
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(out);
    made++;
  }
  inBytes += srcStat.size;
  outBytes += (await stat(out)).size;
}

const mb = (n) => (n / 1024 / 1024).toFixed(1) + ' MB';
console.log(`photos: ${files.length} files, ${made} rebuilt, ${mb(inBytes)} -> ${mb(outBytes)}`);
