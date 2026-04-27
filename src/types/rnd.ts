// ═══════════════════════════════════════════════════════════════
// R&D DEPARTMENT — Complete Type Definitions
// COMPOSITES MANUFACTURING — FRP / GFRP / CFRP
// Covers: Projects, Experiments, Internal Store, Pigment Lab,
//         Material Calculator, DC, Indent, Labels, Team,
//         Mold Lifecycle, Layup, Cure Cycles, Mechanical Testing
// ═══════════════════════════════════════════════════════════════

// ──────────────── R&D PROJECTS ────────────────
export type RndProjectStatus = 'Active' | 'In Progress' | 'Review' | 'On Hold' | 'On-Hold' | 'Completed' | 'Cancelled' | 'Planning';
export type RndProjectType = 'Research' | 'Development' | 'Prototype' | 'Improvement' | 'Testing' | 'New Product' | 'Process Optimization';
export type RndPhase = 'Concept' | 'Research' | 'Design' | 'Prototype' | 'Development' | 'Testing' | 'Validation' | 'Production' | 'Deployment';
export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';
export type CompositeType = 'GFRP' | 'CFRP' | 'Hybrid' | 'Sandwich' | 'Chopped Strand' | 'Prepreg' | 'SMC' | 'Hand Layup' | 'RTM' | 'Filament Winding' | 'Pultrusion';

