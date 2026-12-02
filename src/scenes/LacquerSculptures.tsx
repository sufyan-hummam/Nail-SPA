import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface LacquerSculpturesProps {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

interface FloatingDroplet {
  position: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
  variant: 'burgundy' | 'champagne' | 'rose';
  isTeardrop: boolean;
}

const DROPLETS: FloatingDroplet[] = [
  { position: [-1.45, 1.45, -1.05], scale: 0.21, speed: 0.7, phase: 0.4, variant: 'burgundy', isTeardrop: true },
  { position: [2.15, 0.75, -0.55], scale: 0.18, speed: 0.85, phase: 1.6, variant: 'champagne', isTeardrop: false },
  { position: [-1.35, -1.35, -0.3], scale: 0.14, speed: 0.6, phase: 2.8, variant: 'champagne', isTeardrop: false },
  { position: [1.85, -1.15, 0.35], scale: 0.26, speed: 0.65, phase: 4.1, variant: 'burgundy', isTeardrop: true },
  { position: [1.15, 2.05, -1.35], scale: 0.19, speed: 0.5, phase: 5.2, variant: 'rose', isTeardrop: false },
  { position: [2.75, -0.15, -1.65], scale: 0.24, speed: 0.55, phase: 3.4, variant: 'burgundy', isTeardrop: false },
  { position: [2.55, 1.75, -1.75], scale: 0.15, speed: 0.75, phase: 0.9, variant: 'champagne', isTeardrop: true },
];

export function LacquerSculptures({
  scrollProgressRef,
  reducedMotion,
  isMobile,
}: LacquerSculpturesProps) {
  const ribbonARef = useRef<THREE.Mesh>(null);
  const ribbonBRef = useRef<THREE.Mesh>(null);
  const dropletsGroupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const assets = useMemo(() => {
    // Sweeping organic glossy lacquer ribbon A (cradling the bottle cleanly on the right composition)
    const curveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.9, -1.55, -1.65),
      new THREE.Vector3(-1.15, -0.5, -1.1),
      new THREE.Vector3(-0.2, 0.55, -1.3),
      new THREE.Vector3(1.15, 1.2, -1.05),
      new THREE.Vector3(2.6, 0.45, -0.85),
      new THREE.Vector3(3.9, -0.55, -1.7),
    ]);
    const ribbonAGeo = new THREE.TubeGeometry(curveA, isMobile ? 56 : 96, 0.15, 20, false);

    // Sweeping silk-thin champagne metallic ribbon B
    const curveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.7, 1.45, -2.05),
      new THREE.Vector3(-0.75, 0.95, -1.45),
      new THREE.Vector3(0.45, -0.65, -1.45),
      new THREE.Vector3(1.95, -1.25, -0.95),
      new THREE.Vector3(3.4, -0.45, -1.55),
    ]);
    const ribbonBGeo = new THREE.TubeGeometry(curveB, isMobile ? 48 : 80, 0.055, 16, false);

    // Teardrop lacquer droplet lathe geometry
    const tearPoints: THREE.Vector2[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const y = (t - 0.5) * 2.2;
      const r = Math.sin(t * Math.PI) * Math.pow(1 - t * 0.45, 0.85) * 0.68;
      tearPoints.push(new THREE.Vector2(Math.max(0, r), y));
    }
    const teardropGeo = new THREE.LatheGeometry(tearPoints, 28);
    const sphereGeo = new THREE.SphereGeometry(0.68, 28, 28);

    // Materials
    const deepLacquerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#5A1929'),
      emissive: new THREE.Color('#24050D'),
      emissiveIntensity: 0.4,
      roughness: 0.04,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      sheen: 0.55,
      sheenColor: new THREE.Color('#B4566D'),
      envMapIntensity: 1.75,
    });

    const champagneLiquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D1B480'),
      metalness: 0.95,
      roughness: 0.14,
      clearcoat: 0.8,
      clearcoatRoughness: 0.08,
      envMapIntensity: 2.0,
    });

    const mutedRoseMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#B18A77'),
      metalness: 0.35,
      roughness: 0.14,
      clearcoat: 0.95,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
    });

    // Fine drifting champagne dust particles
    const count = isMobile ? 42 : 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 7;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Soft circular glow sprite texture for champagne dust
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(241, 224, 192, 0.95)');
      grad.addColorStop(0.35, 'rgba(185, 154, 104, 0.55)');
      grad.addColorStop(1, 'rgba(185, 154, 104, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 64, 64);
    }
    const particleTex = new THREE.CanvasTexture(spriteCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: isMobile ? 0.09 : 0.11,
      map: particleTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      ribbonAGeo,
      ribbonBGeo,
      teardropGeo,
      sphereGeo,
      deepLacquerMat,
      champagneLiquidMat,
      mutedRoseMat,
      particleGeo,
      particleTex,
      particleMat,
    };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      assets.ribbonAGeo.dispose();
      assets.ribbonBGeo.dispose();
      assets.teardropGeo.dispose();
      assets.sphereGeo.dispose();
      assets.deepLacquerMat.dispose();
      assets.champagneLiquidMat.dispose();
      assets.mutedRoseMat.dispose();
      assets.particleGeo.dispose();
      assets.particleTex.dispose();
      assets.particleMat.dispose();
    };
  }, [assets]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef.current;
    const smooth = 1 - Math.exp(-delta * 3.5);

    if (ribbonARef.current) {
      if (reducedMotion) {
        ribbonARef.current.position.set(0, scroll * 0.4, -scroll * 0.5);
      } else {
        ribbonARef.current.position.y = THREE.MathUtils.lerp(
          ribbonARef.current.position.y,
          Math.sin(t * 0.45) * 0.16 + scroll * 0.7,
          smooth
        );
        ribbonARef.current.rotation.z = THREE.MathUtils.lerp(
          ribbonARef.current.rotation.z,
          Math.sin(t * 0.3) * 0.05 - scroll * 0.25,
          smooth
        );
        ribbonARef.current.rotation.x = THREE.MathUtils.lerp(
          ribbonARef.current.rotation.x,
          Math.cos(t * 0.28) * 0.04 + scroll * 0.12,
          smooth
        );
      }
    }

    if (ribbonBRef.current) {
      if (!reducedMotion) {
        ribbonBRef.current.position.y = THREE.MathUtils.lerp(
          ribbonBRef.current.position.y,
          Math.cos(t * 0.52) * 0.14 - scroll * 0.45,
          smooth
        );
        ribbonBRef.current.rotation.z = THREE.MathUtils.lerp(
          ribbonBRef.current.rotation.z,
          Math.cos(t * 0.32) * 0.04 + scroll * 0.22,
          smooth
        );
      }
    }

    if (dropletsGroupRef.current && !reducedMotion) {
      dropletsGroupRef.current.children.forEach((child, i) => {
        const d = DROPLETS[i];
        if (!d) return;
        const spread = 1 + scroll * 0.45;
        child.position.x = THREE.MathUtils.lerp(
          child.position.x,
          d.position[0] * spread,
          smooth
        );
        child.position.y =
          d.position[1] + Math.sin(t * d.speed + d.phase) * 0.14 + scroll * 0.35;
        child.rotation.y = t * 0.25 * d.speed + d.phase;
        child.rotation.z = Math.sin(t * 0.5 + d.phase) * 0.12;
      });
    }

    if (particlesRef.current && !reducedMotion) {
      particlesRef.current.rotation.y = t * 0.025;
      particlesRef.current.position.y = Math.sin(t * 0.18) * 0.2;
    }
  });

  const activeDroplets = isMobile ? DROPLETS.slice(0, 4) : DROPLETS;

  return (
    <group>
      {/* Sculpted Glossy Deep Burgundy Lacquer Ribbon */}
      <mesh
        ref={ribbonARef}
        geometry={assets.ribbonAGeo}
        material={assets.deepLacquerMat}
      />

      {/* Fine Champagne Liquid Accent Ribbon */}
      <mesh
        ref={ribbonBRef}
        geometry={assets.ribbonBGeo}
        material={assets.champagneLiquidMat}
      />

      {/* Floating Molten Lacquer Droplets & Champagne Orbs */}
      <group ref={dropletsGroupRef}>
        {activeDroplets.map((d, idx) => {
          const mat =
            d.variant === 'burgundy'
              ? assets.deepLacquerMat
              : d.variant === 'champagne'
              ? assets.champagneLiquidMat
              : assets.mutedRoseMat;
          return (
            <mesh
              key={idx}
              geometry={d.isTeardrop ? assets.teardropGeo : assets.sphereGeo}
              material={mat}
              position={d.position}
              scale={d.scale}
            />
          );
        })}
      </group>

      {/* Atmospheric Champagne Shimmer Dust */}
      <points
        ref={particlesRef}
        geometry={assets.particleGeo}
        material={assets.particleMat}
      />
    </group>
  );
}
