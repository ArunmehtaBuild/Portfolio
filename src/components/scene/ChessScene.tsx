"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { introStore } from "./introStore";
import { Bishop, King, Knight, Pawn, Queen, useGold } from "./pieces";
import { boardTexture, contactShadowTexture, introBoardTexture, loaderHaloTexture, stoneTexture } from "./textures";

/**
 * A gold chess piece travels across a terrazzo board as you scroll the home page:
 * the pawn opens (e2 → e4), the knight jumps (f6), the bishop slides along a diagonal
 * (c3 → b4), and the pawn's journey ends promoted, as a queen in the centre (d4).
 * Every move lifts the piece in an arc; piece changes happen mid-air. All of it is
 * scrubbed by scroll position, so scrolling back replays it in reverse.
 */
type PieceKind = "pawn" | "knight" | "bishop" | "queen" | "king";

interface Pose {
  piece: PieceKind;
  /** Board square as [file 0–7 (a–h), rank 1–8]. */
  square: [number, number];
  /** Camera position relative to the point it looks at. */
  camera: [number, number, number];
  /** Where the camera looks, relative to the piece (x, y), so the piece sits clear of text. */
  aim: [number, number];
  light: number;
  fogFar: number;
  /** Phones pull the camera back by this much (default 1.35) to keep the piece small. */
  phone?: number;
  /** Phones raise the camera by this much, to look down on the board rather than at its edge. */
  phoneLift?: number;
  /** Phones aim here instead of the default top-right corner framing. */
  phoneAim?: [number, number];
}

const POSES: Record<string, Pose> = {
  origin: { piece: "pawn", square: [4, 2], camera: [-0.8, 1.3, 6.2], aim: [-1.85, 0.1], light: 1, fogFar: 26, phone: 1.25, phoneLift: 2.4, phoneAim: [0, -1.8] },
  about: { piece: "pawn", square: [4, 4], camera: [-2.2, 2.3, 8], aim: [-1.7, 0.85], light: 0.8, fogFar: 22 },
  experience: { piece: "knight", square: [5, 6], camera: [-3, 3.1, 9], aim: [-2.55, -0.45], light: 0.62, fogFar: 20 },
  projects: { piece: "bishop", square: [2, 3], camera: [-3.4, 3.6, 7], aim: [-1.6, 0.6], light: 0.12, fogFar: 10 },
  milestones: { piece: "bishop", square: [1, 4], camera: [0.6, 2.2, 7.8], aim: [-1.6, 0.05], light: 0.5, fogFar: 18 },
  contact: { piece: "queen", square: [3, 4], camera: [-0.6, 1.4, 7.4], aim: [-1.7, 0.85], light: 0.95, fogFar: 24 },
};

const KINDS: PieceKind[] = ["pawn", "knight", "bishop", "queen", "king"];
// The knight is the only asymmetric piece: turn it to face left, toward the text, so the
// camera sees its profile rather than its mane.
const FACING: Record<PieceKind, number> = { pawn: 0, knight: Math.PI, bishop: 0, queen: 0, king: 0 };
const SQUARE = 0.8;
const BOARD = new THREE.Vector3(1.6, -0.75, -0.6);
const BOARD_TOP = BOARD.y + 0.2;
const squareToWorld = ([file, rank]: [number, number]) =>
  new THREE.Vector3(BOARD.x + (file - 3.5) * SQUARE, BOARD_TOP, BOARD.z + (4.5 - rank) * SQUARE);

// Fog fades distant stone into the page background, so it follows the page's tone.
const FOG_IVORY = new THREE.Color("#f5e6cc");
const FOG_DARK = new THREE.Color("#05080b");

