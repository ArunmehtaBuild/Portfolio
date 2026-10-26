import * as THREE from "three";

// Procedural textures drawn on a canvas, so the scene needs no image files.

const stoneCache = new Map<number, THREE.CanvasTexture>();
let shadowCache: THREE.CanvasTexture | null = null;
let boardCache: THREE.CanvasTexture | null = null;
let bumpCache: THREE.CanvasTexture | null = null;
let roughnessCache: THREE.CanvasTexture | null = null;

/** Dark terrazzo: near-black stone with fine light specks and faint blotches. */
export function stoneTexture(seed = 1): THREE.CanvasTexture {
  const cached = stoneCache.get(seed);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  // Small deterministic PRNG so every load looks the same.
  let s = seed * 9301 + 49297;
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);

  ctx.fillStyle = "#141518";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(${40 + rand() * 25}, ${40 + rand() * 25}, ${44 + rand() * 25}, ${0.25 + rand() * 0.3})`;
    const r = 6 + rand() * 26;
    ctx.fillRect(rand() * size - r, rand() * size - r, r * 2, r * 2);
  }
  for (let i = 0; i < 1100; i++) {
    const a = 0.35 + rand() * 0.6;
    ctx.fillStyle = `rgba(225, 228, 232, ${a})`;
    const sz = rand() < 0.92 ? 1.5 : 3;
    ctx.fillRect(rand() * size, rand() * size, sz, sz);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  stoneCache.set(seed, texture);
  return texture;
}

/** A soft round shadow that grounds a piece where its foot meets the board. */
export function contactShadowTexture(): THREE.CanvasTexture {
  if (shadowCache) return shadowCache;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(0, 0, 0, 0.85)");
  g.addColorStop(0.45, "rgba(0, 0, 0, 0.55)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  shadowCache = new THREE.CanvasTexture(canvas);
  return shadowCache;
}

/**
 * An 8×8 mastercrafted board in high-definition Italian marble (Nero Marquina & Calacatta Travertine)
 * with individual tile bevels, crystalline veining, and dual polished brass perimeter inlays.
 */
export function boardTexture(): THREE.CanvasTexture {
  if (boardCache) return boardCache;

  const size = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  let s = 17 * 9301 + 49297;
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);

  const cell = size / 8;

  // Meandering natural marble vein with soft mineral halo and branching
  const drawVein = (
    x1: number, y1: number,
    x2: number, y2: number,
    haloColor: string,
    coreColor: string,
    width: number
  ) => {
    const steps = 12;
    const pts: [number, number][] = [[x1, y1]];
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const nx = x1 + (x2 - x1) * t + (rand() - 0.5) * 36;
      const ny = y1 + (y2 - y1) * t + (rand() - 0.5) * 36;
      pts.push([nx, ny]);
    }
    pts.push([x2, y2]);

    // Soft mineral halo
    ctx.save();
    ctx.strokeStyle = haloColor;
    ctx.lineWidth = width * 3.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    // Sharp crystalline core
    ctx.strokeStyle = coreColor;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.restore();

    // Branch fissure
    if (rand() > 0.42) {
      const idx = 3 + Math.floor(rand() * (steps - 5));
      const [sx, sy] = pts[idx];
      const bx = sx + (rand() - 0.5) * 70;
      const by = sy + (rand() - 0.5) * 70;
      ctx.save();
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = width * 0.55;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.restore();
    }
  };

  // 1. Draw 64 individual luxury cut stone tiles
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isDark = (r + c) % 2 === 1;
      const x = c * cell;
      const y = r * cell;

      if (isDark) {
        // Deep obsidian Nero Marquina marble
        ctx.fillStyle = "#0c0e12";
        ctx.fillRect(x, y, cell, cell);

        // Sedimentary smoky charcoal clouds
        for (let i = 0; i < 4; i++) {
          const cx = x + rand() * cell;
          const cy = y + rand() * cell;
          const cr = 40 + rand() * 85;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
          g.addColorStop(0, `rgba(24, 28, 36, ${0.4 + rand() * 0.28})`);
          g.addColorStop(1, "rgba(24, 28, 36, 0)");
          ctx.fillStyle = g;
          ctx.fillRect(x, y, cell, cell);
        }

        // Calcite mineral veins with faint gold dust
        const veinCount = 1 + Math.floor(rand() * 3);
        for (let v = 0; v < veinCount; v++) {
          const isGold = rand() > 0.65;
          const halo = isGold ? "rgba(205, 160, 75, 0.12)" : "rgba(220, 228, 240, 0.12)";
          const core = isGold ? "rgba(215, 175, 85, 0.42)" : "rgba(235, 240, 250, 0.52)";
          const vx1 = x + (rand() > 0.5 ? 0 : rand() * cell);
          const vy1 = y + (vx1 === x ? rand() * cell : 0);
          const vx2 = x + (rand() > 0.5 ? cell : rand() * cell);
          const vy2 = y + (vx2 === x + cell ? rand() * cell : cell);
          drawVein(vx1, vy1, vx2, vy2, halo, core, 1.2 + rand() * 2.0);
        }
      } else {
        // Italian Calacatta Gold marble: luminous alabaster base paired intentionally to elevate polished gold pieces
        ctx.fillStyle = "#e2dcd2";
        ctx.fillRect(x, y, cell, cell);

        // Soft alabaster and warm champagne mineral depth
        for (let i = 0; i < 5; i++) {
          const cx = x + rand() * cell;
          const cy = y + rand() * cell;
          const cr = 45 + rand() * 95;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
          g.addColorStop(0, `rgba(${235 + rand() * 15}, ${228 + rand() * 14}, ${218 + rand() * 14}, 0.55)`);
          g.addColorStop(1, "rgba(210, 202, 192, 0)");
          ctx.fillStyle = g;
          ctx.fillRect(x, y, cell, cell);
        }

        // Feathered smoky slate, Calacatta gold & white quartz veins
        const veinCount = 2 + Math.floor(rand() * 2);
        for (let v = 0; v < veinCount; v++) {
          const veinType = rand();
          let halo: string;
          let core: string;
          if (veinType < 0.4) {
            // Calacatta gold vein that harmonizes directly with the gold piece
            halo = "rgba(195, 155, 75, 0.16)";
            core = "rgba(190, 150, 65, 0.48)";
          } else if (veinType < 0.75) {
            // Smoky slate grey vein for classic Italian marble contrast
            halo = "rgba(125, 132, 145, 0.14)";
            core = "rgba(110, 118, 130, 0.38)";
          } else {
            // Crisp white quartz crystalline seam
            halo = "rgba(255, 255, 255, 0.22)";
            core = "rgba(255, 255, 255, 0.72)";
          }
          const vx1 = x + (rand() > 0.5 ? 0 : rand() * cell);
          const vy1 = y + (vx1 === x ? rand() * cell : 0);
          const vx2 = x + (rand() > 0.5 ? cell : rand() * cell);
          const vy2 = y + (vx2 === x + cell ? rand() * cell : cell);
          drawVein(vx1, vy1, vx2, vy2, halo, core, 1.3 + rand() * 2.2);
        }
      }

      // Tile bevel seam: 2.5px precision cut groove between individual tiles
      ctx.strokeStyle = isDark ? "rgba(6, 7, 9, 0.95)" : "rgba(18, 15, 12, 0.88)";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 1.25, y + 1.25, cell - 2.5, cell - 2.5);

      // Chamfer specular highlight on top and left edge of tile
      ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.18)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 2.5, y + cell - 3);
      ctx.lineTo(x + 2.5, y + 2.5);
      ctx.lineTo(x + cell - 3, y + 2.5);
      ctx.stroke();
    }
  }

  // 2. Micro crystalline specks across stone
  for (let i = 0; i < 1500; i++) {
    const a = 0.2 + rand() * 0.4;
    ctx.fillStyle = `rgba(255, 250, 240, ${a})`;
    const sz = rand() < 0.94 ? 1.5 : 2.5;
    ctx.fillRect(rand() * size, rand() * size, sz, sz);
  }

  // 3. Polished brass perimeter frame with double inlays
  // Outer brass band
  ctx.strokeStyle = "#c89d42";
  ctx.lineWidth = 7;
  ctx.strokeRect(5.5, 5.5, size - 11, size - 11);

  // High-reflection core line
  ctx.strokeStyle = "#f3db92";
  ctx.lineWidth = 2;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  // Ebony separation line
  ctx.strokeStyle = "#101216";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(12, 12, size - 24, size - 24);

  // Inner fine brass hairline
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(16, 16, size - 32, size - 32);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  boardCache = texture;
  return texture;
}

/**
 * Procedural height/bump map matching the chessboard tiles.
 * Provides authentic 3D groove depth between tiles and chamfered edges.
 */
export function boardBumpTexture(): THREE.CanvasTexture {
  if (bumpCache) return bumpCache;

  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cell = size / 8;

  // Flat base height
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const x = c * cell;
      const y = r * cell;

      // Raised tile body
      ctx.fillStyle = "#888888";
      ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);

      // Chamfer catch-light on top/left (raised relief)
      ctx.strokeStyle = "#9c9c9c";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 2.5, y + cell - 3);
      ctx.lineTo(x + 2.5, y + 2.5);
      ctx.lineTo(x + cell - 3, y + 2.5);
      ctx.stroke();

      // Deep recess grout joint
      ctx.strokeStyle = "#383838";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  }

  // Outer brass inlays have slight relief
  ctx.strokeStyle = "#9e9e9e";
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, size - 6, size - 6);

  ctx.strokeStyle = "#949494";
  ctx.lineWidth = 2;
  ctx.strokeRect(9, 9, size - 18, size - 18);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  bumpCache = texture;
  return texture;
}

/**
 * Procedural roughness map: polished brass inlays are highly reflective,
 * stone squares are satin-honed, and grout joints are matte.
 */
export function boardRoughnessTexture(): THREE.CanvasTexture {
  if (roughnessCache) return roughnessCache;

  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cell = size / 8;

  // Satin honed stone surface (~0.32 roughness)
  ctx.fillStyle = "#525252";
  ctx.fillRect(0, 0, size, size);

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const x = c * cell;
      const y = r * cell;

      // Matte grout groove between tiles (~0.75 roughness)
      ctx.strokeStyle = "#bfbfbf";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 1.25, y + 1.25, cell - 2.5, cell - 2.5);
    }
  }

  // Shiny reflective brass inlays (~0.12 roughness)
  ctx.strokeStyle = "#1e1e1e";
  ctx.lineWidth = 4.5;
  ctx.strokeRect(3, 3, size - 6, size - 6);

  ctx.strokeStyle = "#222222";
  ctx.lineWidth = 2;
  ctx.strokeRect(9, 9, size - 18, size - 18);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  roughnessCache = texture;
  return texture;
}
