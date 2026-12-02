import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { BUSINESS_INFO, GalleryPhoto } from '../data/salonData';

interface LightboxModalProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function LightboxModal({
  photos,
  activeIndex,
  onClose,
  onSelectIndex,
}: LightboxModalProps) {
  const isOpen = activeIndex !== null && photos[activeIndex] !== undefined;
  const current = isOpen ? photos[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        onSelectIndex((activeIndex + 1) % photos.length);
      }
      if (e.key === 'ArrowLeft') {
        onSelectIndex((activeIndex - 1 + photos.length) % photos.length);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, activeIndex, photos.length, onClose, onSelectIndex]);

  return (
    <AnimatePresence>
      {isOpen && current && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-espresso-deep/95 p-4 backdrop-blur-lg md:p-10"
          role="dialog"
          aria-modal="true"
          aria-label={`Viewing ${current.title}`}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery viewer"
            className="absolute right-5 top-5 z-20 inline-flex h-12 w-12 items-center justify-center border border-ivory/20 text-ivory transition-colors hover:border-champagne hover:text-champagne-light md:right-8 md:top-8"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Prev / Next Controls */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectIndex((activeIndex - 1 + photos.length) % photos.length);
            }}
            aria-label="Previous look"
            className="absolute left-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-ivory/15 bg-espresso-deep/60 text-ivory transition-colors hover:border-champagne hover:text-champagne-light md:left-8 md:h-12 md:w-12"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectIndex((activeIndex + 1) % photos.length);
            }}
            aria-label="Next look"
            className="absolute right-3 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-ivory/15 bg-espresso-deep/60 text-ivory transition-colors hover:border-champagne hover:text-champagne-light md:right-8 md:h-12 md:w-12"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Content Container */}
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col items-center gap-6"
          >
            <div className="relative flex max-h-[70vh] w-full items-center justify-center overflow-hidden border border-ivory/10 bg-espresso">
              <img
                src={current.src}
                alt={`${current.title} — Posh Nail Spa Garner`}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>

            <div className="flex w-full flex-col items-start justify-between gap-4 border-t border-ivory/15 pt-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[0.65rem] uppercase tracking-[0.28em] text-champagne">
                  Posh Nail Spa Garner · 0{activeIndex + 1} / 0{photos.length}
                </p>
                <h3 className="mt-1 font-editorial text-2xl text-ivory md:text-3xl">
                  {current.title}
                </h3>
                <p className="mt-1 text-sm text-ivory/65">{current.detail}</p>
              </div>
              <a
                href={BUSINESS_INFO.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="silk-btn inline-flex shrink-0 items-center gap-2 border border-champagne/60 bg-burgundy px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.22em] text-ivory transition-colors hover:border-champagne"
              >
                <span>Request This Look</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-champagne-light" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
