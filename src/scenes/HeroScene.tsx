import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { LuxuryPolishBottle } from './LuxuryPolishBottle';
import { LacquerSculptures } from './LacquerSculptures';
import { CanvasErrorBoundary } from '../components/CanvasErrorBoundary';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useWebGLSupport } from '../hooks/useWebGLSupport';

interface HeroSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  isVisible: boolean;
  onReady?: () => void;
}

interface CameraRigProps {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}

function CameraRig({ scrollProgressRef, reducedMotion, isMobile }: CameraRigProps) {
  const { camera } = useThree();
  const pointerTarget = useRef({ x: 0, y: 0 });
  const introProgress = useRef(0);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerTarget.current.x = nx;
      pointerTarget.current.y = ny;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  useFrame((_, delta) => {
    const scroll = scrollProgressRef.current;

    // Smooth cinematic camera approach on initial entrance
    introProgress.current = Math.min(1, introProgress.current + delta * 0.55);
    const easedIntro = 1 - Math.pow(1 - introProgress.current, 3);

    const baseZ = isMobile ? 9.3 : 7.65;
    const introOffsetZ = reducedMotion ? 0 : (1 - easedIntro) * 1.65;
    const scrollZ = -scroll * 1.15;

    // Bottle framed heroically on the right half on desktop so left editorial typography breathes cleanly
    const desktopOffsetX = isMobile ? 0 : -1.3;
    const mouseX = reducedMotion || isMobile ? 0 : pointerTarget.current.x * 0.36;
    const mouseY = reducedMotion || isMobile ? 0 : pointerTarget.current.y * 0.22;

    const targetX = desktopOffsetX + mouseX + scroll * 0.35;
    const targetY = (isMobile ? -0.55 : 0.25) + mouseY - scroll * 0.28;
    const targetZ = baseZ + introOffsetZ + scrollZ;

    const smooth = 1 - Math.exp(-delta * 3.8);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, smooth);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, smooth);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, smooth);

    camera.lookAt(isMobile ? 0 : -0.92, (isMobile ? -0.62 : 0.28) + scroll * 0.12, 0);
  });

  return null;
}

function StudioLighting({ isMobile }: { isMobile: boolean }) {
  return (
    <>
      <ambientLight intensity={0.28} color="#f5e6d8" />

      {/* Warm Ivory Key Studio Light */}
      <spotLight
        position={[5.5, 6.5, 6]}
        angle={0.42}
        penumbra={0.85}
        intensity={2.6}
        color="#FFF3E4"
        castShadow={!isMobile}
      />

      {/* Deep Rose-Burgundy Back Rim Light to illuminate crystal glass & lacquer core */}
      <pointLight position={[-4.5, 1.2, -3.5]} intensity={3.2} color="#B84B66" distance={14} />

      {/* Champagne Specular Fill */}
      <pointLight position={[3.8, -1.8, 3.2]} intensity={1.7} color="#D4B582" distance={12} />

      {/* Crisp Overhead Accent */}
      <directionalLight position={[0, 7, 2]} intensity={0.8} color="#F7E8D8" />

      {/* Procedural Commercial Studio Softboxes (Zero external HDR CDN dependency) */}
      <Environment resolution={isMobile ? 128 : 256} frames={1}>
        <group rotation={[0, 0, 0]}>
          {/* Razor-sharp vertical studio key strip for authentic glass specular */}
          <Lightformer
            form="rect"
            intensity={4.5}
            color="#FFF7EE"
            scale={[1.4, 9, 1]}
            position={[4.5, 1, 3.5]}
            target={[0, 0, 0]}
          />
          {/* Secondary champagne side strip */}
          <Lightformer
            form="rect"
            intensity={3.0}
            color="#DFC08D"
            scale={[1.1, 8, 1]}
            position={[-4.8, 0.5, 2.5]}
            target={[0, 0, 0]}
          />
          {/* Overhead soft diffuser ring */}
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#F5E5D5"
            scale={[5, 5, 1]}
            position={[0, 6.5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          {/* Warm burgundy back glow */}
          <Lightformer
            form="circle"
            intensity={3.8}
            color="#9C2D47"
            scale={[6, 6, 1]}
            position={[-1.5, -0.5, -5.5]}
            target={[0, 0, 0]}
          />
          {/* Soft blush floor bounce */}
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#B18A77"
            scale={[10, 10, 1]}
            position={[0, -5, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </group>
      </Environment>
    </>
  );
}

function HeroFallbackVisual() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-espresso-deep">
      <img
        src="/images/editorial-lacquer.jpg"
        alt="Glossy deep burgundy nail lacquer sculpture"
        className="h-full w-full object-cover opacity-75"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-espresso-deep via-espresso-deep/75 to-transparent" />
    </div>
  );
}

export function HeroScene({ scrollProgressRef, isVisible, onReady }: HeroSceneProps) {
  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 1023px)');
  const webglSupported = useWebGLSupport();

  if (!webglSupported) {
    return <HeroFallbackVisual />;
  }

  return (
    <CanvasErrorBoundary fallback={<HeroFallbackVisual />}>
      <div className="h-full w-full" aria-hidden="true">
        <Canvas
          frameloop={isVisible ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1.5] : [1, 1.75]}
          camera={{ position: [isMobile ? 0 : -1.3, 0.25, isMobile ? 10.6 : 9.1], fov: 36, near: 0.1, far: 45 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
          onCreated={() => {
            if (onReady) onReady();
          }}
        >
          <Suspense fallback={null}>
            <fog attach="fog" args={['#181112', 9, 20]} />
            <StudioLighting isMobile={isMobile} />
            <CameraRig
              scrollProgressRef={scrollProgressRef}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
            />
            <LuxuryPolishBottle
              scrollProgressRef={scrollProgressRef}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
            />
            <LacquerSculptures
              scrollProgressRef={scrollProgressRef}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
            />
            {!isMobile && (
              <ContactShadows
                position={[0, -2.05, 0]}
                opacity={0.45}
                scale={7.5}
                blur={2.8}
                far={4.2}
                color="#0A0406"
              />
            )}
          </Suspense>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
