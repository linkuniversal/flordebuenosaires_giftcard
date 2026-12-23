// scene3d.js — Motor WebGL Calibrado (Colores Exactos #E2103F / #706F6F)
// + Diorama Natural (Cielo Espumoso + Monumentos Protagonistas en Ruta) + Google Sheets SI/NO

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  API_URL,
  BASE_PUBLIC_URL,
  DEFAULT_CARD_DATA,
  PALETTES,
  makeThemedColor,
  loadBrandLogo,
  createCardMaps,
} from './card-textures.js';

const isMobilePerf =
  window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768;

/* ==========================================================================
   1. NUBES VARIADAS (SVG PLANE), CUMULUS ESPUMOSAS, MONUMENTOS Y ÁRBOLES
   ========================================================================== */
const CLOUD_SVGS = [
  {
    vb: '486 212 92 30',
    d: 'M573.5,230.9c-0.7-0.6-1.8-1.4-3-2.1c-0.5-4.7-5.8-8.5-12.4-8.7c-2,0-3.9,0.3-5.6,0.8c-1.7-3.9-6.3-6.8-11.7-7c-5.9-0.1-11,3-12.5,7.4c-1.6-1.2-3.8-1.9-6.2-2c-4.2-0.1-7.8,1.9-9.1,4.8c-1.1-0.5-2.4-0.8-3.8-0.8c-4.5-0.1-8.3,2.5-8.7,5.8c-0.8-0.2-1.8-0.3-2.7-0.4c-4.2-0.1-7.7,1.8-7.7,4.3c0,1.4,1.1,2.7,2.8,3.6c0.8,0.5,2.1,0.9,3.9,1.2c5.2,0.8,10.1,0.2,21,0.4c10.9,0.3,20.3,1.4,28.4,1c1.6-0.1,6.3-0.3,11.5-0.8h0c1.4,0,2.8-0.1,4.1-0.4c3.2-0.3,6.4-0.8,9.1-1.3C575.2,236.1,575.5,232.6,573.5,230.9z',
  },
  {
    vb: '302 210 68 23',
    d: 'M366,225c-0.5-0.4-1.3-1-2.2-1.6c-0.4-3.5-4.3-6.2-9.1-6.4c-1.5,0-2.9,0.2-4.1,0.6c-1.2-2.9-4.6-5-8.6-5.1c-4.3-0.1-8,2.2-9.2,5.4c-1.2-0.9-2.8-1.4-4.6-1.5c-3.1-0.1-5.7,1.4-6.7,3.6c-0.8-0.3-1.8-0.6-2.8-0.6c-3.3-0.1-6.1,1.8-6.4,4.3c-0.6-0.2-1.3-0.3-2-0.3c-3.1-0.1-5.6,1.3-5.7,3.2c0,1,0.8,2,2.1,2.6c0.6,0.4,1.6,0.7,2.8,0.9c3.8,0.6,7.4,0.1,15.4,0.3c8,0.2,14.9,1,20.8,0.7c1.2-0.1,4.6-0.3,8.5-0.6h0c1,0,2.1-0.1,3-0.3c2.3-0.2,4.7-0.6,6.7-0.9C367.2,228.8,367.4,226.2,366,225z',
  },
  {
    vb: '345 310 66 22',
    d: 'M407.4,324.1c-0.5-0.4-1.3-1-2.1-1.5c-0.4-3.4-4.2-6.1-8.9-6.2c-1.4,0-2.8,0.2-4,0.6c-1.2-2.8-4.5-4.9-8.4-5c-4.2-0.1-7.8,2.2-8.9,5.3c-1.2-0.8-2.7-1.4-4.4-1.4c-3-0.1-5.6,1.4-6.5,3.5c-0.8-0.3-1.7-0.5-2.7-0.6c-3.2-0.1-5.9,1.8-6.2,4.2c-0.6-0.2-1.2-0.2-1.9-0.3c-3-0.1-5.5,1.3-5.5,3.1c0,1,0.8,1.9,2,2.6c0.6,0.3,1.5,0.7,2.8,0.8c3.7,0.5,7.2,0.1,15,0.3c7.8,0.2,14.5,1,20.2,0.7c1.2-0.1,4.5-0.2,8.2-0.6h0c1,0,2-0.1,2.9-0.3c2.3-0.2,4.5-0.5,6.5-0.9C408.6,327.8,408.8,325.3,407.4,324.1z',
  },
];

function buildSkyClouds() {
  const layer = document.getElementById('sky-clouds-layer');
  if (!layer) return;
  const specs = [
    { top: 9,  w: 165, dur: 62, delay: -8,  op: 0.90, shape: 0 },
    { top: 19, w: 125, dur: 74, delay: -32, op: 0.80, shape: 1 },
    { top: 30, w: 145, dur: 68, delay: -50, op: 0.72, shape: 2 },
    { top: 14, w: 112, dur: 82, delay: -68, op: 0.68, shape: 1 },
    { top: 41, w: 130, dur: 58, delay: -18, op: 0.56, shape: 0 },
  ];
  layer.innerHTML = specs.map((s) => {
    const c = CLOUD_SVGS[s.shape];
    return `<svg class="sky-cloud" viewBox="${c.vb}" style="top:${s.top}%;width:clamp(${Math.round(s.w*0.58)}px,${(s.w/12).toFixed(1)}vw,${s.w}px);opacity:${s.op};animation-duration:${s.dur}s;animation-delay:${s.delay}s;"><path d="${c.d}"/></svg>`;
  }).join('');
}

// Generador de nubes cumulus espumosas con volumen (luz blanca arriba + sombra celeste abajo)
function makeCumulusSVG(variant = 0) {
  if (variant === 0) {
    return `<svg viewBox="0 0 280 120" xmlns="http://www.w3.org/2000/svg">
      <path fill="#FFFFFF" d="M22 104 C8 104 4 86 18 76 C14 54 34 38 56 44 C64 20 96 10 122 24 C138 6 176 8 190 30 C216 26 238 42 238 62 C258 64 268 82 258 98 C254 104 246 104 238 104 Z"/>
      <path fill="#D8ECFA" opacity="0.72" d="M24 104 C38 92 60 90 78 96 C96 86 124 88 142 96 C166 86 196 88 214 96 C230 92 246 95 256 102 L240 104 Z"/>
    </svg>`;
  }
  if (variant === 1) {
    return `<svg viewBox="0 0 260 116" xmlns="http://www.w3.org/2000/svg">
      <path fill="#FFFFFF" d="M18 102 C6 98 4 80 20 70 C20 46 44 30 68 38 C82 14 118 8 142 26 C162 12 198 18 206 42 C228 40 248 56 244 78 C254 88 248 102 232 102 Z"/>
      <path fill="#DCEEFB" opacity="0.68" d="M20 102 C44 90 78 92 104 98 C134 88 172 88 198 96 C216 92 232 95 242 102 Z"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 300 124" xmlns="http://www.w3.org/2000/svg">
    <path fill="#FFFFFF" d="M24 108 C8 106 4 86 22 76 C22 50 50 32 76 42 C92 16 128 8 154 24 C174 8 212 14 224 40 C248 34 274 50 272 74 C290 80 294 100 276 108 Z"/>
    <path fill="#D3E8F9" opacity="0.72" d="M24 108 C54 94 94 96 126 102 C164 90 212 92 246 100 C260 98 272 101 280 108 Z"/>
  </svg>`;
}

function buildAvionOrganicClouds(containerId, specs) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = specs.map((s) => {
    const svg = makeCumulusSVG(s.shape);
    return `<div class="cumulus-puff" style="bottom:${s.bottom}px;width:clamp(${Math.round(s.w*0.58)}px,${(s.w/9.5).toFixed(1)}vw,${s.w}px);animation-duration:${s.dur}s;animation-delay:${s.delay}s;">${svg}</div>`;
  }).join('');
}

