import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface LuxuryPolishBottleProps {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

function createRoundedRectShape(width: number, depth: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw, hd);

  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function createMonogramTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 1024, 1024);

    // Subtle ivory-champagne editorial label plate
    const padX = 110;
    const padY = 175;
    const w = 1024 - padX * 2;
    const h = 1024 - padY * 2;

    // Warm ivory satin backing with ultra-subtle champagne tint
    const grad = ctx.createLinearGradient(padX, padY, padX + w, padY + h);
    grad.addColorStop(0, '#F5EFE7');
    grad.addColorStop(0.5, '#EFE5D8');
    grad.addColorStop(1, '#E6D8C7');
    ctx.fillStyle = grad;
    ctx.fillRect(padX, padY, w, h);

    // Double hairline champagne frame
    ctx.strokeStyle = '#B99A68';
    ctx.lineWidth = 4;
    ctx.strokeRect(padX + 24, padY + 24, w - 48, h - 48);

    ctx.strokeStyle = 'rgba(185, 154, 104, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(padX + 38, padY + 38, w - 76, h - 76);

    // Top small atelier mark
    ctx.fillStyle = '#8E7347';
    ctx.font = '500 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('L E   V E R N I S', 512, padY + 128);

    // Hairline divider
    ctx.fillStyle = '#B99A68';
    ctx.fillRect(432, padY + 158, 160, 2);

    // Primary wordmark
    ctx.fillStyle = '#211B1A';
    ctx.font = '500 132px Georgia, serif';
    ctx.fillText('POSH', 512, padY + 330);

    // Subtitle
    ctx.fillStyle = '#551E2C';
    ctx.font = '400 34px Georgia, serif';
    ctx.fillText('N A I L   S P A', 512, padY + 402);

    // Hairline divider
    ctx.fillStyle = 'rgba(185, 154, 104, 0.7)';
    ctx.fillRect(452, padY + 455, 120, 1.5);

    // Shade edition line
    ctx.fillStyle = '#6E5A4F';
    ctx.font = 'italic 30px Georgia, serif';
    ctx.fillText('N° 01  ·  Velvet Burgundy', 512, padY + 518);

    // Location footer
    ctx.fillStyle = '#8E7347';
    ctx.font = '500 22px sans-serif';
    ctx.fillText('G A R N E R  ·  N C', 512, padY + 590);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function LuxuryPolishBottle({
  scrollProgressRef,
  reducedMotion,
  isMobile,
}: LuxuryPolishBottleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const liquidSurfaceRef = useRef<THREE.Mesh>(null);
  const capGroupRef = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const curveSegments = isMobile ? 20 : 32;

    // 1. Outer thick crystal glass bottle body (beveled squircle flacon)
    const outerShape = createRoundedRectShape(1.52, 1.12, 0.3);
    const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: isMobile ? 6 : 12,
      curveSegments,
    });
    // Orient upright (extrusion along Z -> rotate so height is along Y)
    outerGeo.rotateX(-Math.PI / 2);
    outerGeo.center();

    // 2. Inner deep burgundy lacquer core (sits inside thick crystal walls + heavy crystal base)
    const innerShape = createRoundedRectShape(1.24, 0.86, 0.22);
    const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
      depth: 1.24,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: isMobile ? 4 : 8,
      curveSegments,
    });
    innerGeo.rotateX(-Math.PI / 2);
    innerGeo.center();

    // 3. Meniscus shimmer liquid top plate
    const meniscusShape = createRoundedRectShape(1.2, 0.82, 0.2);
    const meniscusGeo = new THREE.ShapeGeometry(meniscusShape, curveSegments);
    meniscusGeo.rotateX(-Math.PI / 2);

    // 4. Heavy crystal base plinth inner refraction cushion
    const basePlinthShape = createRoundedRectShape(1.3, 0.92, 0.24);
    const basePlinthGeo = new THREE.ExtrudeGeometry(basePlinthShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 5,
      curveSegments: 18,
    });
    basePlinthGeo.rotateX(-Math.PI / 2);
    basePlinthGeo.center();

    // 5. Turned champagne-gold couture neck collar (LatheGeometry)
    const collarPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.47, 0.06),
      new THREE.Vector2(0.43, 0.1),
      new THREE.Vector2(0.43, 0.24),
      new THREE.Vector2(0.45, 0.27),
      new THREE.Vector2(0.41, 0.34),
      new THREE.Vector2(0.36, 0.36),
      new THREE.Vector2(0.36, 0.5),
      new THREE.Vector2(0.0, 0.5),
    ];
    const collarGeo = new THREE.LatheGeometry(collarPoints, isMobile ? 32 : 56);

    // 6. Sculpted couture cap (slightly tapered luxury cylinder + beveled crown)
    const capPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.41, 0.0),
      new THREE.Vector2(0.425, 0.04),
      new THREE.Vector2(0.415, 0.9),
      new THREE.Vector2(0.39, 1.46),
      new THREE.Vector2(0.355, 1.54),
      new THREE.Vector2(0.31, 1.56),
      new THREE.Vector2(0.0, 1.56),
    ];
    const capGeo = new THREE.LatheGeometry(capPoints, isMobile ? 32 : 56);

    // 7. Fluted architectural cap ribs (subtle catch-lights)
    const fluteGeo = new THREE.CapsuleGeometry(0.018, 1.32, 4, 8);

    // 8. Champagne crown ring on top of cap
    const crownRingGeo = new THREE.TorusGeometry(0.33, 0.022, 16, 48);
    crownRingGeo.rotateX(Math.PI / 2);

    // 9. Champagne gold bottom accent collar ring
    const accentRingGeo = new THREE.TorusGeometry(0.435, 0.016, 16, 48);
    accentRingGeo.rotateX(Math.PI / 2);

    // 10. Front atelier monogram plaque
    const plaqueGeo = new THREE.PlaneGeometry(0.96, 0.96);
    const monogramTex = createMonogramTexture();

    // Materials
    const crystalGlassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fff9f3'),
      transmission: 0.93,
      opacity: 1,
      transparent: true,
      roughness: 0.045,
      metalness: 0.0,
      ior: 1.52,
      thickness: 0.72,
      attenuationColor: new THREE.Color('#efd4cb'),
      attenuationDistance: 2.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 0.96,
      envMapIntensity: 1.85,
      side: THREE.FrontSide,
    });

    const burgundyLacquerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#531524'),
      emissive: new THREE.Color('#27060F'),
      emissiveIntensity: 0.55,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      sheen: 0.65,
      sheenColor: new THREE.Color('#9E3B52'),
      sheenRoughness: 0.25,
      envMapIntensity: 1.4,
    });

    const meniscusMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#752237'),
      emissive: new THREE.Color('#300914'),
      emissiveIntensity: 0.4,
      roughness: 0.03,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.8,
    });

    const baseGlassGlowMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#B99A68'),
      transparent: true,
      opacity: 0.18,
      roughness: 0.1,
      metalness: 0.4,
      clearcoat: 1.0,
      envMapIntensity: 1.6,
    });

    const champagneMetalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#CBB07A'),
      metalness: 0.96,
      roughness: 0.17,
      clearcoat: 0.45,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.9,
    });

    const capLacquerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1B1515'),
      metalness: 0.18,
      roughness: 0.13,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.5,
    });

    const plaqueMat = new THREE.MeshPhysicalMaterial({
      map: monogramTex,
      transparent: true,
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });

    // Compute flute transforms around the cap
    const fluteCount = isMobile ? 16 : 24;
    const flutes = Array.from({ length: fluteCount }, (_, i) => {
      const angle = (i / fluteCount) * Math.PI * 2;
      const radius = 0.402;
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        rotY: -angle,
      };
    });

    return {
      outerGeo,
      innerGeo,
      meniscusGeo,
      basePlinthGeo,
      collarGeo,
      capGeo,
      fluteGeo,
      crownRingGeo,
      accentRingGeo,
      plaqueGeo,
      monogramTex,
      crystalGlassMat,
      burgundyLacquerMat,
      meniscusMat,
      baseGlassGlowMat,
      champagneMetalMat,
      capLacquerMat,
      plaqueMat,
      flutes,
    };
  }, [isMobile]);

  // Dispose geometries, materials, and textures cleanly on unmount
  useEffect(() => {
    return () => {
      assets.outerGeo.dispose();
      assets.innerGeo.dispose();
      assets.meniscusGeo.dispose();
      assets.basePlinthGeo.dispose();
      assets.collarGeo.dispose();
      assets.capGeo.dispose();
      assets.fluteGeo.dispose();
      assets.crownRingGeo.dispose();
      assets.accentRingGeo.dispose();
      assets.plaqueGeo.dispose();
      assets.monogramTex.dispose();
      assets.crystalGlassMat.dispose();
      assets.burgundyLacquerMat.dispose();
      assets.meniscusMat.dispose();
      assets.baseGlassGlowMat.dispose();
      assets.champagneMetalMat.dispose();
      assets.capLacquerMat.dispose();
      assets.plaqueMat.dispose();
    };
  }, [assets]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef.current;

    if (reducedMotion) {
      groupRef.current.rotation.set(0.05, -0.3 + scroll * 0.7, -0.05);
      groupRef.current.position.set(0, -0.5 + scroll * 0.45, 0);
      return;
    }

    // Graceful luxury levitation & slow couture presentation turn
    const floatY = Math.sin(t * 0.85) * 0.1;
    const gentleTiltX = 0.06 + Math.sin(t * 0.55) * 0.03 + scroll * 0.2;
    const gentleTiltZ = -0.065 + Math.cos(t * 0.45) * 0.022 + scroll * 0.09;
    const targetRotY = -0.26 + Math.sin(t * 0.34) * 0.3 + scroll * Math.PI * 0.85;

    const smooth = 1 - Math.exp(-delta * 4.2);
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      -0.52 + floatY + scroll * 0.55,
      smooth
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      gentleTiltX,
      smooth
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      smooth
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      gentleTiltZ,
      smooth
    );

    // Subtle organic sheen pulse on inner lacquer meniscus
    if (liquidSurfaceRef.current) {
      liquidSurfaceRef.current.rotation.z = Math.sin(t * 1.1) * 0.025;
      liquidSurfaceRef.current.rotation.x = Math.cos(t * 0.9) * 0.02;
    }

    // Subtle ceremonial cap lift at deep hero scroll
    if (capGroupRef.current) {
      const targetCapY = 1.32 + Math.max(0, scroll - 0.35) * 0.52;
      capGroupRef.current.position.y = THREE.MathUtils.lerp(
        capGroupRef.current.position.y,
        targetCapY,
        smooth
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.52, 0]} scale={isMobile ? 0.78 : 0.94}>
      {/* Heavy Crystal Glass Base Accent */}
      <mesh
        geometry={assets.basePlinthGeo}
        material={assets.baseGlassGlowMat}
        position={[0, -0.78, 0]}
      />

      {/* Inner Deep Burgundy Nail Lacquer Core */}
      <mesh
        geometry={assets.innerGeo}
        material={assets.burgundyLacquerMat}
        position={[0, 0.06, 0]}
        castShadow
      />

      {/* Glossy Liquid Meniscus Top */}
      <mesh
        ref={liquidSurfaceRef}
        geometry={assets.meniscusGeo}
        material={assets.meniscusMat}
        position={[0, 0.76, 0]}
      />

      {/* Outer Thick Transparent Crystal Glass Flacon */}
      <mesh
        geometry={assets.outerGeo}
        material={assets.crystalGlassMat}
        position={[0, 0, 0]}
        renderOrder={2}
      />

      {/* Atelier Front Monogram Plaque */}
      <mesh
        geometry={assets.plaqueGeo}
        material={assets.plaqueMat}
        position={[0, -0.02, 0.688]}
        renderOrder={3}
      />

      {/* Champagne Gold Turned Neck Collar */}
      <mesh
        geometry={assets.collarGeo}
        material={assets.champagneMetalMat}
        position={[0, 0.99, 0]}
        castShadow
      />

      {/* Lower Champagne Accent Band */}
      <mesh
        geometry={assets.accentRingGeo}
        material={assets.champagneMetalMat}
        position={[0, 1.33, 0]}
      />

      {/* Sculpted Couture Fluted Cap */}
      <group ref={capGroupRef} position={[0, 1.32, 0]}>
        <mesh
          geometry={assets.capGeo}
          material={assets.capLacquerMat}
          castShadow
        />

        {/* Architectural vertical fluted ribs */}
        {assets.flutes.map((f, idx) => (
          <mesh
            key={idx}
            geometry={assets.fluteGeo}
            material={assets.capLacquerMat}
            position={[f.x, 0.78, f.z]}
            rotation={[0, f.rotY, 0.015]}
          />
        ))}

        {/* Crown Champagne Medallion Ring */}
        <mesh
          geometry={assets.crownRingGeo}
          material={assets.champagneMetalMat}
          position={[0, 1.545, 0]}
        />
      </group>
    </group>
  );
}
