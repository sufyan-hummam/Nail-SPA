import { useEffect, useRef } from 'react';
import { ArrowUpRight, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '../data/salonData';
import { ensureGsapPlugins, gsap } from '../animations/gsapSetup';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function BookingSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapPlugins();
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (bgImgRef.current) {
        gsap.fromTo(
          bgImgRef.current,
          { scale: 1.12, yPercent: -5 },
          {
            scale: 1.0,
            yPercent: 5,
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

      const items = sectionRef.current!.querySelectorAll('[data-booking-reveal]');
      gsap.fromTo(
        items,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.0,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 74%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="booking"
      ref={sectionRef}
      className="relative overflow-hidden bg-burgundy-velvet py-28 text-ivory md:py-40 lg:py-48"
    >
      {/* Atmospheric Macro Lacquer Background */}
      <div className="absolute inset-0" aria-hidden="true">
        <img
          ref={bgImgRef}
          src="/images/editorial-lacquer.jpg"
          alt=""
          className="h-full w-full object-cover opacity-50"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#160A0D]/92 via-[#2A0B13]/76 to-[#160A0D]/82" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 60% 50%, rgba(185, 154, 104, 0.12), transparent 60%)',
          }}
        />
      </div>

      {/* Centered Editorial Invitation */}
      <div className="relative z-10 mx-auto max-w-[1100px] px-6 text-center md:px-10">
        <p
          data-booking-reveal
          className="inline-flex items-center justify-center gap-3 text-[0.68rem] uppercase tracking-[0.34em] text-champagne-light"
        >
          <span className="h-px w-8 bg-champagne/60" aria-hidden="true" />
          <span>Appointments · Garner, NC</span>
          <span className="h-px w-8 bg-champagne/60" aria-hidden="true" />
        </p>

        <h2
          data-booking-reveal
          className="mt-7 font-editorial text-[3.1rem] font-light leading-[0.95] tracking-tight text-ivory sm:text-[4.4rem] md:text-[5.5rem] lg:text-[6.4rem]"
        >
          Reserve Your{' '}
          <span className="italic text-champagne-pale">Moment</span>
        </h2>

        <p
          data-booking-reveal
          className="mx-auto mt-7 max-w-xl text-sm font-light leading-relaxed text-ivory/75 md:text-base"
        >
          Select your preferred service and appointment time directly through
          Posh Nail Spa&apos;s official online booking portal, or call our studio
          desk for personal assistance.
        </p>

        <div
          data-booking-reveal
          className="mt-11 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6"
        >
          <a
            href={BUSINESS_INFO.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="silk-btn inline-flex w-full items-center justify-center gap-3 border border-champagne bg-ivory px-9 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-espresso transition-all duration-500 ease-luxury hover:bg-champagne-pale hover:shadow-[0_18px_50px_rgba(0,0,0,0.4)] sm:w-auto"
          >
            <span>Book Appointment Online</span>
            <ArrowUpRight className="h-4 w-4 text-burgundy" />
          </a>

          <a
            href={BUSINESS_INFO.phoneHref}
            className="inline-flex w-full items-center justify-center gap-2.5 border border-ivory/25 bg-espresso-deep/40 px-8 py-4 text-[0.72rem] uppercase tracking-[0.22em] text-ivory backdrop-blur-sm transition-colors duration-300 hover:border-champagne hover:text-champagne-light sm:w-auto"
          >
            <Phone className="h-3.5 w-3.5 text-champagne-light" />
            <span>{BUSINESS_INFO.phoneDisplay}</span>
          </a>
        </div>

        <p
          data-booking-reveal
          className="mt-8 text-[0.65rem] uppercase tracking-[0.24em] text-ivory/45"
        >
          Opens official Lacquer Beauty scheduling · {BUSINESS_INFO.addressLine1},{' '}
          {BUSINESS_INFO.addressLine2}
        </p>
      </div>
    </section>
  );
}