// Monumentos turísticos GRANDES, NÍTIDOS Y BIEN VISIBLES (no tapados por los cerros)
const GROUNDED_MONUMENTS = [
  {
    name: 'eiffel',
    tier: 'far',
    w: 152,
    vb: '1122 214 140 148',
    transform: 'translate(1192,288) rotate(-40) translate(-1192,-288)',
    fill: '#5D7080',
    d: 'M1188.31,323.86l3.7-3.66-2.13-1.82c1.82-6.05,4.23-12.63,7.38-19.65l2.96-1.86-1.52-1.29c6.19-13.09,14.93-27.56,27.29-42.67l.81.68,4.1-4.83-2.06-1.75,5.37-6.32-.8-.68-5.36,6.33-2.06-1.75-4.11,4.84.79.67c-12.92,14.64-25.78,25.6-37.7,33.81l-1.52-1.28-1.36,3.22c-6.41,4.24-12.52,7.68-18.2,10.46l-2.13-1.82-3,4.24c-19.35,8.65-32.36,9.52-32.36,9.52l13.14,11.17c6.46-7.59,18.73-7.76,27.41-.39,8.69,7.39,10.51,19.53,4.05,27.12l13.14,11.17s-1.25-12.98,4.17-33.46ZM1171.82,303.04c3.01-1.93,8.07-5.33,12.76-9.35l4.55,3.87c-3.21,5.28-5.76,10.81-7.16,14.1l-10.15-8.62Z',
  },
  {
    name: 'cristo',
    tier: 'mid',
    w: 118,
    vb: '842 232 132 126',
    transform: 'translate(908,295) rotate(44) translate(-908,-295)',
    fill: '#F1F5F9',
    d: 'M914.1,242.77l-.62.47c.14-.5-.47-.39-.47-.39l-2.42,2.65c.19-.45-.48-.66-.48-.66l-2.62,3.58c-.83,1.53-.53,3.1-.53,3.1l-.57.58-.43-.25-1.86,3.75-3.65,4.29-1.85,3.25-8.73,6.56-4.77,4.38-9.34-7.01s-2.56-.9-4.07,1.4c0,0-2.42,2.6-.57,4.7,1.85,2.11,7.82,8.42,7.82,8.42l-3.16,4.81-1.76,2.78-1.15,2.64-1.75,2.61-.57,2.09s-4.15,6.03-4.27,6.11c-.11.08-4.21,4.54-4.21,4.54l-.1.44-.46.67s-1.6.03-2.91,1.15l-2.98,3.3s.33.62.74.34l-2.1,2.9s.02.64.48.4l-.34.7s.25.78.79.44l.21-.25s.05.63.54.3l.63-.78s.02.69.69.16c.67-.55,3.02-2.71,3.02-2.71,0,0,1.65-1.09,3.24-3.71l1.43-1.53s5.74,1.96,10.41.51l5.19-6.86,6.92-4.09,12.12,9.85s.41-.24.64-.79l1.55,1.16s.43.18,1.19,0l5.64,4.63s1.02.79,2.14.6l28.67,23.31,13.45-16.54-18.26-14.84s.58-1,0-1.73l-7.69-6.25s-.02-.98-.61-1.29l-23.35-17.42,2.27-5.49,6.77-10.44s.24-4.19-3.25-8.66l.77-1.63c2.25-2.1,2.98-3.94,2.98-3.94,0,0,1.63-2.74,2.02-3.5.4-.78-.29-.65-.29-.65l.63-.77c.21-.56-.4-.48-.4-.48l.2-.25c.23-.59-.59-.67-.59-.67Z',
  },
  {
    name: 'pisa',
    tier: 'mid',
    w: 88,
    vb: '1058 190 66 112',
    transform: 'translate(1091,246) rotate(-4) translate(-1091,-246)',
    fill: '#F7F3EA',
    d: 'M1102.72,280.46c.08-.45-.23-.95-.88-1.49l3.01-14.29c.81-.24,1.31-.6,1.4-1.05.09-.44-.22-.94-.87-1.48l3-14.3c.82-.25,1.31-.6,1.41-1.04.09-.44-.22-.95-.88-1.47l3.01-14.31c.81-.25,1.3-.59,1.39-1.03.1-.45-.22-.95-.86-1.49l2.97-14.14c.17-.83-1.15-2-3.4-3.15l1.96-9.33c.29-1.39-4.44-3.47-10.56-4.65-6.13-1.19-11.32-1.01-11.61.37l-1.96,9.33c-2.55.21-4.24.8-4.41,1.64l-2.97,14.14c-.81.25-1.31.59-1.4,1.04-.09.45.22.95.87,1.48l-3.01,14.31c-.81.25-1.31.59-1.4,1.03-.08.45.23.96.87,1.49l-3,14.29c-.81.26-1.32.61-1.4,1.05-.1.45.22.94.87,1.48l-3.01,14.3c-.82.26-1.31.59-1.41,1.03-.08.45.23.95.87,1.48l-3.39,16.17,30.76,2.15,2.63-12.54c.82-.25,1.31-.6,1.41-1.04ZM1087.03,214.21c.2-.95,1.04-1.58,1.88-1.43.83.17,1.36,1.08,1.15,2.02l-1.57,7.49c-1.17-.04-2.23-.05-3.16,0l1.7-8.09ZM1083.5,231.03c.19-.95,1.03-1.59,1.87-1.42.84.16,1.36,1.07,1.15,2.01l-1.56,7.5c-1.17-.05-2.23-.06-3.16,0l1.7-8.09ZM1079.95,247.87c.2-.96,1.05-1.6,1.88-1.43.84.17,1.36,1.06,1.16,2.01l-1.57,7.49c-1.17-.05-2.24-.05-3.16,0l1.69-8.07ZM1074.72,272.76l1.69-8.08c.21-.95,1.05-1.58,1.89-1.42.84.15,1.36,1.06,1.16,2.01l-1.58,7.49c-1.16-.04-2.22-.05-3.15,0ZM1092.76,214.33c.2-.96,1.05-1.59,1.88-1.43.85.17,1.36,1.07,1.15,2.02l-1.66,7.92c-1.07-.16-2.1-.28-3.08-.36l1.71-8.15ZM1089.23,231.15c.2-.96,1.04-1.59,1.88-1.43.85.16,1.36,1.06,1.16,2.03l-1.66,7.91c-1.07-.16-2.1-.28-3.09-.37l1.72-8.14ZM1085.69,247.97c.2-.95,1.04-1.59,1.87-1.43.85.16,1.37,1.06,1.16,2.01l-1.67,7.92c-1.06-.15-2.09-.26-3.08-.36l1.72-8.15ZM1080.45,272.93l1.71-8.14c.2-.95,1.04-1.59,1.89-1.43.84.17,1.36,1.06,1.15,2.01l-1.67,7.92c-1.07-.15-2.09-.27-3.08-.37Z',
  },
  {
    name: 'tajmahal',
    tier: 'far',
    w: 170,
    vb: '952 192 126 112',
    transform: 'translate(1015,248) rotate(8) translate(-1015,-248)',
    fill: '#FAF6EE',
    d: 'M1064.79,261.94l-.65.08-1.72-11.12.47-.06-.1-.75-.49.07-1.84-11.86.43-.06-.1-.75-.45.07-.11-.69-.32-2.39.89-1.11-.99.13c.31-1.93-1.61-2.75-1.98-2.89-.83-.34-.98-.55-.98-.55,0,0-.08.24-.79.79-.32.24-1.94,1.54-1.14,3.33l-.98.13,1.16.84.32,2.38.09.71-.47.05.11.74.44-.05,1.38,11.93-.48.06.1.74.47-.06,1.3,11.18-.65.1.1.74.63-.09.99,8.47-6.48.88-.84-5.4.41-.06-.07-.48-.41.07-1.11-7.12.31-.05-.06-.47-.31.03-1.2-7.59.29-.03-.06-.49-.29.04-.07-.44-.21-1.53.57-.71-.62.09c.18-1.23-1.03-1.76-1.28-1.86-.52-.22-.62-.36-.62-.36,0,0-.06.16-.51.51-.2.15-1.24.98-.74,2.12l-.62.08.74.54.21,1.52.06.44-.29.04.07.48.27-.03.89,7.61-.32.05.07.49.29-.05.84,7.16-.41.05.06.47.4-.06.63,5.43-1.94.26-3.11-22.97-.57.08-.79-5.81.28-.45-.34.05c-.06-.75-.62-1.12-.73-1.19-.11-.07-.18-.13-.24-.18l-.03-.19-.17-.65.02.67v.19c-.03.06-.08.14-.17.24-.09.1-.52.58-.39,1.33l-.35.05.4.36.79,5.8-2.23.3-.83-6.08.29-.45-.36.05c-.06-.75-.6-1.11-.72-1.19-.12-.07-.19-.13-.24-.17l-.04-.2-.17-.65.03.67v.21c-.03.05-.08.13-.17.22-.09.12-.53.6-.39,1.34l-.34.05.39.36.82,6.09-1.41.2-.5-3.66c.73-3.5-2.73-4.96-3.38-5.22-1.42-.59-1.68-.93-1.68-.93,0,0-.15.41-1.36,1.35-.56.42-3.51,2.74-1.87,5.94l.5,3.65-1.1.15-1.19-8.82c2.04-9.75-7.57-13.79-9.37-14.52-1.92-.8-3.08-1.44-3.75-1.88.14-.22.21-.47.17-.74-.06-.47-.43-.8-.86-.89.18-.14.29-.36.25-.61-.02-.19-.13-.36-.28-.45l-.43-1.73-.56-2.21.06,2.29.05,1.76c-.12.15-.19.33-.17.53.04.25.21.43.42.52-.4.2-.65.63-.58,1.09.03.27.18.49.37.67-.54.6-1.48,1.52-3.13,2.81-1.54,1.18-9.74,7.63-5.16,16.49l1.2,8.82-1.12.15-.49-3.65c.74-3.5-2.72-4.96-3.37-5.22-1.42-.59-1.68-.95-1.68-.95,0,0-.15.41-1.37,1.36-.55.42-3.5,2.73-1.86,5.93l.5,3.66-1.42.2-.82-6.1.29-.45-.35.04c-.07-.74-.61-1.09-.73-1.18-.12-.08-.19-.13-.24-.18l-.05-.19-.15-.65.02.67v.21c-.03.06-.1.13-.17.22-.08.1-.52.6-.38,1.33l-.35.05.38.36.82,6.1-2.23.3-.78-5.81.28-.43-.35.04c-.05-.75-.61-1.11-.73-1.19-.12-.07-.19-.12-.24-.18l-.04-.19-.15-.66v.67s.02.2.02.2c-.05.06-.09.13-.19.24-.08.1-.51.59-.38,1.33l-.34.06.4.35.78,5.81-.57.08,3.11,22.98-1.93.25-.83-5.38.4-.06-.06-.46-.42.05-1.1-7.11.3-.05-.06-.47-.31.04-1.18-7.59.29-.04-.07-.48-.29.03-.07-.43-.21-1.54.58-.71-.64.08c.19-1.22-1.03-1.76-1.27-1.85-.52-.22-.62-.36-.62-.36,0,0-.06.16-.51.52-.21.16-1.24.98-.73,2.12l-.63.08.74.54.21,1.53.04.44-.28.04.05.48.29-.03.89,7.63-.32.03.06.47.31-.03.83,7.15-.41.05.06.48.4-.05.64,5.43-6.49.88-1.31-8.43.64-.07-.11-.76-.64.09-1.73-11.12.47-.06-.11-.74-.48.07-1.84-11.86.44-.05-.1-.75-.46.05-.1-.69-.33-2.39.88-1.11-.98.14c.29-1.94-1.61-2.75-1.98-2.9-.83-.35-.97-.56-.97-.56,0,0-.09.25-.8.79-.31.24-1.94,1.55-1.13,3.33l-.99.13,1.15.82.33,2.39.09.7-.46.06.1.75.44-.06,1.38,11.93-.48.05.1.75.46-.06,1.31,11.18-.64.08.1.75.62-.08.98,8.46.94,6.91,1.55,11.49,94.11-12.76-1.75-12.98-.74-5.41-1.31-8.44.63-.08-.1-.74ZM1025.36,276.65l-12.68,1.71s-1.23-9.02-1.9-13.94c-.58-4.35,5.46-7.43,5.46-7.43,0,0,6.64,1.36,7.23,5.69.67,4.94,1.89,13.96,1.89,13.96Z',
  },
  {
    name: 'coliseo',
    tier: 'far',
    w: 146,
    vb: '842 326 98 98',
    transform: 'translate(891,375) rotate(72) translate(-891,-375)',
    fill: '#E8DBC6',
    d: 'M882.83,419.92c1.38-.22,1.6-.49,1.6-.49,0-.04,0-.08,0-.1l12.34,5.82,1.36-3.51-8.5-3.27c-1.02-.38-1.52-1.54-1.13-2.56.39-1.04,1.82-1.43,2.84-1.04l8.21,3.15.96-2.49-9.91-3.81c-1.25-.48-1.92-1.79-1.49-2.91.43-1.13,2.15-1.52,3.4-1.05l9.56,3.67,1.09-2.85-10.63-4.08c-1.37-.53-2.09-1.95-1.62-3.2.49-1.22,2.36-1.66,3.73-1.13l10.26,3.93,1.22-3.2-11.27-4.32c-1.47-.57-2.16-2.34-1.53-3.98.62-1.62,2.73-2.33,4.2-1.76l10.86,4.17,1.33-3.45-11.28-4.32c-1.46-.57-2.16-2.34-1.54-3.98.64-1.62,2.74-2.32,4.22-1.76l10.87,4.17,1.47-3.81-11.3-4.33c-1.47-.56-2.16-2.34-1.54-3.97.62-1.63,2.74-2.33,4.22-1.77l10.89,4.18,4.08-10.64-11.31-4.34c-1.47-.57-2.16-2.34-1.53-3.97.62-1.63,2.74-2.33,4.21-1.76l10.91,4.18,1.13-2.96-10.69-4.1c-1.37-.52-2.03-2.12-1.49-3.54.55-1.44,2.49-2.04,3.87-1.52l10.31,3.96,1.01-2.62-9.53-3.64c-1.16-.45-1.78-1.72-1.36-2.83.43-1.11,2.05-1.52,3.23-1.07l9.19,3.53.87-2.25-9.21-3.53c-1.13-.42-1.82-1.35-1.55-2.05.27-.71,1.71-.81,2.82-.38l8.91,3.42,1.04-2.69-30.69-7.54s-12.31,11.35-18.02,29.93l1.48.57-.72,1.91-1.65-.63-.11,2.77,1.09.42-1.74,4.55-3.54-1.35-2.17,5.65-7.3.33-2.18-.83-3.13-1.21-1.6.71-.6,1.56-9.01-.32-2.6,1.49s-2.35,17.52,6.43,28.85l2.87.64,1.99,2.15,2.8,1.42c.39,1.26.67,1.96.67,1.96,1.08.02,1.83-.55,1.83-.55l7.33,3.69c.29,1.19.52,1.8.52,1.8,1.74-.5,2.21-.43,2.21-.43l8.01,4.03c.03.93.06,1.44.06,1.44ZM890.91,357.65c.61-1.58,2.66-2.27,4.1-1.72l8.32,3.19-2.19,5.73-8.72-3.34c-1.43-.55-2.1-2.27-1.5-3.85ZM880.3,376.35c.53-1.4,2.58-1.92,4.04-1.35l8.56,3.28-1.94,5.07-8.97-3.44c-1.48-.56-2.23-2.16-1.7-3.56Z',
  },
  {
    name: 'bigben',
    tier: 'mid',
    w: 94,
    vb: '896 184 96 138',
    transform: 'translate(944,253) rotate(26) translate(-944,-253)',
    fill: '#DFD2BE',
    d: 'M941.36,236.39l-3.12-7.14-1.22.53-6.62-6.74-2.97-6.8-.62.27-.62-1.41s-6-6.57-13.66-18.98c3.89,14.05,4.63,22.92,4.63,22.92l.62,1.41-.63.28,2.97,6.8.45,9.44-1.23.53,3.13,7.14-1,.43,32.73,74.95,20.88-9.11-32.73-74.96-1.01.44ZM938.74,256.1c-3.64,1.59-7.9-.08-9.5-3.72-1.59-3.65.08-7.91,3.72-9.5,3.65-1.58,7.91.08,9.5,3.72,1.59,3.65-.08,7.91-3.73,9.5Z',
  },
];

