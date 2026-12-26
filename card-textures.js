// card-textures.js — Diseño Editorial Flor de Buenos Aires (Legibilidad mejorada)
// Paleta exacta de marca: #E2103F y #706F6F + Blanco Puro #FFFFFF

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

function createGoldChipGradient(ctx, x1, y1, x2, y2) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  g.addColorStop(0.0, '#A67E35');
  g.addColorStop(0.30, '#F0DAB0');
  g.addColorStop(0.56, '#C89F52');
  g.addColorStop(0.84, '#F5E4BE');
  g.addColorStop(1.0, '#9B712D');
  return g;
}

export const PALETTES = [
  {
    id: 'carretera',
    scene: 'carretera',
    name: 'Modo Carretera',
    shortName: 'Carretera',
    headerKicker: 'GIFT CARD OFICIAL',
    headerMode: 'EDICIÓN CARRETERA',
    peekSub: 'PASEOS, ESCAPADAS & RUTAS',
    swatch: '#E2103F',
    base: '#E2103F',
    baseDark: '#B30B31',
    accent: '#706F6F',
    ink: '#FFFFFF',
    subInk: '#FFE9EF',
    detailInk: '#FFFFFF',
    rimEdge: '#EAECEF',
    sealA: '#EF4375',
    sealB: '#E2103F',
    sealC: '#9E0A2C',
    backHeader: '#E2103F',
    backQr: '#E2103F',
    backAccent: '#706F6F',
  },
  {
    id: 'avion',
    scene: 'avion',
    name: 'Modo Avión',
    shortName: 'Avión',
    headerKicker: 'GIFT CARD OFICIAL',
    headerMode: 'EDICIÓN AVIÓN',
    peekSub: 'VUELOS & VIAJES GRUPALES',
    swatch: '#706F6F',
    base: '#706F6F',
    baseDark: '#4D4C4C',
    accent: '#E2103F',
    ink: '#FFFFFF',
    subInk: '#F1F1F1',
    detailInk: '#FFE0E8',
    rimEdge: '#E2103F',
    sealA: '#8D8C8C',
    sealB: '#706F6F',
    sealC: '#4A4949',
    backHeader: '#706F6F',
    backQr: '#222222',
    backAccent: '#E2103F',
  },
];

export function loadBrandLogo() {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;

        const sampleIdx = [
          0,
          (w - 1) * 4,
          (h - 1) * w * 4,
          ((h - 1) * w + (w - 1)) * 4,
        ];
        let bgR = 0, bgG = 0, bgB = 0;
        for (const idx of sampleIdx) {
          bgR += d[idx];
          bgG += d[idx + 1];
          bgB += d[idx + 2];
        }
        bgR /= 4; bgG /= 4; bgB /= 4;

        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const dr = r - bgR;
          const dg = g - bgG;
          const db = b - bgB;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);

          if (dist < 14) {
            d[i] = 255; d[i + 1] = 255; d[i + 2] = 255;
          } else {
            const nr = Math.min(255, Math.round((r / bgR) * 255));
            const ng = Math.min(255, Math.round((g / bgG) * 255));
            const nb = Math.min(255, Math.round((b / bgB) * 255));
            d[i] = nr < 210 ? Math.max(0, Math.round(nr * 0.90)) : nr;
            d[i + 1] = ng < 210 ? Math.max(0, Math.round(ng * 0.90)) : ng;
            d[i + 2] = nb < 210 ? Math.max(0, Math.round(nb * 0.90)) : nb;
          }
          d[i + 3] = 255;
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

function drawOriginalLogo(ctx, logoCanvas, x, y, maxW, maxH, align = 'left') {
  if (!logoCanvas) {
    ctx.fillStyle = '#706F6F';
    ctx.font = '800 62px "Barlow Semi Condensed", sans-serif';
    ctx.fillText('FLOR DE ', x, y + maxH * 0.52);
    const w1 = ctx.measureText('FLOR DE ').width;
    ctx.fillStyle = '#E2103F';
    ctx.fillText('BUENOS AIRES', x + w1, y + maxH * 0.52);
    ctx.fillStyle = '#706F6F';
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText('PASEOS · ESCAPADAS · VIAJES', x, y + maxH * 0.78);
    return;
  }

  const iw = logoCanvas.width || 463;
  const ih = logoCanvas.height || 107;
  const ratio = Math.min(maxW / iw, maxH / ih);
  const dw = iw * ratio;
  const dh = ih * ratio;
  const dx = align === 'center' ? x + (maxW - dw) / 2 : x;
  const dy = y + (maxH - dh) / 2;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(logoCanvas, dx, dy, dw, dh);
  ctx.restore();
}

