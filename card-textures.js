// card-textures.js — Arte Vectorial HD Flor de Buenos Aires + Google Sheets API + QR Único

import * as THREE from 'three';

export const API_URL =
  'https://script.google.com/macros/s/AKfycbxGrFKp0LdJ1m6v_DRFE4hhQ_740FSPI9yBqx4dzekOqHVNM95AgPan3eCraWnZsm6x/exec';

export const BASE_PUBLIC_URL = 'https://flordebuenosaires.com.ar/giftcard';

export const DEFAULT_CARD_DATA = {
  isDemo: true,
  brandName: 'Flor de Buenos Aires',
  recipient: 'Pedro Gómez',
  sender: 'Luciana',
  amount: '$180.000 ARS',
  detail: 'Escapada a Tandil · Finde Largo',
  message: '¡Que disfrutes un viaje inolvidable lleno de paisajes, calma y buenos momentos!',
  token: 'FDBA-DEMO-2026',
  issuedDate: '23/12/2026',
  validThru: '23/12/2027',
  mode: 'carretera',
  validityNote: 'Válida por 12 meses',
  terms:
    'Canjeable en paseos, escapadas y viajes grupales de Flor de Buenos Aires. WhatsApp: 11-4418-7007 · flordebuenosaires.com.ar',
  redeemUrl: `${BASE_PUBLIC_URL}/?token=FDBA-DEMO-2026&verify=1`,
};