const lerp = THREE.MathUtils.lerp;
const damp = THREE.MathUtils.damp;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Scroll position → the two surrounding section poses and how far between them we are. */
function usePoseFromScroll(order: string[]) {
  const anchors = useRef<number[]>([]);

  useEffect(() => {
    const measure = () => {
      anchors.current = order.map((id) => {
        const el = document.querySelector<HTMLElement>(`[data-stop="${id}"]`);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, [order]);

  return () => {
    const a = anchors.current;
    const y = window.scrollY + window.innerHeight * 0.45;
    let i = 0;
    while (i < a.length - 1 && y >= a[i + 1]) i++;
    const from = POSES[order[i]];
    const to = POSES[order[Math.min(i + 1, order.length - 1)]];
    const span = (a[i + 1] ?? a[i] + 1) - a[i];
    // Hold each pose through most of its section, then play the move in the last stretch.
    const raw = span > 0 ? (y - a[i]) / span : 0;
    return { from, to, t: smooth(clamp01((raw - 0.45) / 0.55)) };
  };
}

function Stone({ points, depth, position, rotation, map }: { points: [number, number][]; depth: number; position: [number, number, number]; rotation?: [number, number, number]; map: THREE.Texture }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    g.translate(0, 0, -depth / 2);
    return g;
  }, [points, depth]);
  return (
    <mesh geometry={geometry} position={position} rotation={rotation} castShadow receiveShadow>
      <meshStandardMaterial map={map} roughness={0.88} metalness={0.05} color="#d6d9e0" transparent />
    </mesh>
  );
}

function Board({ introBoardRef }: { introBoardRef: React.Ref<THREE.Group> }) {
  const originalTop = useMemo(() => boardTexture(), []);
  const introTop = useMemo(() => introBoardTexture(), []);
  const side = useMemo(() => stoneTexture(4), []);

  const originalMaterials = useMemo(() => {
    // Original terrazzo chessboard slab for the complete portfolio page
    const edge = new THREE.MeshStandardMaterial({ map: side, roughness: 0.9, color: "#c9ccd3" });
    const face = new THREE.MeshStandardMaterial({ map: originalTop, roughness: 0.62, metalness: 0.08 });
    // Box faces: +x, -x, +y (top), -y, +z, -z
    return [edge, edge, face, edge, edge, edge];
  }, [originalTop, side]);

  const introMaterials = useMemo(() => {
    // Starting animation luxury grandmaster board slab (smoked ebony & alabaster/obsidian)
    const edge = new THREE.MeshStandardMaterial({
      map: side,
      roughness: 0.35,
      metalness: 0.65,
      color: "#181b22",
      transparent: true,
      opacity: 1,
    });
    const face = new THREE.MeshStandardMaterial({
      map: introTop,
      roughness: 0.38,
      metalness: 0.16,
      transparent: true,
      opacity: 1,
    });
    return [edge, edge, face, edge, edge, edge];
  }, [introTop, side]);

  return (
    <group>
      {/* The original terrazzo chessboard for the complete portfolio page */}
      <mesh position={BOARD} material={originalMaterials} receiveShadow castShadow>
        <boxGeometry args={[SQUARE * 8 + 0.3, 0.4, SQUARE * 8 + 0.3]} />
      </mesh>

      {/* The starting animation luxury chessboard overlay */}
      <group ref={introBoardRef}>
        <mesh
          position={BOARD}
          material={introMaterials}
          receiveShadow
          castShadow
          renderOrder={1}
        >
          <boxGeometry args={[SQUARE * 8 + 0.302, 0.402, SQUARE * 8 + 0.302]} />
        </mesh>
      </group>
    </group>
  );
}

/** Studio reflections so polished gold actually looks like metal. */
function Studio() {
  const { gl } = useThree();
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return texture;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  return <primitive object={env} attach="environment" />;
}

function setGroupOpacity(group: THREE.Group | null, opacity: number) {
  if (!group) return;
  group.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material) {
      if (Array.isArray(child.material)) {
        for (const m of child.material) {
          m.transparent = true;
          m.opacity = opacity;
        }
      } else {
        child.material.transparent = true;
        child.material.opacity = opacity;
      }
    }
  });
}