function buildRoadLandmarks() {
  const farEl = document.getElementById('road-landmarks-far');
  const midEl = document.getElementById('road-landmarks-mid');
  if (!farEl || !midEl) return;

  const farItems = GROUNDED_MONUMENTS.filter((m) => m.tier === 'far');
  const midItems = GROUNDED_MONUMENTS.filter((m) => m.tier === 'mid');

  farEl.innerHTML = farItems.map((m, idx) => {
    const dur = 54;
    const delay = -(idx * (dur / farItems.length)).toFixed(1);
    return `<svg class="road-landmark" viewBox="${m.vb}" style="width:${m.w}px;animation-duration:${dur}s;animation-delay:${delay}s;">
      <g transform="${m.transform}"><path fill="${m.fill}" d="${m.d}"/></g>
    </svg>`;
  }).join('');

  midEl.innerHTML = midItems.map((m, idx) => {
    const dur = 36;
    const delay = -(idx * (dur / midItems.length) + 4).toFixed(1);
    return `<svg class="road-landmark" viewBox="${m.vb}" style="width:${m.w}px;animation-duration:${dur}s;animation-delay:${delay}s;">
      <g transform="${m.transform}"><path fill="${m.fill}" d="${m.d}"/></g>
    </svg>`;
  }).join('');
}