export function hexToHsl(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      default: h = ((r - g) / d + 4) / 6;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

export function hslToHex(h, s, l) {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function makeThemedColor(baseHex, deltaL, deltaS = 0) {
  const [h, s, l] = hexToHsl(baseHex);
  const newL = Math.max(0, Math.min(100, l + deltaL));
  const newS = s === 0 ? 0 : Math.max(0, Math.min(100, s + deltaS));
  return hslToHex(h, newS, newL);
}

function createMetallicGradient(ctx, x1, y1, x2, y2, variant = 'silver') {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  if (variant === 'gold') {
    g.addColorStop(0.0, '#A87D36');
    g.addColorStop(0.28, '#EAD3A4');
    g.addColorStop(0.54, '#C89F52');
    g.addColorStop(0.8, '#F2DFB4');
    g.addColorStop(1.0, '#9B712D');
  } else {
    g.addColorStop(0.0, '#CBD5E1');
    g.addColorStop(0.3, '#FFFFFF');
    g.addColorStop(0.55, '#E2E8F0');
    g.addColorStop(0.8, '#F8FAFC');
    g.addColorStop(1.0, '#B8C4D4');
  }
  return g;
}

/* ==========================================================================
   LOS 2 MODOS SOLICITADOS POR FLOR DE BUENOS AIRES
   (Diorama natural + Gift Cards con la estética exacta de la marca)
   ========================================================================== */
export const PALETTES = [
  {
    id: 'carretera',
    scene: 'carretera',
    name: 'Modo Carretera',
    shortName: 'Carretera',
    headerTag: 'GIFT CARD · CARRETERA',
    peekSub: 'PASEOS, ESCAPADAS & RUTAS',
    swatch: '#E2103F',
    base: '#E2103F',
    baseGrad: '#9F0B2C',
    accent: '#FFFFFF',
    accentSoft: 'rgba(255, 255, 255, 0.22)',
    chipVariant: 'gold',
    ink: '#FFFFFF',
    subInk: 'rgba(255, 245, 248, 0.90)',
    rimEdge: '#F1F5F9',
    sealA: '#EF4375',
    sealB: '#E2103F',
    sealC: '#8C0A27',
    backBase: '#FCFCFD',
    backInk: '#1E293B',
    backSubInk: '#475569',
    backHeader: '#E2103F',
    backAccent: '#1E293B',
    useMetallic: false,
  },
  {
    id: 'avion',
    scene: 'avion',
    name: 'Modo Avión',
    shortName: 'Avión',
    headerTag: 'GIFT CARD · VUELOS & VIAJES',
    peekSub: 'VIAJES GRUPALES & DESTINOS',
    swatch: '#1E293B',
    base: '#1E293B',
    baseGrad: '#0F172A',
    accent: '#E2103F',
    accentSoft: 'rgba(226, 16, 63, 0.24)',
    chipVariant: 'gold',
    ink: '#F8FAFC',
    subInk: 'rgba(226, 232, 240, 0.88)',
    rimEdge: '#E2103F',
    sealA: '#334155',
    sealB: '#1E293B',
    sealC: '#0F172A',
    backBase: '#FCFCFD',
    backInk: '#1E293B',
    backSubInk: '#475569',
    backHeader: '#1E293B',
    backAccent: '#E2103F',
    useMetallic: true,
  },
];

/* ==========================================================================
   ISOLOGO VECTORIAL EXACTO DE FLOR DE BUENOS AIRES (viewBox 434.2 x 294.69)
   ========================================================================== */
const FDBA_ISOLOGO_PATHS = [
  { fill: '#e60d42', d: 'M250.36,175.75c-.26-21.75,2.11-43.14,8.64-63.97,1.29-4.11,3.01-8.02,5.11-11.77,1.79-3.19,4.59-5.23,7.85-6.65,21.87-9.57,42.75-6.74,62.83,5.21,2.91,1.73,5.54,3.86,8.13,6.07,6.97,5.95,8.66,13.2,6.86,22.02-3.75,18.3-9.43,35.99-15.94,53.44-.42,1.11-.8,2.24-1.19,3.37-1.35,1.76-2.1,3.84-2.98,5.84-10.63,24.23-22.57,47.72-38.95,68.7-2.31.67-4.44,1.78-6.44,3.05-1.83,1.16-3.5,1.33-5.6.69-4.06-1.25-8.13-2.7-12.52-2.05-.78.12-1.22-.47-1.74-.95-1.83-1.66-3.72-3.26-5.59-4.88-.01-.99.16-2.03-.06-2.97-1.54-6.58-2.73-13.24-3.74-19.92-1.8-11.89-2.99-23.84-3.95-35.83-.52-6.46-.19-12.93-.72-19.38Z' },
  { fill: '#c7c6c7', d: 'M135.21,158.72c4.32,4.29,9.38,7.65,14.15,11.37,9.01,7.03,18.06,14.02,27.1,21.01.3.23.68.35,1.03.52,0,0-.02-.07-.02-.07.22.25.44.5.67.75.51.84,1.13,1.64,1.51,2.53,4.27,10.13,9.61,19.65,16.05,28.56,12.58,17.41,29.31,28.03,50.7,31.03.02,2.67.63,5.24,1.18,7.83-5.35.04-10.71.09-16.06.12-1.78.01-3.57-.06-5.3.52-1.22.4-2.01,1.02-2.05,2.49-.21,6.88-1.57,13.71-1.01,20.63-.03,1.53-.88,1.92-2.31,1.92-7.71-.02-15.42,0-23.12.11-1.54.02-2.15-.62-2.32-1.99.29-5.86-.04-11.72-.35-17.56-.24-4.5-1.84-5.82-6.35-5.79-16.1.11-32.21.25-48.31.4-.78,0-1.56.19-2.35.3-14.41-1.3-28.81.16-43.22.04-6.47-.2-12.9.77-19.38.55-12.66-.42-25.31.53-37.97.53-1.83,0-2.43.55-2.4,2.36.1,6.58.07,13.16.09,19.74,0,1.86-.64,2.82-2.78,2.7-2.44-.14-4.93,0-7.36.31-2.42.31-3.91-.31-4.18-2.9-.01-6.38-.07-12.76,0-19.13.02-2.19-.52-3.16-3.02-3.04-5.07.23-10.17.02-15.25.1-1.58.03-2.34-.27-2.28-2.09.09-2.88,0-5.78-.24-8.65-.16-1.95.6-2.3,2.36-2.29,10.67.07,21.33.03,32,.01,1.19,0,2.4.14,3.53-.42,1.25,1.29,2.77.56,4.2.59,1.65-.76,3.64.54,5.19-.86.94,1.44,2.14,1,3.35.45,2.13.1,4.26.44,6.35-.26.97,1.22,2.07.79,3.19.27,2.33-.23,4.87,1.11,6.97-.91.67,1.21,1.85.83,2.88.92,2.22.02,4.48.52,6.65-.38,1.01,1.65,2.37.17,3.54.39,4.32.26,8.27-.31,10.57-4.65.08-.14.33-.19.5-.28.08.64.35,1.15.98,1.42-.28,1.13-1.41,1.93-1.28,3.32,1.38,0,2.94.85,3.74-1.11,1.31,1.66,3.18,1.23,4.91,1.28.81,0,1.63,0,2.44,0,2.38,0,4.76,0,7.15,0,.97,0,1.94,0,2.91,0,2.41,0,4.82-.02,7.23-.03,1.08.7,2.16.14,3.24,0,1.29-.02,2.58-.04,3.87-.05,1.2,0,2.39.1,3-1.33,1.64-3.82,4.3-7.14,5.54-11.17.83-1.09.56-2.81,2.04-3.54.41.23.82.47,1.23.7-.38,1.71-.76,3.42-1.14,5.14-2.6,1.64-2.94,4.7-4.38,7.07-.49.81-1.72,1.84-.75,2.81.8.82,2.03.2,3.03-.22,1.17.67,2.34.66,3.52.02,2.15-.02,4.31-.04,6.46-.06,1.21.34,2.42.49,3.64.07,2.23-.02,4.47-.03,6.7-.05,1.26,1.12,2.51.48,3.76-.02,1.94.01,3.88.02,5.83.03.44.19.88.55,1.32.55,7.57.03,15.14,0,22.71.01.77,0,1.37-.19,1.68-.94,2.41-3.03,4.78-6.09,7.23-9.09,1.06-1.3.95-2.22-.13-3.56-4.01-4.95-8.73-9.21-13.06-13.84-.42-1.55-2.09-1.57-3.04-2.47-.86-1.01-1.72-2.02-2.58-3.03.48-1.09,2.1-1.93,1-3.38-.84-1.11-2.05-1.48-3.46-.92-.91.36-1.73-.27-2.59-.44-1.63-1.42-3.26-2.83-4.89-4.25-.26-1.28-.92-2.14-2.3-2.3-.84-.9-1.68-1.81-2.52-2.71-.45-2.71-2.98-2.87-4.79-3.91-.02-.09-.07-.18-.07-.26.01-.16.06-.32.1-.48-.13-.51-.45-.83-.94-.99-.97-.74-1.98-1.45-2.6-2.54-1.1-1.63-2.21-3.27-4.11-4.09-1.04-.95-2.08-1.9-3.12-2.85-.19-.02-.37-.04-.56-.06,0,0,.06-.02.06-.02-.81-.01-1.62-.03-2.43-.04-.12-.15-.17-.31-.18-.5,1.26-1.55.98-2.6-1.01-3.09-1.13-1.65-1.75-3.81-4.19-4.12,0-1.3-.31-2.37-1.88-2.48-.62-.95-1.14-1.99-2.34-2.35-.8-1.25-1.53-2.57-3.05-3.1-.05-1.2-.8-1.7-1.88-1.86-1.02-2.44-2.65-4.26-5.19-5.18-.02-1.25-.29-2.31-1.82-2.44-.59-1.84-1.79-3.06-3.64-3.64.03-1.2-.18-2.24-1.7-2.3-1.21-1.48-2.21-3.2-4.29-3.67-.11-1.49-1.02-1.9-2.35-1.75-.51-1.87-1.71-3.07-3.57-3.61-.02-1.26-.33-2.3-1.85-2.42-.74-1.16-1.56-2.23-3.06-2.44-.11-1.85-.5-3.35-2.91-2.32-.18-.67-.47-1.32-.51-2-.1-1.68.81-3.13,1.85-4.17,1.15-1.15,2,.53,2.98,1.03,1.6.82,2.85,2.09,4.28,3.11,2.2,1.57,3.96,3.89,6.83,4.44,1.93,2.7,4.77,4.38,7.38,6.23,3.83,2.72,7.09,6.26,11.48,8.18Z' },
  { fill: '#e22456', d: 'M348.69,198.16c.85-.45,1.22-1.28,1.64-2.07,9.81-18.26,19.14-36.77,27.54-55.72,2.12-4.78,5.57-7.04,10.58-7.36,8.53-.54,16.38,1.5,23.54,6.18,4.51,2.94,5.92,6.27,4.54,11.47-1.5,5.66-3.22,11.26-4.85,16.89-1.34,1.29-1.9,3.01-2.52,4.68-6.89,18.43-15.72,35.85-26.98,52.03-8.14,11.71-17.77,21.87-30,29.41-10.04,6.19-20.91,9.51-32.73,9.73-5.9.11-11.6-1.49-17.44-1.83-.23-.19-.47-.39-.7-.58-3.04-1.38-6.15-2.57-9.48-3.06,2.74-.8,5.53-1.38,8.11-2.77,8.42-4.56,15.58-10.65,21.82-17.83,10.46-12.03,19.84-24.81,26.89-39.19Z' },
  { fill: '#ef4375', d: 'M302.03,261.57c5.84.34,11.53,1.94,17.44,1.83,11.83-.22,22.7-3.54,32.73-9.73,12.22-7.54,21.85-17.7,30-29.41,11.25-16.18,20.09-33.6,26.98-52.03.62-1.67,1.18-3.39,2.52-4.68,6.36,1.45,12.3,4,17.89,7.29,4.78,2.81,5.7,5.7,3.46,10.73-6.66,14.97-14.94,28.99-25.13,41.84-11.01,13.88-23.23,26.51-38.51,35.78-11.91,7.23-24.72,11.34-38.85,10.27-1.68-.13-3.35-.31-5.03-.47-5.29-1.22-10.54-2.58-15.56-4.7-2.04-1.08-4.09-2.16-6.13-3.25.06-1.5-.95-2.45-1.79-3.48Z' },
  { fill: '#999898', d: 'M195.41,286.05c.17,1.36.78,2.01,2.32,1.99,7.71-.11,15.42-.13,23.12-.11,1.43,0,2.28-.39,2.31-1.92,9.7-.14,19.39-.29,29.09-.44.68-.01,1.41.09,1.85-.65,1.12.13,2.19-.02,3.15-.61,3.21-1.96,6.52-1.75,9.98-.72,4.26,1.27,8.56,2.41,12.87,3.49,2.15.54,4.36.79,5.79-1.57,8.37,0,16.75-.01,25.12-.02.1,1.92,1.23,2.42,2.99,2.4,1.69-.02,3.02-.88,4.46-1.51,1.88-.82,3.66-1.37,5.54.22,1.67,1.41,1.2-.62,1.61-1.21,9.67-.09,19.34-.19,29.01-.26.99,0,2.02-.03,2.97.21,2.48.63,4.59,4.11,4.01,6.94-.56,2.74-2.97,1.42-4.45,1.43-36.21.13-72.42.12-108.63.22-35.81.09-71.61.31-107.42.4-44.69.11-89.37.15-134.06.19-.99,0-2.45.67-2.9-.68-.36-1.09.69-2.08,1.46-2.78,2.69-2.45,5.69-4.36,9.54-4.34,1.9,0,3.79,0,5.69,0,.28,2.58,1.76,3.21,4.18,2.9,2.43-.31,4.92-.44,7.36-.31,2.15.12,2.78-.84,2.78-2.7,16.11-.13,32.21-.26,48.32-.39,3.58-.03,7.16-.09,10.74-.13,2.73.61,5.52.51,8.29.62,3.59.14,7.12-.53,10.68-.57,8.55-.09,17.1-.05,25.64-.06,1.98.03,3.97.08,5.95.08,16.88-.03,33.75-.08,50.63-.12Z' },
  { fill: '#999898', d: 'M135.21,158.72c-4.39-1.92-7.65-5.46-11.48-8.18-2.61-1.85-5.45-3.53-7.38-6.23.04-2.49.11-4.98.11-7.46.04-38.59.08-77.18.11-115.78.16-.04.32-.08.48-.13,1.18,0,2.36,0,3.54-.01,3.49-.02,6.99-.04,10.33-1.3.92.65.58,1.62.6,2.48,1.02,36.98,2.02,73.96,3.02,110.94.23,8.56.45,17.11.67,25.67Z' },
  { fill: '#b8b8b8', d: 'M116.57,21.07c-.04,38.59-.07,77.18-.11,115.78,0,2.49-.07,4.98-.11,7.46-2.87-.55-4.63-2.87-6.83-4.44-1.43-1.02-2.68-2.29-4.28-3.11-.98-.5-1.82-2.18-2.98-1.03-1.04,1.03-1.94,2.49-1.85,4.17.04.67.33,1.33.51,2-.69,1.04-.75,2.54-2.22,3.01-.39-8.07.42-16.1.69-24.15.58-16.91,1.41-33.81,2.11-50.71.67-16.41,1.3-32.81,1.96-49.22,0-.18.17-.34.27-.52,4.24.94,8.56.52,12.84.76Z' },
  { fill: '#b8b8b8', d: 'M130.92,19.63c-3.34,1.26-6.83,1.28-10.33,1.3-1.18,0-2.36,0-3.54.01,0-6.98,0-13.96,0-20.94,4.24,4.5,7.15,9.95,10.76,14.9,1.11,1.52,2.07,3.15,3.1,4.73Z' },
  { fill: '#c7c6c7', d: 'M117.06,0c0,6.98,0,13.96,0,20.94-.16.04-.32.08-.48.13-4.28-.24-8.6.19-12.84-.76,4.12-6.98,8.27-13.94,13.33-20.31Z' },
  { fill: '#e7e7e7', d: 'M98.7,144.9c1.46-.47,1.53-1.97,2.22-3.01,2.41-1.03,2.8.47,2.91,2.32-2,3.22-4.16,6.35-5.57,9.9-.67.31-.97.93-1.32,1.53-18.31,31.6-36.64,63.19-54.97,94.77-.31.53-.1.94.14,1.38-1.42-.02-2.95.71-4.2-.59,8.5-15.66,17.63-30.95,26.56-46.37,11.11-19.17,22.29-38.3,33.48-57.42.49-.84.53-1.68.75-2.53Z' },
];

const isologoPath2D = FDBA_ISOLOGO_PATHS.map((item) => ({
  fill: item.fill,
  path: new Path2D(item.d),
}));

/**
 * Carga ./logo-14.webp y limpia automáticamente el rectángulo gris claro de fondo
 * para que quede perfectamente integrado en las Gift Cards (sin borde feo).
 */
export function loadBrandLogo() {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || img.width;
        c.height = img.naturalHeight || img.height;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, c.width, c.height);
        const d = imgData.data;

        // Tomar color de fondo real desde la esquina superior izquierda
        const bgR = d[0], bgG = d[1], bgB = d[2];
        for (let i = 0; i < d.length; i += 4) {
          const dr = d[i] - bgR;
          const dg = d[i + 1] - bgG;
          const db = d[i + 2] - bgB;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          if (dist < 18) {
            d[i + 3] = 0;
          } else if (dist < 42) {
            d[i + 3] = Math.round(((dist - 18) / 24) * 255);
          }
        }
        ctx.putImageData(imgData, 0, 0);
        resolve(c);
      } catch {
        resolve(img);
      }
    };
    img.onerror = () => resolve(null);
    img.src = './logo-14.webp';
  });
}

