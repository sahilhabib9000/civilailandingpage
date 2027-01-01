import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavbarProps {
  onOpenTools: () => void;
}

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#live-building', label: 'Live Build' },
  { href: '#explorer', label: 'Explorer' },
  { href: '#calculators', label: 'Calculators' },
  { href: '#plans', label: 'Plans' },
];

export default function Navbar({ onOpenTools }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > Math.max(80, window.innerHeight * 0.95));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#0A0F12]/88 backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-[#0A0F12]/45 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-12">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#overview"
          className="font-serif text-xl font-medium tracking-[0.14em] text-[#F4F1EA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
        >
          CIVIL AI
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#F4F1EA]/80 transition-colors duration-200 hover:text-[#F4F1EA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="hidden items-center shrink-0 md:flex">
          <button
            type="button"
            onClick={onOpenTools}
            className="border border-[#F4F1EA]/35 bg-[#F4F1EA]/10 px-4 py-2 text-xs font-medium tracking-wide text-[#F4F1EA] transition-colors duration-200 hover:bg-[#F4F1EA] hover:text-[#0A0F12] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            Open Tools
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center text-[#F4F1EA] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-white/10 bg-[#0A0F12]/96 px-6 pb-6 pt-3 backdrop-blur-md md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-white/8 py-3 text-sm font-medium text-[#F4F1EA]/85 transition-colors hover:text-[#F4F1EA]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenTools();
              }}
              className="mt-4 w-full bg-[#F4F1EA] px-4 py-3 text-xs font-medium tracking-wide text-[#0A0F12]"
            >
              Open Tools
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
