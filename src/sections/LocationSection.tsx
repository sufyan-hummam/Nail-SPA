import { useEffect, useRef } from 'react';
import { ArrowUpRight, Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '../data/salonData';
import { ensureGsapPlugins, gsap } from '../animations/gsapSetup';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function LocationSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapPlugins();
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const items = sectionRef.current!.querySelectorAll('[data-loc-reveal]');
      gsap.fromTo(
        items,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="location"
      ref={sectionRef}
      className="relative bg-ivory py-24 text-espresso md:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Studio Information */}
          <div className="lg:col-span-6">
            <p
              data-loc-reveal
              className="text-[0.68rem] uppercase tracking-[0.3em] text-burgundy"
            >
              06 · Location &amp; Hours
            </p>
            <h2
              data-loc-reveal
              className="mt-4 font-editorial text-[2.8rem] font-light leading-[0.98] tracking-tight text-espresso sm:text-[3.8rem] lg:text-[4.6rem]"
            >
              Visit <span className="italic text-burgundy">{BUSINESS_INFO.name}</span>
            </h2>

            <div className="mt-12 divide-y divide-espresso/12 border-t border-b border-espresso/12">
              {/* Address Row */}
              <div
                data-loc-reveal
                className="flex flex-col gap-3 py-6 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.26em] text-espresso/55">
                  <MapPin className="h-4 w-4 text-burgundy" />
                  <span>Address</span>
                </div>
                <div className="sm:text-right">
                  <p className="font-editorial text-2xl text-espresso">
                    {BUSINESS_INFO.addressLine1}
                  </p>
                  <p className="text-sm text-espresso/70">
                    {BUSINESS_INFO.addressLine2}, USA
                  </p>
                  <a
                    href={BUSINESS_INFO.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="luxury-link mt-2.5 inline-flex items-center gap-1.5 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-burgundy"
                  >
                    <span>Get Directions</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {/* Telephone Row */}
              <div
                data-loc-reveal
                className="flex flex-col gap-3 py-6 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.26em] text-espresso/55">
                  <Phone className="h-4 w-4 text-burgundy" />
                  <span>Telephone</span>
                </div>
                <div className="sm:text-right">
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="font-editorial text-2xl text-espresso transition-colors hover:text-burgundy"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                  <p className="mt-1 text-xs text-espresso/55">
                    Tap to call our Garner studio directly
                  </p>
                </div>
              </div>

              {/* Hours Row */}
              <div
                data-loc-reveal
                className="flex flex-col gap-3 py-6 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-center gap-3 text-[0.68rem] uppercase tracking-[0.26em] text-espresso/55">
                  <Clock className="h-4 w-4 text-burgundy" />
                  <span>Published Hours</span>
                </div>
                <div className="space-y-2 sm:text-right">
                  {BUSINESS_INFO.hours.map((entry) => (
                    <div key={entry.days}>
                      <p className="text-xs uppercase tracking-[0.2em] text-espresso/55">
                        {entry.days}
                      </p>
                      <p className="font-editorial text-xl text-espresso">
                        {entry.time}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Architectural Location Plate */}
          <div className="lg:col-span-6" data-loc-reveal>
            <div className="relative flex h-full min-h-[380px] flex-col justify-between overflow-hidden bg-espresso p-8 text-ivory sm:p-12">
              {/* Architectural Geometric Street / Meridian Line Graphic */}
              <svg
                viewBox="0 0 600 500"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="pinGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#B99A68" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#B99A68" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Fine architectural grid */}
                <path
                  d="M0 100 H600 M0 200 H600 M0 300 H600 M0 400 H600 M120 0 V500 M240 0 V500 M360 0 V500 M480 0 V500"
                  stroke="#F1E9DF"
                  strokeOpacity="0.12"
                  strokeWidth="1"
                />
                {/* US-70 Highway Diagonal Corridor */}
                <path
                  d="M-40 370 Q 190 290, 320 245 T 640 135"
                  fill="none"
                  stroke="#B99A68"
                  strokeWidth="2.5"
                  strokeOpacity="0.7"
                />
                <path
                  d="M170 -20 Q 250 180, 320 245 T 445 520"
                  fill="none"
                  stroke="#B18A77"
                  strokeWidth="1.2"
                  strokeOpacity="0.45"
                />
                {/* Studio Pin Beacon */}
                <circle cx="320" cy="245" r="78" fill="url(#pinGlow)" />
                <circle
                  cx="320"
                  cy="245"
                  r="34"
                  fill="none"
                  stroke="#B99A68"
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
                <circle cx="320" cy="245" r="9" fill="#551E2C" stroke="#F1E9DF" strokeWidth="2" />
              </svg>

              {/* Top Coordinate Meta */}
              <div className="relative z-10 flex items-center justify-between border-b border-ivory/12 pb-5 text-[0.64rem] uppercase tracking-[0.28em] text-champagne-light">
                <span>US-70 Corridor · Garner</span>
                <span>North Carolina 27529</span>
              </div>

              {/* Center Studio Callout */}
              <div className="relative z-10 my-10">
                <span className="inline-flex items-center gap-2 border border-champagne/40 bg-burgundy/65 px-3.5 py-1.5 text-[0.62rem] uppercase tracking-[0.26em] text-ivory backdrop-blur-sm">
                  <MapPin className="h-3 w-3 text-champagne-light" />
                  <span>{BUSINESS_INFO.name}</span>
                </span>
                <p className="mt-4 font-editorial text-3xl font-light leading-tight text-ivory sm:text-4xl">
                  1241 US-70, Garner, NC 27529
                </p>
                <p className="mt-2 max-w-sm text-xs font-light leading-relaxed text-ivory/65">
                  Conveniently situated along US-70 in Garner, minutes from
                  downtown Raleigh.
                </p>
              </div>

              {/* Bottom Action Bar */}
              <div className="relative z-10 flex flex-wrap items-center gap-4 border-t border-ivory/12 pt-6">
                <a
                  href={BUSINESS_INFO.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="silk-btn inline-flex items-center gap-2.5 border border-champagne/70 bg-burgundy px-6 py-3 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:border-champagne hover:bg-burgundy-rich"
                >
                  <Navigation className="h-3.5 w-3.5 text-champagne-light" />
                  <span>Open in Google Maps</span>
                </a>

                <a
                  href={BUSINESS_INFO.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="luxury-link inline-flex items-center gap-1.5 text-[0.68rem] uppercase tracking-[0.22em] text-champagne-light"
                >
                  <span>Book Visit</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
