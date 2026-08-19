import React, { useState, useEffect } from 'react';
import {
  Building2,
  Calendar,
  Layers,
  Sparkles,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  FileText,
  MapPin,
  TrendingUp,
  Receipt as ReceiptIcon,
  MessageSquare,
  Users,
  Unlock,
  Lock,
  ArrowRight,
  Plus,
  Compass,
  Zap,
  Phone,
  Store,
  FileSignature,
  FileSpreadsheet,
  ScanEye,
  Smartphone,
  Tablet,
  Monitor,
  Download,
  CheckSquare,
  Bell,
  Image as ImageIcon
} from 'lucide-react';
import {
  NavigationTab,
  Project,
  POWStage,
  Task,
  Receipt,
  InventoryItem,
  SidapAssessment,
  MarketplaceProduct,
  MarketplaceVendor,
  PurchaseOrder,
  DefectDetectionRun,
  DailySiteLog,
  DocumentViewerAsset,
  User,
  ProjectMember,
  UserRole,
  SitePhotoItem,
  ProjectNoteItem,
  ProjectContact,
  DeliveryRecord,
} from './types';
import {
  INITIAL_PROJECTS,
  INITIAL_POW_STAGES,
  INITIAL_TASKS,
  INITIAL_RECEIPTS,
  INITIAL_INVENTORY,
  INITIAL_DELIVERIES,
  INITIAL_SIDAP_ASSESSMENTS,
  INITIAL_MARKETPLACE_PRODUCTS,
  INITIAL_VENDORS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_DEFECT_RUNS,
  INITIAL_DAILY_SITE_LOGS,
  INITIAL_DOCUMENT_ASSETS,
  INITIAL_USERS,
  INITIAL_PROJECT_CONTACTS,
} from './data';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { AndroidBottomNav } from './components/common/AndroidBottomNav';
import { AndroidFAB } from './components/common/AndroidFAB';
import { AndroidInstallModal } from './components/common/AndroidInstallModal';
import { CreateProjectModal } from './components/common/CreateProjectModal';
import { ConstructionWatermark } from './components/common/ConstructionWatermark';
import { ProjectOverview } from './components/core/ProjectOverview';
import { ProgramOfWorksView } from './components/core/ProgramOfWorksView';
import { TasksAndWorkView } from './components/core/TasksAndWorkView';
import { FinanceReceiptsView } from './components/core/FinanceReceiptsView';
import { InventoryDeliveriesView } from './components/core/InventoryDeliveriesView';
import { SidapModule } from './components/sidap/SidapModule';
import { MarketplaceModule } from './components/marketplace/MarketplaceModule';
import { DefectDetectionModule } from './components/defects/DefectDetectionModule';
import { SiteLogSignaturesModule } from './components/sitelog/SiteLogSignaturesModule';
import { DocumentViewersHub } from './components/documents/DocumentViewersHub';
import { LookaheadDispatchModal } from './components/notifications/LookaheadDispatchModal';
import { SitePhotosAndCatalogModule } from './components/catalog/SitePhotosAndCatalogModule';
import { ProjectTeamView } from './components/team/ProjectTeamView';
import { ProjectContactsModule } from './components/contacts/ProjectContactsModule';
import { BOQModule } from './components/boq/BOQModule';
import { GeoBIMModule } from './components/geobim/GeoBIMModule';
import { CommandPalette } from './components/common/CommandPalette';
import { LoginPage } from './components/auth/LoginPage';
import { triggerHaptic } from './utils/haptics';

// Purge any legacy cached sample data from previous development builds
const purgeLegacyMockData = () => {
  try {
    const PURGE_KEY = 'eclectic_pure_blank_slate_v5';
    if (localStorage.getItem(PURGE_KEY) !== 'true') {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('eclectic_') || k.startsWith('ecp_'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(PURGE_KEY, 'true');
    }
  } catch (e) {
    console.warn('Storage purge error', e);
  }
};
purgeLegacyMockData();

// Safe LocalStorage State Helper with Quota Protection
const loadStoredData = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.warn('Error loading stored key', key, e);
  }
  return fallback;
};

const saveStoredData = <T,>(key: string, data: T): void => {
  try {
    let payloadToSave: any = data;
    // Strip large dataUrl strings from documents to avoid QuotaExceededError in localStorage
    if (key === 'eclectic_documents' && Array.isArray(data)) {
      payloadToSave = data.map((doc: any) => {
        if (doc?.filePayload?.dataUrl && doc.filePayload.dataUrl.length > 50000) {
          return {
            ...doc,
            filePayload: {
              ...doc.filePayload,
              dataUrl: '', // Keep in-memory, sanitize persistent storage
            },
          };
        }
        return doc;
      });
    }
    localStorage.setItem(key, JSON.stringify(payloadToSave));
  } catch (e) {
    console.warn('LocalStorage save skipped or failed for key:', key, e);
  }
};

