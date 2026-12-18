// Photos live as originals in photos/ at the repo root. The build writes a
// compressed WebP copy of each one to public/photos/<name>.webp, plus a small
// <name>-sm.webp (scripts/optimize-photos.mjs). Data files refer to the
// original file name; this turns it into the URL of a compressed copy.
export function photoUrl(fileName, size = 'full') {
  const stem = fileName.replace(/\.[^.]+$/, '');
  const suffix = size === 'sm' ? '-sm' : '';
  return `${import.meta.env.BASE_URL}photos/${stem}${suffix}.webp`;
}

// Warm the browser cache so photos appear instantly when a scene opens.
export function preloadPhotos(fileNames) {
  for (const name of fileNames) {
    const img = new Image();
    img.decoding = 'async';
    img.src = photoUrl(name);
  }
}
