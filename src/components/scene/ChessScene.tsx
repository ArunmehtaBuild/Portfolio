"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Bishop, Knight, Pawn, Queen, useGold } from "./pieces";
import { boardBumpTexture, boardRoughnessTexture, boardTexture, contactShadowTexture, stoneTexture } from "./textures";

/**
 * A gold chess piece travels across a terrazzo board as you scroll the home page:
 * the pawn opens (e2 → e4), the knight jumps (f6), the bishop slides along a diagonal
 * (c3 → b4), and the pawn's journey ends promoted, as a queen in the centre (d4).
 * Every move lifts the piece in an arc; piece changes happen mid-air. All of it is
 * scrubbed by scroll position, so scrolling back replays it in reverse.
 */
type PieceKind = "pawn" | "knight" | "bishop" | "queen";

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
  origin: { piece: "pawn", square: [4, 2], camera: [-0.8, 1.3, 6.2], aim: [-1.85, 0.1], light: 1.0, fogFar: 30, phone: 1.2, phoneLift: 1.8, phoneAim: [0.15, -1.8] },
  about: { piece: "pawn", square: [4, 4], camera: [-2.2, 2.3, 8], aim: [-1.7, 0.85], light: 0.95, fogFar: 28, phone: 1.2, phoneLift: 1.8, phoneAim: [0.15, -1.75] },
  experience: { piece: "knight", square: [5, 6], camera: [-3, 3.1, 9], aim: [-2.55, -0.45], light: 1.1, fogFar: 32, phone: 1.2, phoneLift: 1.8, phoneAim: [0.2, -1.75] },
  projects: { piece: "bishop", square: [2, 3], camera: [-3.4, 3.6, 7], aim: [-1.6, 0.6], light: 1.05, fogFar: 30, phone: 1.2, phoneLift: 1.8, phoneAim: [0.15, -1.75] },
  milestones: { piece: "bishop", square: [1, 4], camera: [0.6, 2.2, 7.8], aim: [-1.6, 0.05], light: 1.05, fogFar: 32, phone: 1.2, phoneLift: 1.8, phoneAim: [0.15, -1.75] },
  contact: { piece: "queen", square: [3, 4], camera: [-0.6, 1.4, 7.4], aim: [-1.7, 0.85], light: 1.15, fogFar: 32, phone: 1.2, phoneLift: 1.8, phoneAim: [0.1, -1.75] },
};

const KINDS: PieceKind[] = ["pawn", "knight", "bishop", "queen"];
// The knight is the only asymmetric piece: turn it to face left, toward the text, so the
// camera sees its profile rather than its mane.
const FACING: Record<PieceKind, number> = { pawn: 0, knight: Math.PI, bishop: 0, queen: 0 };
const SQUARE = 0.8;
const BOARD = new THREE.Vector3(1.6, -0.75, -0.6);
const BOARD_TOP = BOARD.y + 0.2;
const squareToWorld = ([file, rank]: [number, number]) =>
  new THREE.Vector3(BOARD.x + (file - 3.5) * SQUARE, BOARD_TOP, BOARD.z + (4.5 - rank) * SQUARE);

// Fog fades distant stone into the page background, so it follows the page's tone.
const FOG_IVORY = new THREE.Color("#f5e6cc");
const FOG_DARK = new THREE.Color("#060b10");

