import { useEffect, useState } from 'react';
import BuildingDetailsDrawer, {
  DEFAULT_BUILDING_META,
  type BuildingMeta,
} from './components/BuildingDetailsDrawer';
import ContactFooter from './components/ContactFooter';
import HeroJourney from './components/HeroJourney';
import LiveBuilding3D from './components/LiveBuilding3D';
import Navbar from './components/Navbar';
import TowerExplorer from './components/TowerExplorer';
import WorkflowsAndPlans from './components/WorkflowsAndPlans';
import {
  FLOORPLAN_BAYS,
  TOWER_ZONES,
  type FloorplanBay,
  type ToolKey,
  type TowerZone,
} from './data/civilData';

const STORAGE_KEY = 'civil_ai_building_details_v1';

interface PersistedBuildingState {
  meta: BuildingMeta;
  zones: TowerZone[];
  bays: FloorplanBay[];
}

function loadBuildingState(): PersistedBuildingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        meta: DEFAULT_BUILDING_META,
        zones: TOWER_ZONES,
        bays: FLOORPLAN_BAYS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedBuildingState>;
    return {
      meta: parsed.meta ?? DEFAULT_BUILDING_META,
      zones:
        Array.isArray(parsed.zones) && parsed.zones.length === TOWER_ZONES.length
          ? parsed.zones
          : TOWER_ZONES,
      bays:
        Array.isArray(parsed.bays) && parsed.bays.length === FLOORPLAN_BAYS.length
          ? parsed.bays
          : FLOORPLAN_BAYS,
    };
  } catch {
    return {
      meta: DEFAULT_BUILDING_META,
      zones: TOWER_ZONES,
      bays: FLOORPLAN_BAYS,
    };
  }
}

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolKey>('concrete');
  const [prefillTopic, setPrefillTopic] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);

  const [buildingState, setBuildingState] =
    useState<PersistedBuildingState>(loadBuildingState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(buildingState));
    } catch {
      // ignore storage quota errors
    }
  }, [buildingState]);

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectToolInDeck = (tool: ToolKey) => {
    setActiveTool(tool);
    scrollToId('calculators');
  };

  const handleInquireTopic = (topic: string) => {
    setPrefillTopic(topic);
    scrollToId('contact');
  };

  const handleResetBuilding = () => {
    setBuildingState({
      meta: DEFAULT_BUILDING_META,
      zones: TOWER_ZONES,
      bays: FLOORPLAN_BAYS,
    });
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#EAF2F5] text-[#18313D]">
      <Navbar onOpenTools={() => scrollToId('calculators')} />

      <main>
        <HeroJourney onExploreTower={() => scrollToId('live-building')} />

        <LiveBuilding3D
          buildingMeta={buildingState.meta}
          onJumpToExplorer={() => scrollToId('explorer')}
        />

        <TowerExplorer
          buildingMeta={buildingState.meta}
          towerZones={buildingState.zones}
          floorplanBays={buildingState.bays}
          onOpenEditor={() => setEditorOpen(true)}
          onSelectToolInDeck={handleSelectToolInDeck}
          onInquireAbout={handleInquireTopic}
        />

        <WorkflowsAndPlans
          activeTool={activeTool}
          onChangeTool={setActiveTool}
          onSelectPlan={() => window.location.assign('https://civil-ai.pages.dev/premium-workspace.html')}
          onInquireWorkflow={handleInquireTopic}
        />

        <ContactFooter prefillTopic={prefillTopic} />
      </main>

      <BuildingDetailsDrawer
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        buildingMeta={buildingState.meta}
        towerZones={buildingState.zones}
        floorplanBays={buildingState.bays}
        onChangeMeta={(meta) => setBuildingState((prev) => ({ ...prev, meta }))}
        onChangeZones={(zones) => setBuildingState((prev) => ({ ...prev, zones }))}
        onChangeBays={(bays) => setBuildingState((prev) => ({ ...prev, bays }))}
        onResetAll={handleResetBuilding}
      />
    </div>
  );
}
