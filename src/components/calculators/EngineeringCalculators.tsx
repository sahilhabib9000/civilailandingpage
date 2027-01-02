import { Plus, Printer, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ToolKey } from '../../data/civilData';

interface CalculatorProps {
  theme?: 'paper' | 'dark';
}

const inputClass = (theme: 'paper' | 'dark') =>
  theme === 'paper'
    ? 'w-full border border-[#CFCBC0] bg-white px-3 py-2.5 text-sm text-[#181A18] outline-none transition-colors focus:border-[#0E5A78]'
    : 'w-full border border-white/15 bg-[#F4F7F8] px-3 py-2.5 text-sm text-[#18313D] outline-none transition-colors focus:border-[#38BDF8]';

const labelClass = (theme: 'paper' | 'dark') =>
  theme === 'paper'
    ? 'block text-xs font-medium text-[#4A4E4B] mb-1.5'
    : 'block text-xs font-medium text-[#B8C0C5] mb-1.5';

const metricBoxClass = (theme: 'paper' | 'dark') =>
  theme === 'paper'
    ? 'border border-[#D8D4CA] bg-white/80 p-4'
    : 'border border-white/10 bg-[#F4F7F8] p-4';

const noteClass = (theme: 'paper' | 'dark') =>
  theme === 'paper'
    ? 'border-t border-[#D8D4CA] pt-4 text-xs leading-relaxed text-[#5D615E]'
    : 'border-t border-white/10 pt-4 text-xs leading-relaxed text-[#8E9BA3]';

const MIX_RATIOS: Record<string, { label: string; parts: [number, number, number] }> = {
  '1,2,4': { label: 'M15 · 1 : 2 : 4', parts: [1, 2, 4] },
  '1,1.5,3': { label: 'M20 · 1 : 1.5 : 3', parts: [1, 1.5, 3] },
  '1,3,6': { label: 'M10 · 1 : 3 : 6', parts: [1, 3, 6] },
};

