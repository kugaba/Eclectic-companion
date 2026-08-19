/**
 * Eclectic Companion Pro - Enterprise Construction Management SaaS
 * Consolidated TypeScript Type Definitions
 */

export type UserRole =
  | 'ADMIN'
  | 'MANAGER'
  | 'STAFF'
  | 'FINANCE'
  | 'ARTISAN'
  | 'VENDOR'
  | 'ARCHITECT'
  | 'ENGINEER'
  | 'QS';

export type NavigationTab =
  | 'OVERVIEW'
  | 'POW'
  | 'BOQ'
  | 'GEOBIM'
  | 'TASKS'
  | 'FINANCE'
  | 'INVENTORY'
  | 'COMMUNICATIONS'
  | 'SIDAP'
  | 'MARKETPLACE'
  | 'DEFECTS'
  | 'SITELOG'
  | 'DOCUMENTS'
  | 'CATALOG'
  | 'CONTACTS'
  | 'TEAM';

export interface ProjectContact {
  id: string;
  projectId: string;
  name: string;
  role: string;
  category: 'CORE_TEAM' | 'CONSULTANT' | 'SUB_CONTRACTOR' | 'ARTISAN' | 'SUPPLIER' | 'CLIENT' | 'EMERGENCY';
  trade?: string;
  company?: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  isEmergencyContact?: boolean;
  isKeyStakeholder?: boolean;
  notes?: string;
  siteLocation?: string;
  avatar?: string;
  addedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  phone?: string;
  companyId: string;
  companyName?: string;
  trade?: string; // For artisans (e.g. Masonry, Electrical, Plumbing, Carpentry)
  professionalTitle?: string; // e.g. "FNSE Registered Civil Engr", "QSRBN Quantity Surveyor"
}

// -------------------------------------------------------------
// Project Membership & Granular Access Control
// -------------------------------------------------------------
export type ProjectMemberRole =
  | 'CREATOR'
  | 'ADMIN'
  | 'PROJECT_MANAGER'
  | 'SITE_ENGINEER'
  | 'QUANTITY_SURVEYOR'
  | 'ARCHITECT'
  | 'STRUCTURAL_ENGINEER'
  | 'MEP_ENGINEER'
  | 'SUB_CONTRACTOR'
  | 'ARTISAN_LEAD'
  | 'CLIENT_REP'
  | 'AUDITOR';

export interface ProjectPermissions {
  isAdmin: boolean; // Full admin authority over project settings & members
  canViewFinance: boolean; // Can view financial receipts, budget, cash flow, sensitive payments
  canEditFinance: boolean; // Can add receipts, disburse payments, edit BOQ rates
  canEditSchedule: boolean; // Can edit POW stages, tasks, and CPM timeline
  canSignSiteLogs: boolean; // Can sign official daily site logs
  canApproveDefects: boolean; // Can close out structural defects
  canManageTeam: boolean; // Can invite, remove, and adjust permissions of professionals
  canUploadDocuments: boolean; // Can upload CAD/DWG drawings and contracts
}

export type ProjectMemberPermissions = ProjectPermissions;

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  company?: string;
  projectRole: ProjectMemberRole;
  role?: UserRole;
  jobTitle?: string;
  professionalDesignation?: string; // e.g. "COREN Registered Engineer", "TOPREC Town Planner"
  permissions: ProjectPermissions;
  invitedAt: string;
  invitedByUserId: string;
  invitedByUserName: string;
  status: 'ACTIVE' | 'PENDING_INVITE' | 'SUSPENDED';
  lastActiveAt?: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  client: string;
  location: string;
  city: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  budget: number; // in NGN (₦)
  spent: number;
  startDate: string;
  targetCompletionDate: string;
  status: 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';
  progress: number; // 0 - 100%
  cpmStatus: 'ON_TRACK' | 'CRITICAL_DELAY' | 'FLOAT_AVAILABLE';
  projectType: 'RESIDENTIAL' | 'COMMERCIAL' | 'MIXED_USE' | 'INFRASTRUCTURE' | 'INDUSTRIAL';
  siteEngineer: string;
  totalTasks: number;
  completedTasks: number;
  activeDefects: number;
  creatorId?: string; // ID of user who created the project
  creatorName?: string;
  members?: ProjectMember[]; // Team members assigned to this project
}

