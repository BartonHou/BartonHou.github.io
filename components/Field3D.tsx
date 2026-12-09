"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

const N = 90; // grid cells per side
const SIZE = 18;

const DRY = new THREE.Color("#8a6a3a");
const WET = new THREE.Color("#2fb3bd");

// Three storms drift across the field. Where a storm passes, the soil gets wet, then dries slowly.
const storms = [
  { x: -3, z: 1, r: 3.2, sp: 0.35, ph: 0 },
  { x: 4, z: -3, r: 2.6, sp: 0.28, ph: 2 },
  { x: 0, z: 5, r: 3.0, sp: 0.4, ph: 4 },
];

// Where the satellite is looking, in ground coordinates. The terrain reads this to light up its own surface.
const scan = { x: 0, z: 0 };
// Lowest point of the satellite model, so the beam can start below its body instead of inside it.
const smapBottom = { y: -0.6 };
// The dish turns at this rate (radians per second). The real one makes about 14 turns a minute.
const SPIN = 1.5;
// How far from straight below the satellite the beam lands, and the spinning dish parts, shared with the scene.
const SWEEP_R = 2.6;
const dishParts: THREE.Object3D[] = [];
const SCAN_R = 1.7;
const SCAN_COLOR = new THREE.Color("#bff1ff");

export function terrainY(x: number, z: number) {
  return Math.sin(x * 0.45) * 0.55 + Math.cos(z * 0.38) * 0.5 + Math.sin((x + z) * 0.9) * 0.12;
}

function Terrain() {
  const mesh = useRef<THREE.Mesh>(null!);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, N, N);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, terrainY(x, z));
    }
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3));
    g.computeVertexNormals();
    return g;
  }, []);

  const tmp = useMemo(() => new THREE.Color(), []);
  const wetness = useMemo(() => new Float32Array((N + 1) * (N + 1)), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pos = geo.attributes.position;
    const col = geo.attributes.color as THREE.BufferAttribute;
    const sx = storms.map((s) => ({
      x: s.x + Math.sin(t * s.sp + s.ph) * 4,
      z: s.z + Math.cos(t * s.sp * 0.8 + s.ph) * 3,
      r: s.r,
    }));
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      let rain = 0;
      for (const s of sx) {
        const d2 = (x - s.x) ** 2 + (z - s.z) ** 2;
        rain = Math.max(rain, Math.exp(-d2 / (s.r * s.r)));
      }
      // soil soaks up fast and dries slowly
      wetness[i] = Math.max(rain, wetness[i] * 0.992);
      const ripple = Math.sin(Math.sqrt(x * x + z * z) * 2.2 - t * 1.6) * 0.04;
      tmp.copy(DRY).lerp(WET, Math.min(1, wetness[i] + ripple));
      // The scan ring and its faint fill are painted on the mesh itself, so they follow every bump.
      const sd = Math.sqrt((x - scan.x) ** 2 + (z - scan.z) ** 2);
      const ring = Math.exp(-(((sd - SCAN_R) / 0.17) ** 2));
      const fill = sd < SCAN_R ? 0.16 * (1 - sd / SCAN_R) : 0;
      tmp.lerp(SCAN_COLOR, Math.min(1, ring * 1.2 + fill));
      col.setXYZ(i, tmp.r, tmp.g, tmp.b);
    }
    col.needsUpdate = true;
  });

  return (
    <group>
      <mesh ref={mesh} geometry={geo}>
        <meshStandardMaterial vertexColors flatShading roughness={0.9} />
      </mesh>
      <mesh geometry={geo} position={[0, 0.01, 0]}>
        <meshBasicMaterial color="#0c1a1f" wireframe transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

function Rain() {
  const ref = useRef<THREE.LineSegments>(null!);
  const count = 520;
  const { positions, speeds } = useMemo(() => {
    const p = new Float32Array(count * 6);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * SIZE;
      const y = Math.random() * 10;
      const z = (Math.random() - 0.5) * SIZE;
      p.set([x, y, z, x, y + 0.45, z], i * 6);
      s[i] = 4 + Math.random() * 3;
    }
    return { positions: p, speeds: s };
  }, []);
  useFrame((_, dt) => {
    const a = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = a.getY(i * 2) - speeds[i] * dt;
      if (y < 0) y = 10;
      a.setY(i * 2, y);
      a.setY(i * 2 + 1, y + 0.45);
    }
    a.needsUpdate = true;
  });
  return (
    <lineSegments ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#9ad8ee" transparent opacity={0.55} />
    </lineSegments>
  );
}