function buildRoadTrees() {
  const el = document.getElementById('road-trees-track');
  if (!el) return;
  const count = isMobilePerf ? 7 : 10;
  let html = '';
  for (let i = 0; i < count; i++) {
    const scale = (0.72 + ((i * 19) % 42) / 100).toFixed(2);
    const delay = -(i * (18 / count)).toFixed(2);
    const isPine = i % 2 === 0;
    const body = isPine
      ? `<rect x="17" y="40" width="6" height="16" rx="2" fill="#6D4C41"/>
         <polygon points="20,4 4,34 36,34" fill="#3B7C40"/>
         <polygon points="20,14 7,42 33,42" fill="#4E9951"/>`
      : `<rect x="17" y="34" width="6" height="22" rx="2" fill="#6D4C41"/>
         <circle cx="20" cy="24" r="16" fill="#4D954C"/>
         <circle cx="13" cy="27" r="10" fill="#63B05E"/>
         <circle cx="27" cy="28" r="9" fill="#3D7C3E"/>`;

    html += `<svg class="road-tree" viewBox="0 0 40 56" style="width:${Math.round(38 * scale)}px;animation-delay:${delay}s;">${body}</svg>`;
  }
  el.innerHTML = html;
}

buildSkyClouds();
buildAvionOrganicClouds('avion-clouds-back', [
  { bottom: 34, w: 300, dur: 52, delay: -4,  shape: 2 },
  { bottom: 72, w: 235, dur: 60, delay: -20, shape: 0 },
  { bottom: 22, w: 270, dur: 46, delay: -34, shape: 1 },
  { bottom: 56, w: 255, dur: 56, delay: -44, shape: 0 },
]);
buildAvionOrganicClouds('avion-clouds-front', [
  { bottom: -10, w: 340, dur: 32, delay: -2,  shape: 2 },
  { bottom: 18,  w: 265, dur: 38, delay: -14, shape: 0 },
  { bottom: -8,  w: 295, dur: 29, delay: -24, shape: 1 },
  { bottom: 10,  w: 250, dur: 35, delay: -32, shape: 2 },
]);
buildRoadLandmarks();
buildRoadTrees();

const parallaxLayers = Array.from(document.querySelectorAll('#paper-diorama .pc-layer')).map((el) => ({
  el,
  depth: parseFloat(el.dataset.depth || '0.2'),
}));

function syncScene(palette) {
  document.body.dataset.scene = palette.scene;
}

/* ==========================================================================
   2. NÚCLEO WEBASSEMBLY PARA FÍSICA DE RESORTE AMORTIGUADO
   ========================================================================== */
const WASM_SPRING_BYTES = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x09, 0x01, 0x60, 0x05, 0x7f, 0x7d, 0x7d, 0x7d, 0x7d, 0x00,
  0x03, 0x02, 0x01, 0x00,
  0x05, 0x03, 0x01, 0x00, 0x01,
  0x07, 0x0e, 0x02, 0x03, 0x6d, 0x65, 0x6d, 0x02, 0x00, 0x04, 0x73, 0x74, 0x65, 0x70, 0x00, 0x00,
  0x0a, 0x40, 0x01, 0x3e, 0x01, 0x02, 0x7d,
  0x20, 0x00, 0x2a, 0x02, 0x00, 0x21, 0x05,
  0x20, 0x00, 0x2a, 0x02, 0x04, 0x21, 0x06,
  0x20, 0x01, 0x20, 0x05, 0x93, 0x20, 0x02, 0x94, 0x20, 0x06, 0x20, 0x03, 0x94, 0x93,
  0x20, 0x04, 0x94, 0x20, 0x06, 0x92, 0x22, 0x06,
  0x20, 0x04, 0x94, 0x20, 0x05, 0x92, 0x21, 0x05,
  0x20, 0x00, 0x20, 0x05, 0x38, 0x02, 0x00,
  0x20, 0x00, 0x20, 0x06, 0x38, 0x02, 0x04,
  0x0b,
]);

class SpringBank {
  constructor(count) {
    this.count = count;
    this.targets = new Float32Array(count);
    this.stiffness = new Float32Array(count);
    this.damping = new Float32Array(count);
    this.fallback = new Float32Array(count * 2);
    this.wasm = null;
    this.f32 = null;

    WebAssembly.instantiate(WASM_SPRING_BYTES).then(({ instance }) => {
      this.wasm = instance.exports;
      this.f32 = new Float32Array(this.wasm.mem.buffer);
      this.f32.set(this.fallback.subarray(0, count * 2), 0);
    }).catch(() => {});
  }

  setImmediate(idx, val) {
    this.targets[idx] = val;
    this.fallback[idx * 2] = val;
    this.fallback[idx * 2 + 1] = 0;
    if (this.f32) {
      this.f32[idx * 2] = val;
      this.f32[idx * 2 + 1] = 0;
    }
  }

  configure(idx, target, k = 178, c = 22) {
    this.targets[idx] = target;
    this.stiffness[idx] = k;
    this.damping[idx] = c;
  }

  stepAll(dt) {
    const substeps = dt > 0.018 ? 2 : 1;
    const h = dt / substeps;
    for (let s = 0; s < substeps; s++) {
      if (this.wasm && this.f32) {
        for (let i = 0; i < this.count; i++) {
          this.wasm.step(i * 8, this.targets[i], this.stiffness[i], this.damping[i], h);
        }
      } else {
        for (let i = 0; i < this.count; i++) {
          const pIdx = i * 2;
          const pos = this.fallback[pIdx];
          const vel = this.fallback[pIdx + 1];
          const acc = (this.targets[i] - pos) * this.stiffness[i] - vel * this.damping[i];
          const nVel = vel + acc * h;
          this.fallback[pIdx + 1] = nVel;
          this.fallback[pIdx] = pos + nVel * h;
        }
      }
    }
  }