// -------------------------------------------------------------
// In-App Communication & Channels Between Project Professionals
// -------------------------------------------------------------
export type ChannelType = 'CHANNEL' | 'DIRECT' | 'SECURITY_RESTRICTED';

export interface MessageAttachment {
  id: string;
  type: 'TASK' | 'DEFECT' | 'SITE_LOG' | 'PHOTO' | 'DOCUMENT' | 'RECEIPT' | 'AUDIO_VOICE_NOTE';
  title: string;
  referenceId?: string;
  url?: string;
  fileSize?: string;
  thumbnailUrl?: string;
  extraMeta?: string;
}

export interface ProjectMessage {
  id: string;
  projectId: string;
  channelId: string; // e.g. 'general-desk', 'engineering-cpm', 'safety-instructions', 'finance-procurement' or 'dm-{userId1}-{userId2}'
  senderId: string;
  senderName: string;
  senderRole: ProjectMemberRole | UserRole;
  senderAvatar?: string;
  senderProfessionalBadge?: string;
  content: string;
  timestamp: string;
  attachments?: MessageAttachment[];
  mentions?: string[];
  pinned?: boolean;
  priority?: 'NORMAL' | 'URGENT' | 'SAFETY_CRITICAL';
  reactions?: Array<{
    emoji: string;
    userIds: string[];
  }>;
  readBy?: string[];
  replyToMessageId?: string;
  audioDurationSeconds?: number;
}

export interface ProjectChannel {
  id: string;
  projectId: string;
  name: string;
  topic: string;
  isPrivate: boolean;
  requiredPermission?: keyof ProjectPermissions;
  type: ChannelType;
  directParticipantIds?: [string, string];
  unreadCount?: number;
  lastMessage?: {
    content: string;
    senderName: string;
    timestamp: string;
  };
}

// -------------------------------------------------------------
// Program of Works (POW) & Critical Path Method (CPM)
// -------------------------------------------------------------
export type TaskSource = 'MANUAL' | 'AUTO_POW' | 'CORRECTION';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'BLOCKED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface POWStage {
  id: string;
  projectId: string;
  stageNumber: number;
  name: string;
  description: string;
  plannedDurationDays: number;
  startDate: string;
  endDate: string;
  progress: number;
  isCritical: boolean;
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED';
}

export interface TaskMaterialRequirement {
  name: string;
  quantity: number;
  unit: string;
  category?: string;
  estimatedCostNgn?: number;
  availableStock?: number;
  isShortage?: boolean;
}

export interface TaskMachineryRequirement {
  name: string;
  count: number;
  hoursNeeded?: number;
  isAvailableOnSite?: boolean;
}

export interface TaskArtisanRequirement {
  trade: string;
  count: number;
  leadName?: string;
}

export interface Task {
  id: string;
  projectId: string;
  stageId?: string;
  title: string;
  description?: string;
  source: TaskSource;
  status: TaskStatus;
  priority: TaskPriority;
  trade?: string;
  assignedTo?: string; // User ID or Name
  assignedUserRole?: UserRole;
  durationDays: number;
  startDate?: string;
  endDate?: string;
  progress?: number; // 0 - 100%
  earlyStart: number;
  earlyFinish: number;
  lateStart: number;
  lateFinish: number;
  totalFloat: number;
  isCritical: boolean;
  dependencies: string[]; // Task IDs
  requiredMaterials?: TaskMaterialRequirement[];
  requiredMachinery?: TaskMachineryRequirement[];
  requiredArtisans?: TaskArtisanRequirement[];
  linkedPhotoId?: string;
  linkedDefectId?: string;
  requiresProfessionalReview?: boolean;
  dueDate: string;
  completedAt?: string;
  locationDetails?: string;
}

