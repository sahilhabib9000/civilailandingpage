import { ChevronLeft, ChevronRight } from 'lucide-react';
import sunsetHero from '../assets/images/Build Smarter at Sunset-1.png';
import aiHero from '../assets/images/Build Smarter with AI-2.png';
import { useEffect, useRef, useState } from 'react';

interface HeroJourneyProps {
  onExploreTower: () => void;
}

const LOGIN_URL = 'https://civil-ai.pages.dev/account.html';
const APP_URL = 'https://civil-ai.pages.dev/app.html';

type Hotspot = {
  label: string;
  href: string;
  left: string;
  top: string;
  width: string;
  height: string;
};

const firstHotspots: Hotspot[] = [
  { label: 'CIVIL AI home', href: '#overview', left: '2.5%', top: '1%', width: '18%', height: '9%' },
  { label: 'Home', href: '#overview', left: '28.5%', top: '1%', width: '7%', height: '9%' },
  { label: 'Tools', href: '#calculators', left: '36.5%', top: '1%', width: '7%', height: '9%' },
  { label: 'Premium', href: '#plans', left: '44.5%', top: '1%', width: '9%', height: '9%' },
  { label: 'About', href: '#live-building', left: '54.5%', top: '1%', width: '7%', height: '9%' },
  { label: 'Contact', href: '#contact', left: '61.5%', top: '1%', width: '8%', height: '9%' },
  { label: 'Login', href: LOGIN_URL, left: '89.5%', top: '1%', width: '9.5%', height: '9%' },
  { label: 'Explore our tools', href: '#calculators', left: '2.5%', top: '67%', width: '18%', height: '9%' },
  { label: 'Watch demo', href: '#live-building', left: '21%', top: '67%', width: '14%', height: '9%' },
];

const secondHotspots: Hotspot[] = [
  { label: 'CIVIL AI home', href: '#overview', left: '2.5%', top: '1%', width: '18%', height: '10%' },
  { label: 'Home', href: '#overview', left: '27%', top: '1%', width: '7%', height: '9%' },
  { label: 'Tools', href: '#calculators', left: '35.5%', top: '1%', width: '7%', height: '9%' },
  { label: 'Premium', href: '#plans', left: '43%', top: '1%', width: '8%', height: '9%' },
  { label: 'About', href: '#live-building', left: '51.5%', top: '1%', width: '6%', height: '9%' },
  { label: 'Support', href: '#contact', left: '57.5%', top: '1%', width: '7%', height: '9%' },
  { label: 'Contact', href: '#contact', left: '65%', top: '1%', width: '7%', height: '9%' },
  { label: 'Login', href: LOGIN_URL, left: '77%', top: '1%', width: '8%', height: '9%' },
  { label: 'Get started free', href: APP_URL, left: '86%', top: '1%', width: '12%', height: '9%' },
  { label: 'Explore free tools', href: '#calculators', left: '2.5%', top: '61%', width: '18%', height: '10%' },
  { label: 'Watch demo', href: '#live-building', left: '21%', top: '61%', width: '15%', height: '10%' },
  { label: 'Concrete calculator', href: '#calculators', left: '2.5%', top: '88%', width: '18%', height: '10%' },
  { label: 'Steel calculator', href: '#calculators', left: '21.5%', top: '88%', width: '18%', height: '10%' },
  { label: 'Brick calculator', href: '#calculators', left: '40.5%', top: '88%', width: '18%', height: '10%' },
  { label: 'AI Engineering Assistant', href: APP_URL, left: '59.5%', top: '88%', width: '18%', height: '10%' },
  { label: 'BOQ Generator', href: '#plans', left: '78.5%', top: '88%', width: '19%', height: '10%' },
];

