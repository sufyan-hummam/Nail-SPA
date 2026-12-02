import { useEffect, useRef } from 'react';
import { ensureGsapPlugins, gsap } from '../animations/gsapSetup';
import { useReducedMotion } from '../hooks/useReducedMotion';

const RITUAL_STEPS = [
  {
    numeral: 'I',
    title: 'Considered Preparation',
    body: 'Every visit begins with attentive shaping, gentle prep, and conversation around your preferred silhouette and finish.',
  },
  {
    numeral: 'II',
    title: 'Curated Color & Form',
    body: 'From timeless sheer neutrals and deep burgundy lacquer to dimensional chrome and sculpted extensions, every layer is applied with precision.',
  },
  {
    numeral: 'III',
    title: 'An Unhurried Pause',
    body: 'Designed as a calm retreat in your week — a moment to slow down and leave with nails that feel effortlessly composed.',
  },
];

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapPlugins();
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (imgRef.current && frameRef.current) {
        gsap.fromTo(
          imgRef.current,
          { scale: 1.14, yPercent: -6 },
          {
            scale: 1.02,
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: frameRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
            },
          }
        );
      }

      const steps = sectionRef.current!.querySelectorAll('[data-exp-reveal]');
      gsap.fromTo(
        steps,
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative bg-[#1B1515] py-24 text-ivory md:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
        {/* Top Heading Spread */}
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7" data-exp-reveal>
            <p className="text-[0.68rem] uppercase tracking-[0.3em] text-champagne">
              04 · The Experience
            </p>
            <h2 className="mt-4 font-editorial text-[2.8rem] font-light leading-[0.98] tracking-tight text-ivory sm:text-[3.8rem] lg:text-[4.8rem]">
              Quiet Luxury in{' '}
              <span className="italic text-champagne-pale">Every Detail</span>
            </h2>
          </div>

          <div className="lg:col-span-5" data-exp-reveal>
            <p className="text-sm font-light leading-[1.85] text-ivory/70 md:text-[0.95rem]">
              True elegance rarely hurries. We focus on thoughtful care, clean
              execution, and a calm, welcoming atmosphere from the moment you
              arrive in Garner.
            </p>
          </div>
        </div>

        {/* Full-Width Cinematic Editorial Photography Frame */}
        <div
          ref={frameRef}
          className="relative mt-14 aspect-[16/10] w-full overflow-hidden bg-espresso-deep sm:aspect-[16/9] lg:mt-20"
        >
          <img
            ref={imgRef}
            src="/images/editorial-experience.jpg"
            alt="Sunlit travertine stone and warm plaster architectural beauty mood study"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1515]/80 via-transparent to-[#1B1515]/20" />

          {/* Subtle Editorial Watermark Caption */}
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 md:bottom-8 md:left-10 md:right-10">
            <p className="font-editorial text-2xl font-light italic text-ivory sm:text-3xl md:text-4xl">
              “Simplicity, lustre, and care — composed without rush.”
            </p>
            <span className="text-[0.6rem] uppercase tracking-[0.28em] text-champagne-light/85">
              Brand Atmosphere Study
            </span>
          </div>
        </div>

        {/* Three Editorial Chapters */}
        <div className="mt-14 grid grid-cols-1 gap-10 border-t border-ivory/12 pt-12 md:mt-20 md:grid-cols-3 md:gap-12">
          {RITUAL_STEPS.map((step) => (
            <div key={step.numeral} data-exp-reveal className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="font-editorial text-2xl italic text-champagne">
                  {step.numeral}
                </span>
                <span className="h-px flex-1 bg-ivory/12" aria-hidden="true" />
              </div>
              <h3 className="font-editorial text-2xl font-normal text-ivory sm:text-[1.75rem]">
                {step.title}
              </h3>
              <p className="text-sm font-light leading-[1.85] text-ivory/65">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