// -------------------------------------------------------------
// Finance & Receipt OCR
// -------------------------------------------------------------
export interface ReceiptItem {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface Receipt {
  id: string;
  projectId: string;
  vendorName: string;
  vendorTin?: string;
  invoiceNumber: string;
  date: string;
  currency: 'NGN' | 'USD';
  items: ReceiptItem[];
  subtotal: number;
  vatRate: number; // 7.5% in Nigeria
  vatAmount: number;
  whtRate?: number; // 5% standard withholding tax
  whtAmount?: number;
  totalAmount: number;
  category: 'MATERIALS' | 'EQUIPMENT_HIRE' | 'LABOUR' | 'PERMITS' | 'LOGISTICS' | 'OTHER';
  scannedImageUrl?: string;
  verifiedBy?: string;
  status: 'PENDING_OCR' | 'VERIFIED' | 'DISBURSED' | 'REJECTED';
}

export interface Payment {
  id: string;
  projectId: string;
  receiptId?: string;
  payee: string;
  amount: number;
  date: string;
  method: 'BANK_TRANSFER' | 'CHEQUE' | 'CASH' | 'ONLINE';
  reference: string;
  status: 'SCHEDULED' | 'APPROVED' | 'PAID' | 'FAILED';
  category: string;
}

// -------------------------------------------------------------
// Materials & Inventory
// -------------------------------------------------------------
export interface InventoryItem {
  id: string;
  projectId: string;
  itemCode: string;
  name: string;
  category: 'CEMENT' | 'STEEL_REBAR' | 'AGGREGATE' | 'BLOCKS' | 'PLUMBING' | 'ELECTRICAL' | 'FINISHES' | 'TIMBER';
  unit: string;
  currentStock: number;
  minimumThreshold: number;
  reorderQuantity: number;
  unitCost: number;
  locationOnSite: string;
  lastRestocked: string;
}

export interface DeliveryRecord {
  id: string;
  projectId: string;
  waybillNumber: string;
  supplierName: string;
  materialName: string;
  quantity: number;
  unit: string;
  vehicleRegNumber: string;
  driverName: string;
  driverPhone: string;
  receivedBy: string;
  qualityCheck: 'PASSED' | 'CONDITIONAL' | 'REJECTED';
  deliveredAt: string;
  notes?: string;
}

// -------------------------------------------------------------
// Module 1: SIDAP (Site Intelligence & Development Assessment Platform)
// -------------------------------------------------------------
export type ViabilityRecommendation = 'PROCEED' | 'CONDITIONS' | 'INVESTIGATE' | 'HIGH_RISK' | 'NOT_RECOMMENDED';

export interface SiteCoordinate {
  lat: number;
  lng: number;
}

export interface SidapAssessment {
  id: string;
  projectId?: string;
  siteName: string;
  address: string;
  lga: string; // Local Government Area / District across any Nigerian State
  state: string; // Nigerian State / FCT
  coordinates: SiteCoordinate;
  boundaryPolygon: SiteCoordinate[];
  siteAreaSqm: number;
  siteAreaPlots: number; // State-specific regional plot calculations (e.g. 1000m² FCT, 648m² SW, 464m² East/SS)
  siteAreaHectares: number;
  
  // Proposal parameters
  proposedUse: 'RESIDENTIAL_HIGH' | 'RESIDENTIAL_MEDIUM' | 'COMMERCIAL_OFFICE' | 'MIXED_USE' | 'INDUSTRIAL_WAREHOUSE' | 'HOSPITALITY';
  proposedFloors: number;
  proposedFootprintSqm: number;
  estimatedGFA: number; // Gross Floor Area
  proposedUnits?: number;
  proposedParkingBays: number;