function drawIsologo(ctx, x, y, height, monoColor = null, alpha = 1) {
  const scale = height / 294.69;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (const item of isologoPath2D) {
    ctx.fillStyle = monoColor || item.fill;
    ctx.fill(item.path);
  }
  ctx.restore();
}

function drawConcentricRouteArcs(ctx, w, h, color, alpha) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 2;
  const cx = w * 0.80;
  const cy = h * 0.56;
  for (let r = 130; r < 1650; r += 48) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Ruta punteada elegante cruzando la tarjeta
  ctx.setLineDash([12, 12]);
  ctx.lineWidth = 3;
  ctx.globalAlpha = alpha * 1.6;
  ctx.beginPath();
  ctx.moveTo(w * 0.52, h * 0.88);
  ctx.bezierCurveTo(w * 0.62, h * 0.58, w * 0.72, h * 0.24, w * 0.94, h * 0.20);
  ctx.stroke();
  ctx.restore();
}

function drawFineBorder(ctx, x, y, w, h, r, color, alpha, lineWidth = 2.6) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
  ctx.restore();
}

function drawBrandPlate(ctx, x, y, w, h, logoCanvas, isDarkText = true) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 26);
  ctx.fill();
  ctx.restore();

  if (logoCanvas) {
    const padX = 24;
    const padY = 14;
    const availW = w - padX * 2;
    const availH = h - padY * 2;
    const iw = logoCanvas.width || 463;
    const ih = logoCanvas.height || 107;
    const ratio = Math.min(availW / iw, availH / ih);
    const dw = iw * ratio;
    const dh = ih * ratio;
    ctx.drawImage(logoCanvas, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  } else {
    // Respaldo vectorial 100% nítido si no está ./logo-14.webp en la carpeta
    drawIsologo(ctx, x + 24, y + 18, h - 36, null, 1);
    ctx.fillStyle = isDarkText ? '#1E293B' : '#0F172A';
    ctx.font = '800 44px "Barlow Semi Condensed", sans-serif';
    ctx.fillText('FLOR DE ', x + 152, y + h / 2 + 6);
    const w1 = ctx.measureText('FLOR DE ').width;
    ctx.fillStyle = '#E2103F';
    ctx.fillText('BUENOS AIRES', x + 152 + w1, y + h / 2 + 6);
    ctx.fillStyle = '#64748B';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText('PASEOS · ESCAPADAS · VIAJES', x + 154, y + h / 2 + 32);
  }
}

