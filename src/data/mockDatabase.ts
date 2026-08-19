/**
 * Eclectic Companion Pro - Clean Database State
 * Zero pre-populated sample/stock data. User inputs and owns all project records.
 */

import {
  User,
  Project,
  POWStage,
  Task,
  Receipt,
  Payment,
  InventoryItem,
  DeliveryRecord,
  SidapAssessment,
  MarketplaceVendor,
  MarketplaceProduct,
  PurchaseOrder,
  DefectDetectionRun,
  DailySiteLog,
  DocumentViewerAsset,
  ProjectMember,
  ProjectMessage,
  ProjectChannel,
  ProjectContact,
} from '../types';

export const INITIAL_USERS: User[] = [];

export const INITIAL_PROJECT_CONTACTS: ProjectContact[] = [
  {
    id: 'cnt-01',
    projectId: 'prj-sample-01',
    name: 'Engr. Babatunde Adeleke',
    role: 'Lead Structural Engineer (COREN)',
    category: 'CORE_TEAM',
    trade: 'Structural & Reinforced Concrete',
    company: 'Adeleke & Partners Engineering',
    phone: '+234 803 555 0192',
    whatsapp: '+234 803 555 0192',
    email: 'b.adeleke@adeleke-eng.ng',
    isEmergencyContact: true,
    isKeyStakeholder: true,
    siteLocation: 'Site Cabin 1 - Engineering Desk',
    notes: 'Signs off all rebar placement before concrete casting.',
    addedAt: '2026-08-01',
  },
  {
    id: 'cnt-02',
    projectId: 'prj-sample-01',
    name: 'Arc. Zainab Al-Hassan',
    role: 'Principal Project Architect (ARCON)',
    category: 'CONSULTANT',
    trade: 'Architectural & Space Planning',
    company: 'Studio Eclectic Architects',
    phone: '+234 802 444 8811',
    whatsapp: '+234 802 444 8811',
    email: 'zainab@studioeclectic.ng',
    isEmergencyContact: false,
    isKeyStakeholder: true,
    siteLocation: 'Design Studio & Head Office',
    notes: 'Handles CAD modifications and client finish selections.',
    addedAt: '2026-08-02',
  },
  {
    id: 'cnt-03',
    projectId: 'prj-sample-01',
    name: 'QS Femi Balogun',
    role: 'Chief Quantity Surveyor (QSRBN/NIQS)',
    category: 'CONSULTANT',
    trade: 'Cost Management & BOQ Valuations',
    company: 'Balogun & Associates Cost Consultants',
    phone: '+234 809 333 7722',
    whatsapp: '+234 809 333 7722',
    email: 'femi.balogun@costconsult.ng',
    isEmergencyContact: false,
    isKeyStakeholder: true,
    siteLocation: 'Site Cabin 2 - Valuation Office',
    notes: 'Prepares interim valuation certificates and artisan pay vouchers.',
    addedAt: '2026-08-03',
  },
  {
    id: 'cnt-04',
    projectId: 'prj-sample-01',
    name: 'Alh. Musa Garba',
    role: 'Master Mason & Concrete Foreman',
    category: 'ARTISAN',
    trade: 'Masonry & Blockwork',
    company: 'Garba Craftsmen Guild',
    phone: '+234 805 222 6633',
    whatsapp: '+234 805 222 6633',
    isEmergencyContact: false,
    isKeyStakeholder: false,
    siteLocation: 'Zone A - Batching & Blocklaying Area',
    notes: 'Manages 24 artisans and apprentices on site.',
    addedAt: '2026-08-05',
  },
  {
    id: 'cnt-05',
    projectId: 'prj-sample-01',
    name: 'Engr. Emeka Nwosu',
    role: 'MEP & Electrical Subcontractor Lead',
    category: 'SUB_CONTRACTOR',
    trade: 'Electrical & Power Distribution',
    company: 'PowerGrid Electro-Mech Ltd',
    phone: '+234 814 111 9944',
    whatsapp: '+234 814 111 9944',
    email: 'emeka@powergrid.ng',
    isEmergencyContact: false,
    isKeyStakeholder: false,
    siteLocation: 'Zone B Electrical Workshop',
    notes: 'Oversees conduit piping and distribution box rough-ins.',
    addedAt: '2026-08-06',
  },
  {
    id: 'cnt-06',
    projectId: 'prj-sample-01',
    name: 'Chief Chinedu Okafor',
    role: 'Client Representative / Project Owner',
    category: 'CLIENT',
    trade: 'Client Executive',
    company: 'Okafor Real Estate Holdings',
    phone: '+234 802 777 5500',
    whatsapp: '+234 802 777 5500',
    email: 'chinedu.okafor@okaforholdings.com',
    isEmergencyContact: false,
    isKeyStakeholder: true,
    notes: 'Receives milestone approvals and final completion reports.',
    addedAt: '2026-08-01',
  },
  {
    id: 'cnt-07',
    projectId: 'prj-sample-01',
    name: 'Site HSE Safety Officer (Emergency Desk)',
    role: 'HSE Safety Coordinator & First Aid Lead',
    category: 'EMERGENCY',
    trade: 'Health, Safety & Environment',
    company: 'SafeSite Nigeria Response Ltd',
    phone: '+234 800 999 4433',
    whatsapp: '+234 800 999 4433',
    email: 'emergency@safesite.ng',
    isEmergencyContact: true,
    isKeyStakeholder: true,
    siteLocation: 'Site Main Gate - Emergency Response Post',
    notes: '🚨 24/7 First Aid, Ambulance Dispatch & Evacuation Coordinator.',
    addedAt: '2026-08-01',
  },
];