  // Analysis Engines outputs
  gisAnalysis: {
    primaryAccessRoad: string;
    roadWidthMetres: number;
    distanceToMajorExpresswayKm: number;
    surroundingLandUse: string;
    neighborhoodDensity: 'LOW' | 'MEDIUM' | 'HIGH';
    nearbyInfrastructure: string[];
    accessScore: number; // 0 - 100
  };

  planningAnalysis: {
    jurisdiction: string;
    zoningCode: string;
    maxPermissibleFloors: number;
    maxPermissibleFAR: number;
    maxPermissibleCoveragePct: number;
    requiredFrontSetbackM: number;
    requiredRearSetbackM: number;
    requiredSideSetbackM: number;
    requiredParkingRatio: string;
    proposalFAR: number;
    proposalCoveragePct: number;
    isHeightCompliant: boolean;
    isFARCompliant: boolean;
    isCoverageCompliant: boolean;
    isSetbackCompliant: boolean;
    isParkingCompliant: boolean;
    planningComplianceScore: number; // 0 - 100
  };

  environmentalAnalysis: {
    floodSusceptibility: 'VERY_LOW' | 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
    floodZoneName: string;
    terrainSlopePct: number;
    soilErosionRisk: 'LOW' | 'MODERATE' | 'HIGH';
    waterTableDepthM: number;
    wetlandProximityKm: number;
    climateRiskFactor: string;
    environmentalScore: number; // 0 - 100
  };

  viabilityScores: {
    physicalScore: number;
    planningScore: number;
    environmentalScore: number;
    accessScore: number;
    infrastructureScore: number;
    securityScore: number;
    overallViabilityScore: number; // Weighted composite
    recommendation: ViabilityRecommendation;
    recommendationSummary: string;
  };

  keyRisks: Array<{
    category: 'PLANNING' | 'ENVIRONMENTAL' | 'LEGAL' | 'INFRASTRUCTURE' | 'FINANCIAL';
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    title: string;
    description: string;
    mitigation: string;
  }>;

  requiredStudies: string[];
  requiredApprovals: Array<{
    agency: string;
    permitName: string;
    estimatedTimelineWeeks: number;
    estimatedOfficialFeeNgn: number;
  }>;

