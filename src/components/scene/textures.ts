import * as THREE from "three";

// Procedural textures drawn on a canvas, so the scene needs no image files.

/** Dark terrazzo: near-black stone with fine light specks and faint blotches. */
export function stoneTexture(seed = 1): THREE.CanvasTexture {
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
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 6 + rand() * 26, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 1400; i++) {
    const a = 0.35 + rand() * 0.6;
    ctx.fillStyle = `rgba(225, 228, 232, ${a})`;
    const r = rand() < 0.92 ? 0.6 + rand() * 0.9 : 1.6 + rand() * 1.4;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A soft round shadow that grounds a piece where its foot meets the board. */
export function contactShadowTexture(): THREE.CanvasTexture {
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
  return new THREE.CanvasTexture(canvas);
}

/** A sleek concentric orbital loader halo texture that pulses and rotates on the board surface. */
export function loaderHaloTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const center = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft inner radiant glow
  const g = ctx.createRadialGradient(center, center, 0, center, center, size * 0.46);
  g.addColorStop(0, "rgba(245, 215, 120, 0.55)");
  g.addColorStop(0.35, "rgba(224, 175, 62, 0.35)");
  g.addColorStop(0.7, "rgba(224, 175, 62, 0.12)");
  g.addColorStop(1, "rgba(224, 175, 62, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(center, center, size * 0.46, 0, Math.PI * 2);
  ctx.fill();

  // Solid fine primary circle
  ctx.strokeStyle = "rgba(255, 230, 150, 0.9)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(center, center, size * 0.34, 0, Math.PI * 2);
  ctx.stroke();

  // Segmented / orbital loading ticks on the outer perimeter
  ctx.strokeStyle = "rgba(224, 175, 62, 0.8)";
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.arc(center, center, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  // Fine inner reticle ring
  ctx.strokeStyle = "rgba(255, 240, 180, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(center, center, size * 0.24, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** An 8×8 board in two tones of terrazzo, speckled across both, for the portfolio chessboard slab. */
export function boardTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  let s = 7 * 9301 + 49297;
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const cell = size / 8;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 ? "#101115" : "#2a2c33";
      ctx.fillRect(c * cell, r * cell, cell, cell);
    }
  }
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = `rgba(225, 228, 232, ${0.25 + rand() * 0.55})`;
    const r = rand() < 0.93 ? 0.7 + rand() * 1 : 1.8 + rand() * 1.6;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // A thin gold inlay around the playing area.
  ctx.strokeStyle = "rgba(240, 190, 80, 0.55)";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, size - 6, size - 6);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** An 8×8 luxury grandmaster board in warm alabaster and smoked obsidian with double gold inlay for intro animation. */
export function introBoardTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  let s = 7 * 9301 + 49297;
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const cell = size / 8;

  // Background frame
  ctx.fillStyle = "#12141a";
  ctx.fillRect(0, 0, size, size);

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const isDark = (r + c) % 2 !== 0;
      const x = c * cell;
      const y = r * cell;

      if (isDark) {
        // Deep smoked obsidian square with subtle dark slate gradient
        const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
        g.addColorStop(0, "#1c1f28");
        g.addColorStop(1, "#12141b");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, cell, cell);

        // Subtle polished stone micro-mottling
        ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
        for (let i = 0; i < 45; i++) {
          ctx.beginPath();
          ctx.arc(x + rand() * cell, y + rand() * cell, rand() * 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Warm alabaster cream marble square with subtle warm depth
        const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
        g.addColorStop(0, "#eee6d8");
        g.addColorStop(0.5, "#e5dcce");
        g.addColorStop(1, "#ded3c2");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, cell, cell);

        // Subtle natural ivory travertine grain
        ctx.fillStyle = "rgba(165, 135, 100, 0.07)";
        for (let i = 0; i < 55; i++) {
          ctx.beginPath();
          ctx.arc(x + rand() * cell, y + rand() * cell, rand() * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Fine perimeter bevel line inside each individual square
      ctx.strokeStyle = isDark ? "rgba(0, 0, 0, 0.4)" : "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
    }
  }

  // Double gold inlay border framing the playing field
  ctx.strokeStyle = "rgba(224, 175, 62, 0.85)";
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  ctx.strokeStyle = "rgba(245, 215, 120, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, 12, size - 24, size - 24);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}
