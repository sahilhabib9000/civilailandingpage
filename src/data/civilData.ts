export type ToolKey = 'concrete' | 'steel' | 'brick' | 'boq';

export interface TowerZone {
  id: string;
  levelCode: string;
  title: string;
  subtitle: string;
  floorRange: string;
  summary: string;
  color: string;
  fill: string;
  stroke: string;
  /** SVG coordinates inside 1000x562.5 elevation plate */
  rect: { x: number; y: number; width: number; height: number };
  primaryTool?: ToolKey;
  metrics: { label: string; value: string }[];
  modules: string[];
}

export interface FloorplanBay {
  id: string;
  code: string;
  title: string;
  category: string;
  areaLabel: string;
  description: string;
  color: string;
  fill: string;
  stroke: string;
  /** SVG coordinates inside 1000x562.5 blueprint plate */
  rect: { x: number; y: number; width: number; height: number };
  toolKey?: ToolKey;
  specs: { label: string; value: string }[];
  deliverables: string[];
}

export interface ProcessStep {
  index: string;
  title: string;
  description: string;
}

export interface PremiumWorkflow {
  index: string;
  title: string;
  category: string;
  description: string;
  status?: string;
  toolKey?: ToolKey;
  outputs: string[];
}

export interface PlanTier {
  id: string;
  index: string;
  name: string;
  audience: string;
  price: string;
  period: string;
  description: string;
  featured?: boolean;
  ctaLabel: string;
  highlights: string[];
}

export const ASSETS = {
  heroClouds: '/src/assets/images/civil_hero_clouds_1797861078102.jpg',
  aerialMasterplan: 'https://images.unsplash.com/photo-1748956628042-b73331e0b479?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=3000',
  towerElevation: '/src/assets/images/civil_tower_elevation_1797861080382.jpg',
  floorplanBackdrop: '/src/assets/images/civil_floorplan_backdrop_1797861079661.jpg',
} as const;

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: '01',
    title: 'Understand',
    description:
      'Clarify project scope, site conditions, drawings, and structural engineering goals before estimates begin.',
  },
  {
    index: '02',
    title: 'Design',
    description:
      'Develop quantities, reinforcement weights, and mix proportions inside connected engineering calculators.',
  },
  {
    index: '03',
    title: 'Build',
    description:
      'Coordinate BOQ schedules, masonry deductions, material control, and site-ready documentation.',
  },
  {
    index: '04',
    title: 'Handover',
    description:
      'Assemble structured project reports, printable estimates, and verified deliverables in one record.',
  },
];