  createdAt: string;
  assessedBy: string;
}

// -------------------------------------------------------------
// Module 2: Building Materials Marketplace
// -------------------------------------------------------------
export interface MarketplaceVendor {
  id: string;
  name: string;
  category: 'CEMENT_AND_AGGREGATES' | 'STEEL_AND_REBAR' | 'BLOCKS_AND_PAVERS' | 'ELECTRICAL_AND_LIGHTING' | 'PLUMBING_AND_SANITARY' | 'ROOFING_AND_WATERPROOFING' | 'FINISHES_AND_TILES';
  address: string;
  city: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  distanceKm: number; // Calculated dynamically from active project
  rating: number; // 0.0 - 5.0
  reviewCount: number;
  aspectScores: {
    quality: number;
    deliverySpeed: number;
    communication: number;
    value: number;
  };
  isVerified: boolean;
  phone: string;
  whatsapp: string;
  deliveryRadiusKm: number;
  minOrderValueNgn: number;
  openingHours: string;
  logo: string;
}

export interface MarketplaceProduct {
  id: string;
  vendorId: string;
  vendorName: string;
  name: string;
  category: string;
  brand: string;
  unit: string;
  pricePerUnit: number; // NGN
  bulkTiers: Array<{
    minQty: number;
    pricePerUnit: number;
  }>;
  availableStock: number;
  specifications: Record<string, string>;
  image: string;
  rating: number;
  isPopular?: boolean;
}

export interface CartItem {
  product: MarketplaceProduct;
  quantity: number;
  selectedTierPrice: number;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  projectId: string;
  vendorId: string;
  vendorName: string;
  vendorPhone: string;
  items: Array<{
    productId: string;
    productName: string;
    unit: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  vatAmount: number;
  grandTotal: number;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'IN_TRANSIT' | 'DELIVERED';
  deliveryAddress: string;
  deliveryCoordinates: { lat: number; lng: number };
  estimatedDeliveryDate: string;
  currentGpsLocation?: { lat: number; lng: number; lastUpdated: string; speedKph?: number };
  proofOfDeliveryUrl?: string;
  createdAt: string;
}

// -------------------------------------------------------------
// Module 3: AI Defect & Safety Detection
// -------------------------------------------------------------
export type DefectSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type DefectCategory = 
  | 'STRUCTURAL_CRACKS' 
  | 'CONCRETE_DEFECTS' 
  | 'MASONRY_DEFECTS' 
  | 'WATERPROOFING_FAILURES' 
  | 'ROOFING_ISSUES' 
  | 'ELECTRICAL_HAZARDS' 
  | 'PLUMBING_LEAKS' 
  | 'ALIGNMENT_LEVEL' 
  | 'SAFETY_PPE_VIOLATIONS' 
  | 'SITE_HOUSEKEEPING';

export interface DefectItem {
  id: string;
  photoId: string;
  category: DefectCategory;
  title: string;
  description: string;
  severity: DefectSeverity;
  confidenceScore: number; // 0 - 100%
  boundingBox?: {
    topPct: number;
    leftPct: number;
    widthPct: number;
    heightPct: number;
  };
  recommendedAction: string;
  potentialRisk: string;
  requiresProfessionalReview: boolean;
  linkedTaskId?: string;
  status: 'DETECTED' | 'TASK_CREATED' | 'RESOLVED' | 'DISMISSED';
}

export interface DefectDetectionRun {
  id: string;
  projectId: string;
  photoId: string;
  photoUrl: string;
  siteZone: string;
  uploadedBy: string;
  timestamp: string;
  defectsDetected: DefectItem[];
  overallRiskLevel: 'SAFE' | 'ADVISORY' | 'WARNING' | 'CRITICAL_HAZARD';
  rawAiSummary: string;
  professionalSignOff?: {
    reviewedBy: string;
    reviewDate: string;
    notes: string;
  };
}

export type DefectScanRun = DefectDetectionRun;

// -------------------------------------------------------------
// Module 4: Stakeholder Site Log & Digital Signatures
// -------------------------------------------------------------
export type SiteLogType = 'COMMENT' | 'INSTRUCTION';
export type InstructionStatus = 'OPEN' | 'ACKNOWLEDGED' | 'ACTIONED' | 'CLOSED';

export interface SiteLogEntry {
  id: string;
  projectId: string;
  dailyLogId: string;
  linkedPhotoId?: string;
  type: SiteLogType;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  timestamp: string;
  
  // For formal Instructions
  instructionStatus?: InstructionStatus;
  actionDueDate?: string;
  actionAssignedTo?: string;
  actionTakenNotes?: string;

