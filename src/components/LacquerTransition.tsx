import { useEffect, useRef } from 'react';
import { ensureGsapPlugins, gsap } from '../animations/gsapSetup';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface LacquerTransitionProps {
  fromColor: string;
  toColor: string;
  accentColor?: string;
  flip?: boolean;
}

export function LacquerTransition({
  fromColor,
  toColor,
  accentColor = '#551E2C',
  flip = false,
}: LacquerTransitionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mainWaveRef = useRef<SVGPathElement>(null);
  const glossWaveRef = useRef<SVGPathElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapPlugins();
    if (reducedMotion || !containerRef.current || !mainWaveRef.current || !glossWaveRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        mainWaveRef.current,
        { y: flip ? -18 : 18 },
        {
          y: flip ? 8 : -8,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        }
      );

      gsap.fromTo(
        glossWaveRef.current,
        { y: flip ? -28 : 28, opacity: 0.55 },
        {
          y: flip ? 12 : -12,
          opacity: 0.9,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [flip, reducedMotion]);

  return (
    <div
      ref={containerRef}
      style={{ backgroundColor: fromColor }}
      className="relative -my-px h-20 w-full overflow-hidden md:h-28"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className={`h-full w-full ${flip ? 'scale-x-[-1]' : ''}`}
      >
        {/* Subtle burgundy lacquer meniscus rim */}
        <path
          ref={glossWaveRef}
          d="M0,78 C240,148 520,12 820,76 C1080,132 1280,48 1440,86 L1440,160 L0,160 Z"
          fill={accentColor}
          fillOpacity="0.45"
        />
        {/* Primary sculptural silk curve into next chapter */}
        <path
          ref={mainWaveRef}
          d="M0,96 C260,158 540,26 860,90 C1120,142 1310,66 1440,102 L1440,160 L0,160 Z"
          fill={toColor}
        />
      </svg>
    </div>
  );
}