export const TOWER_ZONES: TowerZone[] = [
  {
    id: 'crown-analysis',
    levelCode: 'LEVEL 10 – 12',
    title: 'Structural & Planning Crown',
    subtitle: 'Beam response, load paths & reporting',
    floorRange: 'Floors 10–12',
    summary:
      'Explore structural response workflows, design validation sheets, and structured project reports built for civil engineers and consultants.',
    color: '#38BDF8',
    fill: 'rgba(56, 189, 248, 0.24)',
    stroke: 'rgba(125, 211, 252, 0.92)',
    rect: { x: 274, y: 54, width: 452, height: 96 },
    metrics: [
      { label: 'Focus', value: 'Analysis & Reports' },
      { label: 'Standard', value: 'IS 456 / IS 10262' },
    ],
    modules: ['Structural Analysis', 'Project Report Generator', 'AI Engineering Guidance'],
  },
  {
    id: 'mid-boq',
    levelCode: 'LEVEL 07 – 09',
    title: 'Quantities & BOQ Deck',
    subtitle: 'Item-wise BOQ, takeoff & cost control',
    floorRange: 'Floors 07–09',
    summary:
      'Measure quantities from drawings, assemble structured Bill of Quantities schedules, and manage project taxes and item rates with printable output.',
    color: '#2DD4BF',
    fill: 'rgba(45, 212, 191, 0.24)',
    stroke: 'rgba(94, 234, 212, 0.92)',
    rect: { x: 274, y: 152, width: 452, height: 96 },
    primaryTool: 'boq',
    metrics: [
      { label: 'Output', value: 'Printable BOQ / PDF' },
      { label: 'Units', value: 'm³ · m² · kg · tonne' },
    ],
    modules: ['BOQ Generator', 'Drawing / PDF Takeoff', 'Advanced Cost Estimation'],
  },
  {
    id: 'core-structure',
    levelCode: 'LEVEL 04 – 06',
    title: 'Concrete & Steel Core',
    subtitle: 'Reinforcement weight & nominal mix',
    floorRange: 'Floors 04–06',
    summary:
      'Calculate wet and dry concrete volumes, cement bag estimates, sand and aggregate ratios, and theoretical reinforcement bar mass across diameters.',
    color: '#34D399',
    fill: 'rgba(52, 211, 153, 0.24)',
    stroke: 'rgba(110, 231, 183, 0.92)',
    rect: { x: 274, y: 250, width: 452, height: 96 },
    primaryTool: 'concrete',
    metrics: [
      { label: 'Mix Ratios', value: '1:2:4 · 1:1.5:3 · 1:3:6' },
      { label: 'Rebar', value: '8 mm – 32 mm' },
    ],
    modules: ['Concrete Calculator', 'Steel Weight Calculator', 'Advanced Mix Design'],
  },
  {
    id: 'envelope-masonry',
    levelCode: 'LEVEL 01 – 03',
    title: 'Masonry & Envelope',
    subtitle: 'Brickwork counts & opening deductions',
    floorRange: 'Floors 01–03',
    summary:
      'Estimate bricks and mortar requirements after deducting rectangular door and window openings, factoring joint thickness and wastage allowance.',
    color: '#FBBF24',
    fill: 'rgba(251, 191, 36, 0.22)',
    stroke: 'rgba(252, 211, 77, 0.92)',
    rect: { x: 274, y: 348, width: 452, height: 96 },
    primaryTool: 'brick',
    metrics: [
      { label: 'Brick Size', value: '190 × 90 × 90 mm' },
      { label: 'Joint', value: '0 – 30 mm' },
    ],
    modules: ['Brick Calculator', 'Opening Deductions', 'Mortar Volume'],
  },
  {
    id: 'ground-podium',
    levelCode: 'PODIUM 00',
    title: 'Delivery & Team Podium',
    subtitle: 'Schedules, progress & shared workspace',
    floorRange: 'Ground Podium',
    summary:
      'Coordinate active tasks, schedules, and multi-seat project workspaces connecting field engineering with office estimating.',
    color: '#94A3B8',
    fill: 'rgba(148, 163, 184, 0.22)',
    stroke: 'rgba(226, 232, 240, 0.88)',
    rect: { x: 118, y: 446, width: 764, height: 66 },
    primaryTool: 'boq',
    metrics: [
      { label: 'Seats', value: 'Up to 5 (Team Plan)' },
      { label: 'Workflow', value: 'Schedule & Track' },
    ],
    modules: ['Project Management', 'Team Shared Projects', 'Account Workspace'],
  },
];

