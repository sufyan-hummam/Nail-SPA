import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { BUSINESS_INFO, NAV_LINKS } from '../data/salonData';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 56);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-luxury ${
          scrolled
            ? 'py-3.5 bg-espresso-deep/95 backdrop-blur-md border-b border-champagne/15 shadow-[0_12px_40px_rgba(10,6,6,0.35)]'
            : 'py-6 bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 md:px-10 lg:px-14">
          {/* Minimal Editorial Wordmark */}
          <a
            href="#hero"
            className="group flex flex-col leading-none focus:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
            aria-label="Posh Nail Spa — Home"
          >
            <span className="font-editorial text-[1.65rem] md:text-[1.85rem] font-normal tracking-[0.22em] text-ivory transition-colors duration-300 group-hover:text-champagne-light">
              POSH
            </span>
            <span className="mt-0.5 text-[0.58rem] uppercase tracking-[0.38em] text-champagne/90">
              Nail Spa · Garner
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-10">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="luxury-link text-[0.72rem] uppercase tracking-[0.22em] text-ivory/80 transition-colors duration-300 hover:text-ivory"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop CTA & Mobile Trigger */}
          <div className="flex items-center gap-4">
            <a
              href={BUSINESS_INFO.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="silk-btn hidden sm:inline-flex items-center gap-2.5 border border-champagne/55 bg-burgundy/80 px-5 py-2.5 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-ivory transition-all duration-500 ease-luxury hover:border-champagne hover:bg-burgundy hover:shadow-[0_0_28px_rgba(185,154,104,0.22)]"
            >
              <span>Book Appointment</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-champagne-light" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center border border-ivory/20 text-ivory transition-colors hover:border-champagne hover:text-champagne-light lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Luxury Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-espresso-deep px-7 py-6 text-ivory lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            {/* Ambient burgundy radial glow */}
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-burgundy/35 blur-3xl"
              aria-hidden="true"
            />

            {/* Top Bar */}
            <div className="relative z-10 flex items-center justify-between border-b border-ivory/10 pb-5">
              <div className="flex flex-col leading-none">
                <span className="font-editorial text-2xl tracking-[0.22em] text-ivory">
                  POSH
                </span>
                <span className="mt-1 text-[0.58rem] uppercase tracking-[0.36em] text-champagne">
                  Nail Spa · Garner
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-11 w-11 items-center justify-center border border-ivory/20 text-ivory transition-colors hover:border-champagne hover:text-champagne-light"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Staggered Links */}
            <nav className="relative z-10 my-auto flex flex-col gap-5 py-8">
              {NAV_LINKS.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.08 + i * 0.06,
                    duration: 0.55,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group flex items-baseline justify-between border-b border-ivory/10 pb-3.5"
                >
                  <span className="font-editorial text-4xl font-light tracking-tight text-ivory transition-colors group-hover:text-champagne-light">
                    {link.label}
                  </span>
                  <span className="text-[0.68rem] uppercase tracking-[0.24em] text-champagne/70">
                    0{i + 1}
                  </span>
                </motion.a>
              ))}
            </nav>

            {/* Footer Info & Booking CTA */}
            <div className="relative z-10 space-y-5 border-t border-ivory/10 pt-6">
              <a
                href={BUSINESS_INFO.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="silk-btn flex w-full items-center justify-center gap-3 border border-champagne/60 bg-burgundy py-4 text-xs font-medium uppercase tracking-[0.24em] text-ivory"
              >
                <span>Book Appointment</span>
                <ArrowUpRight className="h-4 w-4 text-champagne-light" />
              </a>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ivory/65">
                <span>{BUSINESS_INFO.addressLine1}, {BUSINESS_INFO.addressLine2}</span>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center gap-1.5 text-champagne-light"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{BUSINESS_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
