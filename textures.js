// Board textures drawn as SVG overlays (no image files). Applied over the squares, under the pieces.
const enc = s => 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) + '")';
const X = 'xmlns="http://www.w3.org/2000/svg"';
function noise(freq, oct, seed, alpha, ink = '#000') {
  return `<svg ${X} viewBox="0 0 400 400" preserveAspectRatio="none"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${alpha}"/></filter><rect width="400" height="400" fill="${ink}" filter="url(#f)"/></svg>`;
}
const TEX = {
  none: () => ({ bg: 'none', size: 'auto' }),
  wood: (seed = 4) => ({ bg: enc(noise('0.008 0.18', 3, seed, '-1.4 1.1')), size: '100% 100%' }),
  marble: (seed = 9) => ({ bg: enc(noise('0.018', 5, seed, '-2.2 1.35')), size: '100% 100%' }),
  stone: () => ({ bg: enc(noise('0.045', 4, 3, '-1.6 1.0')), size: '100% 100%' }),
  felt: () => ({ bg: enc(noise('0.7', 2, 3, '-.9 .65')), size: '100% 100%' }),
  paper: () => ({ bg: enc(noise('0.5', 2, 6, '-.9 .62')), size: '100% 100%' }),
  leather: () => ({ bg: enc(noise('0.13', 2, 8, '-.9 .65')), size: '100% 100%' }),
  grass: () => ({ bg: enc(`<svg ${X} viewBox="0 0 400 400" preserveAspectRatio="none"><filter id="f"><feTurbulence type="turbulence" baseFrequency="0.45 0.04" numOctaves="2" seed="2"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 .8"/></filter><rect width="400" height="400" filter="url(#f)"/></svg>`), size: '100% 100%' }),
  bubbly: () => ({ bg: enc(`<svg ${X} width="20" height="20"><circle cx="5" cy="6" r="4" fill="#fff" fill-opacity=".38"/><circle cx="15" cy="15" r="3" fill="#fff" fill-opacity=".3"/><circle cx="14" cy="4" r="1.6" fill="#fff" fill-opacity=".55"/><circle cx="4" cy="16" r="1.2" fill="#fff" fill-opacity=".5"/></svg>`), size: '6.25% 6.25%' }),
  dots: () => ({ bg: enc(`<svg ${X} width="12" height="12"><circle cx="6" cy="6" r="2.4" fill="#fff" fill-opacity=".38"/></svg>`), size: '4.17% 4.17%' }),
  hearts: () => ({ bg: enc(`<svg ${X} width="25" height="25"><path d="M12.5 18 C4 12 6 5 10.5 6.5 Q12.5 7.5 12.5 9.5 Q12.5 7.5 14.5 6.5 C19 5 21 12 12.5 18Z" fill="#fff" fill-opacity=".34"/></svg>`), size: '12.5% 12.5%' }),
  stripes: () => ({ bg: 'repeating-linear-gradient(45deg, rgba(255,255,255,.28) 0 4px, transparent 4px 9px)', size: 'auto' }),
  waves: () => ({ bg: enc(`<svg ${X} width="25" height="12"><path d="M0 8 Q6 2 12.5 8 T25 8" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="2"/></svg>`), size: '6.25% 3%' }),
  stars: () => ({ bg: enc(`<svg ${X} width="50" height="50"><circle cx="8" cy="12" r="1.2" fill="#fff"/><circle cx="33" cy="6" r=".8" fill="#fff"/><circle cx="40" cy="35" r="1.4" fill="#fff"/><circle cx="18" cy="40" r=".7" fill="#fff"/><circle cx="26" cy="24" r=".9" fill="#fff" fill-opacity=".7"/></svg>`), size: '25% 25%' }),
  glass: () => ({ bg: 'linear-gradient(135deg, rgba(255,255,255,.45), rgba(255,255,255,.05) 45%, rgba(0,0,0,.15))', size: '12.5% 12.5%' }),
  neon: (glow = '#ff4fd8') => { let r = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) r += `<rect x="${x * 25 + 2.5}" y="${y * 25 + 2.5}" width="20" height="20" rx="3" fill="none" stroke="${glow}" stroke-width="1.6"/>`; return { bg: enc(`<svg ${X} viewBox="0 0 200 200" preserveAspectRatio="none"><filter id="g"><feGaussianBlur stdDeviation="1.2"/></filter><g filter="url(#g)">${r}</g>${r}</svg>`), size: '100% 100%' }; },
};
export const TEXTURE_NAMES = { none: 'Solid', wood: 'Wood', marble: 'Marble', stone: 'Stone', felt: 'Felt', leather: 'Leather', paper: 'Paper', grass: 'Grass', bubbly: 'Bubbly', dots: 'Dots', hearts: 'Hearts', stripes: 'Stripes', waves: 'Waves', stars: 'Stars', glass: 'Glass', neon: 'Neon' };
export function texture(name, arg) { return (TEX[name] || TEX.none)(arg); }