function drawFittedText(ctx, text, x, y, maxWidth, fontFamily, baseSize, minSize, weight = '700') {
  let size = baseSize;
  ctx.font = `${weight} ${size}px ${fontFamily}`;
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${fontFamily}`;
  }
  ctx.fillText(text, x, y);
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let curY = y;
  let count = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + ' ';
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      count++;
      if (count >= maxLines) {
        ctx.fillText(line.trim() + '…', x, curY);
        return curY + lineHeight;
      }
      ctx.fillText(line.trim(), x, curY);
      line = words[i] + ' ';
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, curY);
    curY += lineHeight;
  }
  return curY;
}

export function createCardMaps(palette, cardData = DEFAULT_CARD_DATA, isMobilePerf = false, logoCanvas = null) {
  const W = 1800, H = 1134;
  const texScale = isMobilePerf ? 0.90 : 1;

  // === 1. FRENTE DE LA TARJETA ===
  const fc = document.createElement('canvas');
  fc.width = Math.round(W * texScale);
  fc.height = Math.round(H * texScale);
  const fctx = fc.getContext('2d');
  fctx.scale(texScale, texScale);

  // Fondo gradiente elegante de marca
  const fGrad = fctx.createLinearGradient(0, 0, W, H);
  fGrad.addColorStop(0, makeThemedColor(palette.base, 3));
  fGrad.addColorStop(0.58, palette.base);
  fGrad.addColorStop(1, palette.baseGrad);
  fctx.fillStyle = fGrad;
  fctx.fillRect(0, 0, W, H);

  // Arcos y ruta de viaje sutiles
  drawConcentricRouteArcs(fctx, W, H, '#FFFFFF', palette.id === 'avion' ? 0.08 : 0.11);

  // Gran marca de agua del Isologo vectorial a la derecha
  drawIsologo(fctx, W * 0.56, H * 0.18, 650, '#FFFFFF', palette.id === 'avion' ? 0.075 : 0.095);

  // Marcos finos editoriales
  drawFineBorder(fctx, 42, 42, W - 84, H - 84, 56, '#FFFFFF', 0.42, 2.8);
  drawFineBorder(fctx, 56, 56, W - 112, H - 112, 44, palette.id === 'avion' ? '#E2103F' : '#FFFFFF', palette.id === 'avion' ? 0.55 : 0.22, 1.8);

  // Barra inferior sutil de acento
  fctx.fillStyle = palette.id === 'avion' ? '#E2103F' : 'rgba(255, 255, 255, 0.85)';
  fctx.fillRect(0, H - 18, W, 18);

  // Placa blanca limpia con el logo oficial de Flor de Buenos Aires (./logo-14.webp sin fondo gris)
  drawBrandPlate(fctx, 108, 100, 620, 152, logoCanvas, true);

  // Tag superior derecho
  const tagAccent = palette.id === 'avion'
    ? createMetallicGradient(fctx, W - 560, 118, W - 108, 165, 'gold')
    : '#FFFFFF';
  fctx.fillStyle = tagAccent;
  fctx.font = '800 32px "Barlow Semi Condensed", sans-serif';
  fctx.textAlign = 'right';
  fctx.fillText(palette.headerTag, W - 108, 156);
  fctx.fillStyle = palette.subInk;
  fctx.font = '600 22px Inter, sans-serif';
  fctx.fillText(palette.id === 'avion' ? 'VUELOS & VIAJES GRUPALES' : 'PASEOS, ESCAPADAS & RUTAS', W - 108, 192);
  fctx.textAlign = 'left';

  // Chip metálico dorado refinado
  const cx = 118, cy = 330, cw = 166, ch = 124;
  fctx.fillStyle = createMetallicGradient(fctx, cx, cy, cx + cw, cy + ch, palette.chipVariant);
  fctx.beginPath();
  fctx.roundRect(cx, cy, cw, ch, 22);
  fctx.fill();
  fctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  fctx.lineWidth = 2.4;
  fctx.strokeRect(cx + 30, cy + 12, cw - 60, ch - 24);
  fctx.beginPath();
  fctx.moveTo(cx + 10, cy + ch / 2);
  fctx.lineTo(cx + cw - 10, cy + ch / 2);
  fctx.stroke();

  // Sello activo / demo al lado del chip
  const pillX = cx + cw + 30;
  fctx.fillStyle = cardData.isDemo ? 'rgba(255,255,255,0.18)' : 'rgba(34,197,94,0.22)';
  fctx.strokeStyle = cardData.isDemo ? 'rgba(255,255,255,0.52)' : '#86EFAC';
  fctx.lineWidth = 2;
  fctx.beginPath();
  fctx.roundRect(pillX, cy + 36, cardData.isDemo ? 225 : 210, 52, 26);
  fctx.fill();
  fctx.stroke();
  fctx.fillStyle = '#FFFFFF';
  fctx.font = '700 22px "Barlow Semi Condensed", sans-serif';
  fctx.fillText(cardData.isDemo ? '●  VISTA PREVIA DEMO' : '●  TOKEN VERIFICADO', pillX + 24, cy + 70);

  // Sombra sutil para tipografía nítida
  fctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
  fctx.shadowBlur = 6;
  fctx.shadowOffsetY = 2;

  // Titular
  fctx.fillStyle = palette.subInk;
  fctx.font = '700 27px Inter, sans-serif';
  fctx.fillText('TITULAR DE LA EXPERIENCIA', 118, 548);
  fctx.fillStyle = palette.ink;
  drawFittedText(fctx, cardData.recipient || 'Viajero Invitado', 118, 622, 1080, '"Barlow Semi Condensed", sans-serif', 74, 46, '800');

  // Detalle / experiencia del Sheet
  if (cardData.detail) {
    fctx.fillStyle = palette.id === 'avion' ? '#FDE68A' : '#FFE4EC';
    drawFittedText(fctx, cardData.detail, 118, 678, 1080, 'Inter, sans-serif', 32, 22, '600');
  }

  // Monto
  fctx.fillStyle = palette.ink;
  drawFittedText(fctx, cardData.amount || 'EXPERIENCIA', 116, 824, 1100, '"Barlow Semi Condensed", sans-serif', 112, 68, '800');

  // Token y fechas
  const tokenTail = String(cardData.token || '').slice(-4);
  fctx.fillStyle = palette.subInk;
  fctx.font = '700 32px "JetBrains Mono", monospace';
  fctx.fillText(`••${tokenTail}  |  EMITIDA ${cardData.issuedDate || '—'}`, 118, 922);
  fctx.fillText(`VÁLIDA HASTA  ${cardData.validThru || '—'}`, 118, 976);

  // Isologo limpio abajo a la derecha
  fctx.shadowBlur = 0;
  fctx.shadowOffsetY = 0;
  drawIsologo(fctx, W - 360, H - 280, 178, palette.id === 'avion' ? null : '#FFFFFF', 0.96);

  // === 2. MAPA DE BARNIZ UV SELECTIVO (ROUGHNESS) ===
  const rc = document.createElement('canvas');
  rc.width = isMobilePerf ? 512 : 900;
  rc.height = isMobilePerf ? 322 : 567;
  const rctx = rc.getContext('2d');
  rctx.fillStyle = '#B8B8B8';
  rctx.fillRect(0, 0, rc.width, rc.height);
  rctx.save();
  rctx.scale(rc.width / W, rc.height / H);
  drawFineBorder(rctx, 42, 42, W - 84, H - 84, 56, '#484848', 0.95, 6);
  rctx.fillStyle = '#363636';
  rctx.beginPath();
  rctx.roundRect(108, 100, 620, 152, 26);
  rctx.fill();
  rctx.beginPath();
  rctx.roundRect(cx, cy, cw, ch, 22);
  rctx.fill();
  drawIsologo(rctx, W - 360, H - 280, 178, '#383838', 1);
  rctx.restore();

  // === 3. DORSO DE LA TARJETA (QR ÚNICO + DETALLES + TOKEN) ===
  const bc = document.createElement('canvas');
  bc.width = Math.round(W * texScale);
  bc.height = Math.round(H * texScale);
  const bctx = bc.getContext('2d');
  bctx.scale(texScale, texScale);

  bctx.fillStyle = palette.backBase;
  bctx.fillRect(0, 0, W, H);
  drawConcentricRouteArcs(bctx, W, H, palette.backHeader, 0.045);

  // Cabecera dorso
  bctx.fillStyle = palette.backHeader;
  bctx.fillRect(0, 64, W, 154);

  // Placa blanca mini para logo en cabecera dorso
  drawBrandPlate(bctx, 96, 86, 405, 110, logoCanvas, true);

  // Token único en la derecha de la cabecera
  bctx.fillStyle = '#FFFFFF';
  bctx.font = '700 34px "JetBrains Mono", monospace';
  bctx.textAlign = 'right';
  bctx.fillText(cardData.token || 'FDBA-DEMO', W - 104, 154);
  bctx.textAlign = 'left';

  // Línea de acento
  bctx.fillStyle = palette.backAccent;
  bctx.fillRect(0, 218, W, 8);

  // Marco editorial interior
  drawFineBorder(bctx, 44, 260, W - 88, H - 304, 36, palette.backHeader, 0.24, 2.2);

  // PARA / DE
  bctx.fillStyle = palette.backHeader;
  bctx.font = '800 28px "Barlow Semi Condensed", sans-serif';
  const fromText = cardData.sender ? `  ·  DE ${String(cardData.sender).toUpperCase()}` : '';
  drawFittedText(bctx, `PARA ${String(cardData.recipient || 'VIAJERO').toUpperCase()}${fromText}`, 108, 326, 980, '"Barlow Semi Condensed", sans-serif', 30, 22, '800');

  // Detalle experiencia
  if (cardData.detail) {
    bctx.fillStyle = '#E2103F';
    drawFittedText(bctx, cardData.detail, 108, 378, 980, 'Inter, sans-serif', 28, 20, '700');
  }

  // Mensaje personalizado
  bctx.fillStyle = palette.backInk;
  bctx.font = '600 40px Inter, sans-serif';
  drawWrappedText(
    bctx,
    cardData.message || DEFAULT_CARD_DATA.message,
    108,
    cardData.detail ? 442 : 408,
    960,
    54,
    3
  );

  // Separador specs
  const gridY = 668;
  bctx.strokeStyle = 'rgba(30, 41, 59, 0.14)';
  bctx.lineWidth = 2;
  bctx.beginPath();
  bctx.moveTo(108, gridY - 40);
  bctx.lineTo(1080, gridY - 40);
  bctx.stroke();

  const specs = [
    ['VALOR', cardData.amount || '—'],
    ['EMITIDA', cardData.issuedDate || '—'],
    ['VÁLIDA HASTA', cardData.validThru || '—'],
  ];
  specs.forEach(([label, val], i) => {
    const sx = 108 + i * 336;
    bctx.fillStyle = '#64748B';
    bctx.font = '700 22px Inter, sans-serif';
    bctx.fillText(label, sx, gridY);
    bctx.fillStyle = palette.backInk;
    drawFittedText(bctx, val, sx, gridY + 48, 308, '"Barlow Semi Condensed", sans-serif', 40, 26, '800');
  });

  // Condiciones y contacto
  bctx.fillStyle = palette.backSubInk;
  bctx.font = '500 25px Inter, sans-serif';
  drawWrappedText(
    bctx,
    `${cardData.validityNote || 'Válida por 12 meses'}. ${cardData.terms || DEFAULT_CARD_DATA.terms}`,
    108,
    808,
    955,
    37,
    3
  );

  // Pie de confianza
  bctx.fillStyle = palette.backHeader;
  bctx.globalAlpha = 0.72;
  bctx.font = '700 21px "Barlow Semi Condensed", sans-serif';
  bctx.fillText(
    cardData.isDemo
      ? 'VISTA PREVIA DEMO  ·  TOKEN ÚNICO VERIFICABLE VÍA GOOGLE SHEETS'
      : 'TOKEN ÚNICO IRREPETIBLE  ·  VALIDACIÓN EN TIEMPO REAL',
    108,
    H - 86
  );
  bctx.globalAlpha = 1;

  // === QR MATEMÁTICAMENTE ÚNICO (ENLACE DIRECTO A ?token=TOKEN&verify=1) ===
  const qrSize = 376, qrX = 1232, qrY = 342;
  bctx.fillStyle = '#FFFFFF';
  bctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
  bctx.shadowBlur = 20;
  bctx.shadowOffsetY = 6;
  bctx.beginPath();
  bctx.roundRect(qrX - 36, qrY - 36, qrSize + 72, qrSize + 154, 30);
  bctx.fill();
  bctx.shadowBlur = 0;
  bctx.shadowOffsetY = 0;

  bctx.strokeStyle = 'rgba(30, 41, 59, 0.10)';
  bctx.lineWidth = 2;
  bctx.beginPath();
  bctx.roundRect(qrX - 36, qrY - 36, qrSize + 72, qrSize + 154, 30);
  bctx.stroke();

  const qrContent = cardData.redeemUrl || `${BASE_PUBLIC_URL}/?token=${encodeURIComponent(cardData.token || 'DEMO')}&verify=1`;
  const qr = qrcode(0, 'M');
  qr.addData(qrContent);
  qr.make();
  const count = qr.getModuleCount();
  const cell = qrSize / count;
  bctx.fillStyle = palette.backHeader;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        bctx.fillRect(qrX + c * cell, qrY + r * cell, cell + 0.35, cell + 0.35);
      }
    }
  }

  bctx.fillStyle = palette.backInk;
  bctx.font = '800 24px "Barlow Semi Condensed", sans-serif';
  bctx.textAlign = 'center';
  bctx.fillText('ESCANEAR PARA VERIFICAR', qrX + qrSize / 2, qrY + qrSize + 52);
  bctx.fillStyle = '#64748B';
  bctx.font = '700 21px "JetBrains Mono", monospace';
  bctx.fillText(cardData.token || 'FDBA-DEMO', qrX + qrSize / 2, qrY + qrSize + 88);
  bctx.textAlign = 'left';

  const aniso = isMobilePerf ? 4 : 8;
  const frontTex = new THREE.CanvasTexture(fc);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.anisotropy = aniso;

  const backTex = new THREE.CanvasTexture(bc);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.anisotropy = aniso;

  const roughTex = new THREE.CanvasTexture(rc);
  roughTex.colorSpace = THREE.NoColorSpace;
  roughTex.anisotropy = isMobilePerf ? 2 : 4;

  return { frontTex, backTex, roughTex };
}