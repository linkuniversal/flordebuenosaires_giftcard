// scene3d.js — Motor WebGL PBR + Diorama Natural (Carretera / Avión) + Google Sheets SI/NO + Física WASM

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
   1. POBLAR ELEMENTOS NATURALES DE MODO AVIÓN (NUBES) Y MODO CARRETERA (ÁRBOLES)
   ========================================================================== */
function buildCloudBank(containerId, count, minW, maxW, minH, maxH) {
  const el = document.getElementById(containerId);
  if (!el) return;
  let html = '';
  for (let i = 0; i < count; i++) {
    const left = (i / count) * 124 - 6;
    const w = minW + ((i * 53) % (maxW - minW));
    const h = minH + ((i * 37) % (maxH - minH));
    const delay = -(i * 2.4).toFixed(1);
    html += `<span class="avion-puff" style="left:${left.toFixed(1)}%;width:${w}px;height:${h}px;animation-delay:${delay}s;"></span>`;
  }
  el.innerHTML = html;
}

function buildRoadTrees() {
  const el = document.getElementById('road-trees-track');
  if (!el) return;
  const count = isMobilePerf ? 7 : 11;
  let html = '';
  for (let i = 0; i < count; i++) {
    const scale = (0.72 + ((i * 19) % 45) / 100).toFixed(2);
    const delay = -(i * (18 / count)).toFixed(2);
    const isPine = i % 2 === 0;
    const body = isPine
      ? `<rect x="17" y="40" width="6" height="16" rx="2" fill="#6D4C41"/>
         <polygon points="20,4 4,34 36,34" fill="#3D7F42"/>
         <polygon points="20,14 7,42 33,42" fill="#4E9951"/>`
      : `<rect x="17" y="34" width="6" height="22" rx="2" fill="#6D4C41"/>
         <circle cx="20" cy="24" r="16" fill="#4D954C"/>
         <circle cx="13" cy="27" r="10" fill="#63B05E"/>
         <circle cx="27" cy="28" r="9" fill="#3E7F3E"/>`;

    html += `<svg class="road-tree" viewBox="0 0 40 56" style="width:${Math.round(38 * scale)}px;animation-delay:${delay}s;">${body}</svg>`;
  }
  el.innerHTML = html;
}

buildCloudBank('avion-clouds-back', isMobilePerf ? 10 : 14, 150, 260, 72, 132);
buildCloudBank('avion-clouds-front', isMobilePerf ? 9 : 13, 140, 240, 56, 108);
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
   4. ESCENA THREE.JS TRANSPARENTE + ILUMINACIÓN NATURAL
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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.94;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
scene.environmentIntensity = 0.36;

const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);

const shadowRes = isMobilePerf ? 1024 : 2048;
const keyLight = new THREE.DirectionalLight(0xfffaf2, 0.96);
keyLight.position.set(-1.6, 2.2, 6.8);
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

const fillLight = new THREE.DirectionalLight(0xf0f6fa, 0.72);
fillLight.position.set(4.2, -1.4, 5.0);
scene.add(fillLight);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xdbe6ef, 0.50);
scene.add(hemiLight);

const shadowCatcher = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 24),
  new THREE.ShadowMaterial({ opacity: isMobilePerf ? 0.02 : 0.026 })
);
shadowCatcher.position.set(0, 0, -1.65);
shadowCatcher.receiveShadow = true;
scene.add(shadowCatcher);

// Geometría exacta de esquinas redondeadas
const CARD_W = 3.40;
const CARD_H = 2.14;
const CARD_R = 0.17;
const EXTRUDE_DEPTH = 0.036;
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
  metalness: 0.45,
  roughness: 0.28,
  clearcoat: 0.35,
  clearcoatRoughness: 0.22,
});

const frontMaterial = new THREE.MeshPhysicalMaterial({
  map: activeMaps.frontTex,
  roughnessMap: activeMaps.roughTex,
  metalness: 0.06,
  roughness: 0.62,
  clearcoat: 0.28,
  clearcoatRoughness: 0.30,
  polygonOffset: true,
  polygonOffsetFactor: -1,
});

const backMaterial = new THREE.MeshPhysicalMaterial({
  map: activeMaps.backTex,
  metalness: 0.02,
  roughness: 0.72,
  clearcoat: 0.12,
  clearcoatRoughness: 0.40,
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
   5. WEB WORKER: TEXTURA FINA DE PAPEL ALGODÓN / LINO EN PARALELO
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
    frontMaterial.normalScale.set(0.10, 0.10);
    frontMaterial.needsUpdate = true;

    backMaterial.normalMap = paperNormalTex;
    backMaterial.normalScale.set(0.06, 0.06);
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
  frontMaterial.metalness = currentPalette.useMetallic ? 0.14 : 0.06;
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
  root.setProperty('--accent-light', makeThemedColor(palette.base, 12));
  root.setProperty('--accent-dark', makeThemedColor(palette.base, -18));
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
  // Cargar fuentes y logo en paralelo (no bloquea la UI)
  const logoPromise = loadBrandLogo().then((res) => {
    loadedLogoCanvas = res;
  });
  const fontsPromise = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();

  const params = new URLSearchParams(window.location.search);
  const rawToken = (params.get('token') || '').trim().toUpperCase();
  const isVerifyMode = params.get('verify') === '1';

  // Modo Vista Previa Demo si se abre sin ?token=
  if (!rawToken) {
    syncUIWithCardData();
    await Promise.all([logoPromise, fontsPromise]);
    refreshTextures();
    return;
  }

  // Modo Real: validar el token en Google Sheets (no-store evita caché viejo)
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
   11. LOOP 60/120 FPS (PARALLAX POR CAPAS + TARJETAS + LUZ)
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
    -1.6 + springs.get(18) * 1.6,
    2.2 - springs.get(19) * 1.2,
    6.8
  );

  renderer.render(scene, camera);
}

animate();