const lerp = THREE.MathUtils.lerp;
const damp = THREE.MathUtils.damp;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Scroll position → the two surrounding section poses and how far between them we are. */
function usePoseFromScroll(order: string[]) {
  const anchors = useRef<number[]>([]);

  useEffect(() => {
    const measure = () => {
      let prev = 0;
      anchors.current = order.map((id, idx) => {
        const el = document.querySelector<HTMLElement>(`[data-stop="${id}"]`);
        let top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
        // Safety guard: each section's offset must be strictly below the previous one.
        // Prevents unhydrated/streaming components in local dev from corrupting anchor positions.
        if (idx > 0 && top <= prev) {
          top = prev + window.innerHeight;
        }
        prev = top;
        return top;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [order]);

  return () => {
    const a = anchors.current;
    if (a.length === 0) return { from: POSES.origin, to: POSES.about, t: 0 };

    const scrollY = Math.max(0, window.scrollY);

    // Firm landing lock: when scrolled back to the top of the landing page,
    // lock firmly to origin pose so the pawn sits precisely on square e2 [4, 2].
    if (scrollY <= 20) {
      return { from: POSES.origin, to: POSES.about, t: 0 };
    }

    const y = scrollY + window.innerHeight * 0.45;
    let i = 0;
    while (i < a.length - 1 && a[i + 1] > a[i] && y >= a[i + 1]) i++;
    const from = POSES[order[i]];
    const to = POSES[order[Math.min(i + 1, order.length - 1)]];

    let t = 0;
    if (i === 0) {
      // Origin section: travels e2 → e4 as user scrolls from top of page towards About.
      const moveDistance = Math.max(1, (a[1] ?? window.innerHeight) - window.innerHeight * 0.45);
      const raw = Math.max(0, scrollY - 20) / Math.max(1, moveDistance - 20);
      t = smooth(clamp01(raw));
    } else {
      // Hold each pose through most of its section, then play the move in the last stretch.
      const span = (a[i + 1] ?? a[i] + 1) - a[i];
      const raw = span > 0 ? (y - a[i]) / span : 0;
      t = smooth(clamp01((raw - 0.45) / 0.55));
    }

    return { from, to, t };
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
      <meshStandardMaterial map={map} roughness={0.88} metalness={0.05} color="#1a1d24" transparent />
    </mesh>
  );
}

function Board() {
  const top = useMemo(() => boardTexture(), []);
  const bump = useMemo(() => boardBumpTexture(), []);
  const rough = useMemo(() => boardRoughnessTexture(), []);
  const side = useMemo(() => stoneTexture(4), []);

  const [faceMat, edgeMat] = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({
      map: side,
      roughness: 0.55,
      metalness: 0.1,
      color: "#16171b",
    });
    const face = new THREE.MeshStandardMaterial({
      map: top,
      bumpMap: bump,
      bumpScale: 0.0035,
      roughnessMap: rough,
      roughness: 0.85,
      metalness: 0.06,
    });
    return [face, edge];
  }, [top, bump, rough, side]);

  const materials = useMemo(
    () => [edgeMat, edgeMat, faceMat, edgeMat, edgeMat, edgeMat],
    [edgeMat, faceMat]
  );

  const whiteColor = useMemo(() => new THREE.Color("#ffffff"), []);
  const darkColor = useMemo(() => new THREE.Color("#828894"), []);

  useFrame((_, dt) => {
    const ivory = typeof document !== "undefined" && document.documentElement.dataset.tone === "ivory";
    faceMat.color.lerp(ivory ? whiteColor : darkColor, 1 - Math.exp(-3 * dt));
  });

  return (
    <group>
      <mesh position={BOARD} material={materials} receiveShadow castShadow>
        <boxGeometry args={[SQUARE * 8 + 0.3, 0.4, SQUARE * 8 + 0.3]} />
      </mesh>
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

function World({ order, mobile }: { order: string[]; mobile: boolean }) {
  const piece = useRef<THREE.Group>(null!);
  const shadow = useRef<THREE.Mesh>(null!);
  const shadowMap = useMemo(() => contactShadowTexture(), []);
  const kinds = useRef<Record<PieceKind, THREE.Group | null>>({ pawn: null, knight: null, bishop: null, queen: null });
  const stones = useRef<THREE.Group>(null!);
  const key = useRef<THREE.SpotLight>(null!);
  const rim = useRef<THREE.DirectionalLight>(null!);
  const ambient = useRef<THREE.AmbientLight>(null!);
  const fog = useRef<THREE.Fog>(null!);
  const look = useRef(new THREE.Vector3());
  const spin = useRef(0);
  const stoneFade = useRef(0);
  const pose = usePoseFromScroll(order);
  const gold = useGold();
  const terrazzo = useMemo(() => (mobile ? [stoneTexture(1), stoneTexture(1), stoneTexture(1)] : [stoneTexture(1), stoneTexture(2), stoneTexture(3)]), [mobile]);
  const initialized = useRef(false);
  const [readySecondary, setReadySecondary] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => {
      if (window.scrollY > 40) setReadySecondary(true);
    };
    window.addEventListener("scroll", onScroll, { passive: true, once: true });
    const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback
      ? (window as unknown as { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(() => setReadySecondary(true), { timeout: 800 })
      : setTimeout(() => setReadySecondary(true), 300);
    return () => {
      window.removeEventListener("scroll", onScroll);
      if ((window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback && typeof idle === "number") {
        (window as unknown as { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(idle);
      } else {
        clearTimeout(idle);
      }
    };
  }, []);

  useFrame(({ camera, size }, dt) => {
    const { from, to, t } = pose();
    const a = squareToWorld(from.square);
    const b = squareToWorld(to.square);
    const moving = from.square[0] !== to.square[0] || from.square[1] !== to.square[1];
    const jump = from.piece === "knight" || to.piece === "knight" ? 1.25 : 0.85;
    const lift = moving || from.piece !== to.piece ? Math.sin(Math.PI * t) * jump : 0;

    // Move across the board along the scroll, lifted in an arc.
    const g = piece.current;
    const targetGx = lerp(a.x, b.x, t);
    const targetGz = lerp(a.z, b.z, t);
    const targetGy = BOARD_TOP + lift;
    const targetScale = mobile ? 0.52 : 0.8;
    const tiltZ = -(b.x - a.x) * 0.12 * Math.sin(Math.PI * t);
    const tiltX = (b.z - a.z) * 0.1 * Math.sin(Math.PI * t);

    // A slow sway, not a full spin, so the knight always shows its profile to the camera.
    spin.current += dt;
    g.rotation.y = Math.sin(spin.current * 0.35) * 0.28;

    // Camera: aim beside the piece so it sits clear of the text column.
    // Phones: one column of text, so look well left of and below the piece, which puts it
    // small in the top-right corner, clear of the text.
    const phoneAim = (p: Pose) => p.phoneAim ?? [-0.6, -1.2];
    const [fa, ta] = mobile ? [phoneAim(from), phoneAim(to)] : [from.aim, to.aim];
    const aim = [lerp(fa[0], ta[0], t), lerp(fa[1], ta[1], t)] as const;
    const tx = (initialized.current ? g.position.x : targetGx) + aim[0];
    // Aim at the (scaled) piece's middle so it keeps the same place on screen at any size.
    const ty = BOARD_TOP + (mobile ? 0.95 : 0.72) + aim[1];
    const tz = (initialized.current ? g.position.z : targetGz);

    const zoom = mobile ? lerp(from.phone ?? 1.08, to.phone ?? 1.08, t) : 1;
    // Narrower-than-usual windows (a smaller browser, or zoomed out on a small laptop): pull
    // the camera back so the piece keeps the same share of the screen width and never
    // slides off the right edge.
    const fit = mobile ? 1 : Math.max(1, 1.6 / (size.width / size.height));
    const raise = mobile ? lerp(from.phoneLift ?? 0, to.phoneLift ?? 0, t) : 0;
    const camX = tx + lerp(from.camera[0], to.camera[0], t) * zoom * fit;
    const camY = ty + lerp(from.camera[1], to.camera[1], t) * fit + raise;
    const camZ = tz + lerp(from.camera[2], to.camera[2], t) * zoom * fit;

    if (!initialized.current) {
      g.position.set(targetGx, targetGy, targetGz);
      g.scale.setScalar(targetScale);
      g.rotation.z = tiltZ;
      g.rotation.x = tiltX;
      look.current.set(tx, ty, tz);
      camera.position.set(camX, camY, camZ);
      camera.lookAt(look.current);
      initialized.current = true;
    } else {
      g.position.x = damp(g.position.x, targetGx, 6, dt);
      g.position.z = damp(g.position.z, targetGz, 6, dt);
      g.position.y = damp(g.position.y, targetGy, 8, dt);
      g.rotation.z = damp(g.rotation.z, tiltZ, 5, dt);
      g.rotation.x = damp(g.rotation.x, tiltX, 5, dt);
      g.scale.setScalar(damp(g.scale.x, targetScale, 4, dt));
      look.current.set(damp(look.current.x, tx, 5, dt), damp(look.current.y, ty, 5, dt), damp(look.current.z, tz, 5, dt));
      camera.position.x = damp(camera.position.x, camX, 5, dt);
      camera.position.y = damp(camera.position.y, camY, 5, dt);
      camera.position.z = damp(camera.position.z, camZ, 5, dt);
      camera.lookAt(look.current);
    }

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

    const ivory = document.documentElement.dataset.tone === "ivory";
    fog.current.color.lerp(ivory ? FOG_IVORY : FOG_DARK, 1 - Math.exp(-3 * dt));
    const light = lerp(from.light, to.light, t) * (ivory ? 1.15 : 1);
    key.current.intensity = damp(key.current.intensity, 165 * light, 3, dt);
    rim.current.intensity = damp(rim.current.intensity, 3.2 * light, 3, dt);
    ambient.current.intensity = damp(ambient.current.intensity, (ivory ? 0.42 : 0.32) + 0.28 * light, 3, dt);
    fog.current.far = damp(fog.current.far, lerp(from.fogFar, to.fogFar, t), 2, dt);
    stones.current.rotation.y = damp(stones.current.rotation.y, t * 0.05, 2, dt);
    // The angular stones belong to desktop dark scene; on mobile we keep focus clean on board & piece.
    stoneFade.current = damp(stoneFade.current, ivory ? 0 : 1, 3, dt);
    stones.current.visible = !mobile && stoneFade.current > 0.01;
    if (stones.current.visible && Math.abs(stoneFade.current - (ivory ? 0 : 1)) > 0.005) {
      stones.current.traverse((o) => {
        if (o instanceof THREE.Mesh) (o.material as THREE.Material).opacity = stoneFade.current;
      });
    }
  });

  const start = squareToWorld(POSES.origin.square);

  return (
    <>
      <fog ref={fog} attach="fog" args={["#f5e6cc", 14, POSES.origin.fogFar]} />
      <Studio />
      <ambientLight ref={ambient} intensity={0.4} />
      <spotLight
        ref={key}
        position={[-2, 8, 6]}
        angle={0.6}
        penumbra={0.85}
        intensity={165}
        color="#fff1d6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <directionalLight ref={rim} position={[6, 3, -5]} intensity={3.2} color="#8fb7ff" />

      <Board />
      <mesh ref={shadow} rotation-x={-Math.PI / 2} renderOrder={1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowMap} transparent depthWrite={false} opacity={0.75} />
      </mesh>

      {/* The travelling piece: pawn loads immediately for instant paint; others load on idle/scroll */}
      <group ref={piece} position={start}>
        <group ref={(n) => void (kinds.current.pawn = n)}>
          <Pawn material={gold} />
        </group>
        {readySecondary ? (
          <>
            <group ref={(n) => void (kinds.current.knight = n)} scale={0} visible={false}>
              <Knight material={gold} />
            </group>
            <group ref={(n) => void (kinds.current.bishop = n)} scale={0} visible={false}>
              <Bishop material={gold} />
            </group>
            <group ref={(n) => void (kinds.current.queen = n)} scale={0} visible={false}>
              <Queen material={gold} />
            </group>
          </>
        ) : null}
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
  const [mobile, setMobile] = useState(() => typeof window !== "undefined" && (window.innerWidth < 768 || window.innerWidth < window.innerHeight));

  useEffect(() => {
    const update = () => {
      setMobile(window.innerWidth < 768 || window.innerWidth < window.innerHeight);
    };
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <Canvas
      shadows={false}
      dpr={mobile ? [1, 2] : [1, 2.5]}
      camera={{ fov: 32, position: [0, 2, 9], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: false }}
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