export function ConcreteCalculator({ theme = 'paper' }: CalculatorProps) {
  const [unit, setUnit] = useState<'m' | 'ft'>('m');
  const [length, setLength] = useState('5');
  const [width, setWidth] = useState('4');
  const [height, setHeight] = useState('0.15');
  const [ratioKey, setRatioKey] = useState('1,2,4');
  const [dryFactor, setDryFactor] = useState('1.54');

  const result = useMemo(() => {
    const l = parseFloat(length);
    const w = parseFloat(width);
    const h = parseFloat(height);
    const factor = parseFloat(dryFactor);
    if (!Number.isFinite(l) || !Number.isFinite(w) || !Number.isFinite(h) || l <= 0 || w <= 0 || h <= 0) {
      return null;
    }
    const safeFactor = Number.isFinite(factor) && factor >= 1 && factor <= 2 ? factor : 1.54;
    const toMeters = unit === 'ft' ? 0.3048 : 1;
    const wetM3 = l * toMeters * (w * toMeters) * (h * toMeters);
    const dryM3 = wetM3 * safeFactor;
    const [c, s, a] = MIX_RATIOS[ratioKey].parts;
    const sum = c + s + a;
    const cementM3 = (c / sum) * dryM3;
    const sandM3 = (s / sum) * dryM3;
    const aggM3 = (a / sum) * dryM3;
    const cementKg = cementM3 * 1440;
    const cementBags = cementKg / 50;
    const sandFt3 = sandM3 * 35.3147;
    const aggFt3 = aggM3 * 35.3147;

    return {
      wetM3,
      dryM3,
      cementBags,
      cementKg,
      sandM3,
      sandFt3,
      aggM3,
      aggFt3,
    };
  }, [unit, length, width, height, ratioKey, dryFactor]);

  const titleTone = theme === 'paper' ? 'text-[#181A18]' : 'text-[#18313D]';
  const subTone = theme === 'paper' ? 'text-[#5A5E5B]' : 'text-[#9BA7AF]';

  return (
    <div className="space-y-6">
      <div>
        <h3 className={`font-serif text-2xl font-normal ${titleTone}`}>
          Concrete Volume & Material Estimate
        </h3>
        <p className={`mt-1 text-sm ${subTone}`}>
          Compute wet volume, dry volume, cement bags, sand, and coarse aggregate from slab or footing dimensions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`cc-unit-${theme}`} className={labelClass(theme)}>
            Measurement Unit
          </label>
          <select
            id={`cc-unit-${theme}`}
            value={unit}
            onChange={(e) => setUnit(e.target.value as 'm' | 'ft')}
            className={inputClass(theme)}
          >
            <option value="m">Metres (m)</option>
            <option value="ft">Feet (ft)</option>
          </select>
        </div>
        <div>
          <label htmlFor={`cc-ratio-${theme}`} className={labelClass(theme)}>
            Nominal Mix Ratio
          </label>
          <select
            id={`cc-ratio-${theme}`}
            value={ratioKey}
            onChange={(e) => setRatioKey(e.target.value)}
            className={inputClass(theme)}
          >
            {Object.entries(MIX_RATIOS).map(([k, item]) => (
              <option key={k} value={k}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`cc-factor-${theme}`} className={labelClass(theme)}>
            Dry Volume Factor
          </label>
          <input
            id={`cc-factor-${theme}`}
            type="number"
            min={1}
            max={2}
            step={0.01}
            value={dryFactor}
            onChange={(e) => setDryFactor(e.target.value)}
            className={`${inputClass(theme)} font-mono tabular-nums`}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`cc-len-${theme}`} className={labelClass(theme)}>
            Length ({unit})
          </label>
          <input
            id={`cc-len-${theme}`}
            type="number"
            min={0}
            step="any"
            value={length}
            onChange={(e) => setLength(e.target.value)}
            className={`${inputClass(theme)} font-mono tabular-nums`}
          />
        </div>
        <div>
          <label htmlFor={`cc-wid-${theme}`} className={labelClass(theme)}>
            Width ({unit})
          </label>
          <input
            id={`cc-wid-${theme}`}
            type="number"
            min={0}
            step="any"
            value={width}
            onChange={(e) => setWidth(e.target.value)}
            className={`${inputClass(theme)} font-mono tabular-nums`}
          />
        </div>
        <div>
          <label htmlFor={`cc-h-${theme}`} className={labelClass(theme)}>
            Thickness / Height ({unit})
          </label>
          <input
            id={`cc-h-${theme}`}
            type="number"
            min={0}
            step="any"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className={`${inputClass(theme)} font-mono tabular-nums`}
          />
        </div>
      </div>

      {result ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Wet / Dry Volume</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.wetM3.toFixed(2)} m³
            </p>
            <p className={`font-mono text-[11px] tabular-nums ${subTone}`}>
              Dry: {result.dryM3.toFixed(2)} m³
            </p>
          </div>
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Cement (50 kg bags)</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {Math.ceil(result.cementBags)} bags
            </p>
            <p className={`font-mono text-[11px] tabular-nums ${subTone}`}>
              {result.cementKg.toFixed(0)} kg
            </p>
          </div>
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Fine Aggregate (Sand)</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.sandM3.toFixed(2)} m³
            </p>
            <p className={`font-mono text-[11px] tabular-nums ${subTone}`}>
              {result.sandFt3.toFixed(1)} ft³
            </p>
          </div>
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Coarse Aggregate</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.aggM3.toFixed(2)} m³
            </p>
            <p className={`font-mono text-[11px] tabular-nums ${subTone}`}>
              {result.aggFt3.toFixed(1)} ft³
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-amber-500">Enter positive dimensions to compute concrete materials.</p>
      )}

      <p className={noteClass(theme)}>
        <strong>Engineering limitation:</strong> Nominal-mix estimate only using the selected ratio and dry-volume factor. It is not an IS-code laboratory mix design and does not account for aggregate moisture, absorption, or bulking. Confirm with a qualified concrete engineer prior to construction.
      </p>
    </div>
  );
}

const STEEL_DIAMETERS = [6, 8, 10, 12, 16, 20, 25, 32];

