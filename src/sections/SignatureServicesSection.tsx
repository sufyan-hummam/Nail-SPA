import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { BUSINESS_INFO, SIGNATURE_SERVICES } from '../data/salonData';
import { ensureGsapPlugins, gsap } from '../animations/gsapSetup';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function SignatureServicesSection() {
  const [activeIndex, setActiveIndex] = useState(2); // Start on Gel Polish (velvet burgundy signature)
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const activeService = SIGNATURE_SERVICES[activeIndex];

  useEffect(() => {
    ensureGsapPlugins();
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const rows = sectionRef.current!.querySelectorAll('[data-service-row]');
      gsap.fromTo(
        rows,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.045,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative bg-[#1B1515] py-24 text-ivory md:py-36 lg:py-44"
    >
      {/* Subtle Deep Burgundy Atmospheric Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 18% 42%, rgba(85, 30, 44, 0.34) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
        {/* Header Bar */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ivory/12 pb-8">
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.3em] text-champagne">
              02 · The Collection
            </p>
            <h2 className="mt-4 font-editorial text-[2.8rem] font-light leading-[0.98] tracking-tight text-ivory sm:text-[3.8rem] lg:text-[4.8rem]">
              Signature <span className="italic text-champagne-pale">Services</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm font-light leading-relaxed text-ivory/65">
            Explore our curated service categories. Full current service menus,
            add-ons, and live appointment availability are presented through our
            official booking portal.
          </p>
        </div>

        {/* Main Split Editorial Showcase */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Visual & Lacquer Swatch Preview */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-espresso-deep">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeService.id}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src={activeService.imageUrl}
                      alt={activeService.imageAlt}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-espresso-deep/85 via-espresso-deep/15 to-transparent" />
                  </motion.div>
                </AnimatePresence>

                {/* Glossy Lacquer Shade Swatch Badge */}
                <div className="absolute right-5 top-5 flex items-center gap-3 bg-espresso-deep/75 px-3.5 py-2 backdrop-blur-md border border-ivory/10">
                  <span
                    className="h-5 w-5 rounded-full shadow-inner ring-1 ring-ivory/25"
                    style={{
                      background: `radial-gradient(circle at 32% 28%, ${activeService.swatchAccent}, ${activeService.swatchHex} 68%)`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="text-[0.62rem] uppercase tracking-[0.24em] text-ivory/85">
                    {activeService.category}
                  </span>
                </div>

                {/* Bottom Overlay Meta */}
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                  <p className="text-[0.64rem] uppercase tracking-[0.28em] text-champagne-light">
                    Collection N° {activeService.index}
                  </p>
                  <h3 className="mt-1.5 font-editorial text-3xl font-light text-ivory md:text-4xl">
                    {activeService.name}
                  </h3>
                  <p className="mt-2.5 max-w-sm text-sm font-light leading-relaxed text-ivory/75">
                    {activeService.finishNote}
                  </p>

                  <a
                    href={BUSINESS_INFO.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.24em] text-champagne-light transition-colors hover:text-ivory"
                  >
                    <span>View Options &amp; Book</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Editorial Service Index */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <ul className="divide-y divide-ivory/12 border-t border-b border-ivory/12">
              {SIGNATURE_SERVICES.map((service, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={service.id} data-service-row>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      aria-pressed={isActive}
                      className={`group flex w-full items-center justify-between gap-4 py-6 text-left transition-all duration-500 ease-luxury md:py-7 ${
                        isActive ? 'pl-3 md:pl-5' : 'pl-0 hover:pl-3'
                      }`}
                    >
                      <div className="flex items-baseline gap-5 md:gap-8">
                        <span
                          className={`text-[0.68rem] uppercase tracking-[0.24em] transition-colors duration-300 ${
                            isActive ? 'text-champagne-light' : 'text-ivory/35'
                          }`}
                        >
                          {service.index}
                        </span>
                        <div>
                          <span
                            className={`block font-editorial text-2xl font-light tracking-tight transition-colors duration-300 sm:text-3xl md:text-[2.35rem] ${
                              isActive
                                ? 'italic text-champagne-pale'
                                : 'text-ivory/85 group-hover:text-ivory'
                            }`}
                          >
                            {service.name}
                          </span>
                          <span className="mt-1 block text-xs font-light tracking-wide text-ivory/50 md:hidden">
                            {service.finishNote}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-5">
                        <span
                          className={`hidden text-[0.64rem] uppercase tracking-[0.24em] transition-opacity duration-300 sm:inline ${
                            isActive ? 'text-champagne/90 opacity-100' : 'text-ivory/35 opacity-70'
                          }`}
                        >
                          {service.category}
                        </span>
                        <span
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-500 ${
                            isActive
                              ? 'border-champagne bg-burgundy text-ivory'
                              : 'border-ivory/15 text-ivory/45 group-hover:border-champagne/50 group-hover:text-ivory'
                          }`}
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Editorial Booking Footer Note */}
            <div className="mt-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <p className="max-w-md text-xs font-light leading-relaxed text-ivory/50">
                Service selections and current availability are maintained
                directly on our live scheduling platform.
              </p>

              <a
                href={BUSINESS_INFO.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="silk-btn inline-flex shrink-0 items-center gap-3 border border-champagne/65 bg-burgundy px-7 py-3.5 text-[0.7rem] font-medium uppercase tracking-[0.24em] text-ivory transition-all duration-500 hover:border-champagne hover:bg-burgundy-rich"
              >
                <span>Open Full Booking Menu</span>
                <ArrowUpRight className="h-4 w-4 text-champagne-light" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