export const FLOORPLAN_BAYS: FloorplanBay[] = [
  {
    id: 'bay-concrete',
    code: 'BAY A1',
    title: 'Concrete Volume & Mix',
    category: 'Open-Access Calculator',
    areaLabel: 'Slab & Foundation Zone',
    description:
      'Nominal-mix concrete estimation for slabs, beams, and footings. Switch seamlessly between metres and feet with adjustable dry volume factor.',
    color: '#34D399',
    fill: 'rgba(52, 211, 153, 0.22)',
    stroke: 'rgba(110, 231, 183, 0.9)',
    rect: { x: 122, y: 92, width: 222, height: 132 },
    toolKey: 'concrete',
    specs: [
      { label: 'Supported Mixes', value: '1:2:4, 1:1.5:3, 1:3:6' },
      { label: 'Default Dry Factor', value: '1.54' },
      { label: 'Units', value: 'Metres / Feet' },
      { label: 'Bag Basis', value: '50 kg (0.0347 m³)' },
    ],
    deliverables: ['Wet & dry volume', 'Cement bags & weight', 'Sand & aggregate quantities'],
  },
  {
    id: 'bay-structural',
    code: 'BAY B1',
    title: 'Structural Analysis',
    category: 'Premium Workflow',
    areaLabel: 'Core Load Path Zone',
    description:
      'Explore beam bending, shear response, and IS 10262 trial-mix validation records tied directly to structural documentation.',
    color: '#38BDF8',
    fill: 'rgba(56, 189, 248, 0.22)',
    stroke: 'rgba(125, 211, 252, 0.9)',
    rect: { x: 348, y: 80, width: 304, height: 130 },
    specs: [
      { label: 'Scope', value: 'Beam & Frame Checks' },
      { label: 'Mix Reference', value: 'IS 10262 Records' },
      { label: 'Access', value: 'Premium Workspace' },
      { label: 'Deliverable', value: 'Structured Calculation Sheet' },
    ],
    deliverables: ['Structural response preview', 'Trial mix log sheet', 'Engineer verification notes'],
  },
  {
    id: 'bay-steel',
    code: 'BAY C1',
    title: 'Steel Bar Weight',
    category: 'Open-Access Calculator',
    areaLabel: 'Reinforcement Cage Zone',
    description:
      'Compute theoretical reinforcement steel mass using standard unit-weight formula (D² / 162 kg/m) across bar diameters and lengths.',
    color: '#60A5FA',
    fill: 'rgba(96, 165, 250, 0.22)',
    stroke: 'rgba(147, 197, 253, 0.9)',
    rect: { x: 656, y: 92, width: 222, height: 132 },
    toolKey: 'steel',
    specs: [
      { label: 'Formula', value: 'D² / 162 × L × N' },
      { label: 'Diameters', value: '8 – 32 mm' },
      { label: 'Units', value: 'Metres / Feet' },
      { label: 'Output', value: 'kg & Metric Tonnes' },
    ],
    deliverables: ['Weight per metre', 'Single bar mass', 'Total reinforcement tonnage'],
  },
  {
    id: 'bay-brick',
    code: 'BAY A2',
    title: 'Brick & Mortar Wall',
    category: 'Open-Access Calculator',
    areaLabel: 'West Masonry Wing',
    description:
      'Calculate net masonry volume, brick count with wastage, and mortar materials after deducting rectangular door and window openings.',
    color: '#FBBF24',
    fill: 'rgba(251, 191, 36, 0.20)',
    stroke: 'rgba(252, 211, 77, 0.9)',
    rect: { x: 118, y: 228, width: 248, height: 120 },
    toolKey: 'brick',
    specs: [
      { label: 'Standard Brick', value: '190 × 90 × 90 mm' },
      { label: 'Mortar Joint', value: '10 mm (0–30 mm)' },
      { label: 'Wastage Default', value: '5% (0–30%)' },
      { label: 'Deductions', value: 'Doors & Windows' },
    ],
    deliverables: ['Net wall volume', 'Bricks incl. wastage', 'Cement & sand for mortar'],
  },
  {
    id: 'bay-takeoff',
    code: 'BAY C2',
    title: 'Drawing / PDF Takeoff',
    category: 'Premium Workflow',
    areaLabel: 'East Estimating Wing',
    description:
      'Translate architectural and structural PDF sheets into structured quantity takeoffs and organized cost breakdowns.',
    color: '#2DD4BF',
    fill: 'rgba(45, 212, 191, 0.22)',
    stroke: 'rgba(94, 234, 212, 0.9)',
    rect: { x: 634, y: 228, width: 248, height: 120 },
    specs: [
      { label: 'Input Format', value: 'PDF Drawings & Plans' },
      { label: 'Output', value: 'Item-wise Schedules' },
      { label: 'Access', value: 'Premium Workspace' },
      { label: 'Coordination', value: 'Links to BOQ' },
    ],
    deliverables: ['Marked-up quantity notes', 'Cost estimate breakdown', 'Report-ready summary'],
  },
  {
    id: 'bay-boq',
    code: 'PODIUM S1',
    title: 'Bill of Quantities (BOQ)',
    category: 'Open-Access & Premium',
    areaLabel: 'South Commercial Podium',
    description:
      'Build editable item-wise quantity schedules with unit rates, live GST / tax calculation, project headers, and clean print-to-PDF export.',
    color: '#818CF8',
    fill: 'rgba(129, 140, 248, 0.22)',
    stroke: 'rgba(165, 180, 252, 0.9)',
    rect: { x: 122, y: 354, width: 756, height: 112 },
    toolKey: 'boq',
    specs: [
      { label: 'Units Supported', value: 'm³, m², m, kg, tonne, Nos, LS' },
      { label: 'Tax Handling', value: 'GST / Custom %' },
      { label: 'Currency', value: 'INR (₹)' },
      { label: 'Export', value: 'Print / Save PDF' },
    ],
    deliverables: ['Project & client cover details', 'Dynamic line-item schedule', 'Tax-adjusted grand total'],
  },
];