  get(idx) {
    return this.f32 ? this.f32[idx * 2] : this.fallback[idx * 2];
  }
}

/* ==========================================================================
   3. MICRO AUDIO SINTÉTICO TÁCTIL (0 KB)
   ========================================================================== */
let audioCtx = null;
function playTactileTone(freq = 500, duration = 0.055, vol = 0.025) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.68, audioCtx.currentTime + duration);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {}
}

/* ==========================================================================
   4. ESCENA THREE.JS CALIBRADA (COLORES EXACTOS #E2103F Y #706F6F SIN VELO LECHOSO)
   ========================================================================== */
const canvas = document.getElementById('webgl-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobilePerf ? 1.75 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.09;

const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);

const shadowRes = isMobilePerf ? 1024 : 2048;
const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
keyLight.position.set(-1.3, 1.9, 7.6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(shadowRes, shadowRes);
keyLight.shadow.camera.near = 1;
keyLight.shadow.camera.far = 22;
keyLight.shadow.camera.left = -6.5;
keyLight.shadow.camera.right = 6.5;
keyLight.shadow.camera.top = 6.5;
keyLight.shadow.camera.bottom = -6.5;
keyLight.shadow.bias = -0.0005;
keyLight.shadow.normalBias = 0.02;
keyLight.shadow.radius = isMobilePerf ? 5.0 : 6.5;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xf8fafc, 0.72);
fillLight.position.set(3.8, -1.0, 6.2);
scene.add(fillLight);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe6e8eb, 0.68);
scene.add(hemiLight);

const shadowCatcher = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 24),
  new THREE.ShadowMaterial({ opacity: isMobilePerf ? 0.025 : 0.032 })
);
shadowCatcher.position.set(0, 0, -1.65);
shadowCatcher.receiveShadow = true;
scene.add(shadowCatcher);

// Geometría exacta de esquinas redondeadas
const CARD_W = 3.40;
const CARD_H = 2.14;
const CARD_R = 0.17;
const EXTRUDE_DEPTH = 0.038;
const BEVEL = 0.012;

function createCardShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

const cardShape = createCardShape(CARD_W, CARD_H, CARD_R);

const bodyGeo = new THREE.ExtrudeGeometry(cardShape, {
  depth: EXTRUDE_DEPTH,
  bevelEnabled: true,
  bevelThickness: BEVEL,
  bevelSize: BEVEL,
  bevelSegments: isMobilePerf ? 4 : 6,
  curveSegments: isMobilePerf ? 14 : 20,
});
bodyGeo.translate(0, 0, -EXTRUDE_DEPTH / 2);

const faceGeo = new THREE.ShapeGeometry(cardShape, isMobilePerf ? 14 : 20);
const posAttr = faceGeo.attributes.position;
const uvAttr = faceGeo.attributes.uv;
for (let i = 0; i < posAttr.count; i++) {
  uvAttr.setXY(i, (posAttr.getX(i) + CARD_W / 2) / CARD_W, (posAttr.getY(i) + CARD_H / 2) / CARD_H);
}

let activeCardData = { ...DEFAULT_CARD_DATA };
let loadedLogoCanvas = null;
let currentPalette = PALETTES[0];
syncScene(currentPalette);
let activeMaps = createCardMaps(currentPalette, activeCardData, isMobilePerf, loadedLogoCanvas);

const rimMaterial = new THREE.MeshPhysicalMaterial({
  color: currentPalette.rimEdge,
  metalness: 0.35,
  roughness: 0.32,
  envMapIntensity: 0.45,
});

const frontMaterial = new THREE.MeshPhysicalMaterial({
  map: activeMaps.frontTex,
  roughnessMap: activeMaps.roughTex,
  metalness: 0.02,
  roughness: 0.86,
  clearcoat: 0.06,
  clearcoatRoughness: 0.42,
  envMapIntensity: 0.14,
  polygonOffset: true,
  polygonOffsetFactor: -1,
});

const backMaterial = new THREE.MeshPhysicalMaterial({
  map: activeMaps.backTex,
  metalness: 0.01,
  roughness: 0.90,
  clearcoat: 0.03,
  clearcoatRoughness: 0.48,
  envMapIntensity: 0.10,
  polygonOffset: true,
  polygonOffsetFactor: -1,
});

function createCardMesh(role) {
  const group = new THREE.Group();
  group.userData.role = role;

  const body = new THREE.Mesh(bodyGeo, rimMaterial);
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData.role = role;
  group.add(body);

  const zFace = EXTRUDE_DEPTH / 2 + BEVEL + 0.0008;

  const front = new THREE.Mesh(faceGeo, frontMaterial);
  front.position.z = zFace;
  front.receiveShadow = true;
  front.userData.role = role;
  group.add(front);

  const back = new THREE.Mesh(faceGeo, backMaterial);
  back.position.z = -zFace;
  back.rotation.y = Math.PI;
  back.receiveShadow = true;
  back.userData.role = role;
  group.add(back);

  return group;
}

const stage = new THREE.Group();
scene.add(stage);

const cardTop = createCardMesh('top');
const cardBottom = createCardMesh('bottom');
stage.add(cardTop, cardBottom);

/* ==========================================================================
   5. WEB WORKER: PUNTILLEO / MICRO-RELIEVE ESTILO HAVAIANAS
   ========================================================================== */
const worker = new Worker('./engine.worker.js', { type: 'module' });
worker.postMessage({
  type: 'BUILD_PAPER_MAPS',
  width: isMobilePerf ? 512 : 1024,
  height: isMobilePerf ? 320 : 640,
});
worker.onmessage = (e) => {
  if (e.data?.type === 'PAPER_MAPS_READY') {
    const { width, height, normalBuffer } = e.data;
    const paperNormalTex = new THREE.DataTexture(new Uint8Array(normalBuffer), width, height, THREE.RGBAFormat);
    paperNormalTex.colorSpace = THREE.NoColorSpace;
    paperNormalTex.anisotropy = isMobilePerf ? 2 : 4;
    paperNormalTex.needsUpdate = true;

    frontMaterial.normalMap = paperNormalTex;
    frontMaterial.normalScale.set(0.14, 0.14); // Tacto nítido estilo Havaianas en el frente
    frontMaterial.needsUpdate = true;

    backMaterial.normalMap = paperNormalTex;
    backMaterial.normalScale.set(0.03, 0.03); // Muy suave atrás para no afectar texto ni QR
    backMaterial.needsUpdate = true;
  }
};

/* ==========================================================================
   6. BANCO DE RESORTES WASM (POSICIONES + ZOOM + PAN + PARALLAX)
   ========================================================================== */
const MIN_ZOOM = 1.0;
const MAX_ZOOM = 2.4;

const springs = new SpringBank(23);
springs.setImmediate(12, 12);
springs.setImmediate(13, 0.68);
springs.setImmediate(20, 1.0);

let currentMode = 'front';
let inspectTarget = null;
let isOpened = false;
let isBlockedByInvalid = false;
let targetZoom = 1.0;
let targetPanX = 0;
let targetPanY = 0;

const inspectBar = document.getElementById('inspect-bar');
const inspectLabel = document.getElementById('inspect-label');
const btnInspectClose = document.getElementById('btn-inspect-close');
const btnZoomIn = document.getElementById('btn-zoom-in');
const btnZoomOut = document.getElementById('btn-zoom-out');
const btnZoomReset = document.getElementById('btn-zoom-reset');
const microHint = document.getElementById('micro-hint');

