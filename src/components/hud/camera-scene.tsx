import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { SvgXml } from 'react-native-svg';

// YER TUTUCU: gerçek kamera önizlemesi BasketVision native modülünden gelecek (docs/02 §3.2).
// Figma'daki "Scene (camera)" ile aynı üretim kodu: gece sahası + saha çizgileri.

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function sceneXml(W: number, H: number, hz: number, hx: number, hy: number) {
  const r = rng(11);
  let o = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070F"/><stop offset="1" stop-color="#16203A"/></linearGradient>
<linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E2C30"/><stop offset="1" stop-color="#141417"/></linearGradient>
<radialGradient id="fl" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFF4D6" stop-opacity="0.55"/><stop offset="0.25" stop-color="#FFD9A0" stop-opacity="0.18"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient>
<radialGradient id="pool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFB86B" stop-opacity="0.22"/><stop offset="1" stop-color="#FFB86B" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.6"/></radialGradient></defs>
<rect width="${W}" height="${hz}" fill="url(#sky)"/>`;
  let x = 0;
  while (x < W) {
    const bw = 18 + r() * 40;
    const bh = 20 + r() * 70;
    o += `<rect x="${x.toFixed(1)}" y="${(hz - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="#0B1122"/>`;
    for (let i = 0; i < 3; i++)
      if (r() > 0.5)
        o += `<rect x="${(x + 4 + r() * (bw - 8)).toFixed(1)}" y="${(hz - bh + 6 + r() * (bh - 12)).toFixed(1)}" width="2.5" height="3" fill="#FFC979" fill-opacity="${(0.3 + r() * 0.4).toFixed(2)}"/>`;
    x += bw + 2;
  }
  for (let i = 0; i < Math.round(W / 14); i++) {
    const c = r() > 0.6 ? '#FF8A4C' : r() > 0.5 ? '#FFE2B0' : '#9DB7FF';
    o += `<circle cx="${(r() * W).toFixed(1)}" cy="${(hz - 15 - r() * 70).toFixed(1)}" r="${(2 + r() * 7).toFixed(1)}" fill="${c}" fill-opacity="${(0.08 + r() * 0.25).toFixed(2)}"/>`;
  }
  o += `<g stroke="#9AA4B8" stroke-opacity="0.13" stroke-width="1">`;
  for (let fx = 0; fx < W; fx += 16) o += `<path d="M${fx} ${hz - 64}V${hz}"/>`;
  o += `<path d="M0 ${hz - 64}H${W}M0 ${hz - 34}H${W}"/></g>`;
  for (const px of [W * 0.1, W * 0.9]) {
    const top = Math.max(-20, hz - 260);
    o += `<rect x="${(px - 2.5).toFixed(1)}" y="${top}" width="5" height="${hz - top + 6}" fill="#1E2430"/><rect x="${(px - 16).toFixed(1)}" y="${top - 6}" width="32" height="12" rx="2" fill="#E8EEF8"/><circle cx="${px.toFixed(1)}" cy="${top}" r="${Math.round(Math.min(W, H) * 0.45)}" fill="url(#fl)"/>`;
  }
  o += `<rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#gnd)"/>`;
  o += `<ellipse cx="${hx}" cy="${hz + (H - hz) * 0.35}" rx="${W * 0.55}" ry="${(H - hz) * 0.45}" fill="url(#pool)"/>`;
  o += `<ellipse cx="${hx}" cy="${hz + 8}" rx="40" ry="6" fill="#000000" fill-opacity="0.35"/><rect x="${hx - 5}" y="${hy - 60}" width="10" height="${hz - hy + 68}" fill="#262B36"/>`;
  o += `<rect width="${W}" height="${H}" fill="url(#vig)"/></svg>`;
  return o;
}

/** Saha çizgileri katmanı. detected: tespit edilen çizgiler limon; missingRight3: sağ üçlük kesikli. */
function linesXml(W: number, H: number, landscape: boolean, opts: { detected?: boolean; missingRight3?: boolean; missingLeft3?: boolean }) {
  const lime = '#C6FF3D';
  const base = opts.detected ? lime : 'rgba(255,255,255,0.22)';
  const right = opts.missingRight3 ? 'rgba(255,255,255,0.35)' : base;
  const left = opts.missingLeft3 ? '#FF5A1F' : base;
  if (!landscape) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 393 852" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linecap="round"><rect x="136" y="170" width="120" height="72" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2"/><ellipse cx="196" cy="250" rx="22" ry="6" stroke="#FF5A1F" stroke-width="3"/><path d="M-20 300H413" stroke="${base}" stroke-width="3"/><path d="M140 300L100 520H292L252 300" stroke="${base}" stroke-width="3"/><path d="M100 520A96 40 0 0 0 292 520" stroke="${base}" stroke-width="3"/><path d="M20 300C0 520 120 700 196 700" stroke="${left}" stroke-width="3"/><path d="M196 700C272 700 392 520 372 300" stroke="${right}" stroke-width="3" ${opts.missingRight3 ? 'stroke-dasharray="8 8"' : ''}/></svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 852 393" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linecap="round"><rect x="376" y="28" width="100" height="62" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2"/><ellipse cx="426" cy="98" rx="18" ry="5" stroke="#FF5A1F" stroke-width="3"/><path d="M0 140H852" stroke="${base}" stroke-width="3"/><path d="M370 140L330 270H522L482 140" stroke="${base}" stroke-width="3"/><path d="M330 270A96 34 0 0 0 522 270" stroke="${base}" stroke-width="3"/><path d="M40 140C20 290 250 380 426 380" stroke="${left}" stroke-width="3" ${opts.missingLeft3 ? 'stroke-dasharray="8 8"' : ''}/><path d="M426 380C602 380 832 290 812 140" stroke="${base}" stroke-width="3"/></svg>`;
}

type Props = { width: number; height: number; detected?: boolean; missingRight3?: boolean; missingLeft3?: boolean; showLines?: boolean };

export function CameraScene({ width, height, detected, missingRight3, missingLeft3, showLines = true }: Props) {
  const landscape = width > height;
  const scene = useMemo(() => {
    // Ufuk ve pota konumu: dikeyde 852 yüksekliğe, yatayda 393 yüksekliğe göre ölçeklenir.
    if (landscape) {
      const k = height / 393;
      return sceneXml(width, height, 140 * k, width / 2, 98 * k);
    }
    const k = height / 852;
    return sceneXml(width, height, 300 * k, width / 2, 250 * k);
  }, [width, height, landscape]);
  const lines = useMemo(() => linesXml(width, height, landscape, { detected, missingRight3, missingLeft3 }), [width, height, landscape, detected, missingRight3, missingLeft3]);
  return (
    <>
      <SvgXml xml={scene} width={width} height={height} style={StyleSheet.absoluteFill} />
      {showLines ? <SvgXml xml={lines} width={width} height={height} style={StyleSheet.absoluteFill} /> : null}
    </>
  );
}