function drawTravelBackdropPattern(ctx, w, h, topBandH) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, topBandH, w, h - topBandH);
  ctx.clip();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
  ctx.lineWidth = 2;
  const cx = w * 0.88;
  const cy = h * 0.74;
  for (let r = 180; r < 1150; r += 82) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
  }

  ctx.setLineDash([12, 12]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath();
  ctx.moveTo(w * 0.60, h * 0.88);
  ctx.bezierCurveTo(w * 0.69, h * 0.64, w * 0.76, h * 0.45, w * 0.91, h * 0.39);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(w * 0.60, h * 0.88, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(w * 0.91, h * 0.39, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.91, h * 0.39, 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawModeEmblem(ctx, mode, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, size, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (mode === 'avion') {
    ctx.rotate(-0.35);
    ctx.beginPath();
    ctx.moveTo(size * 0.48, 0);
    ctx.lineTo(size * 0.10, -size * 0.08);
    ctx.lineTo(-size * 0.24, -size * 0.44);
    ctx.lineTo(-size * 0.34, -size * 0.42);
    ctx.lineTo(-size * 0.12, -size * 0.07);
    ctx.lineTo(-size * 0.42, -size * 0.06);
    ctx.lineTo(-size * 0.52, -size * 0.22);
    ctx.lineTo(-size * 0.58, -size * 0.20);
    ctx.lineTo(-size * 0.50, 0);
    ctx.lineTo(-size * 0.58, size * 0.20);
    ctx.lineTo(-size * 0.52, size * 0.22);
    ctx.lineTo(-size * 0.42, size * 0.06);
    ctx.lineTo(-size * 0.12, size * 0.07);
    ctx.lineTo(-size * 0.34, size * 0.42);
    ctx.lineTo(-size * 0.24, size * 0.44);
    ctx.lineTo(size * 0.10, size * 0.08);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-size * 0.44, -size * 0.28, size * 0.88, size * 0.50, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-size * 0.44, 0);
    ctx.lineTo(size * 0.44, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-size * 0.24, size * 0.28, size * 0.09, 0, Math.PI * 2);
    ctx.arc(size * 0.24, size * 0.28, size * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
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

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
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
  const texScale = isMobilePerf ? 0.92 : 1;

  // === 1. FRENTE EDITORIAL DE LA TARJETA ===
  const fc = document.createElement('canvas');
  fc.width = Math.round(W * texScale);
  fc.height = Math.round(H * texScale);
  const fctx = fc.getContext('2d');
  fctx.scale(texScale, texScale);

  const TOP_BAND_H = 300;

  const bodyGrad = fctx.createLinearGradient(0, TOP_BAND_H, W, H);
  bodyGrad.addColorStop(0, palette.base);
  bodyGrad.addColorStop(1, palette.baseDark);
  fctx.fillStyle = bodyGrad;
  fctx.fillRect(0, TOP_BAND_H, W, H - TOP_BAND_H);

  drawTravelBackdropPattern(fctx, W, H, TOP_BAND_H);

  fctx.fillStyle = '#FFFFFF';
  fctx.fillRect(0, 0, W, TOP_BAND_H);

  fctx.fillStyle = palette.accent;
  fctx.fillRect(0, TOP_BAND_H - 10, W, 10);

  drawOriginalLogo(fctx, logoCanvas, 94, 36, 980, 224, 'left');

  fctx.textAlign = 'right';
  fctx.fillStyle = '#555555';
  fctx.font = '700 26px Inter, sans-serif';
  fctx.fillText(palette.headerKicker, W - 96, 128);
  fctx.fillStyle = '#E2103F';
  fctx.font = '800 47px "Barlow Semi Condensed", sans-serif';
  fctx.fillText(palette.headerMode, W - 96, 182);

  fctx.fillStyle = palette.base;
  fctx.fillRect(W - 230, 202, 134, 5);
  fctx.textAlign = 'left';

  // Chip metálico
  const cx = 104, cy = 362, cw = 158, ch = 114;
  fctx.fillStyle = createGoldChipGradient(fctx, cx, cy, cx + cw, cy + ch);
  fctx.beginPath();
  fctx.roundRect(cx, cy, cw, ch, 20);
  fctx.fill();
  fctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  fctx.lineWidth = 2;
  fctx.strokeRect(cx + 28, cy + 12, cw - 56, ch - 24);
  fctx.beginPath();
  fctx.moveTo(cx + 10, cy + ch / 2);
  fctx.lineTo(cx + cw - 10, cy + ch / 2);
  fctx.stroke();

  // Badge estado token
  const pillX = cx + cw + 28;
  fctx.fillStyle = cardData.isDemo ? 'rgba(255,255,255,0.18)' : 'rgba(22, 163, 74, 0.34)';
  fctx.strokeStyle = cardData.isDemo ? 'rgba(255,255,255,0.72)' : '#86EFAC';
  fctx.lineWidth = 2.4;
  fctx.beginPath();
  fctx.roundRect(pillX, cy + 30, cardData.isDemo ? 278 : 268, 54, 27);
  fctx.fill();
  fctx.stroke();
  fctx.fillStyle = '#FFFFFF';
  fctx.font = '800 25px "Barlow Semi Condensed", sans-serif';
  fctx.fillText(cardData.isDemo ? '●  VISTA PREVIA DEMO' : '●  TOKEN VERIFICADO', pillX + 24, cy + 66);

  // Titular con mayor tamaño y claridad
  fctx.fillStyle = palette.subInk;
  fctx.font = '700 28px Inter, sans-serif';
  fctx.fillText('TITULAR DE LA EXPERIENCIA', 104, 566);

  fctx.fillStyle = palette.ink;
  drawFittedText(fctx, cardData.recipient || 'Viajero Invitado', 104, 658, 1210, '"Barlow Semi Condensed", sans-serif', 94, 54, '800');

  if (cardData.detail) {
    fctx.fillStyle = palette.detailInk;
    drawFittedText(fctx, cardData.detail, 104, 722, 1210, 'Inter, sans-serif', 39, 26, '600');
  }

  // Valor destacado
  fctx.fillStyle = '#FFFFFF';
  drawFittedText(fctx, cardData.amount || 'EXPERIENCIA', 102, 882, 1210, '"Barlow Semi Condensed", sans-serif', 136, 78, '800');

  // Token y validez (con fittedText para evitar choque con el medallón)
  const tokenTail = String(cardData.token || '').slice(-4);
  const metaLine = `••${tokenTail}  |  EMITIDA ${cardData.issuedDate || '—'}  |  VENCE ${cardData.validThru || '—'}`;
  fctx.fillStyle = 'rgba(255,255,255,0.96)';
  drawFittedText(fctx, metaLine, 104, 996, 1280, '"JetBrains Mono", monospace', 36, 24, '700');

  // Medallón de modo
  drawModeEmblem(fctx, palette.id, W - 208, 810, 92);
  fctx.textAlign = 'center';
  fctx.fillStyle = 'rgba(255,255,255,0.94)';
  fctx.font = '700 26px "JetBrains Mono", monospace';
  fctx.fillText('BUE · ARG', W - 208, 954);
  fctx.textAlign = 'left';

  fctx.fillStyle = palette.id === 'avion' ? '#E2103F' : 'rgba(255,255,255,0.85)';
  fctx.fillRect(0, H - 16, W, 16);

  // === 2. MAPA DE BARNIZ UV SELECTIVO ===
  const rc = document.createElement('canvas');
  rc.width = isMobilePerf ? 512 : 900;
  rc.height = isMobilePerf ? 322 : 567;
  const rctx = rc.getContext('2d');
  rctx.fillStyle = '#C8C8C8';
  rctx.fillRect(0, 0, rc.width, rc.height);
  rctx.save();
  rctx.scale(rc.width / W, rc.height / H);
  rctx.fillStyle = '#505050';
  rctx.beginPath();
  rctx.roundRect(cx, cy, cw, ch, 20);
  rctx.fill();
  rctx.beginPath();
  rctx.arc(W - 208, 810, 92, 0, Math.PI * 2);
  rctx.fill();
  rctx.restore();

  // === 3. DORSO EDITORIAL BLANCO PURO (MÁXIMA LECTURA) ===
  const bc = document.createElement('canvas');
  bc.width = Math.round(W * texScale);
  bc.height = Math.round(H * texScale);
  const bctx = bc.getContext('2d');
  bctx.scale(texScale, texScale);

  bctx.fillStyle = '#FFFFFF';
  bctx.fillRect(0, 0, W, H);

  bctx.fillStyle = palette.backHeader;
  bctx.fillRect(0, 0, 22, H);

  drawOriginalLogo(bctx, logoCanvas, 90, 50, 660, 152, 'left');

  // Badge sólido de Token a la derecha
  const badgeW = 520, badgeH = 90, badgeX = W - 96 - badgeW, badgeY = 82;
  bctx.fillStyle = palette.backHeader;
  bctx.beginPath();
  bctx.roundRect(badgeX, badgeY, badgeW, badgeH, 16);
  bctx.fill();
  bctx.fillStyle = '#FFFFFF';
  bctx.textAlign = 'center';
  drawFittedText(bctx, cardData.token || 'FDBA-DEMO', badgeX + badgeW / 2, badgeY + 58, badgeW - 36, '"JetBrains Mono", monospace', 36, 24, '700');
  bctx.textAlign = 'left';

  bctx.fillStyle = palette.backHeader;
  bctx.fillRect(90, 232, 1020, 5);
  bctx.fillStyle = palette.backAccent;
  bctx.fillRect(1110, 232, W - 96 - 1110, 5);

  // Destinatario / remitente
  bctx.fillStyle = palette.backHeader;
  const fromText = cardData.sender ? `  ·  DE ${String(cardData.sender).toUpperCase()}` : '';
  drawFittedText(
    bctx,
    `PARA ${String(cardData.recipient || 'VIAJERO').toUpperCase()}${fromText}`,
    94,
    316,
    1020,
    '"Barlow Semi Condensed", sans-serif',
    38,
    25,
    '800'
  );

  // Detalle de experiencia
  if (cardData.detail) {
    bctx.fillStyle = '#E2103F';
    drawFittedText(bctx, cardData.detail, 94, 374, 1020, 'Inter, sans-serif', 35, 24, '700');
  }

  // Mensaje personalizado
  bctx.fillStyle = '#191919';
  bctx.font = '600 46px Inter, sans-serif';
  drawWrappedText(
    bctx,
    cardData.message || DEFAULT_CARD_DATA.message,
    94,
    cardData.detail ? 448 : 412,
    1015,
    60,
    3
  );

  // Separador
  const gridY = 690;
  bctx.strokeStyle = '#DCE0E5';
  bctx.lineWidth = 2.5;
  bctx.beginPath();
  bctx.moveTo(94, gridY - 46);
  bctx.lineTo(1112, gridY - 46);
  bctx.stroke();

  // Grilla de datos (Valor / Emitida / Válida hasta)
  const specs = [
    ['VALOR', cardData.amount || '—'],
    ['EMITIDA', cardData.issuedDate || '—'],
    ['VÁLIDA HASTA', cardData.validThru || '—'],
  ];
  specs.forEach(([label, val], i) => {
    const sx = 94 + i * 344;
    bctx.fillStyle = '#5F5E5E';
    bctx.font = '700 27px Inter, sans-serif';
    bctx.fillText(label, sx, gridY);
    bctx.fillStyle = '#141414';
    drawFittedText(bctx, val, sx, gridY + 56, 322, '"Barlow Semi Condensed", sans-serif', 50, 30, '800');
  });

  // Términos y contacto
  bctx.fillStyle = '#3E3D3D';
  bctx.font = '500 30px Inter, sans-serif';
  drawWrappedText(
    bctx,
    `${cardData.validityNote || 'Válida por 12 meses'}. ${cardData.terms || DEFAULT_CARD_DATA.terms}`,
    94,
    838,
    1010,
    42,
    3
  );

  // Pie de seguridad
  bctx.fillStyle = palette.backHeader;
  bctx.font = '800 25px "Barlow Semi Condensed", sans-serif';
  bctx.fillText(
    cardData.isDemo
      ? 'VISTA PREVIA DEMO  ·  TOKEN ÚNICO VERIFICABLE EN TIEMPO REAL'
      : 'TOKEN ÚNICO IRREPETIBLE  ·  VALIDACIÓN ONLINE ACTIVA',
    94,
    H - 64
  );

  // === QR NÍTIDO ===
  const qrSize = 396, qrX = 1260, qrY = 316;
  bctx.fillStyle = '#FFFFFF';
  bctx.strokeStyle = '#DCE0E5';
  bctx.lineWidth = 3;
  bctx.beginPath();
  bctx.roundRect(qrX - 38, qrY - 38, qrSize + 76, qrSize + 170, 28);
  bctx.fill();
  bctx.stroke();

  const qrContent =
    cardData.redeemUrl ||
    `${BASE_PUBLIC_URL}/?token=${encodeURIComponent(cardData.token || 'DEMO')}&verify=1`;
  const qr = qrcode(0, 'M');
  qr.addData(qrContent);
  qr.make();
  const count = qr.getModuleCount();
  const cell = qrSize / count;
  bctx.fillStyle = palette.backQr;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        bctx.fillRect(qrX + c * cell, qrY + r * cell, cell + 0.4, cell + 0.4);
      }
    }
  }

  bctx.fillStyle = '#141414';
  bctx.font = '800 28px "Barlow Semi Condensed", sans-serif';
  bctx.textAlign = 'center';
  bctx.fillText('ESCANEAR PARA VERIFICAR', qrX + qrSize / 2, qrY + qrSize + 56);
  bctx.fillStyle = '#5F5E5E';
  drawFittedText(bctx, cardData.token || 'FDBA-DEMO', qrX + qrSize / 2, qrY + qrSize + 96, qrSize + 40, '"JetBrains Mono", monospace', 26, 20, '700');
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