function SolarPanel({ side }: { side: 1 | -1 }) {
  // A panel is a dark blue plate with thin bright dividers, like real solar cells.
  const cols = 5;
  return (
    <group position={[side * 1.65, 0, 0]}>
      <mesh>
        <boxGeometry args={[2.1, 0.04, 0.95]} />
        <meshStandardMaterial color="#14305c" metalness={0.7} roughness={0.35} emissive="#0a1d3d" emissiveIntensity={0.6} />
      </mesh>
      {Array.from({ length: cols - 1 }).map((_, i) => (
        <mesh key={i} position={[-1.05 + ((i + 1) * 2.1) / cols, 0.025, 0]}>
          <boxGeometry args={[0.02, 0.01, 0.95]} />
          <meshBasicMaterial color="#6cc4e8" />
        </mesh>
      ))}
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[2.1, 0.01, 0.02]} />
        <meshBasicMaterial color="#6cc4e8" />
      </mesh>
      <mesh position={[side * -1.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 8]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

function ProceduralBody() {
  return (
    <>
        {/* body wrapped in gold foil */}
        <mesh>
          <boxGeometry args={[1.0, 0.8, 0.8]} />
          <meshStandardMaterial color="#d9a441" metalness={0.85} roughness={0.28} emissive="#5a3d0c" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[1.04, 0.06, 0.84]} />
          <meshStandardMaterial color="#c9ced6" metalness={0.9} roughness={0.25} />
        </mesh>
        <SolarPanel side={1} />
        <SolarPanel side={-1} />
        {/* dish antenna */}
        <mesh position={[0, 0.78, 0]} rotation={[0.35, 0, 0]}>
          <sphereGeometry args={[0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
          <meshStandardMaterial color="#e6eeee" metalness={0.5} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.34, 8]} />
          <meshStandardMaterial color="#c9ced6" metalness={0.9} />
        </mesh>
        {/* thin antenna with a blinking tip */}
        <mesh position={[0.3, 0.75, -0.2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.7, 6]} />
          <meshStandardMaterial color="#c9ced6" metalness={0.9} />
        </mesh>
        <mesh position={[0.3, 1.12, -0.2]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshBasicMaterial color="#ff6a4a" />
        </mesh>
        {/* sensor pointing down */}
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.2, 0.28, 0.25, 16]} />
          <meshStandardMaterial color="#2b3640" metalness={0.8} roughness={0.3} />
        </mesh>
    </>
  );
}

// NASA/JPL-Caltech's own model of SMAP, the soil-moisture satellite this research uses.
function SmapModel() {
  const { scene } = useGLTF("/models/SMAP.glb");
  const fitted = useMemo(() => {
    const c = scene.clone(true);
    const box = new THREE.Box3().setFromObject(c);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const k = 3.5 / Math.max(size.x, size.y, size.z);
    c.position.sub(center);
    smapBottom.y = (box.min.y - center.y) * k;
    dishParts.length = 0;
    c.traverse((o) => {
      if (o.name.startsWith("antenna_")) dishParts.push(o);
    });
    const g = new THREE.Group();
    g.add(c);
    g.scale.setScalar(k);
    return g;
  }, [scene]);
  return <primitive object={fitted} />;
}

function Satellite() {
  const g = useRef<THREE.Group>(null!);
  const beamRef = useRef<THREE.Group>(null!);
  const SAT_Y = 4.9;
  const beam = [
    { k: 1.0, o: 0.07 },
    { k: 0.66, o: 0.07 },
    { k: 0.32, o: 0.09 },
  ];
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.2;
    const x = Math.sin(t) * 7.5;
    const z = Math.cos(t) * 2.5 - 1.5;
    const y = SAT_Y + Math.sin(t * 3) * 0.08;
    // Steady attitude: panels stay level, the satellite only bobs a little.
    g.current.position.set(x, y, z);
    g.current.rotation.set(0.18, 0.35, 0);
    // The dish spins; the beam leaves it at a slant and lands on a circle around the point below the satellite.
    const phi = clock.getElapsedTime() * SPIN;
    dishParts.forEach((o) => (o.rotation.y = phi));
    g.current.updateMatrixWorld();
    const apex = g.current.localToWorld(new THREE.Vector3(0, smapBottom.y - 0.05, 0));
    const fx = apex.x + Math.cos(phi) * SWEEP_R;
    const fz = apex.z + Math.sin(phi) * SWEEP_R;
    const target = new THREE.Vector3(fx, terrainY(fx, fz), fz);
    const dir = target.clone().sub(apex);
    const d = dir.length();
    scan.x = fx;
    scan.z = fz;
    beamRef.current.position.copy(apex);
    beamRef.current.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize());
    const len = d + 1.6;
    beamRef.current.children.forEach((c, i) => {
      c.position.y = -len / 2;
      const r = beam[i].k * SCAN_R * (len / d);
      c.scale.set(r, len, r);
    });
  });
  return (
    <>
      <group ref={g} scale={1.1}>
        <Suspense fallback={<ProceduralBody />}>
          <SmapModel />
        </Suspense>
      </group>
      <group ref={beamRef}>
        {beam.map((c, i) => (
          <mesh key={i}>
            <coneGeometry args={[1, 1, 40, 1, true]} />
            <meshBasicMaterial color="#6cc4e8" transparent opacity={c.o} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function Rig() {
  // The camera follows the mouse a little, so the scene feels like a place you can look around.
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 3 - camera.position.x) * 0.04;
    camera.position.y += (7 + pointer.y * 1.5 - camera.position.y) * 0.04;
    camera.lookAt(0, 2, 0);
  });
  return null;
}

export default function Field3D() {
  return (
    <Canvas camera={{ position: [0, 7, 15], fov: 45 }} dpr={[1, 2]}>
      <color attach="background" args={["#0c1a1f"]} />
      <fog attach="fog" args={["#0c1a1f", 14, 30]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[6, 10, 4]} intensity={1.6} />
      <Terrain />
      <Rain />
      <Satellite />
      <Rig />
    </Canvas>
  );
}