function clampPan(px, py, zoomVal) {
  if (zoomVal <= 1.04) return [0, 0];
  const factor = (zoomVal - 1.0) / (MAX_ZOOM - 1.0);
  const maxX = 1.55 * factor + 0.18;
  const maxY = 1.00 * factor + 0.12;
  return [
    THREE.MathUtils.clamp(px, -maxX, maxX),
    THREE.MathUtils.clamp(py, -maxY, maxY),
  ];
}

function setZoom(nextZoom, resetPanIfOne = true) {
  targetZoom = THREE.MathUtils.clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
  if (targetZoom <= 1.04 && resetPanIfOne) {
    targetPanX = 0;
    targetPanY = 0;
  } else {
    [targetPanX, targetPanY] = clampPan(targetPanX, targetPanY, targetZoom);
  }
  btnZoomReset.textContent = `${Math.round(targetZoom * 100)}%`;
  springs.configure(20, targetZoom, 190, 24);
  springs.configure(21, targetPanX, 200, 24);
  springs.configure(22, targetPanY, 200, 24);
  updateCameraTarget();
}

let cachedFocusZ = 0;
let cachedBaseDist = 9;

function updateCameraTarget() {
  const cameraDist = Math.max(1.30, cachedBaseDist / targetZoom);
  springs.configure(12, cachedFocusZ + cameraDist, 155, 22);
}

function updateTargets() {
  const aspect = window.innerWidth / window.innerHeight;
  const isNarrow = aspect < 0.95;

  let tPos = [0, 1.38, 0], tRot = [0, 0, 0];
  let bPos = [0, -1.04, 0], bRot = [0, Math.PI, 0];
  let boxW = 4.15, boxH = 5.95;
  cachedFocusZ = 0;

  if (inspectTarget === 'top') {
    tPos = [0, 0.0, 0.78];
    tRot = [0, 0, 0];
    bPos = [0, -5.8, -2.6];
    bRot = [0.22, Math.PI, 0];
    boxW = isNarrow ? 3.58 : 3.90;
    boxH = isNarrow ? 2.55 : 2.85;
    cachedFocusZ = 0.78;
    inspectLabel.textContent = 'Frente';
    inspectBar.classList.add('is-visible');
    inspectBar.setAttribute('aria-hidden', 'false');
    microHint.classList.add('is-hidden');
  } else if (inspectTarget === 'bottom') {
    tPos = [0, 5.8, -2.6];
    tRot = [-0.22, 0, 0];
    bPos = [0, 0.0, 0.78];
    bRot = [0, Math.PI, 0];
    boxW = isNarrow ? 3.58 : 3.90;
    boxH = isNarrow ? 2.55 : 2.85;
    cachedFocusZ = 0.78;
    inspectLabel.textContent = 'Dorso y QR';
    inspectBar.classList.add('is-visible');
    inspectBar.setAttribute('aria-hidden', 'false');
    microHint.classList.add('is-hidden');
  } else {
    inspectBar.classList.remove('is-visible');
    inspectBar.setAttribute('aria-hidden', 'true');
    microHint.classList.remove('is-hidden');

    if (currentMode === 'front') {
      tPos = [0, isNarrow ? 1.34 : 1.38, 0];
      tRot = [0, 0, 0];
      bPos = [0, -1.04, 0];
      bRot = [0, Math.PI, 0];
      boxW = isNarrow ? 4.78 : 4.25;
      boxH = isNarrow ? 6.58 : 6.05;
    } else {
      if (isNarrow) {
        tPos = [-0.12, 1.34, 0.34];
        tRot = [-0.13, 0.32, 0.16];
        bPos = [0.14, -1.14, -0.30];
        bRot = [0.12, Math.PI - 0.30, -0.14];
        boxW = 4.90;
        boxH = 6.55;
      } else {
        tPos = [-1.42, 0.22, 0.34];
        tRot = [-0.15, 0.38, 0.20];
        bPos = [1.46, -0.22, -0.32];
        bRot = [0.13, Math.PI - 0.34, -0.14];
        boxW = 7.15;
        boxH = 4.05;
      }
    }
  }

  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const distV = (boxH / 2) / Math.tan(vFov / 2);
  const distH = (boxW / 2) / (Math.tan(vFov / 2) * aspect);
  const extraPad = inspectTarget ? 0.22 : (isNarrow ? 1.04 : 0.88);
  cachedBaseDist = Math.max(distV, distH) + extraPad;

  const K = 178, C = 22.0;
  tPos.forEach((v, i) => springs.configure(i, v, K, C));
  tRot.forEach((v, i) => springs.configure(3 + i, v, K, C));
  bPos.forEach((v, i) => springs.configure(6 + i, v, K, C));
  bRot.forEach((v, i) => springs.configure(9 + i, v, K, C));
  updateCameraTarget();
}

springs.setImmediate(1, -1.0);
springs.setImmediate(2, -1.6);
springs.setImmediate(7, -2.4);
springs.setImmediate(8, -2.0);
updateTargets();

/* ==========================================================================
   7. RECONSTRUIR TEXTURAS & SELECTOR DE LOS 2 MODOS (CARRETERA / AVIÓN)
   ========================================================================== */
const paletteBar = document.getElementById('palette-bar');
const hudDot = document.getElementById('hud-dot');
const peekSub = document.getElementById('peek-sub');
const overlay = document.getElementById('envelope-overlay');

function refreshTextures() {
  const oldMaps = activeMaps;
  activeMaps = createCardMaps(currentPalette, activeCardData, isMobilePerf, loadedLogoCanvas);

  frontMaterial.map = activeMaps.frontTex;
  frontMaterial.roughnessMap = activeMaps.roughTex;
  frontMaterial.needsUpdate = true;

  backMaterial.map = activeMaps.backTex;
  backMaterial.needsUpdate = true;

  rimMaterial.color.set(currentPalette.rimEdge);

  if (oldMaps) {
    oldMaps.frontTex.dispose();
    oldMaps.backTex.dispose();
    oldMaps.roughTex.dispose();
  }
}

function syncUIWithCardData() {
  const rec = activeCardData.recipient || 'Viajero Invitado';
  const fromStr = activeCardData.sender ? `De ${activeCardData.sender} · ` : '';
  const amt = activeCardData.amount || 'EXPERIENCIA';

  document.getElementById('envelope-recipient').textContent = `Para ${rec}`;
  document.getElementById('envelope-sender').textContent = `${fromStr}${amt}`;
  document.getElementById('hud-amount').textContent = amt.replace(' ARS', '');
}

function applyPalette(palette, silent = false) {
  currentPalette = palette;
  const root = document.documentElement.style;
  root.setProperty('--accent', palette.base);
  root.setProperty('--accent-light', makeThemedColor(palette.base, 10));
  root.setProperty('--accent-dark', palette.baseDark || makeThemedColor(palette.base, -18));
  root.setProperty('--seal-a', palette.sealA);
  root.setProperty('--seal-b', palette.sealB);
  root.setProperty('--seal-c', palette.sealC);
  hudDot.style.background = palette.base;

  syncScene(palette);
  if (peekSub) peekSub.textContent = palette.peekSub;

  paletteBar.querySelectorAll('.swatch-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.paletteId === palette.id);
  });

  refreshTextures();

  if (!silent) {
    springs.setImmediate(13, 0.95);
    springs.configure(13, 1.0, 270, 20);
    playTactileTone(palette.id === 'avion' ? 660 : 540, 0.05, 0.022);
  }
}

PALETTES.forEach((p, idx) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `swatch-btn${idx === 0 ? ' is-active' : ''}`;
  btn.dataset.paletteId = p.id;
  btn.title = p.name;
  btn.setAttribute('aria-label', p.name);

  const dot = document.createElement('span');
  dot.className = 'swatch-dot';
  dot.style.background = p.swatch;

  const label = document.createElement('span');
  label.className = 'swatch-label';
  label.textContent = p.id === 'avion' ? '✈ Avión' : '🚌 Carretera';

  btn.append(dot, label);
  btn.addEventListener('click', () => applyPalette(p));
  paletteBar.appendChild(btn);
});