export const PREMIUM_WORKFLOWS: PremiumWorkflow[] = [
  {
    index: '01',
    title: 'BOQ Generator',
    category: 'Cost & Quantities',
    description: 'Build item-wise quantities, unit rates, tax schedules, and printable client estimates.',
    toolKey: 'boq',
    outputs: ['Editable rate schedule', 'GST summary', 'Print / Save PDF'],
  },
  {
    index: '02',
    title: 'Project Report Generator',
    category: 'Documentation',
    description: 'Turn site inputs, scopes, and estimate totals into structured civil engineering reports.',
    outputs: ['Executive summary', 'Methodology notes', 'Formatted sections'],
  },
  {
    index: '03',
    title: 'Advanced Mix Design',
    category: 'Concrete Lab',
    description: 'IS 10262 concrete mix proportioning workflow with trial batches and validation records.',
    toolKey: 'concrete',
    outputs: ['Grade targeting', 'Batch corrections', 'Trial record sheet'],
  },
  {
    index: '04',
    title: 'Drawing / PDF Takeoff',
    category: 'Measurement',
    description: 'Structured drawing-based quantity measurement feeding directly into cost schedules.',
    outputs: ['Dimension schedules', 'Layer breakdowns', 'BOQ-ready totals'],
  },
  {
    index: '05',
    title: 'Advanced Cost Estimation',
    category: 'Budget Control',
    description: 'Organise material, labour, and overhead breakdowns across active project phases.',
    toolKey: 'boq',
    outputs: ['Phase cost rollups', 'Variance tracking', 'Rate comparison'],
  },
  {
    index: '06',
    title: 'Structural Analysis',
    category: 'Engineering',
    description: 'Explore beam response, reinforcement demand, and load-path reference workflows.',
    toolKey: 'steel',
    outputs: ['Beam checks', 'Bar weight summary', 'Design documentation'],
  },
  {
    index: '07',
    title: 'Project Management',
    category: 'Delivery',
    description: 'Track tasks, milestones, site schedules, and execution progress in one timeline.',
    outputs: ['Milestone tracker', 'Task ownership', 'Progress notes'],
  },
  {
    index: '08',
    title: 'Team Shared Projects',
    category: 'Collaboration',
    status: 'Coming soon',
    description: 'Shared project workspace and pooled team quotas for growing engineering offices.',
    outputs: ['Up to 5 seats', 'Shared records', 'Centralised oversight'],
  },
];

export const PLAN_TIERS: PlanTier[] = [
  {
    id: 'individual',
    index: '01',
    name: 'Individual',
    audience: 'For individual engineers',
    price: '₹599',
    period: '/ month',
    description: 'Advanced tools and connected workflows for independent engineering work.',
    ctaLabel: 'Select Individual',
    highlights: [
      'Full access to Concrete, Steel, Brick & BOQ tools',
      'Structured Project Report Generator',
      'IS 10262 Mix Design reference records',
      'Single engineer seat',
    ],
  },
  {
    id: 'professional',
    index: '02',
    name: 'Professional',
    audience: 'For growing practices',
    price: '₹1,299',
    period: '/ month',
    description: 'Expanded monthly capacity for active consultants, estimators, and ongoing projects.',
    featured: true,
    ctaLabel: 'Select Professional',
    highlights: [
      'Everything in Individual',
      'Higher monthly BOQ & takeoff capacity',
      'Advanced Cost Estimation breakdowns',
      'Structural Analysis workflow access',
    ],
  },
  {
    id: 'team',
    index: '03',
    name: 'Engineering Team',
    audience: 'For engineering teams',
    price: '₹2,999',
    period: '/ month',
    description: 'Team plan with up to five seats and expanded capacity across active project delivery.',
    ctaLabel: 'Select Team Plan',
    highlights: [
      'Up to 5 engineering seats',
      'Expanded monthly workflow capacity',
      'Project Management tracking tools',
      'Priority onboarding support',
    ],
  },
];