export default function HeroJourney({ onExploreTower }: HeroJourneyProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const activeSlide = progress < 0.5 ? 0 : 1;

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const ratio = -el.getBoundingClientRect().top / scrollable;
      setProgress(Math.min(1, Math.max(0, ratio)));
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const jumpToSlide = (slide: number) => {
    const el = containerRef.current;
    if (!el) return;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: el.offsetTop + scrollable * (slide === 0 ? 0.08 : 0.92),
      behavior: 'smooth',
    });
  };

  const renderHotspots = (items: Hotspot[]) =>
    items.map((item) => (
      <a
        key={item.label}
        href={item.href}
        aria-label={item.label}
        title={item.label}
        className="absolute z-20 block rounded-md bg-transparent outline-none transition-colors hover:bg-sky-400/10 focus-visible:bg-sky-400/15 focus-visible:ring-2 focus-visible:ring-sky-500"
        style={{
          left: item.left,
          top: item.top,
          width: item.width,
          height: item.height,
        }}
      />
    ));

  return (
    <section
      id="overview"
      ref={containerRef}
      className="no-print relative h-[200vh] w-full bg-[#101820]"
      aria-label="CIVIL AI landing page introduction"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[#101820]">
        <div className="relative h-full w-full overflow-hidden bg-[#101820]">
          {/* Soft full-screen backdrop fills any aspect-ratio space without cropping the complete hero artwork. */}
          <img
            src={sunsetHero}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-35 transition-opacity duration-500 ${activeSlide === 0 ? 'opacity-35' : 'opacity-0'}`}
            draggable={false}
          />
          <img
            src={aiHero}
            alt=""
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-35 transition-opacity duration-500 ${activeSlide === 1 ? 'opacity-35' : 'opacity-0'}`}
            draggable={false}
          />
          <img
            src={sunsetHero}
            alt="CIVIL AI landing page: Build Smarter. Build Better. Modern construction site at sunset."
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${activeSlide === 0 ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            draggable={false}
          />
          <img
            src={aiHero}
            alt="CIVIL AI landing page: Plan. Design. Build. Smarter with AI, with free engineering calculators."
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${activeSlide === 1 ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            draggable={false}
          />

          <div className={`absolute inset-0 ${activeSlide === 0 ? '' : 'pointer-events-none'}`}>
            {renderHotspots(firstHotspots)}
          </div>
          <div className={`absolute inset-0 ${activeSlide === 1 ? '' : 'pointer-events-none'}`}>
            {renderHotspots(secondHotspots)}
          </div>

          <button
            type="button"
            onClick={() => jumpToSlide(0)}
            aria-label="Show first landing page image"
            className={`absolute left-[1.5%] z-30 flex h-[8%] w-[5%] items-center justify-center rounded-full bg-transparent text-transparent hover:bg-sky-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${activeSlide === 0 ? "top-[86%]" : "pointer-events-none hidden"}`}
          >
            <ChevronLeft className="h-6 w-6 opacity-0" />
          </button>
          <button
            type="button"
            onClick={() => jumpToSlide(1)}
            aria-label="Show second landing page image"
            className={`absolute right-[1.5%] z-30 flex h-[8%] w-[5%] items-center justify-center rounded-full bg-transparent text-transparent hover:bg-sky-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${activeSlide === 0 ? "top-[86%]" : "top-[41%]"}`}
          >
            <ChevronRight className="h-6 w-6 opacity-0" />
          </button>
          <div className="absolute bottom-[3%] left-1/2 z-30 flex -translate-x-1/2 items-center gap-3">
            {[0, 1].map((slide) => (
              <button
                key={slide}
                type="button"
                onClick={() => jumpToSlide(slide)}
                aria-label={`Show landing image ${slide + 1}`}
                aria-current={activeSlide === slide ? 'step' : undefined}
                className={`h-3 w-3 rounded-full border border-white/90 shadow-sm ${activeSlide === slide ? 'bg-blue-600' : 'bg-white/80'}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={onExploreTower}
            className="sr-only"
          >
            Open live building demo
          </button>
        </div>
      </div>
    </section>
  );
}