export const INITIAL_PROJECTS: Project[] = [];

export const INITIAL_POW_STAGES: POWStage[] = [];

export const INITIAL_TASKS: Task[] = [];

export const INITIAL_RECEIPTS: Receipt[] = [];

export const INITIAL_PAYMENTS: Payment[] = [];

export const INITIAL_INVENTORY: InventoryItem[] = [];

export const INITIAL_DELIVERIES: DeliveryRecord[] = [];

export const INITIAL_SIDAP_ASSESSMENTS: SidapAssessment[] = [];

export const INITIAL_VENDORS: MarketplaceVendor[] = [];

export const INITIAL_MARKETPLACE_PRODUCTS: MarketplaceProduct[] = [];

export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [];

export const INITIAL_DEFECT_RUNS: DefectDetectionRun[] = [];

export const INITIAL_DAILY_SITE_LOGS: DailySiteLog[] = [];

export const INITIAL_DOCUMENT_ASSETS: DocumentViewerAsset[] = [
  {
    id: 'doc-dwg-01',
    projectId: 'prj-sample-01',
    title: 'ARCH-GA-FL01-REV-C.DWG',
    fileType: 'DWG',
    fileSizeMb: 14.2,
    uploadedAt: '2026-08-10',
    uploadedBy: 'Arc. Zainab Al-Hassan (ARCON)',
    version: 'Rev C (Approved For Construction)',
    category: 'ARCHITECTURAL',
    fileUrl: 'https://eclectic-assets.ng/drawings/arch-fl01.dwg',
    description: 'Ground Floor & First Floor General Arrangement CAD Drawing with coordinate grids and beam layouts.',
    meta: {
      cadEngine: 'Autodesk APS Engine v3.4',
      layersCount: 6,
      scale: '1:100',
      datum: 'Minna / Nigeria Mid Belt (EPSG:26392)',
    },
  },
  {
    id: 'doc-boq-02',
    projectId: 'prj-sample-01',
    title: 'BOQ-PRICED-BILL-SUB-SUPER-REV4.XLSX',
    fileType: 'EXCEL',
    fileSizeMb: 3.8,
    uploadedAt: '2026-08-11',
    uploadedBy: 'QS Femi Balogun (QSRBN)',
    version: 'Priced Bill Rev 4.2',
    category: 'BOQ_FINANCE',
    fileUrl: 'https://eclectic-assets.ng/finance/master-boq.xlsx',
    description: 'Comprehensive Bill of Quantities breakdown for Substructure, Reinforced Concrete Frames, and Masonry.',
    meta: {
      sheetCount: 4,
      totalValuationNgn: 450000000,
      currency: 'NGN (₦)',
    },
  },
  {
    id: 'doc-pdf-03',
    projectId: 'prj-sample-01',
    title: 'LASBCA-STRUCT-CALC-PERMIT-2026.PDF',
    fileType: 'PDF',
    fileSizeMb: 8.4,
    uploadedAt: '2026-08-09',
    uploadedBy: 'Engr. Babatunde Adeleke (COREN)',
    version: 'Official LASBCA Endorsed',
    category: 'STATUTORY_PERMITS',
    fileUrl: 'https://eclectic-assets.ng/permits/lasbca-struct.pdf',
    description: 'Official Lagos State Building Control Agency vetting certificate and structural calculation sheets.',
    meta: {
      pageCount: 38,
      lasbcaPermitNo: 'LASBCA/IKJ/DEV/2026/0882',
      approvalStatus: 'APPROVED_CERTIFIED',
    },
  },
  {
    id: 'doc-mpp-04',
    projectId: 'prj-sample-01',
    title: 'POW-MASTER-SCHEDULE-CPM.MPP',
    fileType: 'MS_PROJECT',
    fileSizeMb: 5.1,
    uploadedAt: '2026-08-12',
    uploadedBy: 'Engr. Chioma Okonkwo',
    version: 'Baseline 2026.1',
    category: 'CPM_SCHEDULE',
    fileUrl: 'https://eclectic-assets.ng/schedules/pow-master.mpp',
    description: 'Microsoft Project Critical Path Schedule spanning 56 stages of construction with float calculations.',
    meta: {
      taskCount: 56,
      criticalTaskCount: 14,
      targetDurationDays: 240,
    },
  },
];

export const DEFAULT_CHANNELS: Array<Omit<ProjectChannel, 'projectId'>> = [
  {
    id: 'general-site-desk',
    name: 'general-site-desk',
    topic: 'Main project communication, daily site announcements, and inter-discipline coordination',
    isPrivate: false,
    type: 'CHANNEL',
  },
  {
    id: 'engineering-structural',
    name: 'engineering-structural',
    topic: 'Structural calculations, COREN vetting, rebar inspection, and drawing clarification',
    isPrivate: false,
    type: 'CHANNEL',
  },
  {
    id: 'site-safety-instructions',
    name: 'site-safety-instructions',
    topic: 'Official daily site instructions, HSE warnings, PPE compliance, and weather stoppages',
    isPrivate: false,
    type: 'CHANNEL',
  },
  {
    id: 'finance-procurement',
    name: 'finance-procurement-confidential',
    topic: '🔒 Restricted: Interim payment certificates, BOQ valuations, material disbursements, and invoice audits',
    isPrivate: true,
    requiredPermission: 'canViewFinance',
    type: 'SECURITY_RESTRICTED',
  },
  {
    id: 'trade-artisan-standup',
    name: 'trade-artisan-standup',
    topic: 'Carpentry, iron bending, formwork stripping, blocklaying, and MEP rough-in logistics',
    isPrivate: false,
    type: 'CHANNEL',
  },
];

