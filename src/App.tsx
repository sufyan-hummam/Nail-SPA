import { Navbar } from './components/Navbar';
import { LacquerTransition } from './components/LacquerTransition';
import { HeroSection } from './sections/HeroSection';
import { BrandIntroSection } from './sections/BrandIntroSection';
import { SignatureServicesSection } from './sections/SignatureServicesSection';
import { GallerySection } from './sections/GallerySection';
import { ExperienceSection } from './sections/ExperienceSection';
import { ReviewsSection } from './sections/ReviewsSection';
import { BookingSection } from './sections/BookingSection';
import { LocationSection } from './sections/LocationSection';
import { Footer } from './sections/Footer';

export function App() {
  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-espresso text-ivory">
      {/* Skip Link for Keyboard Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ivory focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-widest focus:text-espresso"
      >
        Skip to content
      </a>

      {/* Subtle Editorial Film Grain Overlay */}
      <div className="film-grain" aria-hidden="true" />

      {/* Floating Editorial Navigation */}
      <Navbar />

      <main id="main-content">
        {/* B. Cinematic 3D Hero */}
        <HeroSection />

        {/* Organic Lacquer Liquid Transition: Espresso -> Warm Ivory */}
        <LacquerTransition
          fromColor="#161011"
          toColor="#F1E9DF"
          accentColor="#551E2C"
        />

        {/* C. Brand Introduction */}
        <BrandIntroSection />

        {/* Organic Lacquer Liquid Transition: Warm Ivory -> Deep Espresso */}
        <LacquerTransition
          fromColor="#F1E9DF"
          toColor="#1B1515"
          accentColor="#551E2C"
          flip
        />

        {/* D. Signature Services Collection */}
        <SignatureServicesSection />

        {/* Organic Lacquer Liquid Transition: Deep Espresso -> Warm Ivory */}
        <LacquerTransition
          fromColor="#1B1515"
          toColor="#F1E9DF"
          accentColor="#551E2C"
        />

        {/* E. Signature Nail Art Gallery (Official Posh Nail Spa Portfolio) */}
        <GallerySection />

        {/* Organic Lacquer Liquid Transition: Warm Ivory -> Deep Espresso */}
        <LacquerTransition
          fromColor="#F1E9DF"
          toColor="#1B1515"
          accentColor="#551E2C"
          flip
        />

        {/* F. The Experience */}
        <ExperienceSection />

        {/* Organic Lacquer Liquid Transition: Deep Espresso -> Warm Ivory */}
        <LacquerTransition
          fromColor="#1B1515"
          toColor="#F1E9DF"
          accentColor="#B18A77"
        />

        {/* G. Guest Perspectives / Reviews */}
        <ReviewsSection />

        {/* H. Cinematic Booking Invitation */}
        <BookingSection />

        {/* I. Location, Hours & Contact */}
        <LocationSection />
      </main>

      {/* J. Branded Editorial Footer */}
      <Footer />
    </div>
  );
}

export default App;