function World({ order, mobile }: { order: string[]; mobile: boolean }) {
  const piece = useRef<THREE.Group>(null!);
  const shadow = useRef<THREE.Mesh>(null!);
  const shadowMap = useMemo(() => contactShadowTexture(), []);
  const loaderHaloMap = useMemo(() => loaderHaloTexture(), []);
  const kinds = useRef<Record<PieceKind, THREE.Group | null>>({ pawn: null, knight: null, bishop: null, queen: null, king: null });
  const targetKnight = useRef<THREE.Group>(null!);
  const targetBishop = useRef<THREE.Group>(null!);
  const targetQueen = useRef<THREE.Group>(null!);
  const introBoard = useRef<THREE.Group>(null!);
  const loaderRing = useRef<THREE.Mesh>(null!);
  const stones = useRef<THREE.Group>(null!);
  const key = useRef<THREE.SpotLight>(null!);
  const rim = useRef<THREE.DirectionalLight>(null!);
  const ambient = useRef<THREE.AmbientLight>(null!);
  const fog = useRef<THREE.Fog>(null!);
  const look = useRef(new THREE.Vector3());
  const spin = useRef(0);
  const stoneFade = useRef(0);
  const introTime = useRef(0);
  const pose = usePoseFromScroll(order);
  const gold = useGold();
  const knightMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#20232c",
        roughness: 0.25,
        metalness: 0.65,
        transparent: true,
        opacity: 1.0,
      }),
    [],
  );
  const bishopMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#20232c",
        roughness: 0.25,
        metalness: 0.65,
        transparent: true,
        opacity: 0.55,
      }),
    [],
  );
  const queenMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#20232c",
        roughness: 0.25,
        metalness: 0.65,
        transparent: true,
        opacity: 0.45,
      }),
    [],
  );
  const terrazzo = useMemo(() => [stoneTexture(1), stoneTexture(2), stoneTexture(3)], []);

  useFrame(({ camera, size }, dt) => {
    const store = introStore.getState();
    if (store.isActive) {
      // Allow replaying: if progress was reset to 0 externally, reset intro timer
      if (store.progress === 0 && introTime.current > 0.5) {
        introTime.current = 0;
      }

      // 25% faster animation speed (1.50x speed multiplier)
      const idt = dt * 1.5;
      introTime.current += idt;
      const t = introTime.current;
      const progress = clamp01(t / 5.40);

      // Authentic forward chess moves and tactical captures:
      // 1. Pawn starts clearly on e2 [4, 2], showcased in spotlight
      // 2. Pawn advances straight forward to e4 [4, 4]
      // 3. Pawn captures Knight on d5 [3, 5] diagonally forward (exd5)
      // 4. Knight on d5 [3, 5] jumps in an authentic forward L-shape to capture Bishop on f6 [5, 6] (Nxf6)
      // 5. Bishop on f6 [5, 6] slices along the forward diagonal to capture Queen on d8 [3, 8] (Bxd8)
      // 6. Queen crowned on d8 [3, 8], then slides across to e2 [4, 2] (hero origin) and morphs into Pawn!
      const pos_pawn_start = squareToWorld([4, 2]); // e2 starting square
      const pos_pawn_mid = squareToWorld([4, 4]);   // e4 center square after moving forward
      const pos_knight = squareToWorld([3, 5]);     // d5 target Knight square
      const pos_bishop = squareToWorld([5, 6]);     // f6 target Bishop square
      const pos_queen = squareToWorld([3, 8]);      // d8 target Queen square
      const pos_origin = squareToWorld([4, 2]);     // e2 hero origin

      // Centered camera framing decreased in on-screen size by 50%
      const centerLook = new THREE.Vector3(BOARD.x, BOARD_TOP + 0.35, BOARD.z);
      const centerCam = new THREE.Vector3(
        BOARD.x,
        BOARD_TOP + (mobile ? 19.6 : 15.6),
        BOARD.z + (mobile ? 29.0 : 23.0)
      );

      // Hero origin camera & look
      const originPose = POSES.origin;
      const phoneAim = (p: Pose) => p.phoneAim ?? [-1.15, -2.25];
      const originAim = mobile ? phoneAim(originPose) : originPose.aim;
      const heroLook = new THREE.Vector3(
        pos_origin.x + originAim[0],
        BOARD_TOP + (mobile ? 1 : 0.72) + originAim[1],
        pos_origin.z
      );
      const zoom = mobile ? (originPose.phone ?? 1.25) : 1;
      const raise = mobile ? (originPose.phoneLift ?? 2.4) : 0;
      const fit = mobile ? 1 : Math.max(1, 1.6 / (size.width / size.height));
      const heroCam = new THREE.Vector3(
        heroLook.x + originPose.camera[0] * zoom * fit,
        heroLook.y + originPose.camera[1] * fit + raise,
        heroLook.z + originPose.camera[2] * zoom * fit
      );

      const targetPos = new THREE.Vector3();
      let lift = 0;
      let tiltZ = 0;
      let tiltX = 0;
      const camPos = new THREE.Vector3();
      const lookPos = new THREE.Vector3();
      const weights: Record<PieceKind, number> = { pawn: 0, knight: 0, bishop: 0, queen: 0, king: 0 };

      // Elevated piece scale so Staunton pieces command complete focus and crisp visibility
      const introScale = mobile ? 0.65 : 0.85;
      const heroScale = mobile ? 0.42 : 0.8;
      let pieceTargetScale = introScale;

      if (t < 0.90) {
        // Step 0: Showcase starting Pawn clearly on e2 with hypnotic 3D loader hover
        targetPos.copy(pos_pawn_start);
        lift = Math.sin(t * 7) * 0.035;
        tiltX = Math.sin(t * 5) * 0.025;
        tiltZ = Math.cos(t * 5) * 0.02;
        weights.pawn = 1;

        if (introBoard.current) {
          introBoard.current.visible = true;
          setGroupOpacity(introBoard.current, 1.0);
        }
        if (loaderRing.current) {
          loaderRing.current.visible = true;
          loaderRing.current.position.set(pos_pawn_start.x, BOARD_TOP + 0.005, pos_pawn_start.z);
          loaderRing.current.rotation.z += idt * 2.2;
          loaderRing.current.scale.setScalar(introScale * (1.1 + Math.sin(t * 6) * 0.08));
          (loaderRing.current.material as THREE.MeshBasicMaterial).opacity = 0.85;
        }

        setGroupOpacity(targetKnight.current, 1.0);
        setGroupOpacity(targetBishop.current, 0.55); // Visible translucent waiting piece
        setGroupOpacity(targetQueen.current, 0.45);  // Visible translucent waiting piece

        if (targetKnight.current) {
          targetKnight.current.position.copy(pos_knight);
          targetKnight.current.scale.setScalar(introScale * 0.96);
          targetKnight.current.rotation.set(0, 0, 0);
          targetKnight.current.visible = true;
        }
        if (targetBishop.current) {
          targetBishop.current.position.copy(pos_bishop);
          targetBishop.current.scale.setScalar(introScale * 0.92);
          targetBishop.current.rotation.set(0, 0, 0);
          targetBishop.current.visible = true;
        }
        if (targetQueen.current) {
          targetQueen.current.position.copy(pos_queen);
          targetQueen.current.scale.setScalar(introScale * 0.94);
          targetQueen.current.rotation.set(0, 0, 0);
          targetQueen.current.visible = true;
        }
        camPos.copy(centerCam);
        camPos.x += Math.sin(t * 1.5) * 0.16;
        camPos.y += Math.cos(t * 1.8) * 0.08;
        lookPos.copy(centerLook);
        introStore.updateProgress(progress, "pawn");
      } else if (t < 1.65) {
        // Step 1: Pawn advances straight forward from e2 to e4 (1. e4)
        const u = smooth(clamp01((t - 0.90) / 0.75));
        targetPos.lerpVectors(pos_pawn_start, pos_pawn_mid, u);
        lift = Math.sin(Math.PI * u) * 0.32;
        tiltX = Math.sin(Math.PI * u) * 0.05;
        weights.pawn = 1;

        if (loaderRing.current) {
          loaderRing.current.visible = true;
          loaderRing.current.position.set(targetPos.x, BOARD_TOP + 0.005, targetPos.z);
          loaderRing.current.rotation.z += idt * 2.5;
          loaderRing.current.scale.setScalar(introScale * 1.1);
          (loaderRing.current.material as THREE.MeshBasicMaterial).opacity = 0.85;
        }

        setGroupOpacity(targetKnight.current, 1.0);
        setGroupOpacity(targetBishop.current, 0.55);
        setGroupOpacity(targetQueen.current, 0.45);
        if (targetKnight.current) {
          targetKnight.current.position.copy(pos_knight);
          targetKnight.current.scale.setScalar(introScale * 0.96);
          targetKnight.current.rotation.set(0, 0, 0);
          targetKnight.current.visible = true;
        }
        if (targetBishop.current) targetBishop.current.visible = true;
        if (targetQueen.current) targetQueen.current.visible = true;
        camPos.copy(centerCam);
        camPos.x += Math.sin(t * 1.5) * 0.16;
        camPos.y += Math.cos(t * 1.8) * 0.08;
        lookPos.copy(centerLook);
        introStore.updateProgress(progress, "pawn");
      } else if (t < 2.45) {
        // Step 2: From e4, Pawn captures Knight diagonally forward on d5 (exd5)
        const u = smooth(clamp01((t - 1.65) / 0.80));
        targetPos.lerpVectors(pos_pawn_mid, pos_knight, u);
        lift = Math.sin(Math.PI * u) * 0.55;
        tiltZ = -Math.sin(Math.PI * u) * 0.08;
        tiltX = Math.sin(Math.PI * u) * 0.08;

        if (u < 0.65) {
          weights.pawn = 1;
          setGroupOpacity(targetKnight.current, 1.0);
          setGroupOpacity(targetBishop.current, 0.55);
          setGroupOpacity(targetQueen.current, 0.45);
          if (targetKnight.current) {
            // Pre-strike anticipation shudder on target piece
            const pre = clamp01((u - 0.42) / 0.23);
            const shiver = pre > 0 ? Math.sin(pre * Math.PI * 18) * 0.035 * pre : 0;
            targetKnight.current.position.set(pos_knight.x + shiver, BOARD_TOP, pos_knight.z + shiver * 0.4);
            targetKnight.current.rotation.set(0, shiver * 1.5, shiver * 2);
            targetKnight.current.scale.setScalar(introScale * 0.96);
            targetKnight.current.visible = true;
          }
        } else {
          // Impact! Shaky kinetic strike and shockwave
          const hit = smooth(clamp01((u - 0.65) / 0.35));
          const impact = Math.sin(hit * Math.PI * 14) * Math.exp(-hit * 4.0);

          // Both pieces and camera experience dynamic impact shudder
          targetPos.x += impact * 0.065;
          targetPos.z += impact * 0.045;
          tiltZ += impact * 0.14;
          tiltX += impact * 0.09;
          camPos.x += impact * 0.04;
          camPos.y += impact * 0.025;

          if (targetKnight.current) {
            targetKnight.current.position.set(
              pos_knight.x - hit * 0.45 + impact * 0.08,
              BOARD_TOP + hit * 0.2 - hit * hit * 1.8,
              pos_knight.z - hit * 0.45 + impact * 0.06
            );
            targetKnight.current.rotation.set(-hit * 0.8 + impact * 0.25, impact * 0.3, -hit * 1.6);
            targetKnight.current.scale.setScalar(introScale * 0.96 * Math.max(0, 1 - hit));
            targetKnight.current.visible = hit < 0.98;
          }
          setGroupOpacity(targetKnight.current, 1.0 * (1 - hit));
          // Bishop smoothly illuminates as next target
          setGroupOpacity(targetBishop.current, lerp(0.55, 1.0, hit));
          setGroupOpacity(targetQueen.current, 0.45);

          weights.pawn = 1 - hit;
          weights.knight = hit;
        }

        if (loaderRing.current) {
          loaderRing.current.visible = true;
          loaderRing.current.position.set(targetPos.x, BOARD_TOP + 0.005, targetPos.z);
          loaderRing.current.rotation.z += idt * 3.0;
          const hit = u >= 0.65 ? smooth(clamp01((u - 0.65) / 0.35)) : 0;
          const pulse = 1.1 + hit * 1.35;
          loaderRing.current.scale.setScalar(introScale * pulse);
          (loaderRing.current.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - hit * 0.5);
        }

        if (targetBishop.current) targetBishop.current.visible = true;
        if (targetQueen.current) targetQueen.current.visible = true;
        camPos.copy(centerCam);
        camPos.x += Math.sin(t * 1.5) * 0.16;
        camPos.y += Math.cos(t * 1.8) * 0.08;
        lookPos.copy(centerLook);
        introStore.updateProgress(progress, u < 0.65 ? "pawn" : "knight");
      } else if (t < 3.25) {
        // Step 3: Knight leaps in an authentic forward L-shape and captures Bishop on f6 (Nxf6)
        if (targetKnight.current) targetKnight.current.visible = false;
        const u = smooth(clamp01((t - 2.45) / 0.80));

        // Authentic L-shaped forward leap: sweeps 2 squares right along X, then hooks 1 square forward along Z
        const ux = smooth(clamp01(u * 1.3));
        const uz = smooth(clamp01((u - 0.25) / 0.75));
        targetPos.x = lerp(pos_knight.x, pos_bishop.x, ux);
        targetPos.z = lerp(pos_knight.z, pos_bishop.z, uz);
        lift = Math.sin(Math.PI * u) * 1.15;
        tiltX = Math.sin(Math.PI * u) * 0.16;
        tiltZ = -Math.sin(Math.PI * u) * 0.12;

        if (u < 0.65) {
          weights.knight = 1;
          setGroupOpacity(targetBishop.current, 1.0);
          setGroupOpacity(targetQueen.current, 0.45);
          if (targetBishop.current) {
            // Pre-strike anticipation shudder on target piece
            const pre = clamp01((u - 0.42) / 0.23);
            const shiver = pre > 0 ? Math.sin(pre * Math.PI * 18) * 0.035 * pre : 0;
            targetBishop.current.position.set(pos_bishop.x + shiver, BOARD_TOP, pos_bishop.z + shiver * 0.4);
            targetBishop.current.rotation.set(0, -shiver * 1.5, -shiver * 2);
            targetBishop.current.scale.setScalar(introScale * 0.92);
            targetBishop.current.visible = true;
          }
        } else {
          // Impact! Shaky kinetic strike and shockwave
          const hit = smooth(clamp01((u - 0.65) / 0.35));
          const impact = Math.sin(hit * Math.PI * 14) * Math.exp(-hit * 4.0);

          targetPos.x += impact * 0.07;
          targetPos.z += impact * 0.05;
          tiltZ += impact * 0.15;
          tiltX += impact * 0.10;
          camPos.x += impact * 0.045;
          camPos.y += impact * 0.03;

          if (targetBishop.current) {
            targetBishop.current.position.set(
              pos_bishop.x + hit * 0.45 + impact * 0.08,
              BOARD_TOP + hit * 0.2 - hit * hit * 1.8,
              pos_bishop.z - hit * 0.45 + impact * 0.06
            );
            targetBishop.current.rotation.set(-hit * 0.8 + impact * 0.25, -impact * 0.3, hit * 1.6);
            targetBishop.current.scale.setScalar(introScale * 0.92 * Math.max(0, 1 - hit));
            targetBishop.current.visible = hit < 0.98;
          }
          setGroupOpacity(targetBishop.current, 1.0 * (1 - hit));
          // Queen smoothly illuminates as final target
          setGroupOpacity(targetQueen.current, lerp(0.45, 1.0, hit));

          weights.knight = 1 - hit;
          weights.bishop = hit;
        }

        if (loaderRing.current) {
          loaderRing.current.visible = true;
          loaderRing.current.position.set(targetPos.x, BOARD_TOP + 0.005, targetPos.z);
          loaderRing.current.rotation.z += idt * 3.2;
          const hit = u >= 0.65 ? smooth(clamp01((u - 0.65) / 0.35)) : 0;
          const pulse = 1.1 + hit * 1.4;
          loaderRing.current.scale.setScalar(introScale * pulse);
          (loaderRing.current.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - hit * 0.5);
        }

        if (targetQueen.current) targetQueen.current.visible = true;
        camPos.copy(centerCam);
        camPos.x += Math.sin(t * 1.5) * 0.16;
        camPos.y += Math.cos(t * 1.8) * 0.08;
        lookPos.copy(centerLook);
        introStore.updateProgress(progress, u < 0.65 ? "knight" : "bishop");
      } else if (t < 4.05) {
        // Step 4: Bishop slices along forward diagonal to capture Queen on d8 (Bxd8)
        if (targetBishop.current) targetBishop.current.visible = false;
        const u = smooth(clamp01((t - 3.25) / 0.80));
        targetPos.lerpVectors(pos_bishop, pos_queen, u);
        lift = Math.sin(Math.PI * u) * 0.38;
        tiltZ = Math.sin(Math.PI * u) * 0.1;
        tiltX = -Math.sin(Math.PI * u) * 0.1;

        if (u < 0.65) {
          weights.bishop = 1;
          setGroupOpacity(targetQueen.current, 1.0);
          if (targetQueen.current) {
            // Pre-strike anticipation shudder on target piece
            const pre = clamp01((u - 0.42) / 0.23);
            const shiver = pre > 0 ? Math.sin(pre * Math.PI * 18) * 0.035 * pre : 0;
            targetQueen.current.position.set(pos_queen.x + shiver, BOARD_TOP, pos_queen.z + shiver * 0.4);
            targetQueen.current.rotation.set(0, shiver * 1.5, shiver * 2);
            targetQueen.current.scale.setScalar(introScale * 0.94);
            targetQueen.current.visible = true;
          }
        } else {
          // Impact! Shaky kinetic strike and shockwave
          const hit = smooth(clamp01((u - 0.65) / 0.35));
          const impact = Math.sin(hit * Math.PI * 14) * Math.exp(-hit * 4.0);

          targetPos.x += impact * 0.075;
          targetPos.z += impact * 0.055;
          tiltZ += impact * 0.16;
          tiltX += impact * 0.11;
          camPos.x += impact * 0.05;
          camPos.y += impact * 0.035;

          if (targetQueen.current) {
            targetQueen.current.position.set(
              pos_queen.x - hit * 0.45 + impact * 0.08,
              BOARD_TOP + hit * 0.2 - hit * hit * 1.8,
              pos_queen.z - hit * 0.45 + impact * 0.06
            );
            targetQueen.current.rotation.set(-hit * 0.8 + impact * 0.25, impact * 0.3, -hit * 1.6);
            targetQueen.current.scale.setScalar(introScale * 0.94 * Math.max(0, 1 - hit));
            targetQueen.current.visible = hit < 0.98;
          }
          setGroupOpacity(targetQueen.current, 1.0 * (1 - hit));

          weights.bishop = 1 - hit;
          weights.queen = hit;
        }

        if (loaderRing.current) {
          loaderRing.current.visible = true;
          loaderRing.current.position.set(targetPos.x, BOARD_TOP + 0.005, targetPos.z);
          loaderRing.current.rotation.z += idt * 3.4;
          const hit = u >= 0.65 ? smooth(clamp01((u - 0.65) / 0.35)) : 0;
          const pulse = 1.1 + hit * 1.45;
          loaderRing.current.scale.setScalar(introScale * pulse);
          (loaderRing.current.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - hit * 0.5);
        }

        camPos.copy(centerCam);
        camPos.x += Math.sin(t * 1.5) * 0.16;
        camPos.y += Math.cos(t * 1.8) * 0.08;
        lookPos.copy(centerLook);
        introStore.updateProgress(progress, u < 0.65 ? "bishop" : "queen");
      } else if (t < 4.50) {
        // Step 5: Queen crowned on 8th rank d8 [3, 8] with rapid loader dial
        if (targetQueen.current) targetQueen.current.visible = false;
        targetPos.copy(pos_queen);
        lift = Math.sin(t * 8) * 0.04;
        weights.queen = 1;
        spin.current += idt * 1.8;

        if (loaderRing.current) {
          loaderRing.current.visible = true;
          loaderRing.current.position.set(pos_queen.x, BOARD_TOP + 0.005, pos_queen.z);
          loaderRing.current.rotation.z += idt * 3.8;
          loaderRing.current.scale.setScalar(introScale * (1.15 + Math.sin(t * 9) * 0.1));
          (loaderRing.current.material as THREE.MeshBasicMaterial).opacity = 0.9;
        }

        camPos.copy(centerCam);
        camPos.x += Math.sin(t * 1.5) * 0.16;
        camPos.y += Math.cos(t * 1.8) * 0.08;
        lookPos.copy(centerLook);
        introStore.updateProgress(progress, "queen");
      } else if (t <= 5.40) {
        // Step 6: Queen slides across and zooms in, fixing straight to the 1st page pawn at e2!
        if (targetQueen.current) targetQueen.current.visible = false;
        const u = smooth(clamp01((t - 4.50) / 0.90));
        targetPos.lerpVectors(pos_queen, pos_origin, u);
        lift = Math.sin(Math.PI * u) * 0.5;
        tiltZ = -(pos_origin.x - pos_queen.x) * 0.08 * Math.sin(Math.PI * u);
        tiltX = (pos_origin.z - pos_queen.z) * 0.08 * Math.sin(Math.PI * u);

        camPos.lerpVectors(centerCam, heroCam, u);
        lookPos.lerpVectors(centerLook, heroLook, u);

        // Zoom piece scale from miniature intro scale up to hero scale
        pieceTargetScale = lerp(introScale, heroScale, u);

        // Smoothly fade out intro board overlay to reveal original portfolio terrazzo board
        if (introBoard.current) {
          const introFade = 1 - u;
          introBoard.current.visible = introFade > 0.005;
          setGroupOpacity(introBoard.current, introFade);
        }

        if (loaderRing.current) {
          loaderRing.current.position.set(targetPos.x, BOARD_TOP + 0.005, targetPos.z);
          loaderRing.current.rotation.z += idt * 2.0;
          loaderRing.current.scale.setScalar(introScale * Math.max(0, 1 - u * 1.2));
          (loaderRing.current.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - u);
          loaderRing.current.visible = u < 0.95;
        }

        if (u < 0.45) {
          weights.queen = 1;
        } else {
          const m = smooth(clamp01((u - 0.45) / 0.45));
          weights.queen = 1 - m;
          weights.pawn = m;
        }
        introStore.updateProgress(progress, u < 0.55 ? "queen" : "pawn");
      } else {
        // Complete: original previous chessboard takes over the complete portfolio page
        targetPos.copy(pos_origin);
        weights.pawn = 1;
        camPos.copy(heroCam);
        lookPos.copy(heroLook);
        pieceTargetScale = heroScale;
        if (introBoard.current) {
          introBoard.current.visible = false;
        }
        if (loaderRing.current) {
          loaderRing.current.visible = false;
        }
        introStore.completeIntro();
      }

      // Physics damping & application (scaled with 1.20x intro speed)
      const g = piece.current;
      g.position.x = damp(g.position.x, targetPos.x, 8, idt);
      g.position.z = damp(g.position.z, targetPos.z, 8, idt);
      g.position.y = damp(g.position.y, BOARD_TOP + lift, 10, idt);
      g.rotation.z = damp(g.rotation.z, tiltZ, 6, idt);
      g.rotation.x = damp(g.rotation.x, tiltX, 6, idt);
      if (t >= 2.75 && t < 3.25) {
        g.rotation.y = Math.sin(spin.current) * 0.22;
      } else {
        spin.current += idt;
        g.rotation.y = Math.sin(spin.current * 0.35) * 0.28;
      }
      g.scale.setScalar(damp(g.scale.x, pieceTargetScale, 6, idt));

      // Contact shadow
      const height = g.position.y - BOARD_TOP;
      shadow.current.position.set(g.position.x, BOARD_TOP + 0.004, g.position.z);
      shadow.current.scale.setScalar(g.scale.x * (1.9 - Math.min(height, 1) * 0.6));
      (shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.75 * Math.max(0, 1 - height * 0.9);

      // Camera & Aim
      look.current.set(damp(look.current.x, lookPos.x, 6, idt), damp(look.current.y, lookPos.y, 6, idt), damp(look.current.z, lookPos.z, 6, idt));
      camera.position.set(damp(camera.position.x, camPos.x, 6, idt), damp(camera.position.y, camPos.y, 6, idt), damp(camera.position.z, camPos.z, 6, idt));
      camera.lookAt(look.current);

      // Piece weights
      for (const kind of KINDS) {
        const node = kinds.current[kind];
        if (!node) continue;
        const w = weights[kind];
        const s = damp(node.scale.x, w, 12, idt);
        node.scale.setScalar(s);
        node.visible = s > 0.01;
        node.rotation.y = FACING[kind] + (1 - w) * 2.4;
      }

      // Lighting & atmosphere during intro: warm, crisp, luminous ivory gallery lighting
      fog.current.color.lerp(FOG_IVORY, 1 - Math.exp(-5 * idt));
      fog.current.near = damp(fog.current.near, 10, 4, idt);
      fog.current.far = damp(fog.current.far, 85, 4, idt);
      key.current.intensity = damp(key.current.intensity, 195, 4, idt);
      rim.current.intensity = damp(rim.current.intensity, 3.6, 4, idt);
      ambient.current.intensity = damp(ambient.current.intensity, 0.78, 4, idt);
      stones.current.visible = false;
      return;
    }

    if (introBoard.current) introBoard.current.visible = false;
    if (loaderRing.current) loaderRing.current.visible = false;
    if (targetKnight.current) targetKnight.current.visible = false;
    if (targetBishop.current) targetBishop.current.visible = false;
    if (targetQueen.current) targetQueen.current.visible = false;

    const { from, to, t } = pose();
    const a = squareToWorld(from.square);
    const b = squareToWorld(to.square);
    const moving = from.square[0] !== to.square[0] || from.square[1] !== to.square[1];
    const jump = from.piece === "knight" || to.piece === "knight" ? 1.25 : 0.85;
    const lift = moving || from.piece !== to.piece ? Math.sin(Math.PI * t) * jump : 0;

    // Move across the board along the scroll, lifted in an arc.
    const g = piece.current;
    g.position.x = damp(g.position.x, lerp(a.x, b.x, t), 6, dt);
    g.position.z = damp(g.position.z, lerp(a.z, b.z, t), 6, dt);
    g.position.y = damp(g.position.y, BOARD_TOP + lift, 8, dt);
    // Tilt a little toward the direction of travel while in the air.
    g.rotation.z = damp(g.rotation.z, -(b.x - a.x) * 0.12 * Math.sin(Math.PI * t), 5, dt);
    g.rotation.x = damp(g.rotation.x, (b.z - a.z) * 0.1 * Math.sin(Math.PI * t), 5, dt);
    // A slow sway, not a full spin, so the knight always shows its profile to the camera.
    spin.current += dt;
    g.rotation.y = Math.sin(spin.current * 0.35) * 0.28;
    g.scale.setScalar(damp(g.scale.x, mobile ? 0.42 : 0.8, 4, dt));
    // A soft shadow under the foot so every piece sits on the board; it shrinks and fades
    // while the piece is in the air.
    const height = g.position.y - BOARD_TOP;
    shadow.current.position.set(g.position.x, BOARD_TOP + 0.004, g.position.z);
    shadow.current.scale.setScalar(g.scale.x * (1.9 - Math.min(height, 1) * 0.6));
    (shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.75 * Math.max(0, 1 - height * 0.9);

    // Swap pieces mid-move: the old one spins down as the new one spins up.
    const swap = smooth(clamp01((t - 0.35) / 0.3));
    for (const kind of KINDS) {
      const node = kinds.current[kind];
      if (!node) continue;
      const w = (from.piece === kind ? 1 - swap : 0) + (to.piece === kind ? swap : 0);
      const s = damp(node.scale.x, w, 10, dt);
      node.scale.setScalar(s);
      node.visible = s > 0.01;
      node.rotation.y = FACING[kind] + (1 - w) * 2.4;
    }

    // Camera: aim beside the piece so it sits clear of the text column.
    // Phones: one column of text, so look well left of and below the piece, which puts it
    // small in the top-right corner, clear of the text.
    const phoneAim = (p: Pose) => p.phoneAim ?? [-1.15, -2.25];
    const [fa, ta] = mobile ? [phoneAim(from), phoneAim(to)] : [from.aim, to.aim];
    const aim = [lerp(fa[0], ta[0], t), lerp(fa[1], ta[1], t)] as const;
    const tx = g.position.x + aim[0];
    // Aim at the (scaled) piece's middle so it keeps the same place on screen at any size.
    const ty = BOARD_TOP + (mobile ? 1 : 0.72) + aim[1];
    const tz = g.position.z;
    // The camera keeps pace with the piece, so a mid-air move never swings it into the text.
    look.current.set(damp(look.current.x, tx, 5, dt), damp(look.current.y, ty, 5, dt), damp(look.current.z, tz, 5, dt));
    const zoom = mobile ? lerp(from.phone ?? 1.35, to.phone ?? 1.35, t) : 1;
    // Narrower-than-usual windows (a smaller browser, or zoomed out on a small laptop): pull
    // the camera back so the piece keeps the same share of the screen width and never
    // slides off the right edge.
    const fit = mobile ? 1 : Math.max(1, 1.6 / (size.width / size.height));
    camera.position.x = damp(camera.position.x, tx + lerp(from.camera[0], to.camera[0], t) * zoom * fit, 5, dt);
    const raise = mobile ? lerp(from.phoneLift ?? 0, to.phoneLift ?? 0, t) : 0;
    camera.position.y = damp(camera.position.y, ty + lerp(from.camera[1], to.camera[1], t) * fit + raise, 5, dt);
    camera.position.z = damp(camera.position.z, tz + lerp(from.camera[2], to.camera[2], t) * zoom * fit, 5, dt);
    camera.lookAt(look.current);

    const ivory = document.documentElement.dataset.tone === "ivory";
    fog.current.color.lerp(ivory ? FOG_IVORY : FOG_DARK, 1 - Math.exp(-3 * dt));
    const light = lerp(from.light, to.light, t) * (ivory ? 1.15 : 1);
    key.current.intensity = damp(key.current.intensity, 140 * light, 3, dt);
    rim.current.intensity = damp(rim.current.intensity, 2 * light, 3, dt);
    ambient.current.intensity = damp(ambient.current.intensity, (ivory ? 0.35 : 0.1) + 0.25 * light, 3, dt);
    fog.current.far = damp(fog.current.far, lerp(from.fogFar, to.fogFar, t), 2, dt);
    stones.current.rotation.y = damp(stones.current.rotation.y, t * 0.05, 2, dt);
    // The angular stones belong to the dark scene; the ivory opening is just board and piece.
    stoneFade.current = damp(stoneFade.current, ivory ? 0 : 1, 3, dt);
    stones.current.visible = stoneFade.current > 0.01;
    stones.current.traverse((o) => {
      if (o instanceof THREE.Mesh) (o.material as THREE.Material).opacity = stoneFade.current;
    });
  });

  const start = squareToWorld(POSES.origin.square);

  return (
    <>
      <fog ref={fog} attach="fog" args={["#f5e6cc", 7, POSES.origin.fogFar]} />
      <Studio />
      <ambientLight ref={ambient} intensity={0.3} />
      <spotLight
        ref={key}
        position={[-2, 8, 6]}
        angle={0.6}
        penumbra={0.85}
        intensity={140}
        color="#fff1d6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight ref={rim} position={[6, 3, -5]} intensity={2} color="#8fb7ff" />

      <Board introBoardRef={introBoard} />
      <mesh
        ref={loaderRing}
        rotation-x={-Math.PI / 2}
        position={[BOARD.x, BOARD_TOP + 0.005, BOARD.z]}
        renderOrder={3}
      >
        <planeGeometry args={[1.5, 1.5]} />
        <meshBasicMaterial
          map={loaderHaloMap}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={0.85}
        />
      </mesh>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} renderOrder={2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowMap} transparent depthWrite={false} opacity={0.75} />
      </mesh>

      {/* The travelling piece: all pieces live here; only the active one has scale */}
      <group ref={piece} position={start}>
        <group ref={(n) => void (kinds.current.pawn = n)}>
          <Pawn material={gold} />
        </group>
        <group ref={(n) => void (kinds.current.knight = n)} scale={0} visible={false}>
          <Knight material={gold} />
        </group>
        <group ref={(n) => void (kinds.current.bishop = n)} scale={0} visible={false}>
          <Bishop material={gold} />
        </group>
        <group ref={(n) => void (kinds.current.queen = n)} scale={0} visible={false}>
          <Queen material={gold} />
        </group>
        <group ref={(n) => void (kinds.current.king = n)} scale={0} visible={false}>
          <King material={gold} />
        </group>
      </group>

      {/* Target pieces waiting on the board for the authentic chess captures */}
      <group ref={targetKnight} position={squareToWorld([3, 5])} scale={0.82}>
        <Knight material={knightMat} />
      </group>
      <group ref={targetBishop} position={squareToWorld([5, 6])} scale={0.78}>
        <Bishop material={bishopMat} />
      </group>
      <group ref={targetQueen} position={squareToWorld([3, 8])} scale={0.80}>
        <Queen material={queenMat} />
      </group>

      {/* Angular stone around the board */}
      <group ref={stones}>
        <Stone points={[[0, 0], [1.4, 4.6], [2.3, 4.2], [1.6, -0.2]]} depth={1.6} position={[5.6, -0.9, -3.4]} rotation={[0, -0.4, 0.15]} map={terrazzo[2]} />
        <Stone points={[[-2.4, -2], [0.4, -2.2], [0.9, 1.1], [-1.6, 0.4]]} depth={3} position={[-4.6, -1.2, -3.2]} rotation={[0, 0.5, 0]} map={terrazzo[1]} />
        <Stone points={[[-6, -0.5], [6, -0.5], [5, 0.3], [-5, 0.3]]} depth={5} position={[0.5, -3.4, -7]} map={terrazzo[0]} />
        <Stone points={[[0, 0], [3.2, -1.6], [3.2, -2.2], [0, -0.6]]} depth={2} position={[5.4, -0.8, 1.6]} rotation={[0, -0.3, 0]} map={terrazzo[1]} />
      </group>
    </>
  );
}

export default function ChessScene({ order, onLost }: { order: string[]; onLost: () => void }) {
  // Phones and portrait tablets share the one-column framing: piece small, top right.
  const mobile = typeof window !== "undefined" && (window.innerWidth < 768 || window.innerWidth < window.innerHeight);

  return (
    <Canvas
      shadows={mobile ? false : "percentage"}
      dpr={[1, mobile ? 1.25 : 1.5]}
      camera={{ fov: 32, position: [0, 2, 9], near: 0.1, far: 95 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "default", failIfMajorPerformanceCaveat: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        // react-three-fiber force-loses the context whenever the canvas unmounts (hot reload,
        // Next's back/forward cache). Chrome counts those losses and eventually blocks WebGL
        // for the page, so skip the forced loss: the renderer is still disposed, and the
        // browser frees the context with the canvas.
        gl.forceContextLoss = () => {};
        // A real loss (GPU reset, driver issue): switch to the fallback for this visit.
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onLost();
          },
          { once: true },
        );
      }}
    >
      <World order={order} mobile={mobile} />
    </Canvas>
  );
}
