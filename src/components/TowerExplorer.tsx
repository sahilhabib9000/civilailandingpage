import { ArrowLeft, ArrowRight, ArrowUpRight, Layers, Pencil, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  ASSETS,
  type FloorplanBay,
  type ToolKey,
  type TowerZone,
} from '../data/civilData';
import type { BuildingMeta } from './BuildingDetailsDrawer';
import { renderCalculatorByKey } from './calculators/EngineeringCalculators';

interface TowerExplorerProps {
  buildingMeta: BuildingMeta;
  towerZones: TowerZone[];
  floorplanBays: FloorplanBay[];
  onOpenEditor: () => void;
  onSelectToolInDeck: (tool: ToolKey) => void;
  onInquireAbout: (topic: string) => void;
}

export default function TowerExplorer({
  buildingMeta,
  towerZones,
  floorplanBays,
  onOpenEditor,
  onSelectToolInDeck,
  onInquireAbout,
}: TowerExplorerProps) {
  const [viewMode, setViewMode] = useState<'elevation' | 'floorplan'>('elevation');
  const [hoveredZoneId, setHoveredZoneId] = useState<string>(towerZones[2]?.id ?? towerZones[0].id);
  const [selectedZoneId, setSelectedZoneId] = useState<string>(towerZones[2]?.id ?? towerZones[0].id);
  const [hoveredBayId, setHoveredBayId] = useState<string | null>(null);
  const [selectedBayId, setSelectedBayId] = useState<string | null>(null);

  const selectedZone = towerZones.find((z) => z.id === selectedZoneId) ?? towerZones[0];
  const selectedBay = selectedBayId
    ? floorplanBays.find((b) => b.id === selectedBayId) ?? null
    : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedBayId) {
          setSelectedBayId(null);
        } else if (viewMode === 'floorplan') {
          setViewMode('elevation');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedBayId, viewMode]);

  const activeZone =
    towerZones.find((z) => z.id === hoveredZoneId) ?? selectedZone;

  const activeBay =
    floorplanBays.find((b) => b.id === hoveredBayId) ?? floorplanBays[0];

  const handleEnterZone = (zone: TowerZone) => {
    setSelectedZoneId(zone.id);
    setHoveredZoneId(zone.id);
    setViewMode('floorplan');
  };

  return (
    <section
      id="explorer"
      className="no-print relative overflow-hidden border-t border-white/10 bg-[#070B0E] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
        {/* Section Header + Mode Switcher */}
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] text-[#7DD3FC] uppercase">
              {buildingMeta.name} · {buildingMeta.location}
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.03] font-normal text-[#F4F1EA]">
              {buildingMeta.tagline}
            </h2>
          </div>

          {/* Interactive view switcher + fast Edit Details button */}
          <div className="flex flex-wrap items-center gap-6 border-b border-white/15 pb-3 lg:pb-2">
            <button
              type="button"
              onClick={() => {
                setViewMode('elevation');
                setSelectedBayId(null);
              }}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-xs font-medium tracking-wide transition-colors ${
                viewMode === 'elevation'
                  ? 'text-[#F4F1EA]'
                  : 'text-[#8E9BA3] hover:text-[#F4F1EA]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              01 Elevation View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('floorplan')}
              className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-xs font-medium tracking-wide transition-colors ${
                viewMode === 'floorplan'
                  ? 'text-[#F4F1EA]'
                  : 'text-[#8E9BA3] hover:text-[#F4F1EA]'
              }`}
            >
              02 Floor Plan
              <span className="text-[#7DD3FC]">({selectedZone.levelCode})</span>
            </button>
            <button
              type="button"
              onClick={onOpenEditor}
              className="inline-flex items-center gap-1.5 border border-[#7DD3FC]/45 bg-[#7DD3FC]/10 px-3 py-1.5 text-xs font-medium text-[#E0F2FE] transition-colors hover:bg-[#7DD3FC] hover:text-[#070B0E] whitespace-nowrap shrink-0"
            >
              <Pencil className="h-3 w-3" />
              Edit Building Details
            </button>
          </div>
        </div>

        {/* Interactive Stage */}
        {viewMode === 'elevation' ? (
          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            {/* Left Editorial Readout Panel */}
            <div className="flex flex-col justify-between border border-white/10 bg-[#0B1216] p-7 lg:col-span-4 lg:p-8">
              <div>
                <div className="flex items-center justify-between text-xs text-[#8E9BA3]">
                  <span className="font-mono tracking-wider text-[#7DD3FC]">
                    {activeZone.levelCode}
                  </span>
                  <span>{activeZone.floorRange}</span>
                </div>

                <h3 className="mt-4 font-serif text-3xl font-normal text-[#F4F1EA]">
                  {activeZone.title}
                </h3>
                <p className="mt-1 text-sm text-[#9BA7AF]">{activeZone.subtitle}</p>
                <p className="mt-5 text-sm leading-relaxed text-[#CBD4DA]">
                  {activeZone.summary}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-4">
                  {activeZone.metrics.map((metric) => (
                    <div key={metric.label}>
                      <dt className="text-[11px] text-[#8E9BA3]">{metric.label}</dt>
                      <dd className="mt-1 text-sm font-medium text-[#F4F1EA]">
                        {metric.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5">
                  <p className="text-[11px] text-[#8E9BA3]">Select a zone to inspect:</p>
                  <div className="mt-2.5 flex flex-col">
                    {towerZones.map((zone) => {
                      const isHovered = zone.id === activeZone.id;
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onMouseEnter={() => setHoveredZoneId(zone.id)}
                          onFocus={() => setHoveredZoneId(zone.id)}
                          onClick={() => handleEnterZone(zone)}
                          className={`flex items-center justify-between border-b border-white/8 py-2.5 text-left text-xs transition-colors ${
                            isHovered
                              ? 'text-[#F4F1EA]'
                              : 'text-[#8E9BA3] hover:text-[#D5DCE0]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <span
                              className="inline-block h-2 w-2 shrink-0"
                              style={{ backgroundColor: zone.color }}
                              aria-hidden="true"
                            />
                            <span className="truncate font-medium">{zone.title}</span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleEnterZone(activeZone)}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-[#F4F1EA] px-5 py-3 text-xs font-medium tracking-wide text-[#0A0F12] transition-colors hover:bg-white"
              >
                Open Floor Plate Plan
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Right Full-Bleed Architectural Elevation Plate with SVG Overlays */}
            <div className="relative overflow-hidden border border-white/10 bg-[#0A0F12] lg:col-span-8">
              <div className="relative aspect-[16/9] w-full">
                <img
                  src={ASSETS.towerElevation}
                  alt="Interactive multi-storey tower elevation with clickable engineering levels"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B0E]/45 via-transparent to-transparent" />

                <svg
                  viewBox="0 0 1000 562.5"
                  className="absolute inset-0 h-full w-full"
                  role="group"
                  aria-label="Interactive tower floor zones"
                >
                  {towerZones.map((zone) => {
                    const isActive = zone.id === activeZone.id;
                    return (
                      <g
                        key={zone.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`${zone.levelCode}: ${zone.title}. Press Enter to open floor plate.`}
                        className="cursor-pointer outline-none"
                        onMouseEnter={() => setHoveredZoneId(zone.id)}
                        onFocus={() => setHoveredZoneId(zone.id)}
                        onClick={() => handleEnterZone(zone)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleEnterZone(zone);
                          }
                        }}
                      >
                        <rect
                          x={zone.rect.x}
                          y={zone.rect.y}
                          width={zone.rect.width}
                          height={zone.rect.height}
                          fill={isActive ? zone.fill : 'rgba(255,255,255,0.03)'}
                          stroke={isActive ? zone.stroke : 'rgba(255,255,255,0.16)'}
                          strokeWidth={isActive ? 2 : 1}
                          className="transition-all duration-200"
                        />
                        {isActive && (
                          <g className="pointer-events-none">
                            <rect
                              x={zone.rect.x + 14}
                              y={zone.rect.y + 12}
                              width={220}
                              height={28}
                              fill="rgba(7, 11, 14, 0.82)"
                              stroke={zone.stroke}
                              strokeWidth={0.75}
                            />
                            <text
                              x={zone.rect.x + 26}
                              y={zone.rect.y + 30}
                              fill="#F4F1EA"
                              fontSize="12"
                              fontFamily="IBM Plex Mono, monospace"
                              letterSpacing="0.06em"
                            >
                              {zone.levelCode} · OPEN PLAN →
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0B1216] px-5 py-3 text-xs text-[#9BA7AF]">
                <span>Hover or click any floor band to enter its structural floor plan.</span>
                <span className="font-mono text-[11px] tabular-nums text-[#F4F1EA]/70">
                  {buildingMeta.standard}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* Floor Plan View (Dark CAD Structural Plate) */
          <div className="animate-sheet-reveal space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-4">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setViewMode('elevation')}
                  className="inline-flex items-center gap-2 border border-white/20 px-3.5 py-2 text-xs font-medium text-[#F4F1EA] transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Elevation
                </button>
                <div>
                  <p className="font-mono text-[11px] tracking-wider text-[#7DD3FC]">
                    {selectedZone.levelCode} · STRUCTURAL PLATE
                  </p>
                  <p className="font-serif text-xl text-[#F4F1EA]">
                    {selectedZone.title}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#9BA7AF]">
                Click any highlighted structural bay to open its specification sheet &amp; calculator.
              </p>
            </div>

            <div className="grid items-stretch gap-8 lg:grid-cols-12">
              {/* Interactive Top-Down CAD Plate */}
              <div className="relative overflow-hidden border border-white/12 bg-[#0A0F12] lg:col-span-9">
                <div className="relative aspect-[16/9] w-full">
                  <img
                    src={ASSETS.floorplanBackdrop}
                    alt="Orthographic structural floor plate blueprint with selectable engineering bays"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />

                  <svg
                    viewBox="0 0 1000 562.5"
                    className="absolute inset-0 h-full w-full"
                    role="group"
                    aria-label="Interactive structural floor plan bays"
                  >
                    {floorplanBays.map((bay) => {
                      const isActive = bay.id === hoveredBayId;
                      return (
                        <g
                          key={bay.id}
                          role="button"
                          tabIndex={0}
                          aria-label={`${bay.code}: ${bay.title}. Click to open specification sheet.`}
                          className="cursor-pointer outline-none"
                          onMouseEnter={() => setHoveredBayId(bay.id)}
                          onMouseLeave={() => setHoveredBayId(null)}
                          onFocus={() => setHoveredBayId(bay.id)}
                          onClick={() => setSelectedBayId(bay.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedBayId(bay.id);
                            }
                          }}
                        >
                          <rect
                            x={bay.rect.x}
                            y={bay.rect.y}
                            width={bay.rect.width}
                            height={bay.rect.height}
                            fill={isActive ? bay.fill : bay.fill.replace(/0\.\d+\)/, '0.14)')}
                            stroke={bay.stroke}
                            strokeWidth={isActive ? 2.2 : 1.1}
                            className="transition-all duration-200"
                          />
                          <text
                            x={bay.rect.x + 14}
                            y={bay.rect.y + 24}
                            fill="#F4F1EA"
                            fontSize="11"
                            fontFamily="IBM Plex Mono, monospace"
                            letterSpacing="0.08em"
                            opacity={0.9}
                          >
                            {bay.code}
                          </text>
                          <text
                            x={bay.rect.x + 14}
                            y={bay.rect.y + 46}
                            fill="#FFFFFF"
                            fontSize="16"
                            fontFamily="Cormorant Garamond, serif"
                            fontWeight="500"
                          >
                            {bay.title}
                          </text>
                          <text
                            x={bay.rect.x + 14}
                            y={bay.rect.y + bay.rect.height - 14}
                            fill={bay.stroke}
                            fontSize="11"
                            fontFamily="DM Sans, sans-serif"
                          >
                            {bay.toolKey ? 'Open live calculator →' : 'View workflow sheet →'}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Right Bay Legend & Quick Launch */}
              <div className="flex flex-col justify-between border border-white/10 bg-[#0B1216] p-6 lg:col-span-3">
                <div>
                  <span className="font-mono text-[11px] tracking-wider text-[#7DD3FC]">
                    {activeBay.code}
                  </span>
                  <h3 className="mt-2 font-serif text-2xl font-normal text-[#F4F1EA]">
                    {activeBay.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#8E9BA3]">
                    {activeBay.category} · {activeBay.areaLabel}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#C7D0D6]">
                    {activeBay.description}
                  </p>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="text-[11px] text-[#8E9BA3]">Quick jump to bay:</p>
                    <div className="mt-2 flex flex-col">
                      {floorplanBays.map((bay) => (
                        <button
                          key={bay.id}
                          type="button"
                          onMouseEnter={() => setHoveredBayId(bay.id)}
                          onClick={() => setSelectedBayId(bay.id)}
                          className="flex items-center justify-between border-b border-white/8 py-2 text-left text-xs text-[#B8C4CC] transition-colors hover:text-white"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span
                              className="inline-block h-2 w-2 shrink-0"
                              style={{ backgroundColor: bay.color }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{bay.title}</span>
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBayId(activeBay.id)}
                  className="mt-6 w-full bg-[#F4F1EA] px-4 py-3 text-xs font-medium tracking-wide text-[#0A0F12] transition-colors hover:bg-white"
                >
                  Open Specification Sheet
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Drafting Specification Sheet Modal (mirrors reference 1 BHK card over dark plate) */}
      {selectedBay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080A]/82 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bay-sheet-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedBayId(null);
          }}
        >
          <div className="animate-sheet-reveal drafting-paper relative max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-[#CFCBC0] p-6 text-[#181A18] shadow-2xl sm:p-10">
            <div className="flex items-start justify-between gap-4 border-b border-[#CFCBC0] pb-5">
              <div>
                <p className="font-mono text-xs tracking-wider text-[#0E5A78]">
                  {selectedBay.code} · {selectedBay.category}
                </p>
                <h3
                  id="bay-sheet-title"
                  className="mt-1 font-serif text-3xl font-normal text-[#181A18] sm:text-4xl"
                >
                  {selectedBay.title}
                </h3>
                <p className="mt-1 text-sm text-[#5A5E5B]">{selectedBay.areaLabel}</p>
              </div>
              <button
                type="button"
                aria-label="Close specification sheet"
                onClick={() => setSelectedBayId(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#CFCBC0] bg-white text-[#181A18] transition-colors hover:bg-[#181A18] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {selectedBay.specs.map((spec) => (
                <div key={spec.label} className="border border-[#D8D4CA] bg-white/80 p-3.5">
                  <p className="text-[11px] text-[#5D615E]">{spec.label}</p>
                  <p className="mt-1 text-xs font-medium text-[#181A18]">{spec.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 border-t border-[#D8D4CA] pt-7">
              {selectedBay.toolKey ? (
                <>
                  {renderCalculatorByKey(selectedBay.toolKey, 'paper')}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8D4CA] pt-5">
                    <span className="text-xs text-[#5A5E5B]">
                      Prefer using this full-width on the page?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectToolInDeck(selectedBay.toolKey!);
                        setSelectedBayId(null);
                      }}
                      className="inline-flex items-center gap-2 border border-[#181A18] px-4 py-2 text-xs font-medium text-[#181A18] transition-colors hover:bg-[#181A18] hover:text-[#F7F5F0]"
                    >
                      Jump to Full Calculator Deck
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-5">
                  <p className="text-sm leading-relaxed text-[#3E423F]">
                    {selectedBay.description}
                  </p>
                  <div>
                    <p className="text-xs font-medium text-[#4A4E4B]">Key Deliverables</p>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-3">
                      {selectedBay.deliverables.map((item) => (
                        <li
                          key={item}
                          className="border border-[#D8D4CA] bg-white/80 px-3.5 py-2.5 text-xs text-[#181A18]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onInquireAbout(selectedBay.title);
                        setSelectedBayId(null);
                      }}
                      className="inline-flex items-center gap-2 bg-[#181A18] px-5 py-3 text-xs font-medium text-[#F7F5F0] transition-colors hover:bg-[#2E322F]"
                    >
                      Request Workflow Access
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedBayId(null)}
                      className="border border-[#CFCBC0] bg-white px-5 py-3 text-xs font-medium text-[#181A18] transition-colors hover:border-[#181A18]"
                    >
                      Return to Floor Plan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
