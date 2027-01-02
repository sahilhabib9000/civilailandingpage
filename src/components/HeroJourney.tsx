import { ArrowDownRight } from 'lucide-react';
import sunsetHero from '../assets/images/Build Smarter at Sunset-1.png';
import aiHero from '../assets/images/Build Smarter with AI-2.png';
import { useEffect, useRef, useState } from 'react';
import { ASSETS, PROCESS_STEPS } from '../data/civilData';

interface HeroJourneyProps {
  onExploreTower: () => void;
}

const STAGES = [
  { id: 0, label: '01 Skyline', range: [0, 0.36] as const },
  { id: 1, label: '02 Masterplan', range: [0.36, 0.68] as const },
  { id: 2, label: '03 Structure', range: [0.68, 1.0] as const },
];

export default function HeroJourney({ onExploreTower }: HeroJourneyProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress(clamped);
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

  const activeStage = progress < 0.36 ? 0 : progress < 0.68 ? 1 : 2;

  const jumpToStage = (stageIndex: number) => {
    const el = containerRef.current;
    if (!el) return;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    const targetRatios = [0, 0.5, 0.92];
    const targetY = el.offsetTop + scrollable * targetRatios[stageIndex];
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  // Smooth cross-fade opacities and gentle depth zoom (compositor-only)
  const cloudOpacity = Math.max(0, 1 - Math.max(0, (progress - 0.28) / 0.16));
  const cloudScale = 1 + progress * 0.12;

  const masterplanIn = Math.min(1, Math.max(0, (progress - 0.26) / 0.16));
  const masterplanOut = Math.max(0, 1 - Math.max(0, (progress - 0.62) / 0.16));
  const masterplanOpacity = masterplanIn * masterplanOut;
  const masterplanScale = 1.08 - (progress - 0.25) * 0.12;

  const towerOpacity = Math.min(1, Math.max(0, (progress - 0.58) / 0.18));
  const towerScale = 1.06 - (progress - 0.58) * 0.1;

  return (
    <section
      id="overview"
      ref={containerRef}
      className="no-print relative h-[280vh] w-full bg-[#26352F]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#26352F]">
        {/* Layer 1: Morning Cloudscape & Skyline */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            opacity: cloudOpacity,
            transform: `scale(${cloudScale})`,
          }}
        >
          <img
            src={sunsetHero}
            alt="Modern cantilevered concrete and glass skyline emerging above morning clouds"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#26352F]/72 via-[#26352F]/38 to-[#26352F]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#26352F]/70 via-transparent to-[#26352F]/30" />
        </div>

        {/* Layer 2: Circular Master-Planned Urban Infrastructure */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            opacity: masterplanOpacity,
            transform: `scale(${Math.max(1, masterplanScale)})`,
          }}
        >
          <img
            src={aiHero}
            alt="Active steel-frame building construction site with workers and a tower crane"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#26352F]/78 via-[#26352F]/42 to-[#26352F]/16" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#26352F]/78 via-transparent to-[#26352F]/28" />
        </div>

        {/* Layer 3: Dusk Architectural Tower Elevation */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            opacity: towerOpacity,
            transform: `scale(${Math.max(1, towerScale)})`,
          }}
        >
          <img
            src={ASSETS.towerElevation}
            alt="Symmetrical architectural elevation of a modern cantilevered tower illuminated at twilight"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#26352F]/80 via-[#26352F]/32 to-[#26352F]/16" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#26352F]/88 via-transparent to-[#26352F]/25" />
        </div>

        {/* Stage Editorial Copy Overlay */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-10 pt-24 lg:px-12 lg:pb-12">
          <div className="flex flex-1 items-center">
            <div className="relative w-full max-w-2xl">
              {/* Stage 0 Copy */}
              <div
                className={`transition-all duration-500 ease-out ${
                  activeStage === 0
                    ? 'relative translate-y-0 opacity-100'
                    : 'pointer-events-none absolute inset-x-0 top-0 -translate-y-4 opacity-0'
                }`}
              >
                <p className="mb-4 text-xs font-medium tracking-[0.22em] text-[#F4F1EA]/80 uppercase">
                  Intelligent Civil Engineering Platform
                </p>
                <h1 className="font-serif text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.98] font-normal tracking-[-0.02em] text-[#F4F1EA]">
                  Engineering,
                  <br />
                  <em className="italic text-[#E6E8DC]">reimagined.</em>
                </h1>
                <p className="mt-6 max-w-md text-base leading-relaxed text-[#F4F1EA]/85">
                  Bring structural calculations, quantity takeoffs, BOQ schedules, and
                  project delivery workflows into one calm architectural workspace.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={onExploreTower}
                    className="inline-flex items-center gap-2.5 bg-[#F4F1EA] px-6 py-3 text-xs font-medium tracking-wide text-[#26352F] transition-colors duration-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3B18A]"
                  >
                    Launch Live 3D Build
                    <ArrowDownRight className="h-4 w-4" />
                  </button>
                  <a
                    href="#calculators"
                    className="border-b border-[#F4F1EA]/45 pb-1 text-xs font-medium tracking-wide text-[#F4F1EA]/90 transition-colors hover:border-[#F4F1EA] hover:text-white"
                  >
                    Open free calculators
                  </a>
                </div>
              </div>

              {/* Stage 1 Copy */}
              <div
                className={`transition-all duration-500 ease-out ${
                  activeStage === 1
                    ? 'relative translate-y-0 opacity-100'
                    : 'pointer-events-none absolute inset-x-0 top-0 translate-y-4 opacity-0'
                }`}
              >
                <p className="mb-4 text-xs font-medium tracking-[0.22em] text-[#A3B18A] uppercase">
                  One Connected Infrastructure Workflow
                </p>
                <h2 className="font-serif text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.02] font-normal text-[#F4F1EA]">
                  From first drawing
                  <br />
                  to <em className="italic text-[#E6E8DC]">built reality.</em>
                </h2>
                <p className="mt-5 max-w-md text-base leading-relaxed text-[#F4F1EA]/85">
                  Designed for civil engineers, estimators, and growing construction
                  practices managing residential, commercial, and infrastructure work.
                </p>
                <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-white/20 pt-6 sm:grid-cols-4">
                  {PROCESS_STEPS.map((step) => (
                    <div key={step.index}>
                      <span className="font-mono text-[11px] text-[#A3B18A] tabular-nums">
                        {step.index}
                      </span>
                      <p className="mt-1 font-serif text-lg text-[#F4F1EA]">
                        {step.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stage 2 Copy */}
              <div
                className={`transition-all duration-500 ease-out ${
                  activeStage === 2
                    ? 'relative translate-y-0 opacity-100'
                    : 'pointer-events-none absolute inset-x-0 top-0 translate-y-4 opacity-0'
                }`}
              >
                <p className="mb-4 text-xs font-medium tracking-[0.22em] text-[#A3B18A] uppercase">
                  Why CIVIL AI?
                </p>
                <h2 className="font-serif text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.02] font-normal text-[#F4F1EA]">
                  Every floor.
                  <br />
                  Every <em className="italic text-[#E6E8DC]">quantity.</em>
                </h2>
                <p className="mt-5 max-w-md text-base leading-relaxed text-[#F4F1EA]/85">
                  Step into the interactive building elevation below to inspect each
                  engineering layer, reveal its structural floor plate, and run real
                  concrete, steel, brick, and BOQ calculations.
                </p>
                <button
                  type="button"
                  onClick={onExploreTower}
                  className="mt-8 inline-flex items-center gap-2.5 bg-[#F4F1EA] px-6 py-3 text-xs font-medium tracking-wide text-[#26352F] transition-colors duration-200 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3B18A]"
                >
                  Enter Elevation Explorer
                  <ArrowDownRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quiet bottom progress scrubber matching reference pacing */}
          <div className="flex flex-col gap-4 border-t border-white/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-6 overflow-x-auto">
              {STAGES.map((stage) => {
                const isActive = activeStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => jumpToStage(stage.id)}
                    className={`whitespace-nowrap shrink-0 text-xs tracking-wide transition-colors ${
                      isActive
                        ? 'font-medium text-[#F4F1EA]'
                        : 'text-[#F4F1EA]/50 hover:text-[#F4F1EA]/85'
                    }`}
                  >
                    {stage.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-1 items-center gap-4 sm:max-w-xs">
              <div className="h-px flex-1 overflow-hidden bg-white/20">
                <div
                  className="h-full origin-left bg-[#F4F1EA] transition-transform duration-150"
                  style={{ transform: `scaleX(${Math.max(0.08, progress)})` }}
                />
              </div>
              <span className="font-mono text-[11px] text-[#F4F1EA]/65 tabular-nums whitespace-nowrap shrink-0">
                {Math.round(progress * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
