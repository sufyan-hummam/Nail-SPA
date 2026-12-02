import { useEffect, useRef } from 'react';
import { ArrowUpRight, MessageSquareQuote } from 'lucide-react';
import { BUSINESS_INFO } from '../data/salonData';
import { ensureGsapPlugins, gsap } from '../animations/gsapSetup';
import { useReducedMotion } from '../hooks/useReducedMotion';

const EDITORIAL_SLOTS = [
  {
    code: 'Perspective 01',
    label: 'Verified Google Review Slot',
    note: 'Reserved for live verified client impressions published directly from Google.',
  },
  {
    code: 'Perspective 02',
    label: 'Verified Google Review Slot',
    note: 'Curated without fabrication — ready to display authentic guest feedback upon live launch.',
  },
  {
    code: 'Perspective 03',
    label: 'Verified Google Review Slot',
    note: 'Visit our official Google listing to browse real client experiences in Garner.',
  },
];

export function ReviewsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapPlugins();
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const els = sectionRef.current!.querySelectorAll('[data-review-reveal]');
      gsap.fromTo(
        els,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="relative bg-ivory py-24 text-espresso md:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-end gap-8 border-b border-espresso/12 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-7" data-review-reveal>
            <p className="text-[0.68rem] uppercase tracking-[0.3em] text-burgundy">
              05 · Guest Perspectives
            </p>
            <h2 className="mt-4 font-editorial text-[2.6rem] font-light leading-[1.02] tracking-tight text-espresso sm:text-[3.6rem] lg:text-[4.4rem]">
              Voices of Our{' '}
              <span className="italic text-burgundy">Garner Guests</span>
            </h2>
          </div>

          <div
            className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:text-right"
            data-review-reveal
          >
            <p className="max-w-md text-sm leading-relaxed text-espresso/70">
              We publish only authentic, verified client impressions. Explore
              current reviews directly on Google Maps or share notes from your
              recent visit.
            </p>
            <a
              href={BUSINESS_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="luxury-link inline-flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.24em] text-burgundy"
            >
              <span>Read Verified Reviews on Google</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-champagne-dark" />
            </a>
          </div>
        </div>

        {/* Architectural Editorial Placeholder Frames (Strictly Zero Fabricated Quotes) */}
        <div className="mt-12 grid grid-cols-1 divide-y divide-espresso/12 border-b border-espresso/12 md:mt-16 md:grid-cols-3 md:divide-x md:divide-y-0">
          {EDITORIAL_SLOTS.map((slot) => (
            <div
              key={slot.code}
              data-review-reveal
              className="flex flex-col justify-between py-8 md:px-8 md:py-10 first:md:pl-0 last:md:pr-0"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[0.64rem] uppercase tracking-[0.26em] text-champagne-dark">
                    {slot.code}
                  </span>
                  <MessageSquareQuote
                    className="h-4 w-4 text-rose-muted"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-6 font-editorial text-2xl font-light italic leading-snug text-espresso/75">
                  {slot.label}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-espresso/60">
                  {slot.note}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-espresso/10">
                <a
                  href={BUSINESS_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[0.66rem] uppercase tracking-[0.24em] text-burgundy transition-colors hover:text-espresso"
                >
                  <span>View on Google Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
