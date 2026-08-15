import React, { useState, useEffect } from 'react';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { AndroidStatusBar } from './components/common/AndroidStatusBar';
import { AndroidBottomNav } from './components/common/AndroidBottomNav';
import { AndroidFAB } from './components/common/AndroidFAB';
import { AndroidInstallModal } from './components/common/AndroidInstallModal';
import { CreateProjectModal } from './components/common/CreateProjectModal';
import { LoginPage } from './components/auth/LoginPage';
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
import {
  loadStoredData,
  saveStoredData,
  removeStoredData,
  clearAllStoredData,
} from './services/storage';
import {
  Project,
  User,
  NavigationTab,
  POWStage,
  Task,
  Receipt,
  InventoryItem,
  DeliveryRecord,
  SidapAssessment,
  MarketplaceProduct,
  MarketplaceVendor,
  PurchaseOrder,
  DefectDetectionRun,
  DailySiteLog,
  SiteLogEntry,
  DocumentViewerAsset,
} from './types';
import {
  INITIAL_PROJECTS,
  INITIAL_USERS,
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
} from './data/mockDatabase';
import {
  FileText,
  X,
  CheckCircle2,
  Download,
  ShieldCheck,
  Smartphone,
  Plus,
  Building2,
  Layers,
  LogOut,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { triggerHaptic } from './utils/haptics';

export function App() {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    return loadStoredData<User | null>('eclectic_auth_user', null);
  });

  // Projects State
  const [projects, setProjects] = useState<Project[]>(() => {
    return loadStoredData<Project[]>('eclectic_projects', INITIAL_PROJECTS);
  });

  const [currentProject, setCurrentProject] = useState<Project | null>(() => {
    const storedProjects = loadStoredData<Project[]>('eclectic_projects', INITIAL_PROJECTS);
    const storedCurrentId = loadStoredData<string | null>('eclectic_current_project_id', null);
    if (storedCurrentId) {
      const found = storedProjects.find((p) => p.id === storedCurrentId);
      if (found) return found;
    }
    return storedProjects[0] || null;
  });

  // Modals
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showDailyReportModal, setShowDailyReportModal] = useState(false);

  // Users list (can include current user and team members)
  const [users, setUsers] = useState<User[]>(() => {
    return loadStoredData<User[]>('eclectic_all_users', INITIAL_USERS);
  });

  // Navigation
  const [activeTab, setActiveTab] = useState<NavigationTab>('OVERVIEW');

  // Android View Simulation State
  const [deviceMode, setDeviceMode] = useState<'phone' | 'tablet' | 'responsive'>('phone');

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
    return loadStoredData<DefectDetectionRun[]>('eclectic_defect_runs', INITIAL_DEFECT_RUNS);
  });

  const [dailyLogs, setDailyLogs] = useState<DailySiteLog[]>(() => {
    return loadStoredData<DailySiteLog[]>('eclectic_daily_logs', INITIAL_DAILY_SITE_LOGS);
  });

  const [documents, setDocuments] = useState<DocumentViewerAsset[]>(() => {
    return loadStoredData<DocumentViewerAsset[]>('eclectic_documents', INITIAL_DOCUMENT_ASSETS);
  });

  // Sync to localStorage
  useEffect(() => {
    saveStoredData('eclectic_projects', projects);
  }, [projects]);

  useEffect(() => {
    saveStoredData('eclectic_current_project_id', currentProject?.id || null);
  }, [currentProject]);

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
    saveStoredData('eclectic_defect_runs', defectRuns);
  }, [defectRuns]);

  useEffect(() => {
    saveStoredData('eclectic_daily_logs', dailyLogs);
  }, [dailyLogs]);

  useEffect(() => {
    saveStoredData('eclectic_documents', documents);
  }, [documents]);

  const handleAddDocument = (newDoc: DocumentViewerAsset) => {
    setDocuments((prev) => [newDoc, ...prev]);
  };

  // Auth Handlers
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    saveStoredData('eclectic_auth_user', user);
    setUsers((prev) => {
      if (!prev.some((u) => u.id === user.id)) {
        const updated = [user, ...prev];
        saveStoredData('eclectic_all_users', updated);
        return updated;
      }
      return prev;
    });
    confetti({ particleCount: 50, spread: 70 });
  };

  const handleLogout = () => {
    triggerHaptic(30);
    removeStoredData('eclectic_auth_user');
    setCurrentUser(null);
  };

  // Project Creation Handler
  const handleCreateProject = (newProject: Project) => {
    setProjects((prev) => [newProject, ...prev]);
    setCurrentProject(newProject);

    // Auto-generate standard construction stages for the new project
    const defaultStages: POWStage[] = [
      {
        id: 'stage-sub-' + Date.now(),
        projectId: newProject.id,
        stageNumber: 1,
        name: 'Substructure & Foundation',
        description: 'Site excavation, blinding, foundation footing, and raft slab casting.',
        plannedDurationDays: 30,
        status: 'ACTIVE',
        progress: 10,
        startDate: newProject.startDate,
        endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        isCritical: true,
      },
      {
        id: 'stage-sup-' + Date.now(),
        projectId: newProject.id,
        stageNumber: 2,
        name: 'Superstructure Framing',
        description: 'Reinforced concrete columns, suspended beams, and deck slab casting.',
        plannedDurationDays: 45,
        status: 'PENDING',
        progress: 0,
        startDate: new Date(Date.now() + 31 * 86400000).toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 75 * 86400000).toISOString().slice(0, 10),
        isCritical: true,
      },
      {
        id: 'stage-blk-' + Date.now(),
        projectId: newProject.id,
        stageNumber: 3,
        name: 'Blockwork & Wall Enclosure',
        description: '9-inch and 6-inch vibro-compressed sandcrete masonry partitions.',
        plannedDurationDays: 35,
        status: 'PENDING',
        progress: 0,
        startDate: new Date(Date.now() + 76 * 86400000).toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 110 * 86400000).toISOString().slice(0, 10),
        isCritical: false,
      },
      {
        id: 'stage-mep-' + Date.now(),
        projectId: newProject.id,
        stageNumber: 4,
        name: 'MEP Services & Roof Covering',
        description: 'First-fix electrical piping, plumbing conduits, and aluminum stone-coated roofing.',
        plannedDurationDays: 40,
        status: 'PENDING',
        progress: 0,
        startDate: new Date(Date.now() + 111 * 86400000).toISOString().slice(0, 10),
        endDate: new Date(Date.now() + 150 * 86400000).toISOString().slice(0, 10),
        isCritical: true,
      },
      {
        id: 'stage-fin-' + Date.now(),
        projectId: newProject.id,
        stageNumber: 5,
        name: 'Finishes, Plastering & Handover',
        description: 'Wall screeding, POP ceilings, vitrified tiling, sanitary fixtures, and LASBCA signoff.',
        plannedDurationDays: 30,
        status: 'PENDING',
        progress: 0,
        startDate: new Date(Date.now() + 151 * 86400000).toISOString().slice(0, 10),
        endDate: newProject.targetCompletionDate,
        isCritical: false,
      },
    ];

    setStages(defaultStages);
  };

  // Domain Handlers
  const handleUpdateTaskStatus = (taskId: string, newStatus: Task['status']) => {
    triggerHaptic('light');
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );
  };

  const handleAddTask = (newTask: Omit<Task, 'id'>) => {
    triggerHaptic('medium');
    const task: Task = {
      ...newTask,
      id: 'task-' + Date.now(),
    };
    setTasks((prev) => [task, ...prev]);
  };

  const handleAddReceipt = (newReceipt: Receipt) => {
    triggerHaptic('medium');
    setReceipts((prev) => [newReceipt, ...prev]);
    // Also update project spent amount
    if (currentProject) {
      const updatedSpent = (currentProject.spent || 0) + newReceipt.totalAmount;
      const updatedProject = { ...currentProject, spent: updatedSpent };
      setCurrentProject(updatedProject);
      setProjects((prev) =>
        prev.map((p) => (p.id === currentProject.id ? updatedProject : p))
      );
    }
  };

  const handleReceiveDelivery = (deliveryId: string) => {
    triggerHaptic('light');
    setDeliveries((prev) =>
      prev.map((d) => (d.id === deliveryId ? { ...d, qualityCheck: 'PASSED' } : d))
    );
  };

  const handleAddSidapAssessment = (ass: SidapAssessment) => {
    triggerHaptic('medium');
    setSidapAssessments((prev) => [ass, ...prev]);
  };

  const handleCreatePurchaseOrder = (po: PurchaseOrder) => {
    triggerHaptic('medium');
    setPurchaseOrders((prev) => [po, ...prev]);
  };

  const handleAddProduct = (prod: MarketplaceProduct) => {
    triggerHaptic('medium');
    setProducts((prev) => [prod, ...prev]);
  };

  const handleAddVendor = (vendor: MarketplaceVendor) => {
    triggerHaptic('medium');
    setVendors((prev) => [vendor, ...prev]);
  };

  const handleAddDefectRun = (run: DefectDetectionRun) => {
    triggerHaptic('medium');
    setDefectRuns((prev) => [run, ...prev]);
  };

  const handleAddSiteLogEntry = (entry: SiteLogEntry) => {
    triggerHaptic('medium');
    setDailyLogs((prev) => {
      if (prev.length === 0) {
        const newDailyLog: DailySiteLog = {
          id: 'log-' + new Date().toISOString().slice(0, 10),
          projectId: currentProject?.id || 'proj-main',
          date: new Date().toISOString().slice(0, 10),
          weather: { condition: 'SUNNY', tempCelsius: 30, impactOnWork: 'NONE' },
          manpowerHeadcount: [],
          equipmentOnSite: [],
          workExecutedSummary: entry.content,
          entries: [entry],
          photosCount: 0,
          defectsCount: 0,
          merkleDailyRootHash: entry.signatureHash || '',
          isClosedAndCertified: false,
        };
        return [newDailyLog];
      }
      return [
        {
          ...prev[0],
          entries: [entry, ...prev[0].entries],
        },
        ...prev.slice(1),
      ];
    });
  };

  const handleUpdateInstructionStatus = (
    entryId: string,
    status: NonNullable<SiteLogEntry['instructionStatus']>
  ) => {
    triggerHaptic('light');
    setDailyLogs((prev) => {
      if (prev.length === 0) return prev;
      return [
        {
          ...prev[0],
          entries: prev[0].entries.map((e) =>
            e.id === entryId ? { ...e, instructionStatus: status } : e
          ),
        },
        ...prev.slice(1),
      ];
    });
  };

  // If user is not authenticated, render Login Page
  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const currentDailyLog = dailyLogs[0] || null;
  const pendingTasksCount = tasks.filter((t) => t.status !== 'COMPLETED').length;
  const activeDefectsCount = defectRuns.reduce(
    (sum, run) => sum + run.defectsDetected.filter((d) => d.status !== 'RESOLVED').length,
    0
  );
  const openInstructionsCount = currentDailyLog
    ? currentDailyLog.entries.filter(
        (e) => e.type === 'INSTRUCTION' && (e.instructionStatus === 'OPEN' || e.instructionStatus === 'ACKNOWLEDGED')
      ).length
    : 0;

  // Inner Workspace rendering
  const renderWorkspace = (isPhoneLayout: boolean) => (
    <div className="flex-1 flex flex-col min-h-0 bg-[#F8FAFC] relative overflow-hidden">
      {/* Top Header */}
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
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Full sidebar is visible on desktop / tablet mode if not phone */}
        {!isPhoneLayout && (
          <Sidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            pendingTasksCount={pendingTasksCount}
            activeDefectCount={activeDefectsCount}
            openInstructionsCount={openInstructionsCount}
          />
        )}

        {/* Main Content Workspace Area */}
        <main className={`flex-1 overflow-y-auto w-full ${isPhoneLayout ? 'p-3 pb-24' : 'p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto'}`}>
          {activeTab === 'OVERVIEW' && (
            <ProjectOverview
              project={currentProject}
              stages={stages}
              tasks={tasks}
              defectRuns={defectRuns}
              dailyLogs={dailyLogs}
              onNavigate={setActiveTab}
              onOpenCreateProject={() => setShowCreateProjectModal(true)}
            />
          )}

          {activeTab === 'POW' && (
            <ProgramOfWorksView
              project={currentProject || {
                id: 'proj-new',
                name: 'New Project Schedule',
                code: 'ECP-SITE',
                client: 'Private Client',
                location: 'Lagos',
                city: 'Lagos',
                coordinates: { lat: 6.5244, lng: 3.3792 },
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
            />
          )}

          {activeTab === 'TASKS' && (
            <TasksAndWorkView
              tasks={tasks}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              currentUserRole={currentUser.role}
              onAddTask={handleAddTask}
            />
          )}

          {activeTab === 'FINANCE' && (
            <FinanceReceiptsView
              project={currentProject}
              receipts={receipts}
              onAddReceipt={handleAddReceipt}
            />
          )}

          {activeTab === 'INVENTORY' && (
            <InventoryDeliveriesView
              materials={materials}
              deliveries={deliveries}
              onNavigateToMarketplace={() => setActiveTab('MARKETPLACE')}
              onReceiveDelivery={handleReceiveDelivery}
            />
          )}

          {activeTab === 'SIDAP' && (
            <SidapModule
              assessments={sidapAssessments}
              onAddAssessment={handleAddSidapAssessment}
            />
          )}

          {activeTab === 'MARKETPLACE' && (
            <MarketplaceModule
              products={products}
              vendors={vendors}
              purchaseOrders={purchaseOrders}
              onCreatePurchaseOrder={handleCreatePurchaseOrder}
              onAddProduct={handleAddProduct}
              onAddVendor={handleAddVendor}
            />
          )}

          {activeTab === 'DEFECTS' && (
            <DefectDetectionModule
              defectRuns={defectRuns}
              onAddDefectRun={handleAddDefectRun}
              onGenerateCorrectionTask={(task) => {
                handleAddTask(task);
                setActiveTab('TASKS');
              }}
            />
          )}

          {activeTab === 'SITELOG' && (
            <SiteLogSignaturesModule
              dailyLog={currentDailyLog}
              currentUser={currentUser}
              onAddEntry={handleAddSiteLogEntry}
              onUpdateInstructionStatus={handleUpdateInstructionStatus}
            />
          )}

          {activeTab === 'DOCUMENTS' && (
            <DocumentViewersHub documents={documents} onAddDocument={handleAddDocument} />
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
    <div className="min-h-screen w-full bg-slate-950 flex flex-col items-center justify-center font-sans antialiased selection:bg-amber-400 selection:text-slate-950 overflow-x-hidden">
      {/* Device Mode Switcher Banner (Floating at top for easy desktop testing) */}
      <div className="w-full bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between z-30 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-xs">
            <Smartphone className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-white tracking-tight">Android Mobile Edition</span>
          <span className="hidden sm:inline-block text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
            PWA Standalone Ready
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Create Project Button */}
          <button
            onClick={() => setShowCreateProjectModal(true)}
            className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">+ New Project</span>
          </button>

          <div className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700">
            <button
              onClick={() => {
                triggerHaptic(20);
                setDeviceMode('phone');
              }}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'phone'
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3 h-3" />
              <span>Pixel 8</span>
            </button>
            <button
              onClick={() => {
                triggerHaptic(20);
                setDeviceMode('tablet');
              }}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'tablet'
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Galaxy Tab</span>
            </button>
            <button
              onClick={() => {
                triggerHaptic(20);
                setDeviceMode('responsive');
              }}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'responsive'
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>Full Screen</span>
            </button>
          </div>

          <button
            onClick={() => {
              triggerHaptic(30);
              setShowInstallModal(true);
            }}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-400/30 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span className="hidden md:inline">Install Android App</span>
          </button>
        </div>
      </div>

      {/* Android Device Canvas Presentation */}
      <div className="flex-1 w-full flex items-center justify-center p-0 md:p-6 overflow-hidden">
        {deviceMode === 'phone' && (
          /* Android Flagship Phone Frame */
          <div className="w-full max-w-[420px] h-[92vh] max-h-[890px] bg-slate-950 rounded-[44px] p-3 shadow-2xl border-[6px] border-slate-800 ring-1 ring-slate-700/50 flex flex-col relative overflow-hidden">
            {/* Front Camera Punch-hole Cutout */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-black border-2 border-slate-800 z-50 flex items-center justify-center pointer-events-none">
              <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
            </div>

            {/* Inner Phone Screen */}
            <div className="w-full h-full rounded-[34px] overflow-hidden flex flex-col bg-[#F8FAFC] relative shadow-inner">
              <AndroidStatusBar />
              {renderWorkspace(true)}

              {/* Android Navigation Bar Pill */}
              <div className="w-full h-4 bg-slate-900 flex items-center justify-center shrink-0 z-50">
                <div className="w-32 h-1 bg-slate-500 rounded-full" />
              </div>
            </div>
          </div>
        )}

        {deviceMode === 'tablet' && (
          /* Android Tablet Frame */
          <div className="w-full max-w-[860px] h-[90vh] max-h-[920px] bg-slate-950 rounded-[36px] p-3.5 shadow-2xl border-[6px] border-slate-800 ring-1 ring-slate-700/50 flex flex-col relative overflow-hidden">
            {/* Tablet Camera */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-black border border-slate-700 z-50 pointer-events-none" />

            <div className="w-full h-full rounded-[26px] overflow-hidden flex flex-col bg-[#F8FAFC] relative">
              <AndroidStatusBar />
              {renderWorkspace(false)}

              {/* Android Navigation Pill */}
              <div className="w-full h-4 bg-slate-900 flex items-center justify-center shrink-0 z-50">
                <div className="w-40 h-1 bg-slate-500 rounded-full" />
              </div>
            </div>
          </div>
        )}

        {deviceMode === 'responsive' && (
          /* Native Full Screen App */
          <div className="w-full h-[calc(100vh-45px)] flex flex-col bg-[#F8FAFC] overflow-hidden">
            <AndroidStatusBar />
            {renderWorkspace(false)}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={showCreateProjectModal}
        onClose={() => setShowCreateProjectModal(false)}
        onCreateProject={handleCreateProject}
      />

      {/* Android Install PWA Modal */}
      <AndroidInstallModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
      />

      {/* Daily Site Report Modal */}
      {showDailyReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-6 animate-in zoom-in-95 duration-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                  <FileText className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Compiled Daily Site Report
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {currentProject?.name || 'Active Project'} • {currentDailyLog?.date || new Date().toISOString().slice(0, 10)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowDailyReportModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Weather</div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {currentDailyLog?.weather.condition || 'Clear'}
                </div>
                <div className="text-[10px] text-slate-500">
                  {currentDailyLog?.weather.tempCelsius || 30}°C
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Artisan Count</div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {currentDailyLog?.manpowerHeadcount.reduce((a, b) => a + b.count, 0) || 0} Active
                </div>
                <div className="text-[10px] text-emerald-600 font-semibold">Tracked On-Site</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Total Tasks</div>
                <div className="font-bold text-slate-900 mt-0.5">{tasks.length}</div>
                <div className="text-[10px] text-slate-500">
                  {tasks.filter((t) => t.status === 'COMPLETED').length} Done
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-400 uppercase font-bold">Active Defects</div>
                <div className="font-bold text-rose-600 mt-0.5">{activeDefectsCount}</div>
                <div className="text-[10px] text-slate-500">QA/HSE Items</div>
              </div>
            </div>

            {/* Work Execution Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Work Executed Summary
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {currentDailyLog?.workExecutedSummary ||
                  'Active site operations, quality verification, and engineering signoffs.'}
              </p>
            </div>

            {/* Cryptographic Merkle Signatures */}
            <div className="p-4 bg-slate-900 text-slate-300 rounded-2xl space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-amber-400 font-bold">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>SHA-256 Merkle Ledger Signoff</span>
                </span>
                <span className="text-emerald-400 text-[10px]">Verified Audit Proof</span>
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                Root: {currentDailyLog?.merkleDailyRootHash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowDailyReportModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  triggerHaptic(50);
                  confetti({ particleCount: 30, spread: 50 });
                  setShowDailyReportModal(false);
                }}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>Export Official LASPPPA PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
