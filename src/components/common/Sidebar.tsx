import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  Receipt,
  Boxes,
  MapPin,
  Store,
  ScanEye,
  FileSignature,
  FileSpreadsheet,
  Layers,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export type NavigationTab =
  | 'OVERVIEW'
  | 'POW'
  | 'TASKS'
  | 'FINANCE'
  | 'INVENTORY'
  | 'SIDAP'
  | 'MARKETPLACE'
  | 'DEFECTS'
  | 'SITELOG'
  | 'DOCUMENTS';

interface SidebarProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  pendingTasksCount: number;
  activeDefectCount: number;
  openInstructionsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  pendingTasksCount,
  activeDefectCount,
  openInstructionsCount,
}) => {
  return (
    <aside id="app-sidebar" className="w-64 shrink-0 bg-slate-900 text-slate-300 flex flex-col justify-between border-r border-slate-800">
      <div className="py-4 flex flex-col gap-6 overflow-y-auto">
        {/* Core Project Suite */}
        <div>
          <div className="px-5 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Core Construction Suite</span>
            <span className="text-slate-500 font-mono text-[9px]">v2.5</span>
          </div>
          <nav className="space-y-0.5 px-3">
            <button
              id="nav-overview"
              onClick={() => onTabChange('OVERVIEW')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'OVERVIEW'
                  ? 'bg-amber-400/10 text-amber-400 font-semibold border border-amber-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4" />
                <span>Project Dashboard</span>
              </div>
              {activeTab === 'OVERVIEW' && <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
            </button>

            <button
              id="nav-pow"
              onClick={() => onTabChange('POW')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'POW'
                  ? 'bg-amber-400/10 text-amber-400 font-semibold border border-amber-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CalendarDays className="w-4 h-4" />
                <span>Program of Works (CPM)</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">
                56 Tasks
              </span>
            </button>

            <button
              id="nav-tasks"
              onClick={() => onTabChange('TASKS')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'TASKS'
                  ? 'bg-amber-400/10 text-amber-400 font-semibold border border-amber-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CheckSquare className="w-4 h-4" />
                <span>Work Tracking & Tasks</span>
              </div>
              {pendingTasksCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                  {pendingTasksCount}
                </span>
              )}
            </button>

            <button
              id="nav-finance"
              onClick={() => onTabChange('FINANCE')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'FINANCE'
                  ? 'bg-amber-400/10 text-amber-400 font-semibold border border-amber-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Receipt className="w-4 h-4" />
                <span>Finance & OCR Receipts</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-semibold">₦ NGN</span>
            </button>

            <button
              id="nav-inventory"
              onClick={() => onTabChange('INVENTORY')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'INVENTORY'
                  ? 'bg-amber-400/10 text-amber-400 font-semibold border border-amber-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Boxes className="w-4 h-4" />
                <span>Inventory & Deliveries</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Enterprise Modules */}
        <div>
          <div className="px-5 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Specialized Add-On Modules</span>
            <span className="text-amber-400 text-[10px] font-bold">5 Modules</span>
          </div>
          <nav className="space-y-0.5 px-3">
            {/* Module 1 */}
            <button
              id="nav-sidap"
              onClick={() => onTabChange('SIDAP')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'SIDAP'
                  ? 'bg-sky-400/10 text-sky-400 font-semibold border border-sky-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-sky-400" />
                <span>Module 1: SIDAP Site Assessment</span>
              </div>
              <span className="text-[9px] px-1 py-0.2 rounded bg-sky-950 text-sky-300 border border-sky-800 font-semibold">
                GIS/Rules
              </span>
            </button>

            {/* Module 2 */}
            <button
              id="nav-marketplace"
              onClick={() => onTabChange('MARKETPLACE')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'MARKETPLACE'
                  ? 'bg-emerald-400/10 text-emerald-400 font-semibold border border-emerald-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Store className="w-4 h-4 text-emerald-400" />
                <span>Module 2: Material Marketplace</span>
              </div>
              <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-semibold">
                GPS Radar
              </span>
            </button>

            {/* Module 3 */}
            <button
              id="nav-defects"
              onClick={() => onTabChange('DEFECTS')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'DEFECTS'
                  ? 'bg-rose-400/10 text-rose-400 font-semibold border border-rose-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ScanEye className="w-4 h-4 text-rose-400" />
                <span>Module 3: AI Defect & Safety</span>
              </div>
              {activeDefectCount > 0 ? (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 font-bold">
                  {activeDefectCount}
                </span>
              ) : (
                <span className="text-[9px] text-slate-500">Vision</span>
              )}
            </button>

            {/* Module 4 */}
            <button
              id="nav-sitelog"
              onClick={() => onTabChange('SITELOG')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'SITELOG'
                  ? 'bg-amber-400/10 text-amber-400 font-semibold border border-amber-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileSignature className="w-4 h-4 text-amber-400" />
                <span>Module 4: Site Log & Signatures</span>
              </div>
              {openInstructionsCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                  {openInstructionsCount} Open
                </span>
              )}
            </button>

            {/* Module 5 */}
            <button
              id="nav-documents"
              onClick={() => onTabChange('DOCUMENTS')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                activeTab === 'DOCUMENTS'
                  ? 'bg-indigo-400/10 text-indigo-400 font-semibold border border-indigo-400/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
                <span>Module 5: Document Viewers Hub</span>
              </div>
              <span className="text-[9px] px-1 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono">
                CAD/PDF/XLS
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* Footer Info & Security Seal */}
      <div className="p-3 m-3 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs">
        <div className="flex items-center gap-2 mb-1 text-slate-200 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-[11px] font-semibold">Integrity Verified</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          SHA-256 tamper-evident digital sign-off and Merkle root daily ledger active.
        </p>
      </div>
    </aside>
  );
};
