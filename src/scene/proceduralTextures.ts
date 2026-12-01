import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Textura de solo/vegetação com micro-granulação orgânica
 */
export function createTerrainTextures() {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#c8cfc0';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 0.8 + Math.random() * 2.6;
    const v = 185 + Math.floor(Math.random() * 55);
    ctx.fillStyle = `rgba(${v}, ${v + 4}, ${v - 6}, 0.22)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bump map
  const [b, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const g = 90 + Math.floor(Math.random() * 80);
    bctx.fillStyle = `rgb(${g},${g},${g})`;
    bctx.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeTexture(c, 6, 6, true),
    bumpMap: finalizeTexture(b, 6, 6, false)
  };
}

/**
 * Bump map de ondas sutis para o rio reflexivo
 */
export function createWaterBumpTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 6) {
      const wave = Math.sin(x * 0.14 + y * 0.08) * 32 + Math.cos(y * 0.22 - x * 0.06) * 22;
      const val = Math.max(0, Math.min(255, Math.floor(128 + wave)));
      ctx.fillStyle = `rgb(${val},${val},${val})`;
      ctx.fillRect(x, y, 6, 4);
    }
  }
  return finalizeTexture(c, 5, 2, false);
}

/**
 * Textura arquitetônica de fachada com janelas refletivas e lajes
 */
export function createBuildingFacadeTextures(baseHex = '#ddd6ca', glassHex = '#2f4b5c') {
  const [c, ctx] = makeCanvas(256, 256);
  const [r, rctx] = makeCanvas(256, 256); // roughnessMap: branco = fosco, escuro = vidro brilhante

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  rctx.fillStyle = '#e0e0e0';
  rctx.fillRect(0, 0, 256, 256);

  const cols = 4;
  const rows = 6;
  const padX = 12;
  const padY = 10;
  const cellW = 256 / cols;
  const cellH = 256 / rows;

  for (let row = 0; row < rows; row++) {
    // Linha sutil de laje
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, row * cellH, 256, 3);

    for (let col = 0; col < cols; col++) {
      const wx = col * cellW + padX;
      const wy = row * cellH + padY;
      const ww = cellW - padX * 2;
      const wh = cellH - padY * 1.8;

      // Moldura
      ctx.fillStyle = 'rgba(20, 28, 34, 0.22)';
      ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);

      // Vidro com gradiente sutil de reflexo do céu
      const grad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      grad.addColorStop(0, glassHex);
      grad.addColorStop(1, '#1a2c38');
      ctx.fillStyle = grad;
      ctx.fillRect(wx, wy, ww, wh);

      // Roughness baixo no vidro (reflexo realista!)
      rctx.fillStyle = '#181818';
      rctx.fillRect(wx, wy, ww, wh);
    }
  }

  return {
    map: finalizeTexture(c, 1, 1, true),
    roughnessMap: finalizeTexture(r, 1, 1, false)
  };
}

/**
 * Textura realista de células fotovoltaicas para painéis solares
 */
export function createSolarPanelTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#0f2d4d';
  ctx.fillRect(0, 0, 256, 256);

  // Moldura de alumínio
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);

  // Grade de células de silício
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo((256 / 6) * i, 10);
    ctx.lineTo((256 / 6) * i, 246);
    ctx.stroke();
  }
  for (let j = 1; j < 4; j++) {
    ctx.beginPath();
    ctx.moveTo(10, (256 / 4) * j);
    ctx.lineTo(246, (256 / 4) * j);
    ctx.stroke();
  }

  return finalizeTexture(c, 1, 1, true);
}

/**
 * Textura de asfalto urbano com faixa central tracejada
 */
export function createRoadTexture() {
  const [c, ctx] = makeCanvas(128, 256);
  ctx.fillStyle = '#3a3f45';
  ctx.fillRect(0, 0, 128, 256);

  // Granulação do asfalto
  for (let i = 0; i < 2000; i++) {
    const g = 48 + Math.floor(Math.random() * 25);
    ctx.fillStyle = `rgb(${g},${g + 2},${g + 4})`;
    ctx.fillRect(Math.random() * 128, Math.random() * 256, 2, 2);
  }

  // Guias laterais
  ctx.fillStyle = '#d6d3cd';
  ctx.fillRect(6, 0, 4, 256);
  ctx.fillRect(118, 0, 4, 256);

  // Faixa tracejada central
  ctx.fillStyle = '#e6c36a';
  for (let y = 12; y < 256; y += 44) {
    ctx.fillRect(61, y, 6, 24);
  }

  return finalizeTexture(c, 1, 4, true);
}

/**
 * Textura de chapa metálica industrial corrugada (para Data Center intensivo)
 */
export function createIndustrialMetalTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#3d4249';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, 0, 4, 256);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 124, 256, 6);

  return finalizeTexture(c, 2, 1, true);
}