export function SteelCalculator({ theme = 'paper' }: CalculatorProps) {
  const [diameter, setDiameter] = useState('12');
  const [barLength, setBarLength] = useState('12');
  const [unit, setUnit] = useState<'m' | 'ft'>('m');
  const [barCount, setBarCount] = useState('24');

  const result = useMemo(() => {
    const d = parseFloat(diameter);
    const l = parseFloat(barLength);
    const n = parseInt(barCount, 10);
    if (!Number.isFinite(d) || !Number.isFinite(l) || !Number.isFinite(n) || d <= 0 || l <= 0 || n <= 0) {
      return null;
    }
    const lenM = unit === 'ft' ? l * 0.3048 : l;
    const perMeterKg = (d * d) / 162.27;
    const perBarKg = perMeterKg * lenM;
    const totalKg = perBarKg * n;
    const totalTonnes = totalKg / 1000;
    const totalLengthM = lenM * n;
    return { perMeterKg, perBarKg, totalKg, totalTonnes, totalLengthM };
  }, [diameter, barLength, unit, barCount]);

  const titleTone = theme === 'paper' ? 'text-[#181A18]' : 'text-[#18313D]';
  const subTone = theme === 'paper' ? 'text-[#5A5E5B]' : 'text-[#9BA7AF]';

  return (
    <div className="space-y-6">
      <div>
        <h3 className={`font-serif text-2xl font-normal ${titleTone}`}>
          Steel Reinforcement Weight
        </h3>
        <p className={`mt-1 text-sm ${subTone}`}>
          Theoretical bar mass calculated using D² / 162.27 kg per metre across standard reinforcement diameters.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor={`st-dia-${theme}`} className={labelClass(theme)}>
            Bar Diameter (mm)
          </label>
          <select
            id={`st-dia-${theme}`}
            value={diameter}
            onChange={(e) => setDiameter(e.target.value)}
            className={`${inputClass(theme)} font-mono tabular-nums`}
          >
            {STEEL_DIAMETERS.map((mm) => (
              <option key={mm} value={mm}>
                {mm} mm
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`st-unit-${theme}`} className={labelClass(theme)}>
            Length Unit
          </label>
          <select
            id={`st-unit-${theme}`}
            value={unit}
            onChange={(e) => setUnit(e.target.value as 'm' | 'ft')}
            className={inputClass(theme)}
          >
            <option value="m">Metres (m)</option>
            <option value="ft">Feet (ft)</option>
          </select>
        </div>
        <div>
          <label htmlFor={`st-len-${theme}`} className={labelClass(theme)}>
            Length per Bar ({unit})
          </label>
          <input
            id={`st-len-${theme}`}
            type="number"
            min={0}
            step="any"
            value={barLength}
            onChange={(e) => setBarLength(e.target.value)}
            className={`${inputClass(theme)} font-mono tabular-nums`}
          />
        </div>
        <div>
          <label htmlFor={`st-cnt-${theme}`} className={labelClass(theme)}>
            Number of Bars
          </label>
          <input
            id={`st-cnt-${theme}`}
            type="number"
            min={1}
            step={1}
            value={barCount}
            onChange={(e) => setBarCount(e.target.value)}
            className={`${inputClass(theme)} font-mono tabular-nums`}
          />
        </div>
      </div>

      {result ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Unit Mass</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.perMeterKg.toFixed(3)} kg/m
            </p>
          </div>
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Mass per Bar</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.perBarKg.toFixed(2)} kg
            </p>
          </div>
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Total Length</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.totalLengthM.toFixed(1)} m
            </p>
          </div>
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Total Steel Mass</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.totalKg.toFixed(2)} kg
            </p>
            <p className={`font-mono text-[11px] tabular-nums ${subTone}`}>
              {result.totalTonnes.toFixed(3)} tonne
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-amber-500">Enter positive bar length and count to estimate steel weight.</p>
      )}

      <p className={noteClass(theme)}>
        <strong>Engineering limitation:</strong> Theoretical reinforcement bar weight only. Excludes cutting-length rules, hooks, bends, laps, couplers, and wastage. Verify detailing against approved drawings and Bar Bending Schedules (BBS).
      </p>
    </div>
  );
}