  // Cryptographic Digital Signature & Tamper-evidence
  signatureHash: string; // SHA-256(id + content + authorId + timestamp + authorRole)
  drawnSignatureDataUrl?: string; // Optional user drawn canvas signature
  isTamperEvident: boolean;
  replies?: Array<{
    id: string;
    authorName: string;
    authorRole: UserRole;
    content: string;
    timestamp: string;
    signatureHash: string;
  }>;
}

export interface DailySiteLog {
  id: string;
  projectId: string;
  date: string; // YYYY-MM-DD
  weather: {
    condition: 'SUNNY' | 'OVERCAST' | 'RAIN_LIGHT' | 'RAIN_HEAVY' | 'THUNDERSTORM';
    tempCelsius: number;
    impactOnWork: 'NONE' | 'MINOR_DELAY' | 'WORK_STOPPAGE';
  };
  manpowerHeadcount: Array<{
    trade: string;
    count: number;
  }>;
  equipmentOnSite: Array<{
    name: string;
    operationalCount: number;
    standbyCount: number;
  }>;
  workExecutedSummary: string;
  entries: SiteLogEntry[];
  photosCount: number;
  defectsCount: number;
  merkleDailyRootHash: string; // Merkle Root of all signatureHashes for the day
  isClosedAndCertified: boolean;
  certifiedBy?: {
    name: string;
    role: UserRole;
    timestamp: string;
    signatureHash: string;
  };
}

// -------------------------------------------------------------
// Module 5: Document Viewers Hub & BIM / Drawing Engine
// -------------------------------------------------------------
export type DocumentViewerType =
  | 'PDF'
  | 'EXCEL'
  | 'DWG'
  | 'MS_PROJECT'
  | 'IMAGE'
  | 'WORD'
  | 'CSV';

export interface DocumentViewerAsset {
  id: string;
  projectId: string;
  title: string;
  fileType: DocumentViewerType;
  fileSizeMb: number;
  uploadedAt: string;
  uploadedBy: string;
  version: string;
  category:
    | 'ARCHITECTURAL'
    | 'STRUCTURAL'
    | 'MEP'
    | 'BOQ_FINANCE'
    | 'CPM_SCHEDULE'
    | 'STATUTORY_PERMITS'
    | 'SITE_PHOTOS'
    | 'CONTRACTS';
  fileUrl: string;
  dataUrl?: string; // Stored base64 Data URL for in-app PDF/image/CSV rendering
  rawContent?: string; // Text/CSV parsed data if applicable
  filePayload?: {
    fileName: string;
    mimeType?: string;
    dataUrl?: string;
    textContent?: string;
  };
  description: string;
  meta: Record<string, any>;
}

// -------------------------------------------------------------
// Module 6: Site Photos, Project Notes & Exportable Catalog Dossier
// -------------------------------------------------------------
export type PhotoCategory =
  | 'FOUNDATION'
  | 'SUPERSTRUCTURE'
  | 'MEP'
  | 'FINISHES'
  | 'INSPECTION'
  | 'DELIVERY'
  | 'DEFECT'
  | 'GENERAL';

export interface SitePhotoItem {
  id: string;
  projectId: string;
  url: string;
  title: string;
  caption?: string;
  zone: string;
  category: PhotoCategory;
  timestamp: string;
  authorName: string;
  authorRole: UserRole;
  gpsLocation?: { lat: number; lng: number };
  tags: string[];
  isFeaturedInCatalog: boolean;
  linkedTaskId?: string;
}

export interface ProjectNoteItem {
  id: string;
  projectId: string;
  title: string;
  content: string;
  authorName: string;
  authorRole: UserRole;
  timestamp: string;
  category: 'ENGINEERING' | 'COMMERCIAL' | 'SAFETY' | 'GENERAL';
  isPinned: boolean;
  attachments?: string[]; // URLs or Photo IDs
}

export interface SiteCatalogDossier {
  id: string;
  projectId: string;
  projectName: string;
  generatedDate: string;
  compiledBy: string;
  title: string;
  coverImage?: string;
  selectedPhotoIds: string[];
  selectedNoteIds: string[];
  includeQASummary: boolean;
  includeMaterialDeliveries: boolean;
  signOffEngineerName?: string;
  signOffHash?: string;
}

export interface ExtractedScheduleStage {
  stageNumber?: number;
  name: string;
  description: string;
  plannedDurationDays?: number;
  durationDays?: number;
  startDay?: number;
  isCritical?: boolean;
  tasks?: ExtractedScheduleTask[];
}

export interface ExtractedScheduleTask {
  title: string;
  description?: string;
  stageName?: string;
  stageIndex?: number;
  trade: string;
  durationDays: number;
  isCritical: boolean;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  materials?: Array<{ name: string; quantity: number; unit: string }>;
  requiredMaterials?: Array<{ name: string; quantity: number; unit: string }>;
  machinery?: Array<{ name: string; count: number }>;
  requiredMachinery?: Array<{ name: string; count: number }>;
  artisans?: Array<{ trade: string; count: number }>;
  requiredArtisans?: Array<{ trade: string; count: number }>;
}

export interface ExtractedScheduleResult {
  scheduleSummary?: string;
  totalEstimatedDays?: number;
  stages: ExtractedScheduleStage[];
  tasks?: ExtractedScheduleTask[];
}

// -------------------------------------------------------------
// AI Bill of Quantities (BOQ) & Rate Recommendation Engine
// -------------------------------------------------------------
export type BOQTradeCategory =
  | 'DEMOLITION_EARTHWORKS'
  | 'CONCRETE_FORMWORK_REBAR'
  | 'MASONRY_BLOCKWORK'
  | 'STRUCTURAL_STEEL'
  | 'CARPENTRY_JOINERY'
  | 'ROOFING_WATERPROOFING'
  | 'PLUMBING_DRAINAGE'
  | 'ELECTRICAL_INSTALLATION'
  | 'PLASTERING_SCREEDING'
  | 'TILING_FLOORING'
  | 'PAINTING_DECORATING'
  | 'GLAZING_ALUMINUM'
  | 'EXTERNAL_WORKS_LANDSCAPING'
  | 'GENERAL_PRELIMINARIES';

export interface BOQItem {
  id: string;
  itemCode: string; // e.g. "C-01", "M-04", "B-12"
  tradeCategory: BOQTradeCategory;
  tradeName: string; // e.g. "Reinforced Concrete Frame", "Masonry & Blockwork"
  description: string;
  quantity: number;
  unit: string; // e.g. "m²", "m³", "kg", "tons", "nr", "lm", "bag"
  