/* ==========================================================================
   8. CONEXIÓN EN TIEMPO REAL CON GOOGLE SHEETS (?token=... & ?verify=1)
   ========================================================================== */
function showInvalidScreen({ kicker, title, desc, token, metaHtml }) {
  isBlockedByInvalid = true;
  document.getElementById('loading-overlay').hidden = true;
  if (overlay) overlay.style.display = 'none';

  document.getElementById('invalid-kicker').textContent = kicker || 'TOKEN NO DISPONIBLE';
  document.getElementById('invalid-title').textContent = title || 'Gift Card Inválida';
  document.getElementById('invalid-desc').textContent = desc || 'No pudimos validar esta Gift Card.';
  document.getElementById('invalid-token-badge').textContent = token || '—';

  const metaEl = document.getElementById('invalid-meta');
  if (metaHtml) {
    metaEl.innerHTML = metaHtml;
    metaEl.hidden = false;
  } else {
    metaEl.hidden = true;
  }

  const waBtn = document.getElementById('invalid-wa-btn');
  const waMsg = `¡Hola! Consulto por el token de Gift Card: ${token || 'sin código'}`;
  waBtn.href = `https://api.whatsapp.com/send?phone=+5491144187007&text=${encodeURIComponent(waMsg)}`;

  document.getElementById('invalid-overlay').hidden = false;
}

function showVerifyBanner(statusText, detailText) {
  const banner = document.getElementById('verify-banner');
  document.getElementById('verify-status-text').textContent = statusText;
  document.getElementById('verify-detail-text').textContent = detailText;
  banner.hidden = false;
}

document.getElementById('verify-close-btn')?.addEventListener('click', () => {
  document.getElementById('verify-banner').hidden = true;
});

async function bootstrapGiftCard() {
  const logoPromise = loadBrandLogo().then((res) => {
    loadedLogoCanvas = res;
  });
  const fontsPromise = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();

  const params = new URLSearchParams(window.location.search);
  const rawToken = (params.get('token') || '').trim().toUpperCase();
  const isVerifyMode = params.get('verify') === '1';

  if (!rawToken) {
    syncUIWithCardData();
    await Promise.all([logoPromise, fontsPromise]);
    refreshTextures();
    return;
  }

  const loadingEl = document.getElementById('loading-overlay');
  loadingEl.hidden = false;
  if (overlay) overlay.style.visibility = 'hidden';

  try {
    const url = `${API_URL}?token=${encodeURIComponent(rawToken)}&cb=${Date.now()}`;
    const resp = await fetch(url, { method: 'GET', cache: 'no-store' });
    const json = await resp.json();

    if (json && json.ok && json.active && json.data) {
      const d = json.data;
      activeCardData = {
        ...DEFAULT_CARD_DATA,
        isDemo: false,
        recipient: d.recipient || 'Viajero Invitado',
        sender: d.sender || '',
        amount: d.amount || '',
        detail: d.detail || '',
        message: d.message || DEFAULT_CARD_DATA.message,
        issuedDate: d.issuedDate || '',
        validThru: d.validThru || '',
        token: d.token || rawToken,
        mode: d.mode === 'avion' ? 'avion' : 'carretera',
        redeemUrl: d.redeemUrl || `${BASE_PUBLIC_URL}/?token=${encodeURIComponent(rawToken)}&verify=1`,
      };

      await Promise.all([logoPromise, fontsPromise]);
      const targetPal = PALETTES.find((p) => p.id === activeCardData.mode) || PALETTES[0];
      syncUIWithCardData();
      applyPalette(targetPal, true);

      loadingEl.hidden = true;
      if (overlay) overlay.style.visibility = 'visible';

      if (isVerifyMode) {
        showVerifyBanner(
          '✅ GIFT CARD VÁLIDA — ACTIVA',
          `${activeCardData.recipient} · ${activeCardData.amount}`
        );
      }
      return;
    }

    if (json && json.status === 'INVALIDADA') {
      const d = json.data || {};
      const lines = [];
      if (d.recipient) lines.push(`<b>Titular:</b> ${d.recipient}`);
      if (d.amount) lines.push(`<b>Valor:</b> ${d.amount}`);
      if (d.detail) lines.push(`<b>Experiencia:</b> ${d.detail}`);
      if (d.redeemedAt) lines.push(`<b>Anulada / Canjeada:</b> ${d.redeemedAt}`);

      showInvalidScreen({
        kicker: 'TOKEN YA UTILIZADO · ACTIVA: NO',
        title: 'Gift Card Canjeada / Inválida',
        desc: 'Este código ya fue dado de baja en el sistema de Flor de Buenos Aires y no puede volver a utilizarse.',
        token: rawToken,
        metaHtml: lines.join('<br>'),
      });
      return;
    }

    showInvalidScreen({
      kicker: 'CÓDIGO INEXISTENTE',
      title: 'Gift Card no encontrada',
      desc: 'No encontramos un registro activo para este token. Revisá el enlace o consultanos por WhatsApp.',
      token: rawToken,
    });
  } catch {
    showInvalidScreen({
      kicker: 'ERROR DE VERIFICACIÓN',
      title: 'No pudimos verificar el token',
      desc: 'Revisá tu conexión a internet e intentá recargar la página.',
      token: rawToken,
    });
  }
}

syncUIWithCardData();
bootstrapGiftCard();

/* ==========================================================================
   9. INTERACCIÓN: GIRO, PINCH-TO-ZOOM, RUEDA, PAN Y DOBLE TOQUE
   ========================================================================== */
let inputX = 0, inputY = 0;
let isDragging = false;
let isPinching = false;
let downX = 0, downY = 0, lastX = 0, lastY = 0, movedDist = 0;
let pinchStartDist = 0, pinchStartZoom = 1.0;
let lastTapTime = 0;

const activePointers = new Map();
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

function getPinchDistance() {
  const pts = Array.from(activePointers.values());
  return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
}

canvas.addEventListener('pointerdown', (e) => {
  if (!isOpened || isBlockedByInvalid) return;
  canvas.setPointerCapture?.(e.pointerId);
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activePointers.size === 2) {
    isPinching = true;
    isDragging = false;
    pinchStartDist = getPinchDistance();
    pinchStartZoom = targetZoom;
    movedDist = 999;
    return;
  }

  if (activePointers.size === 1) {
    isDragging = true;
    isPinching = false;
    downX = lastX = e.clientX;
    downY = lastY = e.clientY;
    movedDist = 0;
  }
});

window.addEventListener('pointermove', (e) => {
  inputX = (e.clientX / window.innerWidth - 0.5) * 2;
  inputY = (e.clientY / window.innerHeight - 0.5) * 2;

  if (!isOpened || isBlockedByInvalid) return;

  if (activePointers.has(e.pointerId)) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }

  if (isPinching && activePointers.size === 2 && pinchStartDist > 0) {
    const scaleRatio = getPinchDistance() / pinchStartDist;
    setZoom(pinchStartZoom * scaleRatio);
    return;
  }

  if (isDragging && activePointers.size === 1) {
    const dx = e.clientX - downX;
    const dy = e.clientY - downY;
    const stepX = e.clientX - lastX;
    const stepY = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    movedDist = Math.hypot(dx, dy);

    if (targetZoom > 1.05) {
      const panSpeed = 0.0046 / Math.sqrt(targetZoom);
      [targetPanX, targetPanY] = clampPan(
        targetPanX - stepX * panSpeed,
        targetPanY + stepY * panSpeed,
        targetZoom
      );
      springs.configure(21, targetPanX, 260, 26);
      springs.configure(22, targetPanY, 260, 26);
      springs.configure(14, 0, 200, 22);
      springs.configure(15, 0, 200, 22);
    } else {
      const dragRy = THREE.MathUtils.clamp((dx / window.innerWidth) * 1.48, -0.68, 0.68);
      const dragRx = THREE.MathUtils.clamp((dy / window.innerHeight) * 1.16, -0.48, 0.48);
      springs.configure(14, dragRx, 295, 25);
      springs.configure(15, dragRy, 295, 25);
    }
  }
});