export interface RndProject {
  id: string;
  name: string;
  code: string;             // e.g. RND-2026-001
  projectCode?: string;     // alias
  type: RndProjectType;
  compositeType?: CompositeType;
  lead: string;
  team: string[];
  progress: number;         // 0–100
  status: RndProjectStatus;
  phase: RndPhase;
  priority: Priority;
  startDate?: string;
  endDate?: string;
  deadline: string;          // ISO date
  budget: number;
  spent: number;
  roi: number;
  impact: 'High' | 'Medium' | 'Low';
  description: string;
  milestones: number;
  completedMilestones: number;
  experiments?: string[];    // linked experiment IDs
  tags?: string[];
  targetProduct?: string;    // e.g. "Bus Body Panel", "Water Tank"
  moldReference?: string;    // linked mold number
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

// ──────────────── EXPERIMENTS / TRIALS ────────────────
export type ExperimentStatus = 'Planned' | 'Running' | 'In Progress' | 'Completed' | 'Failed' | 'Passed' | 'Pending' | 'Cancelled';

export interface RndExperiment {
  id: string;
  title?: string;
  name: string;
  experimentCode?: string;
  projectId: string;       // linked R&D project id
  projectCode: string;     // display code e.g. RND-2026-001
  projectName?: string;
  status: ExperimentStatus;
  startDate: string;
  endDate?: string;
  researcher: string;
  hypothesis?: string;
  methodology?: string;
  success: boolean | null;
  priority?: string;
  results?: string | ExperimentResult[];
  notes?: string;
  materials?: { materialId?: string; name: string; qty: number; unit: string; quantity?: number }[];
  attachments?: string[];
  // Composites-specific
  layupSequence?: string;        // e.g. "[0/90/±45]s"
  resinSystem?: string;          // e.g. "Polyester", "Vinyl Ester", "Epoxy"
  fiberType?: string;            // e.g. "E-Glass CSM 300", "Carbon UD 200"
  cureTemp?: number;             // °C
  cureTime?: number;             // hours
  fiberVolumeFraction?: number;  // %
  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ExperimentResult {
  parameter: string;        // e.g. "Tensile Strength", "Flexural Modulus"
  value: number;
  unit: string;             // e.g. "MPa", "GPa"
  target?: number;
  passed: boolean;
}

// ──────────────── R&D TEAM MEMBERS ────────────────
export type TeamStatus = 'Available' | 'Busy' | 'Leave' | 'Training';

export interface RndTeamMember {
  id: string;
  name: string;
  role: string;             // e.g. Asst. Manager, Engineer
  specialization: string;
  projects: number;
  status: TeamStatus;
  efficiency: number;       // 0–100
  email?: string;
  phone?: string;
  joinedDate?: string;
  createdAt: string;
}

// ──────────────── INTERNAL STORE ────────────────
export type StoreCategory = 'Raw Material' | 'Consumable' | 'Chemical' | 'Tool' | 'Safety' | 'Safety Equipment' | 'Pigment' | 'Resin' | 'Fiber' | 'Gelcoat' | 'Hardener' | 'Core Material' | 'Release Agent' | 'Adhesive' | 'Filler' | 'Reinforcement' | 'Catalyst' | 'Accelerator' | 'Other';
export type StoreUnit = 'Kg' | 'Liters' | 'Pieces' | 'Meters' | 'Rolls' | 'Boxes' | 'Pairs' | 'Sets' | 'Grams' | 'ML' | 'Sq.m' | 'Sq.ft';
export type TransactionType = 'IN' | 'OUT' | 'RETURN' | 'ADJUSTMENT';

export interface RndStoreMaterial {
  id: string;
  code: string;             // e.g. RND-MAT-001
  name: string;
  category: StoreCategory;
  unit: StoreUnit;
  currentStock: number;
  minStock: number;
  maxStock: number;
  openingStock?: number;
  location: string;          // shelf/rack location
  supplier?: string;
  unitPrice: number;
  batchNumber?: string;
  expiryDate?: string;        // critical for resins/hardeners
  shelfLife?: number;          // days
  storageTemp?: string;        // e.g. "15-25°C"
  msdsAvailable?: boolean;     // Material Safety Data Sheet
  lastUpdated: string;
  createdAt: string;
}

export interface RndStoreTransaction {
  id: string;
  materialId: string;
  materialName: string;
  materialCode: string;
  type: TransactionType;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;           // e.g. "For experiment E-003", "Pigment batch PB-012"
  projectCode?: string;
  issuedTo?: string;        // team member name
  issuedBy: string;         // who recorded this
  date: string;
  createdAt: string;
}

// ──────────────── PIGMENT MIXING LAB ────────────────
export type PigmentBatchStatus = 'Mixing' | 'Curing' | 'Ready' | 'Used' | 'Expired' | 'Failed';

export interface PigmentRecipe {
  id: string;
  name: string;             // e.g. "RAL 9010 Pure White"
  code: string;             // e.g. PIG-RCP-001
  colorCode: string;        // hex or RAL code
  ralCode?: string;          // RAL standard code  
  ingredients: PigmentIngredient[];
  totalWeight: number;       // total grams for the recipe
  viscosityTarget?: number;  // cP (centipoise)
  cureTimeMinutes?: number;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PigmentIngredient {
  name: string;              // e.g. "Titanium Dioxide", "Cobalt Blue"
  code?: string;
  quantity: number;          // grams
  unit: string;
  percentage: number;        // percentage of total
}

export interface PigmentBatch {
  id: string;
  recipeId: string;
  recipeName: string;
  batchNumber: string;       // e.g. PB-2026-001
  quantity: number;           // total grams produced
  status: PigmentBatchStatus;
  mixedBy: string;
  mixedDate: string;
  expiryDate?: string;
  projectCode?: string;       // if mixed for a specific project
  colorMatch: boolean | null; // QC check
  viscosity?: number;
  deltaE?: number;            // Color difference (< 1.0 = imperceptible)
  notes?: string;
  createdAt: string;
}

// ──────────────── MATERIAL LABELS ────────────────
export type LabelStatus = 'Active' | 'Used' | 'Expired' | 'Cancelled';

export interface MaterialLabel {
  id: string;
  labelCode: string;        // unique barcode/QR code value e.g. RND-LBL-2026-0001
  materialId: string;
  materialName: string;
  materialCode: string;
  batchNumber?: string;
  quantity: number;
  unit: string;
  printedDate: string;
  expiryDate?: string;
  status: LabelStatus;
  printedBy: string;
  scannedHistory: LabelScan[];
  createdAt: string;
}

export interface LabelScan {
  scannedAt: string;
  scannedBy: string;
  action: 'Issue' | 'Return' | 'Transfer' | 'Inspection' | 'Disposal';
  location?: string;
  notes?: string;
}

// ──────────────── PER-SQM MATERIAL CALCULATOR ────────────────
export interface MaterialNorm {
  material: string;
  code: string;
  consumption: number;      // kg per sqm
  unit: string;
  category: string;
  wastagePercent: number;    // e.g. 5% wastage
}

export interface SqmCalculation {
  id: string;
  projectCode?: string;
  projectName?: string;
  area: number;              // total sqm
  layers: number;            // number of fiber layers
  surfaceType: 'Flat' | 'Curved' | 'Complex';
  materials: CalculatedMaterial[];
  totalCost: number;
  manpowerRequired: number;
  estimatedHours: number;
  calculatedBy: string;
  calculatedAt: string;
  notes?: string;
  createdAt: string;
}

export interface CalculatedMaterial {
  material: string;
  code: string;
  baseQty: number;           // without wastage
  wastageQty: number;
  totalQty: number;          // base + wastage
  unit: string;
  unitPrice: number;
  totalCost: number;
  inStock: number;
  shortfall: number;          // totalQty - inStock if negative
}

// ──────────────── INDENT REQUEST ────────────────
export type IndentStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Partially Fulfilled' | 'Fulfilled' | 'Cancelled';

export interface IndentRequest {
  id: string;
  indentNumber: string;     // e.g. RND-IND-2026-001
  requestedBy: string;
  department: string;        // always 'R&D'
  projectCode?: string;
  projectName?: string;
  items: IndentItem[];
  totalEstimatedCost: number;
  priority: Priority;
  requiredDate: string;
  status: IndentStatus;
  approvedBy?: string;
  approvedDate?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IndentItem {
  materialName: string;
  materialCode?: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  purpose: string;           // e.g. "For pigment batch PB-012"
  urgency: 'Normal' | 'Urgent';
}

// ──────────────── DELIVERY CHALLAN (DC) ────────────────
export type DCStatus = 'Draft' | 'Generated' | 'Dispatched' | 'Delivered' | 'Cancelled';

export interface DeliveryChallan {
  id: string;
  dcNumber: string;          // e.g. RND-DC-2026-001
  date: string;
  from: string;              // e.g. "R&D Internal Store"
  to: string;                // e.g. "Production Floor", "Lamination Dept"
  items: DCItem[];
  totalItems: number;
  totalWeight: number;
  transportMode: string;
  vehicleNumber?: string;
  status: DCStatus;
  preparedBy: string;
  receivedBy?: string;
  receivedDate?: string;
  remarks?: string;
  createdAt: string;
}

export interface DCItem {
  materialName: string;
  materialCode: string;
  batchNumber?: string;
  quantity: number;
  unit: string;
  weight: number;
  remarks?: string;
}

// ──────────────── COLLECTIONS CONSTANTS ────────────────
export const RND_COLLECTIONS = {
  PROJECTS: 'rnd_projects',
  EXPERIMENTS: 'rnd_experiments',
  TEAM: 'rnd_team',
  STORE_MATERIALS: 'rnd_store_materials',
  STORE_TRANSACTIONS: 'rnd_store_transactions',
  PIGMENT_RECIPES: 'rnd_pigment_recipes',
  PIGMENT_BATCHES: 'rnd_pigment_batches',
  LABELS: 'rnd_labels',
  SQM_CALCULATIONS: 'rnd_sqm_calculations',
  INDENT_REQUESTS: 'rnd_indent_requests',
  DELIVERY_CHALLANS: 'rnd_delivery_challans',
  DAILY_LOGS: 'rnd_daily_logs',
  MECHANICAL_TESTS: 'rnd_mechanical_tests',
  MOLD_RECORDS: 'rnd_mold_records',
  CURE_CYCLES: 'rnd_cure_cycles',
} as const;

// ──────────────── MECHANICAL TESTING ────────────────
export type TestType = 'Tensile' | 'Flexural' | 'Impact' | 'Hardness' | 'Water Absorption' | 'Heat Deflection' | 'Density' | 'Void Content' | 'Fiber Content';
export type TestStandard = 'ASTM D638' | 'ASTM D790' | 'ASTM D256' | 'ASTM D2240' | 'ASTM D570' | 'ASTM D648' | 'ASTM D792' | 'ASTM D2734' | 'ASTM D2584' | 'ISO 527' | 'ISO 178' | 'ISO 179';

export interface MechanicalTest {
  id: string;
  experimentId: string;
  projectCode?: string;
  testType: TestType;
  standard: TestStandard;
  specimenId: string;
  specimenDimensions?: string;
  value: number;
  unit: string;
  target?: number;
  passed: boolean;
  testedBy: string;
  testedDate: string;
  ambientTemp?: number;
  ambientHumidity?: number;
  notes?: string;
  createdAt: string;
}

// ──────────────── MOLD TRACKING ────────────────
export type MoldStatus = 'Active' | 'Under Repair' | 'Retired' | 'In Storage' | 'Under Modification';
export type MoldMaterial = 'FRP' | 'Steel' | 'Aluminium' | 'Epoxy Tooling' | 'Wood Pattern' | 'Silicone';

export interface MoldRecord {
  id: string;
  moldCode: string;
  name: string;
  material: MoldMaterial;
  partName: string;
  dimensions?: string;
  weight?: number;
  cycleCount: number;
  maxCycles: number;
  status: MoldStatus;
  location: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  surfaceCondition?: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  createdAt: string;
  updatedAt?: string;
}

// ──────────────── CURE CYCLE ────────────────
export interface CureCycle {
  id: string;
  experimentId?: string;
  projectCode?: string;
  partName: string;
  resinSystem: string;
  gelTime: number;              // minutes
  demoldTime: number;           // minutes
  postCureTemp?: number;        // °C
  postCureTime?: number;        // hours
  ambientTemp: number;          // °C
  ambientHumidity: number;      // %
  hardenerPercent: number;
  acceleratorPercent?: number;
  exothermPeak?: number;        // °C
  barcolHardness?: number;
  notes?: string;
  recordedBy: string;
  recordedDate: string;
  createdAt: string;
}

// ──────────────── DEFAULT MATERIAL NORMS ────────────────
// Per-sqm consumption standards for composite manufacturing
export const MATERIAL_NORMS: MaterialNorm[] = [
  { material: 'Polyester Resin (GP)', code: 'RND-NRM-001', consumption: 1.5, unit: 'Kg', category: 'Resin', wastagePercent: 8 },
  { material: 'Gelcoat (Isophthalic)', code: 'RND-NRM-002', consumption: 0.6, unit: 'Kg', category: 'Gelcoat', wastagePercent: 10 },
  { material: 'CSM 300 gsm', code: 'RND-NRM-003', consumption: 0.3, unit: 'Kg', category: 'Fiber', wastagePercent: 12 },
  { material: 'CSM 450 gsm', code: 'RND-NRM-004', consumption: 0.45, unit: 'Kg', category: 'Fiber', wastagePercent: 12 },
  { material: 'WR 600 gsm (Woven Roving)', code: 'RND-NRM-005', consumption: 0.6, unit: 'Kg', category: 'Fiber', wastagePercent: 10 },
  { material: 'WR 800 gsm', code: 'RND-NRM-006', consumption: 0.8, unit: 'Kg', category: 'Fiber', wastagePercent: 10 },
  { material: 'MEKP Hardener', code: 'RND-NRM-007', consumption: 0.015, unit: 'Kg', category: 'Hardener', wastagePercent: 5 },
  { material: 'Cobalt Accelerator (6%)', code: 'RND-NRM-008', consumption: 0.008, unit: 'Kg', category: 'Accelerator', wastagePercent: 5 },
  { material: 'PVA Release Agent', code: 'RND-NRM-009', consumption: 0.05, unit: 'Liters', category: 'Release Agent', wastagePercent: 15 },
  { material: 'Mirror Glaze Wax', code: 'RND-NRM-010', consumption: 0.03, unit: 'Kg', category: 'Release Agent', wastagePercent: 10 },
  { material: 'Acetone (Cleaning)', code: 'RND-NRM-011', consumption: 0.1, unit: 'Liters', category: 'Chemical', wastagePercent: 20 },
  { material: 'Putty / Filler (CaCO₃)', code: 'RND-NRM-012', consumption: 0.15, unit: 'Kg', category: 'Filler', wastagePercent: 15 },
  { material: 'Pigment Paste', code: 'RND-NRM-013', consumption: 0.045, unit: 'Kg', category: 'Pigment', wastagePercent: 8 },
  { material: 'Styrene Monomer', code: 'RND-NRM-014', consumption: 0.02, unit: 'Liters', category: 'Chemical', wastagePercent: 5 },
];

// ASTM standard limits for common FRP properties
export const MECHANICAL_TARGETS: { type: TestType; unit: string; minValue: number; maxValue: number; standard: TestStandard }[] = [
  { type: 'Tensile', unit: 'MPa', minValue: 60, maxValue: 200, standard: 'ASTM D638' },
  { type: 'Flexural', unit: 'MPa', minValue: 100, maxValue: 350, standard: 'ASTM D790' },
  { type: 'Impact', unit: 'kJ/m²', minValue: 40, maxValue: 120, standard: 'ASTM D256' },
  { type: 'Hardness', unit: 'Barcol', minValue: 35, maxValue: 55, standard: 'ASTM D2240' },
  { type: 'Water Absorption', unit: '%', minValue: 0, maxValue: 1.5, standard: 'ASTM D570' },
  { type: 'Density', unit: 'g/cm³', minValue: 1.4, maxValue: 2.0, standard: 'ASTM D792' },
  { type: 'Void Content', unit: '%', minValue: 0, maxValue: 3, standard: 'ASTM D2734' },
  { type: 'Fiber Content', unit: '%', minValue: 25, maxValue: 65, standard: 'ASTM D2584' },
];

// Manpower norm: 1 person per 5 sqm per day for hand layup
export const MANPOWER_NORM = { sqmPerPerson: 5, hoursPerDay: 8 };

// Standard resin-to-glass ratios by process
export const RESIN_GLASS_RATIOS: { process: string; resinPercent: number; glassPercent: number }[] = [
  { process: 'Hand Layup', resinPercent: 65, glassPercent: 35 },
  { process: 'Spray-Up', resinPercent: 70, glassPercent: 30 },
  { process: 'RTM', resinPercent: 45, glassPercent: 55 },
  { process: 'Filament Winding', resinPercent: 40, glassPercent: 60 },
  { process: 'Pultrusion', resinPercent: 35, glassPercent: 65 },
  { process: 'Compression Moulding (SMC)', resinPercent: 50, glassPercent: 50 },
  { process: 'Vacuum Infusion', resinPercent: 45, glassPercent: 55 },
];