export const App: React.FC = () => {
  // Current active user
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    return loadStoredData<User | null>('eclectic_current_user', INITIAL_USERS[0] || null);
  });

  // Projects list
  const [projects, setProjects] = useState<Project[]>(() => {
    return loadStoredData<Project[]>('eclectic_projects', INITIAL_PROJECTS);
  });

  // Current active selected project
  const [currentProject, setCurrentProject] = useState<Project | null>(() => {
    const storedProjects = loadStoredData<Project[]>('eclectic_projects', INITIAL_PROJECTS);
    return storedProjects[0] || null;
  });

  // Modals
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showDailyReportModal, setShowDailyReportModal] = useState(false);
  const [showLookaheadModal, setShowLookaheadModal] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  // Users list (can include current user and team members)
  const [users, setUsers] = useState<User[]>(() => {
    return loadStoredData<User[]>('eclectic_all_users', INITIAL_USERS);
  });

  // Navigation
  const [activeTab, setActiveTab] = useState<NavigationTab>('OVERVIEW');

  // Device Layout Mode - Defaults to responsive mode for fluid desktop/mobile experience
  const [deviceMode, setDeviceMode] = useState<'phone' | 'tablet' | 'responsive'>(() => {
    return loadStoredData<'phone' | 'tablet' | 'responsive'>('eclectic_device_mode', 'responsive');
  });

  const [docToExtractForPow, setDocToExtractForPow] = useState<DocumentViewerAsset | null>(null);

  // Domain Collections with Persistence
  const [stages, setStages] = useState<POWStage[]>(() => {
    return loadStoredData<POWStage[]>('eclectic_stages', INITIAL_POW_STAGES);
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    return loadStoredData<Task[]>('eclectic_tasks', INITIAL_TASKS);
  });

  const [receipts, setReceipts] = useState<Receipt[]>(() => {
    return loadStoredData<Receipt[]>('eclectic_receipts', INITIAL_RECEIPTS);
  });

  const [materials, setMaterials] = useState<InventoryItem[]>(() => {
    return loadStoredData<InventoryItem[]>('eclectic_inventory', INITIAL_INVENTORY);
  });

  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>(() => {
    return loadStoredData<DeliveryRecord[]>('eclectic_deliveries', INITIAL_DELIVERIES);
  });

  const [sidapAssessments, setSidapAssessments] = useState<SidapAssessment[]>(() => {
    return loadStoredData<SidapAssessment[]>('eclectic_sidap', INITIAL_SIDAP_ASSESSMENTS);
  });

  const [products, setProducts] = useState<MarketplaceProduct[]>(() => {
    return loadStoredData<MarketplaceProduct[]>('eclectic_products', INITIAL_MARKETPLACE_PRODUCTS);
  });

  const [vendors, setVendors] = useState<MarketplaceVendor[]>(() => {
    return loadStoredData<MarketplaceVendor[]>('eclectic_vendors', INITIAL_VENDORS);
  });

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() => {
    return loadStoredData<PurchaseOrder[]>('eclectic_purchase_orders', INITIAL_PURCHASE_ORDERS);
  });

  const [defectRuns, setDefectRuns] = useState<DefectDetectionRun[]>(() => {
    return loadStoredData<DefectDetectionRun[]>('eclectic_defects', INITIAL_DEFECT_RUNS);
  });

  const [dailyLogs, setDailyLogs] = useState<DailySiteLog[]>(() => {
    return loadStoredData<DailySiteLog[]>('eclectic_daily_logs', INITIAL_DAILY_SITE_LOGS);
  });

  const [documents, setDocuments] = useState<DocumentViewerAsset[]>(() => {
    return loadStoredData<DocumentViewerAsset[]>('eclectic_documents', INITIAL_DOCUMENT_ASSETS);
  });

  const [contacts, setContacts] = useState<ProjectContact[]>(() => {
    return loadStoredData<ProjectContact[]>('eclectic_project_contacts', INITIAL_PROJECT_CONTACTS);
  });

  // Save deviceMode to localStorage
  useEffect(() => {
    saveStoredData('eclectic_device_mode', deviceMode);
  }, [deviceMode]);

  // Sync to localStorage
  useEffect(() => {
    if (currentUser) saveStoredData('eclectic_current_user', currentUser);
  }, [currentUser]);

  useEffect(() => {
    saveStoredData('eclectic_projects', projects);
  }, [projects]);

  useEffect(() => {
    saveStoredData('eclectic_stages', stages);
  }, [stages]);

  useEffect(() => {
    saveStoredData('eclectic_tasks', tasks);
  }, [tasks]);

  useEffect(() => {
    saveStoredData('eclectic_receipts', receipts);
  }, [receipts]);

  useEffect(() => {
    saveStoredData('eclectic_inventory', materials);
  }, [materials]);

  useEffect(() => {
    saveStoredData('eclectic_deliveries', deliveries);
  }, [deliveries]);

  useEffect(() => {
    saveStoredData('eclectic_sidap', sidapAssessments);
  }, [sidapAssessments]);

  useEffect(() => {
    saveStoredData('eclectic_products', products);
  }, [products]);

  useEffect(() => {
    saveStoredData('eclectic_vendors', vendors);
  }, [vendors]);

  useEffect(() => {
    saveStoredData('eclectic_purchase_orders', purchaseOrders);
  }, [purchaseOrders]);

  useEffect(() => {
    saveStoredData('eclectic_defects', defectRuns);
  }, [defectRuns]);

  useEffect(() => {
    saveStoredData('eclectic_daily_logs', dailyLogs);
  }, [dailyLogs]);

  useEffect(() => {
    saveStoredData('eclectic_documents', documents);
  }, [documents]);

  useEffect(() => {
    saveStoredData('eclectic_project_contacts', contacts);
  }, [contacts]);

  // Project Contacts Handlers
  const handleAddContact = (contact: ProjectContact) => {
    setContacts((prev) => [contact, ...prev]);
  };

  const handleUpdateContact = (updated: ProjectContact) => {
    setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleDeleteContact = (contactId: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== contactId));
  };

  // Handler for User Login / Logout
  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    triggerHaptic(30);
    setCurrentUser(null);
    localStorage.removeItem('eclectic_current_user');
  };

  // Handlers for App Actions
  const handleCreateProject = (newProjectData: Partial<Project>) => {
    const newProj: Project = {
      id: 'proj-' + Date.now(),
      name: newProjectData.name || 'New Construction Project',
      code: newProjectData.code || 'ECP-' + Math.floor(1000 + Math.random() * 9000),
      client: newProjectData.client || 'Private Client',
      location: newProjectData.location || 'Site Location',
      city: newProjectData.city || 'Abuja FCT',
      coordinates: newProjectData.coordinates || { lat: 9.0765, lng: 7.3986 },
      budget: Number(newProjectData.budget) || 150000000,
      spent: 0,
      startDate: newProjectData.startDate || new Date().toISOString().slice(0, 10),
      targetCompletionDate:
        newProjectData.targetCompletionDate ||
        new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
      status: 'ACTIVE',
      progress: 0,
      cpmStatus: 'ON_TRACK',
      projectType: newProjectData.projectType || 'RESIDENTIAL',
      siteEngineer: currentUser?.name || 'Lead Engineer',
      totalTasks: 0,
      completedTasks: 0,
      activeDefects: 0,
      creatorId: currentUser?.id,
      creatorName: currentUser?.name,
    };

    setProjects((prev) => [newProj, ...prev]);
    setCurrentProject(newProj);
  };

  const handleAddTask = (newTask: Omit<Task, 'id'> | Task) => {
    const taskWithId: Task = 'id' in newTask ? newTask : {
      ...newTask,
      id: 'task-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    };
    setTasks((prev) => [taskWithId, ...prev]);
  };

  const handleUpdateTaskStatus = (taskId: string, status: Task['status']) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status } : t))
    );
  };

  const handleImportSchedule = (newStages: POWStage[], newTasks: Task[]) => {
    if (newStages.length > 0) {
      setStages(newStages);
    }
    if (newTasks.length > 0) {
      setTasks(newTasks);
    }
    setActiveTab('POW');
  };

  const handleAddReceipt = (newReceipt: Receipt) => {
    setReceipts((prev) => [newReceipt, ...prev]);
    if (currentProject) {
      setCurrentProject((prev) =>
        prev ? { ...prev, spent: prev.spent + newReceipt.totalAmount } : null
      );
    }
  };

  const handleReceiveDelivery = (deliveryId: string) => {
    setDeliveries((prev) =>
      prev.map((d: any) =>
        d.id === deliveryId
          ? {
              ...d,
              status: 'DELIVERED',
              receivedBy: currentUser?.name || 'Site Foreman',
              qualityCheckPassed: true,
            }
          : d
      )
    );
  };

  const handleAddSidapAssessment = (assessment: SidapAssessment) => {
    setSidapAssessments((prev) => [assessment, ...prev]);
  };

  const handleCreatePurchaseOrder = (order: PurchaseOrder) => {
    setPurchaseOrders((prev) => [order, ...prev]);
  };

  const handleAddProduct = (product: MarketplaceProduct) => {
    setProducts((prev) => [product, ...prev]);
  };

  const handleAddVendor = (vendor: MarketplaceVendor) => {
    setVendors((prev) => [vendor, ...prev]);
  };

  const handleAddDefectRun = (run: DefectDetectionRun) => {
    setDefectRuns((prev) => [run, ...prev]);
  };

  const handleAddSiteLogEntry = (entry: any) => {
    setDailyLogs((prev) => {
      if (prev.length === 0) return prev;
      const updated = {
        ...prev[0],
        entries: [entry, ...prev[0].entries],
      };
      return [updated, ...prev.slice(1)];
    });
  };

  const handleAddDocument = (doc: DocumentViewerAsset) => {
    setDocuments((prev) => [doc, ...prev]);
  };

  const handleUpdateDocument = (updatedDoc: DocumentViewerAsset) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d))
    );
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleUpdateInstructionStatus = (
    entryId: string,
    status: 'OPEN' | 'ACKNOWLEDGED' | 'ACTIONED' | 'CLOSED'
  ) => {
    setDailyLogs((prev) => {
      if (prev.length === 0) return prev;
      const updatedEntries = prev[0].entries.map((e) =>
        e.id === entryId ? { ...e, status } : e
      );
      return [{ ...prev[0], entries: updatedEntries }, ...prev.slice(1)];
    });
  };

  // If unauthenticated, present Login experience
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const activeDefectsCount = defectRuns.reduce(
    (count, r) => count + (r.defectsDetected || []).filter((d) => d.status === 'DETECTED').length,
    0
  );

  const pendingTasksCount = tasks.filter(
    (t) => t.status === 'PENDING' || t.status === 'IN_PROGRESS'
  ).length;

  const currentDailyLog = dailyLogs[0] || null;
  const openInstructionsCount =
    currentDailyLog?.entries.filter(
      (e) => e.type === 'INSTRUCTION' && e.instructionStatus !== 'CLOSED'
    ).length || 0;

  const MODULE_NAV_LIST: Array<{ id: NavigationTab; name: string; number: number }> = [
    { id: 'OVERVIEW', name: 'Overview', number: 1 },
    { id: 'BOQ', name: 'BOQ & Artisan Rates', number: 2 },
    { id: 'GEOBIM', name: 'Geo-BIM AR Site Intelligence', number: 3 },
    { id: 'POW', name: 'Program of Works (CPM)', number: 4 },
    { id: 'TASKS', name: 'Tasks & Site Work', number: 5 },
    { id: 'FINANCE', name: 'Finance & Receipts', number: 6 },
    { id: 'INVENTORY', name: 'Inventory & Deliveries', number: 7 },
    { id: 'SIDAP', name: 'SIDAP Feasibility', number: 8 },
    { id: 'MARKETPLACE', name: 'Materials Marketplace', number: 9 },
    { id: 'DEFECTS', name: 'AI Defect Detection', number: 10 },
    { id: 'SITELOG', name: 'Site Log & Signatures', number: 11 },
    { id: 'DOCUMENTS', name: 'Document Hub & CAD', number: 12 },
    { id: 'CATALOG', name: 'Photos & Catalog', number: 13 },
    { id: 'CONTACTS', name: 'Project Contacts Directory', number: 14 },
    { id: 'TEAM', name: 'Project Team & RBAC', number: 15 },
  ];

  const currentModuleIndex = Math.max(0, MODULE_NAV_LIST.findIndex((m) => m.id === activeTab));

  const handleNavPrev = () => {
    if (currentModuleIndex > 0) {
      triggerHaptic(20);
      setActiveTab(MODULE_NAV_LIST[currentModuleIndex - 1].id);
    }
  };

  const handleNavNext = () => {
    if (currentModuleIndex < MODULE_NAV_LIST.length - 1) {
      triggerHaptic(20);
      setActiveTab(MODULE_NAV_LIST[currentModuleIndex + 1].id);
    }
  };

  // Current project contacts count
  const currentProjectContactsCount = contacts.filter(
    (c) => !currentProject || c.projectId === currentProject.id
  ).length;

  // Workspace Layout Renderer
  const renderWorkspace = (isPhoneLayout: boolean) => (
    <div className="flex flex-col flex-1 h-full overflow-hidden bg-[#F8F9FA]">
      {/* Top Professional Header */}
      <Header
        currentProject={currentProject}
        allProjects={projects}
        onSelectProject={setCurrentProject}
        currentUser={currentUser}
        allUsers={users}
        onSelectUser={setCurrentUser}
        onOpenDailyReport={() => setShowDailyReportModal(true)}
        activeDefectCount={activeDefectsCount}
        deviceMode={deviceMode}
        onChangeDeviceMode={setDeviceMode}
        onOpenInstallModal={() => setShowInstallModal(true)}
        onOpenCreateProject={() => setShowCreateProjectModal(true)}
        onLogout={handleLogout}
        onOpenLookahead={() => setShowLookaheadModal(true)}
        onOpenCommandPalette={() => setShowCommandPalette(true)}
        onOpenContacts={() => setActiveTab('CONTACTS')}
        contactsCount={currentProjectContactsCount}
        upcomingTasksCount={tasks.filter((t) => t.status !== 'COMPLETED').length}
      />

      {/* Global Fluid Breadcrumb & Navigation Sub-Bar */}
      <div className="bg-white/90 backdrop-blur-xs border-b border-stone-200/70 px-3 sm:px-6 py-2 flex items-center justify-between gap-3 text-xs shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => {
              triggerHaptic(15);
              setActiveTab('OVERVIEW');
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'OVERVIEW'
                ? 'bg-stone-900 text-white shadow-2xs'
                : 'bg-stone-100/80 text-stone-600 hover:bg-stone-200 hover:text-stone-900'
            }`}
          >
            <span>Overview</span>
          </button>

          <span className="text-stone-300 font-bold hidden sm:inline">/</span>

          {/* Module Selector Pill */}
          <div className="flex items-center gap-1">
            <select
              value={activeTab}
              onChange={(e) => {
                triggerHaptic(20);
                setActiveTab(e.target.value as NavigationTab);
              }}
              className="px-2.5 py-1 rounded-lg bg-stone-50 hover:bg-stone-100 border border-stone-200 font-bold text-stone-900 text-xs cursor-pointer truncate max-w-[200px] sm:max-w-[300px] focus:outline-hidden"
            >
              {MODULE_NAV_LIST.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.number}. {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Step Arrows */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleNavPrev}
            disabled={currentModuleIndex === 0}
            className="px-2.5 py-1 rounded-lg bg-stone-50 hover:bg-stone-100 text-stone-700 disabled:opacity-30 border border-stone-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            title="Previous Module"
          >
            <span>←</span>
            <span className="hidden sm:inline">Prev</span>
          </button>

          <button
            onClick={handleNavNext}
            disabled={currentModuleIndex === MODULE_NAV_LIST.length - 1}
            className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-stone-800 text-white disabled:opacity-30 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
            title="Next Module"
          >
            <span className="hidden sm:inline">Next</span>
            <span>→</span>
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Full sidebar is visible on desktop / tablet mode if not phone */}
        {!isPhoneLayout && (
          <Sidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            pendingTasksCount={pendingTasksCount}
            activeDefectCount={activeDefectsCount}
            openInstructionsCount={openInstructionsCount}
            contactsCount={currentProjectContactsCount}
          />
        )}

        {/* Main Content Workspace Area */}
        <main className={`flex-1 overflow-y-auto w-full relative bg-[#FDFCFB] ${isPhoneLayout ? 'p-3 pb-24' : 'p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto'}`}>
          {activeTab === 'OVERVIEW' && (
            <div className="relative z-10">
              <ConstructionWatermark type="overview" opacity={0.06} />
              <ProjectOverview
                project={currentProject}
                stages={stages}
                tasks={tasks}
                defectRuns={defectRuns}
                dailyLogs={dailyLogs}
                onNavigate={setActiveTab}
                onOpenCreateProject={() => setShowCreateProjectModal(true)}
              />
            </div>
          )}

          {activeTab === 'POW' && (
            <div className="relative z-10">
              <ConstructionWatermark type="pow" opacity={0.06} />
              <ProgramOfWorksView
                project={currentProject || {
                  id: 'proj-new',
                  name: 'New Project Schedule',
                  code: 'ECP-SITE',
                  client: 'Private Client',
                  location: 'Site Location',
                  city: 'Federal Capital Territory / State',
                  coordinates: { lat: 9.0765, lng: 7.3986 },
                  budget: 0,
                  spent: 0,
                  startDate: new Date().toISOString().slice(0, 10),
                  targetCompletionDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
                  status: 'ACTIVE',
                  progress: 0,
                  cpmStatus: 'ON_TRACK',
                  projectType: 'RESIDENTIAL',
                  siteEngineer: currentUser.name,
                  totalTasks: tasks.length,
                  completedTasks: tasks.filter((t) => t.status === 'COMPLETED').length,
                  activeDefects: 0,
                }}
                stages={stages}
                tasks={tasks}
                onUpdateTaskStatus={handleUpdateTaskStatus}
                onAddTask={handleAddTask}
                onImportSchedule={handleImportSchedule}
                initialDocumentToExtract={docToExtractForPow}
                onClearInitialDoc={() => setDocToExtractForPow(null)}
                onNavigatePrev={handleNavPrev}
                onNavigateNext={handleNavNext}
              />
            </div>
          )}

          {activeTab === 'TASKS' && (
            <div className="relative z-10">
              <ConstructionWatermark type="tasks" opacity={0.06} />
              <TasksAndWorkView
                tasks={tasks}
                onUpdateTaskStatus={handleUpdateTaskStatus}
                currentUserRole={currentUser.role}
                onAddTask={handleAddTask}
              />
            </div>
          )}

          {activeTab === 'FINANCE' && (
            <div className="relative z-10">
              <ConstructionWatermark type="finance" opacity={0.06} />
              <FinanceReceiptsView
                project={currentProject}
                receipts={receipts}
                onAddReceipt={handleAddReceipt}
              />
            </div>
          )}

          {activeTab === 'INVENTORY' && (
            <div className="relative z-10">
              <ConstructionWatermark type="inventory" opacity={0.06} />
              <InventoryDeliveriesView
                materials={materials}
                deliveries={deliveries as any}
                onNavigateToMarketplace={() => setActiveTab('MARKETPLACE')}
                onReceiveDelivery={handleReceiveDelivery}
              />
            </div>
          )}

          {activeTab === 'SIDAP' && (
            <div className="relative z-10">
              <ConstructionWatermark type="sidap" opacity={0.06} />
              <SidapModule
                assessments={sidapAssessments}
                onAddAssessment={handleAddSidapAssessment}
              />
            </div>
          )}

          {activeTab === 'MARKETPLACE' && (
            <div className="relative z-10">
              <ConstructionWatermark type="marketplace" opacity={0.06} />
              <MarketplaceModule
                products={products}
                vendors={vendors}
                purchaseOrders={purchaseOrders}
                onCreatePurchaseOrder={handleCreatePurchaseOrder}
                onAddProduct={handleAddProduct}
                onAddVendor={handleAddVendor}
              />
            </div>
          )}

          {activeTab === 'DEFECTS' && (
            <div className="relative z-10">
              <ConstructionWatermark type="defects" opacity={0.06} />
              <DefectDetectionModule
                defectRuns={defectRuns}
                onAddDefectRun={handleAddDefectRun}
                onGenerateCorrectionTask={(task) => {
                  handleAddTask(task);
                  setActiveTab('TASKS');
                }}
              />
            </div>
          )}

          {activeTab === 'SITELOG' && (
            <div className="relative z-10">
              <ConstructionWatermark type="sitelog" opacity={0.06} />
              <SiteLogSignaturesModule
                dailyLog={currentDailyLog}
                currentUser={currentUser}
                onAddEntry={handleAddSiteLogEntry}
                onUpdateInstructionStatus={handleUpdateInstructionStatus}
              />
            </div>
          )}

          {activeTab === 'DOCUMENTS' && (
            <div className="relative z-10">
              <ConstructionWatermark type="documents" opacity={0.06} />
              <DocumentViewersHub
                documents={documents}
                onAddDocument={handleAddDocument}
                onUpdateDocument={handleUpdateDocument}
                onDeleteDocument={handleDeleteDocument}
                onExtractPowFromDoc={(doc) => {
                  setDocToExtractForPow(doc);
                  setActiveTab('POW');
                }}
              />
            </div>
          )}

          {activeTab === 'CATALOG' && (
            <div className="relative z-10">
              <ConstructionWatermark type="documents" opacity={0.06} />
              <SitePhotosAndCatalogModule
                project={currentProject || projects[0]}
                currentUser={currentUser}
              />
            </div>
          )}

          {activeTab === 'BOQ' && (
            <div className="relative z-10">
              <ConstructionWatermark type="finance" opacity={0.06} />
              <BOQModule
                currentProject={currentProject || projects[0]}
                onNavigateToTab={(tab) => setActiveTab(tab as NavigationTab)}
              />
            </div>
          )}

          {activeTab === 'GEOBIM' && (
            <div className="relative z-10">
              <ConstructionWatermark type="sidap" opacity={0.06} />
              <GeoBIMModule
                currentProject={currentProject || projects[0]}
                onNavigateToTab={(tab) => setActiveTab(tab as NavigationTab)}
                onLogDefectFromDiscrepancy={(disc) => {
                  handleAddTask({
                    projectId: currentProject?.id || 'proj-01',
                    stageId: 'stage-1',
                    title: `Rectify ${disc.elementTag} (${disc.deviationMillimeters > 0 ? '+' : ''}${disc.deviationMillimeters}mm Deviation)`,
                    trade: 'Structural Engineering',
                    locationDetails: disc.elementTag,
                    assignedTo: 'Structural Engineer / Site Foreman',
                    status: 'PENDING',
                    source: 'CORRECTION',
                    priority: disc.severity === 'CRITICAL_HAZARD' ? 'CRITICAL' : 'HIGH',
                    durationDays: 3,
                    startDate: new Date().toISOString().slice(0, 10),
                    dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
                    description: `${disc.deviationDescription} - Remedial: ${disc.recommendation}`,
                    progress: 0,
                    earlyStart: 0,
                    earlyFinish: 3,
                    lateStart: 0,
                    lateFinish: 3,
                    totalFloat: 0,
                    isCritical: disc.severity === 'CRITICAL_HAZARD',
                    dependencies: [],
                  });
                  setActiveTab('TASKS');
                }}
              />
            </div>
          )}

          {activeTab === 'CONTACTS' && (
            <div className="relative z-10 h-full flex flex-col">
              <ConstructionWatermark type="overview" opacity={0.05} />
              <ProjectContactsModule
                currentProject={currentProject}
                allProjects={projects}
                currentUser={currentUser}
                contacts={contacts}
                onAddContact={handleAddContact}
                onUpdateContact={handleUpdateContact}
                onDeleteContact={handleDeleteContact}
              />
            </div>
          )}

          {activeTab === 'TEAM' && (
            <div className="relative z-10">
              <ConstructionWatermark type="overview" opacity={0.06} />
              <ProjectTeamView
                project={currentProject || projects[0]}
                currentUser={currentUser}
                allUsers={users}
              />
            </div>
          )}
        </main>
      </div>

      {/* Android Floating Action Button (FAB) */}
      <AndroidFAB
        onNavigate={setActiveTab}
        onOpenDailyReport={() => setShowDailyReportModal(true)}
      />

      {/* Android Material 3 Bottom Navigation Bar */}
      <AndroidBottomNav
        activeTab={activeTab}
        onNavigate={setActiveTab}
        activeDefectCount={activeDefectsCount}
        openInstructionsCount={openInstructionsCount}
        onOpenInstallModal={() => setShowInstallModal(true)}
      />
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] flex flex-col items-center justify-center font-sans antialiased selection:bg-stone-200 selection:text-stone-900 overflow-x-hidden">
      {/* Device Mode Switcher Banner (Only shown on wide desktop screens for testing preview) */}
      <div className="w-full bg-white border-b border-stone-200 px-4 py-2 hidden md:flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-stone-900 text-[#FAF8F5] flex items-center justify-center font-bold text-xs">
            <Building2 className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-stone-900 tracking-tight">Eclectic Companion Pro</span>
          <span className="hidden sm:inline-block text-[10px] px-1.5 py-0.5 bg-[#FAF8F5] text-stone-700 font-mono border border-stone-300">
            Field Engineering System
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Lookahead Trigger */}
          <button
            onClick={() => {
              triggerHaptic(20);
              setShowLookaheadModal(true);
            }}
            className="px-2.5 py-1 bg-[#FAF8F5] hover:bg-white text-stone-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-300 shadow-2xs"
          >
            <Bell className="w-3.5 h-3.5 text-stone-700" />
            <span>Lookahead & Dispatches</span>
          </button>

          {/* Quick Create Project Button */}
          <button
            onClick={() => setShowCreateProjectModal(true)}
            className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer border border-stone-900 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">+ New Project</span>
          </button>

          <div className="flex items-center bg-[#FAF8F5] p-0.5 border border-stone-300">
            <button
              onClick={() => {
                triggerHaptic(20);
                setDeviceMode('phone');
              }}
              className={`px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'phone'
                  ? 'bg-white text-stone-900 shadow-2xs border border-stone-300 font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Smartphone className="w-3 h-3" />
              <span>Mobile Phone</span>
            </button>
            <button
              onClick={() => {
                triggerHaptic(20);
                setDeviceMode('tablet');
              }}
              className={`px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'tablet'
                  ? 'bg-white text-stone-900 shadow-2xs border border-stone-300 font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Tablet className="w-3 h-3" />
              <span>Tablet</span>
            </button>
            <button
              onClick={() => {
                triggerHaptic(20);
                setDeviceMode('responsive');
              }}
              className={`px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'responsive'
                  ? 'bg-white text-stone-900 shadow-2xs border border-stone-300 font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Monitor className="w-3 h-3" />
              <span>Full Screen</span>
            </button>
          </div>

          <button
            onClick={() => {
              triggerHaptic(30);
              setShowInstallModal(true);
            }}
            className="px-2.5 py-1 bg-[#FAF8F5] hover:bg-white text-stone-800 border border-stone-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span className="hidden md:inline">Install App</span>
          </button>
        </div>
      </div>

      {/* Presentation Canvas */}
      <div className="flex-1 w-full flex items-center justify-center p-0 md:p-4 overflow-hidden h-full">
        {deviceMode === 'phone' && (
          <div className="w-full md:max-w-[420px] h-full md:h-[92vh] md:max-h-[890px] bg-white border border-stone-300 shadow-xl flex flex-col relative overflow-hidden">
            <div className="w-full h-full overflow-hidden flex flex-col bg-[#FDFCFB] relative">
              {renderWorkspace(true)}
            </div>
          </div>
        )}

        {deviceMode === 'tablet' && (
          <div className="w-full max-w-[1020px] h-[92vh] max-h-[960px] bg-white border border-stone-300 shadow-xl flex flex-col relative overflow-hidden">
            <div className="w-full h-full overflow-hidden flex flex-col bg-[#FDFCFB] relative">
              {renderWorkspace(false)}
            </div>
          </div>
        )}

        {deviceMode === 'responsive' && (
          <div className="w-full h-full min-h-screen md:h-[calc(100vh-45px)] flex flex-col bg-[#FDFCFB] overflow-hidden">
            {renderWorkspace(false)}
          </div>
        )}
      </div>

      {/* Lookahead Dispatch & Daily Intelligence Modal */}
      <LookaheadDispatchModal
        isOpen={showLookaheadModal}
        onClose={() => setShowLookaheadModal(false)}
        project={currentProject || projects[0]}
        stages={stages}
        tasks={tasks}
        inventory={materials}
      />

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={showCreateProjectModal}
        onClose={() => setShowCreateProjectModal(false)}
        onCreateProject={handleCreateProject}
      />

      {/* Universal Smart Command Palette (⌘K) */}
      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        onNavigate={(tab) => {
          setActiveTab(tab);
          setShowCommandPalette(false);
        }}
        allProjects={projects}
        currentProject={currentProject}
        onSelectProject={(proj) => {
          setCurrentProject(proj);
          setShowCommandPalette(false);
        }}
        tasks={tasks}
        onOpenCreateProject={() => {
          setShowCommandPalette(false);
          setShowCreateProjectModal(true);
        }}
        onOpenDailyReport={() => {
          setShowCommandPalette(false);
          setShowDailyReportModal(true);
        }}
        onOpenLookahead={() => {
          setShowCommandPalette(false);
          setShowLookaheadModal(true);
        }}
      />

      {/* Android Install PWA Modal */}
      <AndroidInstallModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
      />

      {/* Daily Site Report Modal */}
      {showDailyReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-2xs animate-in fade-in duration-200">
          <div
            className="w-full max-w-2xl bg-white border border-stone-300 p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-6 animate-in zoom-in-95 duration-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-stone-900 text-white flex items-center justify-center shadow-2xs">
                  <FileText className="w-5 h-5 text-stone-200" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 text-base">
                    Compiled Daily Site Report
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">
                    {currentProject?.name || 'Active Project'} • {currentDailyLog?.date || new Date().toISOString().slice(0, 10)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowDailyReportModal(false)}
                className="w-8 h-8 bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors cursor-pointer border border-stone-300"
              >
                ✕
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-[#FAF8F5] border border-stone-200">
                <div className="text-[10px] text-stone-500 uppercase font-bold">Weather</div>
                <div className="font-bold text-stone-900 mt-0.5">
                  {currentDailyLog?.weather.condition || 'Clear'}
                </div>
                <div className="text-[10px] text-stone-500">
                  {currentDailyLog?.weather.tempCelsius || 30}°C
                </div>
              </div>

              <div className="p-3 bg-[#FAF8F5] border border-stone-200">
                <div className="text-[10px] text-stone-500 uppercase font-bold">Headcount</div>
                <div className="font-bold text-stone-900 mt-0.5">
                  {currentDailyLog?.manpowerHeadcount.reduce((sum, h) => sum + h.count, 0) || 0} Artisans
                </div>
                <div className="text-[10px] text-stone-500">Active on Site</div>
              </div>

              <div className="p-3 bg-[#FAF8F5] border border-stone-200">
                <div className="text-[10px] text-stone-500 uppercase font-bold">Equipment</div>
                <div className="font-bold text-stone-900 mt-0.5">
                  {currentDailyLog?.equipmentOnSite.reduce((sum, e) => sum + e.operationalCount, 0) || 0} Plant Units
                </div>
                <div className="text-[10px] text-stone-500">Operational</div>
              </div>

              <div className="p-3 bg-[#FAF8F5] border border-stone-200">
                <div className="text-[10px] text-stone-500 uppercase font-bold">Quality QA</div>
                <div className="font-bold text-stone-900 mt-0.5">
                  {activeDefectsCount === 0 ? 'Passed' : `${activeDefectsCount} Defects`}
                </div>
                <div className="text-[10px] text-stone-500">Verified</div>
              </div>
            </div>

            {/* Work Executed Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                Summary of Work Executed
              </h4>
              <p className="text-xs text-stone-700 leading-relaxed p-3.5 bg-[#FAF8F5] border border-stone-200 font-sans">
                {currentDailyLog?.workExecutedSummary ||
                  'No formal site work summary entered for this date.'}
              </p>
            </div>

            {/* Signed Entries and Instructions */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  Signed Daily Entries ({currentDailyLog?.entries.length || 0})
                </h4>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {currentDailyLog?.entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3 bg-[#FAF8F5] border border-stone-200 text-xs flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900 flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 text-[10px] font-bold bg-white text-stone-800 border border-stone-300">
                          {entry.type}
                        </span>
                        {entry.authorName} ({entry.authorRole})
                      </span>
                      <span className="text-[10px] font-mono text-stone-500">{entry.timestamp ? new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '12:00'}</span>
                    </div>
                    <p className="text-stone-700 text-xs">{entry.content}</p>
                    <div className="text-[10px] font-mono text-stone-500 flex items-center gap-1">
                      <span>Signature:</span>
                      <span className="text-stone-800">{entry.signatureHash.substring(0, 16)}...</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Merkle Root Seal */}
            <div className="p-3 bg-stone-900 text-stone-200 flex items-center justify-between text-xs border border-stone-800">
              <div>
                <div className="text-[10px] text-stone-400 font-bold uppercase">
                  SHA-256 Merkle Daily Integrity Root
                </div>
                <div className="font-mono text-[11px] text-stone-300 truncate max-w-sm mt-0.5">
                  {currentDailyLog?.merkleDailyRootHash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-1 bg-stone-800 text-stone-200 border border-stone-700">
                Verified Sealed
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
