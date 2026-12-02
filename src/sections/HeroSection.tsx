import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HeroScene } from '../scenes/HeroScene';
import { ensureGsapPlugins, gsap, ScrollTrigger } from '../animations/gsapSetup';
import { BUSINESS_INFO } from '../data/salonData';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const [heroVisible, setHeroVisible] = useState(true);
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
      // Drive 3D scene camera & bottle choreography from scroll progress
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

        // Subtle upward drift of hero copy on scroll exit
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
      {/* Atmospheric Radial Depth Lighting behind 3D Canvas */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 58% 64% at 68% 48%, rgba(107, 36, 54, 0.42) 0%, rgba(56, 16, 26, 0.2) 42%, rgba(20, 14, 15, 0) 76%), radial-gradient(ellipse 40% 38% at 72% 30%, rgba(185, 154, 104, 0.16) 0%, transparent 70%)',
        }}
      />

      {/* Full-Bleed Real-Time 3D WebGL Hero Scene */}
      <div className="absolute inset-0 z-10">
        <HeroScene scrollProgressRef={scrollProgressRef} isVisible={heroVisible} />
      </div>

      {/* Subtle Editorial Vignette for Guaranteed Headline Legibility */}
      <div
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-[#161011]/88 via-[#161011]/45 to-transparent md:via-[#161011]/30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[56%] bg-gradient-to-t from-[#161011] via-[#161011]/85 to-transparent lg:h-44 lg:via-[#161011]/60"
        aria-hidden="true"
      />

      {/* Top Spacer for Fixed Navbar */}
      <div className="h-24 md:h-28" aria-hidden="true" />

      {/* Main Editorial Hero Composition */}
      <div
        ref={contentRef}
        className="relative z-30 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-end px-6 pb-8 pt-40 md:px-10 md:pb-10 lg:justify-center lg:px-14 lg:pt-0"
      >
        <div className="max-w-xl lg:max-w-2xl">
          <p
            data-hero-reveal
            className="inline-flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.32em] text-champagne-light"
          >
            <span className="h-px w-8 bg-champagne/70" aria-hidden="true" />
            <span>Garner, North Carolina · Luxury Nail Care</span>
          </p>

          <h1
            data-hero-reveal
            className="mt-6 font-editorial text-[3.4rem] font-light leading-[0.94] tracking-tightest text-ivory sm:text-[4.6rem] md:text-[5.8rem] lg:text-[6.8rem]"
          >
            The Art of
            <span className="block font-light italic text-champagne-pale">
              Nail Beauty
            </span>
          </h1>

          <p
            data-hero-reveal
            className="mt-7 max-w-md text-[0.95rem] font-light leading-relaxed text-ivory/75 md:text-base"
          >
            Sculptural color, restorative care, and quiet precision — crafted for
            hands and feet that carry an unmistakable finish.
          </p>

          <div
            data-hero-reveal
            className="mt-9 flex flex-wrap items-center gap-4 sm:gap-6"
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
        </div>
      </div>

      {/* Bottom Editorial Metadata & Scroll Cue */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1400px] items-end justify-between border-t border-ivory/10 px-6 py-5 text-[0.65rem] uppercase tracking-[0.24em] text-ivory/55 md:px-10 lg:px-14">
        <div className="hidden sm:flex items-center gap-8">
          <span>{BUSINESS_INFO.addressLine1} · {BUSINESS_INFO.shortLocation}</span>
          <span className="hidden md:inline text-champagne/75">
            Mon–Sat 10 AM – 7 PM · Sun 11 AM – 4 PM
          </span>
        </div>

        <a
          href="#introduction"
          className="ml-auto inline-flex items-center gap-3 text-champagne-light transition-colors hover:text-ivory"
        >
          <span>Scroll to Discover</span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-champagne/40">
            <ArrowDown className="h-3.5 w-3.5" />
          </span>
        </a>
      </div>
    </section>
  );
}
