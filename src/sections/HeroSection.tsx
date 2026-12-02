import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, MoveHorizontal } from 'lucide-react';
import { HeroScene } from '../scenes/HeroScene';
import { ensureGsapPlugins, gsap, ScrollTrigger } from '../animations/gsapSetup';
import { BUSINESS_INFO } from '../data/salonData';
import {
  COUTURE_SHADES,
  DEFAULT_COUTURE_SHADE,
  LACQUER_FINISHES,
  type LacquerFinish,
} from '../data/poshShades';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const [heroVisible, setHeroVisible] = useState(true);
  const [activeShade, setActiveShade] = useState(DEFAULT_COUTURE_SHADE);
  const [activeFinish, setActiveFinish] = useState<LacquerFinish>('glass');
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!sectionRef.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { rootMargin: '0px' }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    ensureGsapPlugins();
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Drive 3D uncap, brush droplet, almond swatch fan painting & petal bloom from scroll
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });

      if (!reducedMotion && contentRef.current) {
        const targets = contentRef.current.querySelectorAll('[data-hero-reveal]');
        gsap.fromTo(
          targets,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            stagger: 0.075,
            delay: 0.06,
            ease: 'power3.out',
          }
        );

        gsap.to(contentRef.current, {
          y: -64,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#161011] text-ivory"
    >
      {/* Dynamic Atmospheric Radial Glow softly harmonized with selected shade */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        aria-hidden="true"
        style={{
          background: `radial-gradient(ellipse 56% 62% at 68% 48%, ${activeShade.hex}66 0%, rgba(56, 16, 26, 0.22) 42%, rgba(20, 14, 15, 0) 76%), radial-gradient(ellipse 38% 36% at 74% 28%, rgba(185, 154, 104, 0.16) 0%, transparent 70%)`,
        }}
      />

      {/* Full-Bleed Shader-Driven 3D WebGL Hero Scene (drag-to-spin + scroll uncap & paint) */}
      <div className="absolute inset-0 z-10">
        <HeroScene
          scrollProgressRef={scrollProgressRef}
          isVisible={heroVisible}
          shadeHex={activeShade.hex}
          finish={activeFinish}
        />
      </div>

      {/* Subtle Editorial Vignettes for Guaranteed Headline Legibility */}
      <div
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#161011]/88 via-[#161011]/45 to-transparent lg:via-[#161011]/26"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[56%] bg-gradient-to-t from-[#161011] via-[#161011]/82 to-transparent lg:h-44 lg:via-[#161011]/58"
        aria-hidden="true"
      />

      {/* Top Spacer for Fixed Navbar */}
      <div className="pointer-events-none h-24 md:h-28" aria-hidden="true" />

      {/* Main Editorial Hero Composition (pointer-events-none on layout wrapper so right half drags 3D scene) */}
      <div
        ref={contentRef}
        className="pointer-events-none relative z-30 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-end px-6 pb-6 pt-44 md:px-10 md:pb-8 lg:justify-center lg:px-14 lg:pt-0"
      >
        <div className="pointer-events-auto max-w-xl lg:max-w-2xl">
          <p
            data-hero-reveal
            className="inline-flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.32em] text-champagne-light"
          >
            <span className="h-px w-8 bg-champagne/70" aria-hidden="true" />
            <span>Garner, North Carolina · Luxury Nail Care</span>
          </p>

          <h1
            data-hero-reveal
            className="mt-5 font-editorial text-[3.3rem] font-light leading-[0.94] tracking-tightest text-ivory sm:text-[4.5rem] md:text-[5.6rem] lg:text-[6.7rem]"
          >
            The Art of
            <span className="block font-light italic text-champagne-pale">
              Nail Beauty
            </span>
          </h1>

          <p
            data-hero-reveal
            className="mt-6 max-w-md text-[0.92rem] font-light leading-relaxed text-ivory/75 md:text-base"
          >
            Sculptural color, restorative care, and quiet precision — crafted for
            hands and feet that carry an unmistakable finish.
          </p>

          <div
            data-hero-reveal
            className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6"
          >
            <a
              href={BUSINESS_INFO.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="silk-btn inline-flex items-center gap-3 border border-champagne/70 bg-burgundy px-7 py-4 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-ivory transition-all duration-500 ease-luxury hover:border-champagne hover:bg-burgundy-rich hover:shadow-[0_14px_40px_rgba(85,30,44,0.55)]"
            >
              <span>Book Appointment</span>
              <ArrowUpRight className="h-4 w-4 text-champagne-light" />
            </a>

            <a
              href="#services"
              className="luxury-link py-2 text-[0.72rem] uppercase tracking-[0.24em] text-ivory/80 transition-colors hover:text-champagne-light"
            >
              Explore Services
            </a>
          </div>

          {/* Interactive Couture Shade & Finish Bar (drives live thin-film GLSL shader & light sweep) */}
          <div
            data-hero-reveal
            className="mt-8 inline-flex flex-col gap-3 border-t border-ivory/12 pt-5 sm:flex-row sm:items-center sm:gap-6"
          >
            <div className="flex items-center gap-2.5" role="radiogroup" aria-label="Preview lacquer shade">
              {COUTURE_SHADES.map((shade) => {
                const selected = shade.id === activeShade.id;
                return (
                  <button
                    key={shade.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`${shade.name} — ${shade.note}`}
                    title={shade.name}
                    onClick={() => setActiveShade(shade)}
                    className={`group relative flex h-6 w-6 items-center justify-center rounded-full transition-transform duration-300 ${
                      selected
                        ? 'scale-110 ring-1 ring-champagne ring-offset-2 ring-offset-[#161011]'
                        : 'opacity-80 hover:scale-105 hover:opacity-100'
                    }`}
                  >
                    <span
                      className="h-[18px] w-[18px] rounded-full border border-ivory/25 shadow-inner"
                      style={{
                        background: `radial-gradient(circle at 32% 28%, rgba(255,248,240,0.45), ${shade.hex} 64%)`,
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <span className="hidden h-4 w-px bg-ivory/15 sm:inline-block" aria-hidden="true" />

            <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Preview lacquer finish">
              {LACQUER_FINISHES.map((fin) => {
                const selected = fin.id === activeFinish;
                return (
                  <button
                    key={fin.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setActiveFinish(fin.id)}
                    className={`px-2.5 py-1 text-[0.62rem] uppercase tracking-[0.22em] transition-all duration-300 ${
                      selected
                        ? 'border border-champagne/65 bg-burgundy/75 text-ivory'
                        : 'border border-ivory/12 text-ivory/60 hover:border-champagne/40 hover:text-ivory'
                    }`}
                  >
                    {fin.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p
            data-hero-reveal
            className="mt-2.5 text-[0.65rem] uppercase tracking-[0.22em] text-champagne-light/80"
          >
            {activeShade.name} ·{' '}
            <span className="text-ivory/50">{activeShade.note}</span>
          </p>
        </div>
      </div>

      {/* Bottom Editorial Metadata, Interactive Cue & Scroll Prompt */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1400px] items-end justify-between border-t border-ivory/10 px-6 py-4 text-[0.64rem] uppercase tracking-[0.24em] text-ivory/55 md:px-10 md:py-5 lg:px-14">
        <div className="hidden sm:flex items-center gap-8">
          <span>
            {BUSINESS_INFO.addressLine1} · {BUSINESS_INFO.shortLocation}
          </span>
          <span className="hidden md:inline text-champagne/75">
            Mon–Sat 10 AM – 7 PM · Sun 11 AM – 4 PM
          </span>
        </div>

        <div className="flex w-full items-center justify-between gap-6 sm:w-auto sm:justify-end">
          <span className="inline-flex items-center gap-2 text-ivory/45">
            <MoveHorizontal className="h-3.5 w-3.5 text-champagne/70" aria-hidden="true" />
            <span>Drag Bottle to Rotate</span>
          </span>

          <a
            href="#introduction"
            className="inline-flex items-center gap-3 text-champagne-light transition-colors hover:text-ivory"
          >
            <span>Scroll to Discover</span>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-champagne/40">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