export function BrickCalculator({ theme = 'paper' }: CalculatorProps) {
  const [unit, setUnit] = useState<'m' | 'ft'>('m');
  const [wallL, setWallL] = useState('6');
  const [wallH, setWallH] = useState('3');
  const [wallT, setWallT] = useState('0.23');
  const [doorCount, setDoorCount] = useState('1');
  const [doorW, setDoorW] = useState('0.9');
  const [doorH, setDoorH] = useState('2.1');
  const [winCount, setWinCount] = useState('1');
  const [winW, setWinW] = useState('1.2');
  const [winH, setWinH] = useState('1.2');
  const [jointMm, setJointMm] = useState('10');
  const [wastagePct, setWastagePct] = useState('5');

  const result = useMemo(() => {
    const conv = unit === 'ft' ? 0.3048 : 1;
    const L = parseFloat(wallL) * conv;
    const H = parseFloat(wallH) * conv;
    const T = parseFloat(wallT) * conv;
    if (!Number.isFinite(L) || !Number.isFinite(H) || !Number.isFinite(T) || L <= 0 || H <= 0 || T <= 0) {
      return { error: 'Enter positive wall dimensions.' };
    }
    const grossVol = L * H * T;
    const dc = Math.max(0, parseInt(doorCount, 10) || 0);
    const dw = Math.max(0, parseFloat(doorW) || 0) * conv;
    const dh = Math.max(0, parseFloat(doorH) || 0) * conv;
    const wc = Math.max(0, parseInt(winCount, 10) || 0);
    const ww = Math.max(0, parseFloat(winW) || 0) * conv;
    const wh = Math.max(0, parseFloat(winH) || 0) * conv;
    const deductionVol = (dc * dw * dh + wc * ww * wh) * T;
    const netVol = grossVol - deductionVol;
    if (netVol <= 0) {
      return { error: 'Opening deductions exceed gross wall volume. Check opening sizes.' };
    }

    const jointM = Math.min(30, Math.max(0, parseFloat(jointMm) || 10)) / 1000;
    const waste = Math.min(30, Math.max(0, parseFloat(wastagePct) || 5)) / 100;

    // Standard modular brick: 190 x 90 x 90 mm
    const brickVol = 0.19 * 0.09 * 0.09;
    const brickWithMortarVol = (0.19 + jointM) * (0.09 + jointM) * (0.09 + jointM);
    const rawBricks = netVol / brickWithMortarVol;
    const bricksWithWastage = Math.ceil(rawBricks * (1 + waste));

    const mortarWet = Math.max(0, netVol - rawBricks * brickVol);
    const mortarDry = mortarWet * 1.33;
    // 1:6 cement mortar typical
    const cementBags = ((1 / 7) * mortarDry * 1440) / 50;
    const sandM3 = (6 / 7) * mortarDry;

    return {
      grossVol,
      deductionVol,
      netVol,
      bricksWithWastage,
      mortarDry,
      cementBags,
      sandM3,
    };
  }, [unit, wallL, wallH, wallT, doorCount, doorW, doorH, winCount, winW, winH, jointMm, wastagePct]);

  const titleTone = theme === 'paper' ? 'text-[#181A18]' : 'text-[#18313D]';
  const subTone = theme === 'paper' ? 'text-[#5A5E5B]' : 'text-[#9BA7AF]';

  return (
    <div className="space-y-6">
      <div>
        <h3 className={`font-serif text-2xl font-normal ${titleTone}`}>
          Brick & Mortar Masonry Estimate
        </h3>
        <p className={`mt-1 text-sm ${subTone}`}>
          Net brick count and 1:6 mortar quantities after deducting rectangular door and window openings.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor={`br-unit-${theme}`} className={labelClass(theme)}>Unit</label>
          <select id={`br-unit-${theme}`} value={unit} onChange={(e) => setUnit(e.target.value as 'm' | 'ft')} className={inputClass(theme)}>
            <option value="m">Metres (m)</option>
            <option value="ft">Feet (ft)</option>
          </select>
        </div>
        <div>
          <label htmlFor={`br-l-${theme}`} className={labelClass(theme)}>Wall Length ({unit})</label>
          <input id={`br-l-${theme}`} type="number" min={0} step="any" value={wallL} onChange={(e) => setWallL(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
        </div>
        <div>
          <label htmlFor={`br-h-${theme}`} className={labelClass(theme)}>Wall Height ({unit})</label>
          <input id={`br-h-${theme}`} type="number" min={0} step="any" value={wallH} onChange={(e) => setWallH(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
        </div>
        <div>
          <label htmlFor={`br-t-${theme}`} className={labelClass(theme)}>Wall Thickness ({unit})</label>
          <input id={`br-t-${theme}`} type="number" min={0} step="any" value={wallT} onChange={(e) => setWallT(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor={`br-dc-${theme}`} className={labelClass(theme)}>Doors (Count)</label>
          <input id={`br-dc-${theme}`} type="number" min={0} step={1} value={doorCount} onChange={(e) => setDoorCount(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
        </div>
        <div>
          <label htmlFor={`br-dw-${theme}`} className={labelClass(theme)}>Door W × H ({unit})</label>
          <div className="flex gap-2">
            <input id={`br-dw-${theme}`} aria-label="Door width" type="number" min={0} step="any" value={doorW} onChange={(e) => setDoorW(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
            <input aria-label="Door height" type="number" min={0} step="any" value={doorH} onChange={(e) => setDoorH(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
          </div>
        </div>
        <div>
          <label htmlFor={`br-wc-${theme}`} className={labelClass(theme)}>Windows (Count)</label>
          <input id={`br-wc-${theme}`} type="number" min={0} step={1} value={winCount} onChange={(e) => setWinCount(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
        </div>
        <div>
          <label htmlFor={`br-ww-${theme}`} className={labelClass(theme)}>Window W × H ({unit})</label>
          <div className="flex gap-2">
            <input id={`br-ww-${theme}`} aria-label="Window width" type="number" min={0} step="any" value={winW} onChange={(e) => setWinW(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
            <input aria-label="Window height" type="number" min={0} step="any" value={winH} onChange={(e) => setWinH(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`br-joint-${theme}`} className={labelClass(theme)}>Mortar Joint Thickness (mm)</label>
          <input id={`br-joint-${theme}`} type="number" min={0} max={30} step={1} value={jointMm} onChange={(e) => setJointMm(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
        </div>
        <div>
          <label htmlFor={`br-waste-${theme}`} className={labelClass(theme)}>Brick Wastage (%)</label>
          <input id={`br-waste-${theme}`} type="number" min={0} max={30} step="any" value={wastagePct} onChange={(e) => setWastagePct(e.target.value)} className={`${inputClass(theme)} font-mono tabular-nums`} />
        </div>
      </div>

      {'error' in result ? (
        <p className="text-sm text-amber-500">{result.error}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Net Masonry Volume</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.netVol.toFixed(2)} m³
            </p>
            <p className={`font-mono text-[11px] tabular-nums ${subTone}`}>
              Deducted: {result.deductionVol.toFixed(2)} m³
            </p>
          </div>
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Total Bricks (incl. waste)</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.bricksWithWastage.toLocaleString('en-IN')} Nos
            </p>
          </div>
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Mortar Cement (1:6)</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {Math.ceil(result.cementBags)} bags
            </p>
            <p className={`font-mono text-[11px] tabular-nums ${subTone}`}>
              Dry: {result.mortarDry.toFixed(2)} m³
            </p>
          </div>
          <div className={metricBoxClass(theme)}>
            <span className={`text-xs ${subTone}`}>Mortar Sand (1:6)</span>
            <p className={`mt-1 font-mono text-lg font-medium tabular-nums ${titleTone}`}>
              {result.sandM3.toFixed(2)} m³
            </p>
          </div>
        </div>
      )}

      <p className={noteClass(theme)}>
        <strong>Opening limitation:</strong> Assumes standard 190 × 90 × 90 mm bricks and non-overlapping rectangular openings through the full wall thickness. Excludes lintels, jamb details, and special masonry bonds.
      </p>
    </div>
  );
}

interface BoqItem {
  id: number;
  description: string;
  quantity: string;
  unit: string;
  rate: string;
}

const BOQ_UNITS = ['m³', 'm²', 'm', 'kg', 'tonne', 'Nos', 'LS'];

export function BoqGenerator({ theme = 'paper' }: CalculatorProps) {
  const [projectName, setProjectName] = useState('Commercial Tower Block A');
  const [clientName, setClientName] = useState('');
  const [location, setLocation] = useState('');
  const [gstRate, setGstRate] = useState('18');
  const [items, setItems] = useState<BoqItem[]>([
    { id: 1, description: 'Earthwork Excavation', quantity: '10', unit: 'm³', rate: '500' },
    { id: 2, description: 'RCC M20 Slab & Beam Concrete', quantity: '18', unit: 'm³', rate: '6800' },
    { id: 3, description: 'Fe500D Reinforcement Steel Supply', quantity: '1.8', unit: 'tonne', rate: '68500' },
  ]);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: Date.now(), description: '', quantity: '1', unit: 'm³', rate: '0' },
    ]);
  };

  const updateItem = (id: number, field: keyof Omit<BoqItem, 'id'>, value: string) => {
    setItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removeItem = (id: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : prev));
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => {
      const q = Math.max(0, parseFloat(item.quantity) || 0);
      const r = Math.max(0, parseFloat(item.rate) || 0);
      return sum + q * r;
    }, 0);
    const gst = Math.min(100, Math.max(0, parseFloat(gstRate) || 0));
    const tax = subtotal * (gst / 100);
    return { subtotal, tax, grandTotal: subtotal + tax, gst };
  }, [items, gstRate]);

  const fmtInr = (value: number) =>
    `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const titleTone = theme === 'paper' ? 'text-[#181A18]' : 'text-[#18313D]';
  const subTone = theme === 'paper' ? 'text-[#5A5E5B]' : 'text-[#9BA7AF]';
  const borderTone = theme === 'paper' ? 'border-[#D8D4CA]' : 'border-white/12';

  return (
    <div className="print-only-sheet space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className={`font-serif text-2xl font-normal ${titleTone}`}>
            Bill of Quantities (BOQ) Schedule
          </h3>
          <p className={`mt-1 text-sm ${subTone}`}>
            Build editable line items, apply GST / tax percentage, and print or save directly as PDF.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className={`no-print inline-flex items-center gap-2 border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            theme === 'paper'
              ? 'border-[#181A18] bg-[#181A18] text-[#F7F5F0] hover:bg-[#2F3330]'
              : 'border-[#F4F1EA]/30 bg-[#F4F1EA] text-[#0A0F12] hover:bg-white'
          }`}
        >
          <Printer className="h-3.5 w-3.5" />
          Print / Save PDF
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor={`boq-proj-${theme}`} className={labelClass(theme)}>Project Name</label>
          <input id={`boq-proj-${theme}`} value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Enter project name" className={inputClass(theme)} />
        </div>
        <div>
          <label htmlFor={`boq-cli-${theme}`} className={labelClass(theme)}>Client Name</label>
          <input id={`boq-cli-${theme}`} value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Enter client name" className={inputClass(theme)} />
        </div>
        <div>
          <label htmlFor={`boq-loc-${theme}`} className={labelClass(theme)}>Location</label>
          <input id={`boq-loc-${theme}`} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City / Site" className={inputClass(theme)} />
        </div>
      </div>

      <div className={`overflow-x-auto border ${borderTone}`}>
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className={`border-b ${borderTone} ${theme === 'paper' ? 'bg-[#EFECE4]' : 'bg-[#F4F7F8]'}`}>
              <th className={`px-3 py-2.5 text-xs font-medium ${subTone}`}>Work Description</th>
              <th className={`w-24 px-3 py-2.5 text-xs font-medium ${subTone}`}>Qty</th>
              <th className={`w-24 px-3 py-2.5 text-xs font-medium ${subTone}`}>Unit</th>
              <th className={`w-32 px-3 py-2.5 text-xs font-medium ${subTone}`}>Rate (₹)</th>
              <th className={`w-36 px-3 py-2.5 text-right text-xs font-medium ${subTone}`}>Amount</th>
              <th className="no-print w-12 px-2 py-2.5" aria-label="Remove item" />
            </tr>
          </thead>
          <tbody>
            {items.map((row) => {
              const amount =
                Math.max(0, parseFloat(row.quantity) || 0) *
                Math.max(0, parseFloat(row.rate) || 0);
              return (
                <tr key={row.id} className={`border-b last:border-b-0 ${borderTone}`}>
                  <td className="p-2">
                    <input
                      aria-label="Work description"
                      value={row.description}
                      onChange={(e) => updateItem(row.id, 'description', e.target.value)}
                      placeholder="Item description"
                      className={inputClass(theme)}
                    />
                  </td>
                  <td className="p-2">
                    <input
                      aria-label="Quantity"
                      type="number"
                      min={0}
                      step="any"
                      value={row.quantity}
                      onChange={(e) => updateItem(row.id, 'quantity', e.target.value)}
                      className={`${inputClass(theme)} font-mono tabular-nums`}
                    />
                  </td>
                  <td className="p-2">
                    <select
                      aria-label="Measurement unit"
                      value={row.unit}
                      onChange={(e) => updateItem(row.id, 'unit', e.target.value)}
                      className={inputClass(theme)}
                    >
                      {BOQ_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">
                    <input
                      aria-label="Unit rate"
                      type="number"
                      min={0}
                      step="any"
                      value={row.rate}
                      onChange={(e) => updateItem(row.id, 'rate', e.target.value)}
                      className={`${inputClass(theme)} font-mono tabular-nums`}
                    />
                  </td>
                  <td className={`px-3 py-2 text-right font-mono text-sm tabular-nums ${titleTone}`}>
                    {fmtInr(amount)}
                  </td>
                  <td className="no-print p-2 text-center">
                    <button
                      type="button"
                      onClick={() => removeItem(row.id)}
                      disabled={items.length <= 1}
                      aria-label="Remove line item"
                      className={`inline-flex h-9 w-9 items-center justify-center transition-colors disabled:opacity-30 ${
                        theme === 'paper'
                          ? 'text-[#6A6E6B] hover:text-red-700'
                          : 'text-[#8E9BA3] hover:text-red-400'
                      }`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-wrap items-end gap-4">
          <button
            type="button"
            onClick={addItem}
            className={`no-print inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              theme === 'paper'
                ? 'border-[#B9B4A8] bg-white text-[#181A18] hover:border-[#181A18]'
                : 'border-white/20 bg-transparent text-[#18313D] hover:border-[#F4F1EA]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Line Item
          </button>
          <div className="w-32">
            <label htmlFor={`boq-gst-${theme}`} className={labelClass(theme)}>
              GST / Tax (%)
            </label>
            <input
              id={`boq-gst-${theme}`}
              type="number"
              min={0}
              max={100}
              step="any"
              value={gstRate}
              onChange={(e) => setGstRate(e.target.value)}
              className={`${inputClass(theme)} font-mono tabular-nums`}
            />
          </div>
        </div>

        <div className={`min-w-[260px] space-y-1.5 border ${borderTone} p-4 ${theme === 'paper' ? 'bg-white/90' : 'bg-[#F4F7F8]'}`}>
          <div className={`flex justify-between text-xs ${subTone}`}>
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">{fmtInr(totals.subtotal)}</span>
          </div>
          <div className={`flex justify-between text-xs ${subTone}`}>
            <span>GST / Tax ({totals.gst}%)</span>
            <span className="font-mono tabular-nums">{fmtInr(totals.tax)}</span>
          </div>
          <div className={`flex justify-between border-t pt-2 text-sm font-medium ${borderTone} ${titleTone}`}>
            <span>Grand Total</span>
            <span className="font-mono tabular-nums">{fmtInr(totals.grandTotal)}</span>
          </div>
        </div>
      </div>

      <p className={noteClass(theme)}>
        Amounts are estimates based on entered quantities, unit rates, and tax percentage. Verify project measurements, current market rates, and applicable taxes before issuing tender documents.
      </p>
    </div>
  );
}

export function renderCalculatorByKey(key: ToolKey, theme: 'paper' | 'dark' = 'paper') {
  switch (key) {
    case 'concrete':
      return <ConcreteCalculator theme={theme} />;
    case 'steel':
      return <SteelCalculator theme={theme} />;
    case 'brick':
      return <BrickCalculator theme={theme} />;
    case 'boq':
      return <BoqGenerator theme={theme} />;
  }
}