function handlePointerEnd(e) {
  if (activePointers.has(e.pointerId)) activePointers.delete(e.pointerId);

  if (isPinching && activePointers.size < 2) {
    isPinching = false;
    isDragging = false;
    return;
  }

  if (!isDragging) return;
  isDragging = false;
  springs.configure(14, 0, 152, 15.6);
  springs.configure(15, 0, 152, 15.6);

  if (movedDist < 9 && isOpened) {
    const now = performance.now();
    const isDoubleTap = now - lastTapTime < 280;
    lastTapTime = now;

    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);

    const hits = raycaster.intersectObjects([cardTop, cardBottom], true);

    if (hits.length > 0) {
      const hitRole = hits[0].object.userData.role;

      if (isDoubleTap && inspectTarget === hitRole) {
        setZoom(targetZoom > 1.25 ? 1.0 : 1.85);
        playTactileTone(targetZoom > 1.25 ? 740 : 500, 0.05, 0.025);
        return;
      }

      if (inspectTarget === hitRole && targetZoom > 1.05) return;

      inspectTarget = inspectTarget === hitRole ? null : hitRole;
      setZoom(1.0, true);
      playTactileTone(inspectTarget ? 680 : 470, 0.055, 0.025);
      updateTargets();
    } else if (inspectTarget && targetZoom <= 1.05) {
      inspectTarget = null;
      setZoom(1.0, true);
      playTactileTone(470, 0.05, 0.022);
      updateTargets();
    }
  }
}

window.addEventListener('pointerup', handlePointerEnd);
window.addEventListener('pointercancel', handlePointerEnd);

canvas.addEventListener('wheel', (e) => {
  if (!isOpened || isBlockedByInvalid) return;
  e.preventDefault();
  setZoom(targetZoom - Math.sign(e.deltaY) * 0.22);
}, { passive: false });

btnZoomIn.addEventListener('click', () => {
  setZoom(targetZoom + 0.45);
  playTactileTone(700, 0.04, 0.022);
});
btnZoomOut.addEventListener('click', () => {
  setZoom(targetZoom - 0.45);
  playTactileTone(520, 0.04, 0.022);
});
btnZoomReset.addEventListener('click', () => {
  setZoom(1.0, true);
  playTactileTone(580, 0.04, 0.022);
});

function enableGyroscope() {
  const onOrient = (e) => {
    if (e.gamma === null || e.beta === null) return;
    inputX = THREE.MathUtils.clamp(e.gamma / 30, -1, 1);
    inputY = THREE.MathUtils.clamp((e.beta - 42) / 30, -1, 1);
  };
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission()
      .then((res) => { if (res === 'granted') window.addEventListener('deviceorientation', onOrient); })
      .catch(() => {});
  } else {
    window.addEventListener('deviceorientation', onOrient);
  }
}

/* ==========================================================================
   10. UNBOXING DEL SOBRE & CONTROLES HUD
   ========================================================================== */
function openGiftCard() {
  if (isOpened || isBlockedByInvalid) return;
  isOpened = true;
  enableGyroscope();
  playTactileTone(460, 0.09, 0.03);

  const tl = gsap.timeline();
  tl.to('#envelope-seal', {
      scale: 0.88,
      y: -8,
      opacity: 0,
      duration: 0.28,
      ease: 'power2.in',
    })
    .to('#envelope-flap', {
      rotateX: 176,
      duration: 0.62,
      ease: 'power2.inOut',
      onStart: () => {
        const flap = document.getElementById('envelope-flap');
        if (flap) flap.style.zIndex = '1';
      },
    }, '-=0.06')
    .to('#envelope-peek', {
      y: '-34%',
      duration: 0.56,
      ease: 'power3.out',
    }, '-=0.22')
    .to('#tap-hint', { opacity: 0, duration: 0.2 }, 0)
    .to('#envelope-card', {
      y: 26,
      scale: 1.04,
      opacity: 0,
      duration: 0.50,
      ease: 'power2.inOut',
    }, '-=0.08')
    .to('#envelope-overlay', {
      opacity: 0,
      duration: 0.48,
      ease: 'power2.out',
      onComplete: () => overlay.remove(),
    }, '-=0.40')
    .call(() => {
      springs.configure(13, 1.0, 182, 18.8);
      updateTargets();
    }, null, '-=0.45')
    .to('#hud-top', { opacity: 1, duration: 0.48, ease: 'power2.out' }, '-=0.20')
    .to('#hud-bottom-wrap', { opacity: 1, duration: 0.48, ease: 'power2.out' }, '-=0.38');
}

overlay?.addEventListener('click', openGiftCard);
overlay?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') openGiftCard();
});

btnInspectClose.addEventListener('click', () => {
  inspectTarget = null;
  setZoom(1.0, true);
  playTactileTone(470, 0.05, 0.022);
  updateTargets();
});

document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    inspectTarget = null;
    setZoom(1.0, true);
    document.querySelectorAll('[data-mode]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    currentMode = btn.dataset.mode;
    playTactileTone(560, 0.05, 0.022);
    updateTargets();
  });
});

const btnCopy = document.getElementById('btn-copy');
btnCopy.addEventListener('click', async () => {
  playTactileTone(720, 0.055, 0.026);
  const codeToCopy = activeCardData.token || 'FDBA-DEMO-2026';
  try {
    await navigator.clipboard.writeText(codeToCopy);
    btnCopy.textContent = '¡Código Copiado!';
    setTimeout(() => { btnCopy.textContent = 'Copiar Código'; }, 1800);
  } catch {
    btnCopy.textContent = codeToCopy;
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  updateTargets();
});

/* ==========================================================================
   11. LOOP 60/120 FPS (PARALLAX + TARJETAS + LUZ)
   ========================================================================== */
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.033);
  const elapsed = clock.elapsedTime;

  const isZoomed = targetZoom > 1.08;
  const tiltFactor = isZoomed ? 0.0 : (inspectTarget ? 0.045 : 0.225);

  springs.configure(16, inputX * tiltFactor, 132, 19.5);
  springs.configure(17, inputY * (tiltFactor * 0.65), 132, 19.5);
  springs.configure(18, inputX, 104, 17.5);
  springs.configure(19, inputY, 104, 17.5);

  springs.stepAll(dt);

  const parallaxFactor = isZoomed ? 0.22 : 1.0;
  const px = springs.get(18) * 24 * parallaxFactor;
  const py = springs.get(19) * 14 * parallaxFactor;
  for (let i = 0; i < parallaxLayers.length; i++) {
    const layer = parallaxLayers[i];
    const tx = (-px * layer.depth).toFixed(2);
    const ty = (-py * layer.depth).toFixed(2);
    layer.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
  }

  cardTop.position.set(springs.get(0), springs.get(1), springs.get(2));
  cardTop.rotation.set(springs.get(3), springs.get(4), springs.get(5));

  cardBottom.position.set(springs.get(6), springs.get(7), springs.get(8));
  cardBottom.rotation.set(springs.get(9), springs.get(10), springs.get(11));

  camera.position.set(springs.get(21), springs.get(22), springs.get(12));

  const sc = springs.get(13);
  stage.scale.set(sc, sc, sc);

  stage.rotation.y = springs.get(16) + springs.get(15);
  stage.rotation.x = springs.get(17) + springs.get(14);
  stage.position.y = Math.sin(elapsed * 1.32) * (isZoomed ? 0.0 : (inspectTarget ? 0.008 : 0.036));

  keyLight.position.set(
    -1.3 + springs.get(18) * 1.4,
    1.9 - springs.get(19) * 1.0,
    7.6
  );

  renderer.render(scene, camera);
}

animate();
