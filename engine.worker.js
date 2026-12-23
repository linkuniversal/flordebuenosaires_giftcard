// engine.worker.js — Textura de puntilleo / micro-relieve táctil estilo Havaianas (limpia, sin ruido duro)

function generateStippleGrainMaps(width, height) {
  const count = width * height;
  const heightField = new Float32Array(count);
  const normalData = new Uint8ClampedArray(count * 4);

  const cellX = 14.0;
  const cellY = 14.0;
  const invRx = 1.0 / 3.9;
  const invRy = 1.0 / 1.75;
  const cosA = 0.70710678;
  const sinA = 0.70710678;

  for (let y = 0; y < height; y++) {
    const rowIdx = Math.floor(y / cellY);
    const offsetX = (rowIdx & 1) ? cellX * 0.5 : 0.0;
    const altSign = (rowIdx & 1) ? 1.0 : -1.0;

    for (let x = 0; x < width; x++) {
      const gx = ((x + offsetX) % cellX) - cellX * 0.5;
      const gy = (y % cellY) - cellY * 0.5;

      const rx = (gx * cosA - gy * altSign * sinA) * invRx;
      const ry = (gx * altSign * sinA + gy * cosA) * invRy;
      const d2 = rx * rx + ry * ry;

      const grain = d2 < 1.0 ? Math.pow(1.0 - d2, 1.45) : 0.0;
      const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const microNoise = (hash - Math.floor(hash) - 0.5) * 0.015;

      heightField[y * width + x] = grain * 0.94 + microNoise;
    }
  }

  const strength = 2.4;
  for (let y = 0; y < height; y++) {
    const ym = y > 0 ? y - 1 : 0;
    const yp = y < height - 1 ? y + 1 : height - 1;
    for (let x = 0; x < width; x++) {
      const xm = x > 0 ? x - 1 : 0;
      const xp = x < width - 1 ? x + 1 : width - 1;

      const dx = (heightField[y * width + xm] - heightField[y * width + xp]) * strength;
      const dy = (heightField[ym * width + x] - heightField[yp * width + x]) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const p = (y * width + x) * 4;
      normalData[p] = ((dx * invLen) * 0.5 + 0.5) * 255;
      normalData[p + 1] = ((dy * invLen) * 0.5 + 0.5) * 255;
      normalData[p + 2] = ((dz * invLen) * 0.5 + 0.5) * 255;
      normalData[p + 3] = 255;
    }
  }

  return normalData;
}

self.onmessage = (e) => {
  const { type, width = 1024, height = 640 } = e.data || {};
  if (type === 'BUILD_PAPER_MAPS') {
    const normalData = generateStippleGrainMaps(width, height);
    self.postMessage(
      {
        type: 'PAPER_MAPS_READY',
        width,
        height,
        normalBuffer: normalData.buffer,
      },
      [normalData.buffer]
    );
  }
};