  // Benchmark BOQ Rates (from document)
  boqMaterialRate: number; // Material unit rate in currency
  boqLaborRate: number; // Labor / Artisan unit rate in currency
  boqEquipmentRate?: number; // Plant / tools rate
  boqTotalUnitRate: number; // Material + Labor + Equip rate
  boqTotalAmount: number; // boqTotalUnitRate * quantity

  // Recommended Rates calculated dynamically by User Suggestion % Slider
  recommendedLaborRate: number; // (e.g. 70% of boqLaborRate)
  recommendedMaterialRate: number; // (e.g. 70% of boqMaterialRate)
  recommendedTotalUnitRate: number;
  recommendedTotalAmount: number;
  savingsAmount: number; // (boqTotalAmount - recommendedTotalAmount)
  savingsPercent: number;

  notes?: string;
  isApprovedForArtisans?: boolean;
}

export interface BOQSection {
  id: string;
  sectionNumber: number;
  title: string;
  tradeCategory: BOQTradeCategory;
  description?: string;
  subtotalBOQ: number;
  subtotalRecommended: number;
  laborSubtotalBOQ: number;
  laborSubtotalRecommended: number;
  materialSubtotalBOQ: number;
  materialSubtotalRecommended: number;
  items: BOQItem[];
}

export interface BOQExtractionResult {
  id: string;
  projectId: string;
  documentName: string;
  extractedAt: string;
  currency: string; // e.g. "NGN" | "USD" | "GBP"
  summary: string;
  defaultLaborPercentage: number; // default e.g. 70
  defaultMaterialPercentage: number; // default e.g. 70
  
  totalBOQAmount: number;
  totalRecommendedAmount: number;
  totalLaborBOQ: number;
  totalLaborRecommended: number;
  totalMaterialBOQ: number;
  totalMaterialRecommended: number;
  totalPotentialSavings: number;
  
