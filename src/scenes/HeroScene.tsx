import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { NeutralToneMapping, PerspectiveCamera } from 'three';
import { CanvasErrorBoundary } from '../components/CanvasErrorBoundary';
import { AdaptiveDpr } from './adaptiveDpr';
import { PoshHeroScene, yieldToMain, type SpinInput } from './poshScene';
import { QUALITY_TIERS, probeQuality, type QualityTier } from './poshQuality';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { LacquerFinish } from '../data/poshShades';

interface HeroSceneProps {
  scrollProgressRef: MutableRefObject<number>;
  isVisible: boolean;
  shadeHex: string;
  finish: LacquerFinish;
  onReady?: () => void;
}

interface Flags {
  visible: boolean;
  reduced: boolean;
}

function Driver({
  scene,
  input,
  flags,
  cap,
  scrollProgressRef,
}: {
  scene: PoshHeroScene;
  input: MutableRefObject<SpinInput>;
  flags: MutableRefObject<Flags>;
  cap: number;
  scrollProgressRef: MutableRefObject<number>;
}) {
  const setDpr = useThree((s) => s.setDpr);
  const [adaptive] = useState(() => new AdaptiveDpr(cap, setDpr));
  const chained = useRef(false);
  const step = useRef({ sway: false, reduced: false });

  useFrame((state, delta) => {
    const f = flags.current;
    input.current.scroll = scrollProgressRef.current;
    step.current.sway = f.visible && !f.reduced;
    step.current.reduced = f.reduced;

    const moving = scene.update(Math.min(delta, 1 / 20), input.current, step.current);
    if (state.camera instanceof PerspectiveCamera) {
      scene.applyCamera(state.camera);
    }
    if (chained.current) {
      adaptive.frame(delta * 1000, performance.now());
    }
    chained.current = moving && f.visible;
    if (chained.current) {
      state.invalidate();
    }
  });

  return null;
}

function Warmup({
  scene: posh,
  flags,
  onReady,
}: {
  scene: PoshHeroScene;
  flags: MutableRefObject<Flags>;
  onReady?: () => void;
}) {
  const gl = useThree((s) => s.gl);
  const threeScene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    let alive = true;
    yieldToMain()
      .then(() => {
        if (!alive) return;
        return gl.compileAsync(threeScene, camera);
      })
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        posh.startLights(flags.current.reduced);
        invalidate();
        requestAnimationFrame(() => {
          if (alive && onReady) onReady();
        });
      });

    return () => {
      alive = false;
    };
  }, [gl, threeScene, camera, invalidate, onReady, posh, flags]);

  return null;
}

function Framing({ scene }: { scene: PoshHeroScene }) {
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const compact = width < 1024;
    const aspect = width / Math.max(1, height);
    const pull = compact ? 1 / Math.min(1, aspect / 0.62) : 1 / Math.min(1, aspect / 1.38);
    scene.setFraming(Math.min(pull, 1.45), compact);
    scene.applyCamera(camera, true);
    invalidate();
  }, [camera, width, height, invalidate, scene]);

  return null;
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

