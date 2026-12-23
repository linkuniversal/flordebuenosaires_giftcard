// engine.worker.js — Web Worker para textura normal fina de papel algodón/lino en tarjetas 3D

function generateCottonPaperMaps(width, height) {
  const count = width * height;
  const heightField = new Float32Array(count);
  const normalData = new Uint8ClampedArray(count * 4);

  for (let y = 0; y < height; y++) {
    const weaveY = Math.sin(y * 1.35) * 0.14;
    for (let x = 0; x < width; x++) {
      const weaveX = Math.sin(x * 1.35) * 0.14;
      const cross = Math.sin((x + y) * 0.55) * 0.06;
      const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const grain = (hash - Math.floor(hash) - 0.5) * 0.18;

      heightField[y * width + x] = 0.5 + weaveX + weaveY + cross + grain;
    }
  }

  const strength = 1.65;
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
    const normalData = generateCottonPaperMaps(width, height);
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