  sections: BOQSection[];
  tradeRateCards?: Record<string, { laborPct: number; materialPct: number }>;
}

// -------------------------------------------------------------
// Geo-BIM AR & 3D Site Placement, Alignment & Verification
// -------------------------------------------------------------
export type GeoBIMAccuracyMode = 'GPS' | 'VISUAL_AR' | 'RTK_SURVEY';

export interface GeoCoordinate {
  latitude: number;
  longitude: number;
  altitude?: number; // meters above sea level
  northing?: number; // UTM / National grid
  easting?: number;
  accuracyMeters?: number;
}

export interface SurveyControlPoint {
  id: string;
  code: string; // e.g. "BM-1", "P-01", "GRID-A1"
  name: string;
  type: 'BENCHMARK' | 'BOUNDARY_CORNER' | 'BUILDING_GRID' | 'ROAD_SETBACK';
  latitude: number;
  longitude: number;
  elevation: number;
  description: string;
  isCalibrated: boolean;
  residualErrorMm?: number;
}

export interface SiteBoundaryPolygon {
  id: string;
  points: Array<{
    lat: number;
    lng: number;
    label: string;
    distanceMeters?: number;
    bearingDegrees?: number;
  }>;
  totalPerimeterMeters: number;
  totalAreaSqm: number;
  frontSetbackMeters: number;
  rearSetbackMeters: number;
  sideSetbackMeters: number;
}

export interface BIMLayerVisibility {
  structuralGrid: boolean; // Column grid lines (A-F, 1-6)
  columnsBeams: boolean; // Structural concrete/steel columns
  slabsLevels: boolean; // Ground & Suspended Slabs
  masonryWalls: boolean; // External & Partition sandcrete walls
  roofStructure: boolean; // Trusses, rafters, covering
  siteBoundaries: boolean; // Cadastral boundary & beacons
  setbackLines: boolean; // Statutory building lines
  mepServices: boolean; // Underground drainage, conduits
  dimensions3D: boolean; // Real-time survey distance markers
}

export interface BIMDiscrepancy {
  id: string;
  elementTag: string; // e.g. "Column B/4", "North Boundary Setback", "Slab Level +1"
  type: 'DIMENSIONAL_OFFSET' | 'SETBACK_ENCROACHMENT' | 'LEVEL_DEVIATION' | 'MISSING_ELEMENT' | 'ALIGNMENT_TILT';
  severity: 'NEGLIGIBLE' | 'MINOR' | 'CRITICAL_HAZARD';
  designCoordinate: { x: number; y: number; z: number };
  measuredCoordinate: { x: number; y: number; z: number };
  deviationMillimeters: number;
  deviationDescription: string;
  recommendation: string;
  status: 'DETECTED' | 'TASK_ASSIGNED' | 'RECTIFIED';
  flaggedAt: string;
}

export interface GeoBIMProject {
  id: string;
  projectId: string;
  projectName: string;
  modelFormat: 'GLB' | 'GLTF' | 'OBJ' | 'IFC_WIREFRAME';
  modelUrl?: string;
  
  // Georeference Anchor
  anchorCoordinate: GeoCoordinate;
  trueNorthBearingDegrees: number; // 0-360
  groundElevationMeters: number;
  buildingHeightMeters: number;
  numberOfFloors: number;
  
  // Survey benchmarks
  controlPoints: SurveyControlPoint[];
  boundary: SiteBoundaryPolygon;
  
  // Alignment & Calibration
  calibrationStatus: 'UNCALIBRATED' | 'GPS_APPROXIMATE' | '3POINT_CALIBRATED' | 'RTK_CENTIMETER_LOCKED';
  activeAccuracyMode: GeoBIMAccuracyMode;
  rtkConnected: boolean;
  rtkNtripServer?: string;
  positionalAccuracyCm: number; // e.g. 2.4 cm in RTK, 45 cm in Visual AR, 320 cm in GPS
  
  // Verification Discrepancies
  discrepancies: BIMDiscrepancy[];
}

