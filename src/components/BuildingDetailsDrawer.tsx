import { RotateCcw, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FloorplanBay, TowerZone } from '../data/civilData';

export interface BuildingMeta {
  name: string;
  tagline: string;
  location: string;
  standard: string;
}

export const DEFAULT_BUILDING_META: BuildingMeta = {
  name: 'CIVIL AI Tower',
  tagline: 'Explore workflows by level.',
  location: 'Commercial & Infrastructure Prototype',
  standard: '5 Layers · 8 Workflows',
};

interface BuildingDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  buildingMeta: BuildingMeta;
  towerZones: TowerZone[];
  floorplanBays: FloorplanBay[];
  onChangeMeta: (meta: BuildingMeta) => void;
  onChangeZones: (zones: TowerZone[]) => void;
  onChangeBays: (bays: FloorplanBay[]) => void;
  onResetAll: () => void;
}

export default function BuildingDetailsDrawer({
  open,
  onClose,
  buildingMeta,
  towerZones,
  floorplanBays,
  onChangeMeta,
  onChangeZones,
  onChangeBays,
  onResetAll,
}: BuildingDetailsDrawerProps) {
  const [tab, setTab] = useState<'overview' | 'levels' | 'bays'>('overview');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const updateZone = (index: number, patch: Partial<TowerZone>) => {
    onChangeZones(
      towerZones.map((zone, i) => (i === index ? { ...zone, ...patch } : zone))
    );
  };

  const updateZoneMetric = (
    zoneIndex: number,
    metricIndex: number,
    field: 'label' | 'value',
    value: string
  ) => {
    onChangeZones(
      towerZones.map((zone, i) => {
        if (i !== zoneIndex) return zone;
        const metrics = zone.metrics.map((m, mi) =>
          mi === metricIndex ? { ...m, [field]: value } : m
        );
        return { ...zone, metrics };
      })
    );
  };

  const updateBay = (index: number, patch: Partial<FloorplanBay>) => {
    onChangeBays(
      floorplanBays.map((bay, i) => (i === index ? { ...bay, ...patch } : bay))
    );
  };

  const updateBaySpec = (
    bayIndex: number,
    specIndex: number,
    field: 'label' | 'value',
    value: string
  ) => {
    onChangeBays(
      floorplanBays.map((bay, i) => {
        if (i !== bayIndex) return bay;
        const specs = bay.specs.map((s, si) =>
          si === specIndex ? { ...s, [field]: value } : s
        );
        return { ...bay, specs };
      })
    );
  };

  const handleSaveClose = () => {
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 250);
  };

  const inputClass =
    'w-full border border-white/15 bg-[#F4F7F8] px-3 py-2 text-sm text-[#18313D] outline-none transition-colors focus:border-[#38BDF8]';
  const labelClass = 'mb-1 block text-[11px] font-medium text-[#9BA7AF]';

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#E1EBEF]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="building-editor-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-sheet-reveal flex h-full w-full max-w-xl flex-col border-l border-white/12 bg-[#EAF2F5] text-[#18313D] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/12 px-6 py-5">
          <div>
            <p className="font-mono text-[11px] tracking-wider text-[#7DD3FC]">
              LIVE EDITOR · SAVES AUTOMATICALLY
            </p>
            <h2
              id="building-editor-title"
              className="mt-1 font-serif text-2xl font-normal text-[#18313D]"
            >
              Edit Building Details
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close building details editor"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-[#18313D] transition-colors hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-white/12 px-6">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'levels', label: `Tower Levels (${towerZones.length})` },
              { id: 'bays', label: `Floor Bays (${floorplanBays.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`border-b-2 px-3 py-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'border-[#7DD3FC] text-[#18313D]'
                  : 'border-transparent text-[#8E9BA3] hover:text-[#18313D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {tab === 'overview' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="bm-name" className={labelClass}>
                  Building / Tower Name
                </label>
                <input
                  id="bm-name"
                  type="text"
                  value={buildingMeta.name}
                  onChange={(e) =>
                    onChangeMeta({ ...buildingMeta, name: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="bm-tagline" className={labelClass}>
                  Section Headline
                </label>
                <input
                  id="bm-tagline"
                  type="text"
                  value={buildingMeta.tagline}
                  onChange={(e) =>
                    onChangeMeta({ ...buildingMeta, tagline: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="bm-location" className={labelClass}>
                  Location / Project Description
                </label>
                <input
                  id="bm-location"
                  type="text"
                  value={buildingMeta.location}
                  onChange={(e) =>
                    onChangeMeta({ ...buildingMeta, location: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="bm-standard" className={labelClass}>
                  Footer Summary / Spec Label
                </label>
                <input
                  id="bm-standard"
                  type="text"
                  value={buildingMeta.standard}
                  onChange={(e) =>
                    onChangeMeta({ ...buildingMeta, standard: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {tab === 'levels' && (
            <div className="space-y-6">
              {towerZones.map((zone, idx) => (
                <div
                  key={zone.id}
                  className="space-y-3 border border-white/12 bg-[#F4F7F8] p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-[#18313D]">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0"
                      style={{ backgroundColor: zone.color }}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[#7DD3FC]">{zone.levelCode}</span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Level Code</label>
                      <input
                        type="text"
                        value={zone.levelCode}
                        onChange={(e) =>
                          updateZone(idx, { levelCode: e.target.value })
                        }
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Floor Range</label>
                      <input
                        type="text"
                        value={zone.floorRange}
                        onChange={(e) =>
                          updateZone(idx, { floorRange: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Zone Title</label>
                    <input
                      type="text"
                      value={zone.title}
                      onChange={(e) => updateZone(idx, { title: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Subtitle</label>
                    <input
                      type="text"
                      value={zone.subtitle}
                      onChange={(e) =>
                        updateZone(idx, { subtitle: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Summary</label>
                    <textarea
                      rows={2}
                      value={zone.summary}
                      onChange={(e) =>
                        updateZone(idx, { summary: e.target.value })
                      }
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {zone.metrics.map((metric, mIdx) => (
                      <div key={mIdx} className="space-y-1.5 border border-white/8 p-2.5">
                        <input
                          type="text"
                          aria-label="Metric label"
                          value={metric.label}
                          onChange={(e) =>
                            updateZoneMetric(idx, mIdx, 'label', e.target.value)
                          }
                          className="w-full border-b border-white/15 bg-transparent pb-1 text-[11px] text-[#9BA7AF] outline-none focus:border-[#38BDF8]"
                        />
                        <input
                          type="text"
                          aria-label="Metric value"
                          value={metric.value}
                          onChange={(e) =>
                            updateZoneMetric(idx, mIdx, 'value', e.target.value)
                          }
                          className="w-full bg-transparent text-xs font-medium text-[#18313D] outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'bays' && (
            <div className="space-y-6">
              {floorplanBays.map((bay, idx) => (
                <div
                  key={bay.id}
                  className="space-y-3 border border-white/12 bg-[#F4F7F8] p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-[#18313D]">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0"
                      style={{ backgroundColor: bay.color }}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[#7DD3FC]">{bay.code}</span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={labelClass}>Bay Code</label>
                      <input
                        type="text"
                        value={bay.code}
                        onChange={(e) => updateBay(idx, { code: e.target.value })}
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Area Label</label>
                      <input
                        type="text"
                        value={bay.areaLabel}
                        onChange={(e) =>
                          updateBay(idx, { areaLabel: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Bay Title</label>
                    <input
                      type="text"
                      value={bay.title}
                      onChange={(e) => updateBay(idx, { title: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Category</label>
                    <input
                      type="text"
                      value={bay.category}
                      onChange={(e) =>
                        updateBay(idx, { category: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={2}
                      value={bay.description}
                      onChange={(e) =>
                        updateBay(idx, { description: e.target.value })
                      }
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {bay.specs.map((spec, sIdx) => (
                      <div key={sIdx} className="space-y-1 border border-white/8 p-2">
                        <input
                          type="text"
                          aria-label="Spec label"
                          value={spec.label}
                          onChange={(e) =>
                            updateBaySpec(idx, sIdx, 'label', e.target.value)
                          }
                          className="w-full border-b border-white/15 bg-transparent pb-0.5 text-[11px] text-[#9BA7AF] outline-none focus:border-[#38BDF8]"
                        />
                        <input
                          type="text"
                          aria-label="Spec value"
                          value={spec.value}
                          onChange={(e) =>
                            updateBaySpec(idx, sIdx, 'value', e.target.value)
                          }
                          className="w-full bg-transparent text-xs font-medium text-[#18313D] outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-4 border-t border-white/12 bg-[#F4F7F8] px-6 py-4">
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-xs font-medium text-[#B8C4CC] transition-colors hover:border-white/40 hover:text-white whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>

          <button
            type="button"
            onClick={handleSaveClose}
            className="inline-flex items-center gap-2 bg-[#F4F1EA] px-5 py-2.5 text-xs font-medium text-[#0A0F12] transition-colors hover:bg-white whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" />
            {savedNotice ? 'Saved' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
}
