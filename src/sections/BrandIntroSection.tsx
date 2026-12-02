import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ensureGsapPlugins, gsap } from '../animations/gsapSetup';
import { BUSINESS_INFO } from '../data/salonData';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function BrandIntroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapPlugins();
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const reveals = sectionRef.current!.querySelectorAll('[data-intro-reveal]');
      gsap.fromTo(
        reveals,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            once: true,
          },
        }
      );

      if (imageWrapRef.current) {
        gsap.fromTo(
          imageWrapRef.current,
          { clipPath: 'inset(12% 0% 12% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.25,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: imageWrapRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        );
      }

      if (imageRef.current) {
        gsap.fromTo(
          imageRef.current,
          { scale: 1.12, yPercent: -4 },
          {
            scale: 1.02,
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: imageWrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      }

      if (accentRef.current) {
        gsap.fromTo(
          accentRef.current,
          { y: 28 },
          {
            y: -26,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="introduction"
      ref={sectionRef}
      className="relative bg-ivory py-24 text-espresso md:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
        {/* Top Eyebrow Row */}
        <div
          data-intro-reveal
          className="flex flex-wrap items-center justify-between gap-4 border-b border-espresso/12 pb-6"
        >
          <span className="text-[0.68rem] uppercase tracking-[0.3em] text-burgundy">
            01 · The Atelier
          </span>
          <span className="text-[0.68rem] uppercase tracking-[0.26em] text-espresso/55">
            Posh Nail Spa · {BUSINESS_INFO.city}
          </span>
        </div>

        {/* Asymmetric Editorial Statement */}
        <div className="mt-14 grid grid-cols-1 gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Typography Column */}
          <div className="flex flex-col justify-between lg:col-span-7 lg:pr-8">
            <div>
              <h2
                data-intro-reveal
                className="font-editorial text-[2.65rem] font-light leading-[1.03] tracking-tight text-espresso sm:text-[3.6rem] lg:text-[4.6rem]"
              >
                Where modern nail artistry meets{' '}
                <span className="italic text-burgundy">unhurried</span>{' '}
                ceremony.
              </h2>

              <div
                data-intro-reveal
                className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-14"
              >
                <p className="text-[0.95rem] leading-[1.85] text-espresso/75">
                  At Posh Nail Spa in Garner, every appointment begins with
                  considered preparation — balanced shaping, attentive cuticle
                  care, and finishes selected to complement your personal style.
                </p>
                <p className="text-[0.95rem] leading-[1.85] text-espresso/75">
                  From understated sheer porcelain manicures to sculptural
                  extensions and dimensional chrome nail art, we treat every
                  detail as a quiet statement of beauty.
                </p>
              </div>
            </div>

            {/* Editorial Pillars (No generic cards, pure typographic rhythm) */}
            <div
              data-intro-reveal
              className="mt-14 grid grid-cols-3 gap-6 border-t border-espresso/12 pt-8 lg:mt-20"
            >
              <div>
                <p className="font-editorial text-2xl text-burgundy sm:text-3xl">
                  Precision
                </p>
                <p className="mt-1.5 text-[0.72rem] uppercase tracking-[0.18em] text-espresso/55">
                  Sculpted Form
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl text-burgundy sm:text-3xl">
                  Lustre
                </p>
                <p className="mt-1.5 text-[0.72rem] uppercase tracking-[0.18em] text-espresso/55">
                  Curated Shades
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl text-burgundy sm:text-3xl">
                  Ritual
                </p>
                <p className="mt-1.5 text-[0.72rem] uppercase tracking-[0.18em] text-espresso/55">
                  Restorative Pace
                </p>
              </div>
            </div>

            <div data-intro-reveal className="mt-10">
              <a
                href={BUSINESS_INFO.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="luxury-link inline-flex items-center gap-2.5 text-[0.72rem] font-medium uppercase tracking-[0.24em] text-burgundy"
              >
                <span>Reserve Your Visit</span>
                <ArrowUpRight className="h-4 w-4 text-champagne-dark" />
              </a>
            </div>
          </div>

          {/* Right Sculptural Still-Life Editorial Composition */}
          <div className="relative lg:col-span-5">
            <div
              ref={imageWrapRef}
              className="editorial-image-frame relative aspect-[3/4] w-full bg-ivory-warm"
            >
              <img
                ref={imageRef}
                src="/images/editorial-intro.jpg"
                alt="Fluted warm travertine plinth draped in deep burgundy silk ribbon — Posh Nail Spa visual identity study"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Floating Editorial Caption Plinth */}
            <div
              ref={accentRef}
              className="relative z-10 -mt-12 ml-auto mr-0 max-w-[260px] bg-espresso p-6 text-ivory shadow-[0_24px_54px_rgba(33,27,26,0.22)] sm:-ml-10 sm:mr-auto"
            >
              <p className="text-[0.62rem] uppercase tracking-[0.28em] text-champagne-light">
                Editorial Direction
              </p>
              <p className="mt-2 font-editorial text-xl font-light leading-snug text-ivory">
                Deep burgundy gloss, warm stone, and brushed champagne light.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
