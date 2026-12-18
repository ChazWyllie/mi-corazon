// Textures drawn at runtime on a canvas, so the garden needs no image files
// besides the photos.
import * as THREE from 'three';

let glow;

// Soft round light: lantern halos, light pools on the path, fireflies, moon.
export function glowTexture() {
  if (glow) return glow;
  const size = 128;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  glow = new THREE.CanvasTexture(c);
  glow.colorSpace = THREE.SRGBColorSpace;
  return glow;
}

// Wooden sign with two lines of text. Redraws once the web fonts are ready.
export function signTexture(title, subtitle) {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const draw = () => {
    const g = c.getContext('2d');
    const wood = g.createLinearGradient(0, 0, 0, h);
    wood.addColorStop(0, '#6b4a33');
    wood.addColorStop(1, '#4a3122');
    g.fillStyle = wood;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(232,201,160,0.55)';
    g.lineWidth = 4;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#F4E8D8';
    g.font = '64px "Pinyon Script", cursive';
    g.fillText(subtitle, w / 2, h * 0.42);
    g.fillStyle = '#E8C9A0';
    g.font = 'italic 34px "Cormorant Garamond", serif';
    g.fillText(title.toUpperCase().split('').join(' '), w / 2, h * 0.74);
    tex.needsUpdate = true;
  };
  draw();
  if (document.fonts?.load) {
    Promise.all([
      document.fonts.load('64px "Pinyon Script"'),
      document.fonts.load('italic 34px "Cormorant Garamond"'),
    ]).then(draw, () => {});
  }
  return tex;
}
