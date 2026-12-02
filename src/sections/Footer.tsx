import { ArrowUpRight } from 'lucide-react';
import { BUSINESS_INFO, NAV_LINKS } from '../data/salonData';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-espresso-deep pt-20 pb-12 text-ivory border-t border-champagne/15">
      <div className="mx-auto max-w-[1400px] px-6 md:px-10 lg:px-14">
        {/* Top Row: Brand + Columns */}
        <div className="grid grid-cols-1 gap-12 pb-16 border-b border-ivory/10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a href="#hero" className="inline-block">
              <span className="font-editorial text-4xl font-light tracking-[0.18em] text-ivory">
                POSH
              </span>
              <span className="mt-1 block text-[0.62rem] uppercase tracking-[0.38em] text-champagne">
                Nail Spa · Garner, NC
              </span>
            </a>
            <p className="mt-6 max-w-sm text-sm font-light leading-relaxed text-ivory/60">
              An elevated nail care studio in Garner, North Carolina — dedicated
              to refined manicures, pedicures, gel artistry, and sculptural
              extensions.
            </p>
            <div className="mt-7">
              <a
                href={BUSINESS_INFO.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="silk-btn inline-flex items-center gap-2.5 border border-champagne/60 bg-burgundy px-6 py-3 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-ivory transition-colors hover:border-champagne hover:bg-burgundy-rich"
              >
                <span>Book Appointment</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-champagne-light" />
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h3 className="text-[0.65rem] uppercase tracking-[0.28em] text-champagne">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="luxury-link text-sm font-light text-ivory/75 transition-colors hover:text-ivory"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#booking"
                  className="luxury-link text-sm font-light text-ivory/75 transition-colors hover:text-ivory"
                >
                  Appointments
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Hours Column */}
          <div className="md:col-span-4">
            <h3 className="text-[0.65rem] uppercase tracking-[0.28em] text-champagne">
              Studio Details
            </h3>
            <address className="mt-5 space-y-3 not-italic text-sm font-light text-ivory/75">
              <p>
                <a
                  href={BUSINESS_INFO.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-champagne-light"
                >
                  {BUSINESS_INFO.fullAddress}
                </a>
              </p>
              <p>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="transition-colors hover:text-champagne-light"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </p>
              <div className="pt-2 space-y-1 text-xs text-ivory/55">
                {BUSINESS_INFO.hours.map((h) => (
                  <p key={h.days}>
                    <span className="text-ivory/75">{h.days}:</span> {h.time}
                  </p>
                ))}
              </div>
            </address>
          </div>
        </div>

        {/* Monumental Editorial Wordmark */}
        <div className="overflow-hidden py-10 text-center" aria-hidden="true">
          <p className="whitespace-nowrap font-editorial text-[clamp(2.2rem,8.4vw,8.2rem)] font-light leading-none tracking-[0.14em] text-ivory/[0.06] select-none">
            POSH NAIL SPA
          </p>
        </div>

        {/* Bottom Legal & Attribution Row */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-ivory/10 pt-6 text-[0.68rem] tracking-[0.12em] text-ivory/45 sm:flex-row">
          <p>
            © {year} {BUSINESS_INFO.name} · Garner, North Carolina.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href="https://posh-nail-spa-garner.nailsites.com/privacy/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-champagne-light"
            >
              Privacy
            </a>
            <a
              href="https://posh-nail-spa-garner.nailsites.com/terms/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-champagne-light"
            >
              Terms
            </a>
            <a
              href="https://posh-nail-spa-garner.nailsites.com/accessibility/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-champagne-light"
            >
              Accessibility
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