function LiveHeroCanvas({
  tier,
  scene,
  scrollProgressRef,
  isVisible,
  shadeHex,
  finish,
  reducedMotion,
  onReady,
  onFail,
}: HeroSceneProps & {
  tier: QualityTier;
  scene: PoshHeroScene;
  reducedMotion: boolean;
  onFail: () => void;
}) {
  const settings = QUALITY_TIERS[tier];
  const [cap] = useState(() => Math.min(window.devicePixelRatio || 1, settings.dprCap));
  const wrapRef = useRef<HTMLDivElement>(null);
  const input = useRef<SpinInput>({
    target: 0,
    velocity: 0,
    dragging: false,
    scroll: scrollProgressRef.current,
    pointerX: 0,
    pointerY: 0,
  });
  const flags = useRef<Flags>({ visible: isVisible, reduced: reducedMotion });
  const invalidateRef = useRef<(() => void) | null>(null);
  const firstLookRef = useRef(true);
  const [dragging, setDragging] = useState(false);

  // Sync reduced motion preference
  useEffect(() => {
    flags.current.reduced = reducedMotion;
    invalidateRef.current?.();
  }, [reducedMotion]);

  // Sync visibility + document tab visibility
  useEffect(() => {
    const sync = () => {
      const active = isVisible && document.visibilityState === 'visible';
      const prev = flags.current.visible;
      flags.current.visible = active;
      if (active && !prev) invalidateRef.current?.();
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [isVisible]);

  // Trigger shader tween + champagne studio light sweep on shade or finish change
  useEffect(() => {
    const instant = firstLookRef.current || flags.current.reduced;
    firstLookRef.current = false;
    scene.setLook(shadeHex, finish, instant);
    invalidateRef.current?.();
  }, [scene, shadeHex, finish]);

  // Wake render loop when page scrolls while hero is visible
  useEffect(() => {
    const onScroll = () => {
      if (flags.current.visible) {
        input.current.scroll = scrollProgressRef.current;
        invalidateRef.current?.();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [scrollProgressRef]);

  // Subtle ambient pointer parallax on desktop
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!flags.current.visible || flags.current.reduced) return;
      input.current.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      input.current.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
      invalidateRef.current?.();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Interactive horizontal drag-to-spin with momentum inertia (preserves vertical page scroll)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    let lastX = 0;
    let lastT = 0;
    let pointerId = -1;

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerId = e.pointerId;
      lastX = e.clientX;
      lastT = e.timeStamp;
      input.current.dragging = true;
      input.current.velocity = 0;
      setDragging(true);
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
      invalidateRef.current?.();
    };

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId || !input.current.dragging) return;
      const dx = e.clientX - lastX;
      const dt = Math.max(1, e.timeStamp - lastT) / 1000;
      const step = (dx / Math.max(240, el.clientWidth)) * Math.PI * 1.8;
      input.current.target += step;
      input.current.velocity = input.current.velocity * 0.6 + (step / dt) * 0.4;
      lastX = e.clientX;
      lastT = e.timeStamp;
      invalidateRef.current?.();
    };

    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      pointerId = -1;
      input.current.dragging = false;
      setDragging(false);
      if (e.timeStamp - lastT > 80) input.current.velocity = 0;
      input.current.velocity = Math.max(-6, Math.min(6, input.current.velocity));
      invalidateRef.current?.();
    };

    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`h-full w-full touch-pan-y select-none ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-label="Interactive 3D nail polish bottle showcase — drag horizontally to rotate"
      role="img"
    >
      <Canvas
        frameloop="demand"
        dpr={cap}
        camera={{ fov: 30, near: 0.1, far: 45, position: [-2.4, 1.9, 8.2] }}
        gl={{
          antialias: settings.antialias,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl, invalidate }) => {
          gl.toneMapping = NeutralToneMapping;
          gl.toneMappingExposure = 1.08;
          gl.setClearColor(0x000000, 0);
          invalidateRef.current = () => invalidate();
          gl.domElement.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              onFail();
            },
            { once: true }
          );
          invalidate();
        }}
      >
        <primitive object={scene.root} />
        <Driver
          scene={scene}
          input={input}
          flags={flags}
          cap={cap}
          scrollProgressRef={scrollProgressRef}
        />
        <Framing scene={scene} />
        <Warmup scene={scene} flags={flags} onReady={onReady} />
      </Canvas>
    </div>
  );
}

export function HeroScene(props: HeroSceneProps) {
  const reducedMotion = useReducedMotion();
  const [probe] = useState(() => probeQuality());
  const [scene, setScene] = useState<PoshHeroScene | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!probe.ok) {
      setFailed(true);
      return;
    }
    let alive = true;
    let built: PoshHeroScene | null = null;
    PoshHeroScene.create(QUALITY_TIERS[probe.tier])
      .then((s) => {
        built = s;
        if (alive) setScene(s);
        else s.dispose();
      })
      .catch(() => {
        if (alive) setFailed(true);
      });

    return () => {
      alive = false;
      built?.dispose();
    };
  }, [probe]);

  if (failed || !probe.ok) {
    return <HeroFallbackVisual />;
  }

  return (
    <CanvasErrorBoundary fallback={<HeroFallbackVisual />}>
      {scene ? (
        <LiveHeroCanvas
          {...props}
          tier={probe.tier}
          scene={scene}
          reducedMotion={reducedMotion}
          onFail={() => setFailed(true)}
        />
      ) : (
        <div className="h-full w-full bg-transparent" aria-hidden="true" />
      )}
    </CanvasErrorBoundary>
  );
}
