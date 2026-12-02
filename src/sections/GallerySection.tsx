import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Expand } from 'lucide-react';
import { BUSINESS_INFO, SALON_GALLERY } from '../data/salonData';
import { LightboxModal } from '../components/LightboxModal';
import { ensureGsapPlugins, gsap } from '../animations/gsapSetup';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function GallerySection() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    ensureGsapPlugins();
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Smooth staggered reveals across all breakpoints
      const items = sectionRef.current!.querySelectorAll('[data-gallery-card]');
      items.forEach((item, index) => {
        gsap.fromTo(
          item,
          { y: 46, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.0,
            delay: (index % 2) * 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      // Subtle vertical parallax on desktop only for silky scroll depth
      mm.add('(min-width: 768px)', () => {
        items.forEach((item) => {
          const speed = Number(item.getAttribute('data-speed') || 0);
          if (!speed) return;
          gsap.fromTo(
            item,
            { y: speed },
            {
              y: -speed,
              ease: 'none',
              scrollTrigger: {
                trigger: item,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative bg-ivory py-24 text-espresso md:py-36 lg:py-44"
    >
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
        {/* Editorial Header */}
        <div className="grid grid-cols-1 items-end gap-8 border-b border-espresso/12 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[0.68rem] uppercase tracking-[0.3em] text-burgundy">
              03 · Signature Nail Art Gallery
            </p>
            <h2 className="mt-4 font-editorial text-[2.8rem] font-light leading-[0.98] tracking-tight text-espresso sm:text-[3.8rem] lg:text-[4.8rem]">
              Crafted at{' '}
              <span className="italic text-burgundy">Posh Nail Spa</span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:text-right">
            <p className="max-w-md text-sm leading-relaxed text-espresso/70">
              A curated archive of real sets captured at our Garner studio —
              spanning cat-eye gloss, sculptural 3D chrome, botanical marble,
              and sheer porcelain finishes.
            </p>
            <span className="text-[0.64rem] uppercase tracking-[0.26em] text-champagne-dark">
              Official Salon Portfolio · Click Any Look to Expand
            </span>
          </div>
        </div>

        {/* Asymmetric Staggered Editorial Masonry */}
        <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-14 md:mt-20 md:grid-cols-2 lg:gap-x-16 lg:gap-y-20">
          {SALON_GALLERY.map((photo, index) => (
            <article
              key={photo.id}
              data-gallery-card
              data-speed={photo.parallaxSpeed}
              className={`group ${photo.offsetClass}`}
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(index)}
                aria-label={`Inspect ${photo.title} in full screen`}
                className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy focus-visible:ring-offset-4 focus-visible:ring-offset-ivory"
              >
                <div
                  className={`relative w-full overflow-hidden bg-ivory-warm ${photo.aspectClass}`}
                >
                  <img
                    src={photo.src}
                    alt={`${photo.title} — Posh Nail Spa Garner portfolio`}
                    className="h-full w-full object-cover transition-transform duration-[1100ms] ease-luxury group-hover:scale-[1.06]"
                  />

                  {/* Subtle Dark Silk Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso-deep/65 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                  {/* Expand Cue */}
                  <div className="absolute right-4 top-4 flex h-10 w-10 translate-y-2 items-center justify-center bg-ivory/90 text-espresso opacity-0 backdrop-blur-sm transition-all duration-500 ease-luxury group-hover:translate-y-0 group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[0.64rem] uppercase tracking-[0.24em] text-ivory opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <span>View Full Screen</span>
                    <span>0{index + 1}</span>
                  </div>
                </div>

                {/* Editorial Caption */}
                <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-espresso/12 pb-4">
                  <div>
                    <h3 className="font-editorial text-2xl font-normal text-espresso transition-colors duration-300 group-hover:text-burgundy sm:text-[1.75rem]">
                      {photo.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-espresso/60 sm:text-sm">
                      {photo.detail}
                    </p>
                  </div>
                  <span className="shrink-0 text-[0.64rem] uppercase tracking-[0.24em] text-champagne-dark">
                    Look 0{index + 1}
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>

        {/* Bottom CTA Strip */}
        <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-espresso/12 pt-10 sm:flex-row sm:items-center">
          <p className="font-editorial text-2xl italic text-espresso/80 sm:text-3xl">
            Have an inspiration look in mind for your next appointment?
          </p>
          <a
            href={BUSINESS_INFO.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="silk-btn inline-flex shrink-0 items-center gap-3 bg-burgundy px-7 py-4 text-[0.7rem] font-medium uppercase tracking-[0.24em] text-ivory transition-colors duration-500 hover:bg-burgundy-deep"
          >
            <span>Book Your Set</span>
            <ArrowUpRight className="h-4 w-4 text-champagne-light" />
          </a>
        </div>
      </div>

      <LightboxModal
        photos={SALON_GALLERY}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />
    </section>
  );
}
