// Every look in this folder, loaded on demand so only the two in use are
// downloaded. CHOSEN is what the garden shows; adding ?her=<id>&him=<id> to
// the URL tries others (the id is the file name without .js).
import { loadModel } from '../people.js';

const files = import.meta.glob(['./her-*.js', './him-*.js']);

export const CHOSEN = { her: 'her-real-copper', him: 'him-real-curls' };
// Shown if a realistic model fails to download.
export const FALLBACK = { her: 'her-nye-copper', him: 'him-nye-black' };

export const VARIANT_IDS = Object.keys(files).map((p) => p.slice(2, -3)).sort();

export async function loadVariant(id) {
  const load = files[`./${id}.js`];
  if (!load) throw new Error(`no look named ${id}`);
  const mod = await load();
  const look = { id, ...mod.default };
  // Realistic looks point at a rigged model; fetch it with the look.
  if (look.model) {
    look.gltf = await loadModel(look.model);
  }
  return look;
}

// The ids asked for in the URL, if they exist, else the chosen ones.
export function pickedIds(search = location.search) {
  const q = new URLSearchParams(search);
  const ok = (who) => {
    const id = q.get(who);
    return id && VARIANT_IDS.includes(id) && id.startsWith(who + '-') ? id : CHOSEN[who];
  };
  return { her: ok('her'), him: ok('him') };
}
