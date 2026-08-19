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

export const INITIAL_PROJECT_CONTACTS: ProjectContact[] = [];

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

export const INITIAL_DOCUMENT_ASSETS: DocumentViewerAsset[] = [];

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

