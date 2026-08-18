import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  Receipt,
  Package,
  MapPin,
  Store,
  ScanEye,
  FileSignature,
  FileSpreadsheet,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { NavigationTab } from '../../types';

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
    <aside id="app-sidebar" className="w-64 shrink-0 bg-[#FAF8F5] text-stone-800 flex flex-col justify-between border-r border-stone-200">
      <div className="py-4 flex flex-col gap-5 overflow-y-auto">
        {/* Core Project Suite */}
        <div>
          <div className="px-5 mb-2 text-[10px] font-bold text-stone-500 uppercase tracking-wider flex items-center justify-between">
            <span>Core Suite</span>
            <span className="text-stone-700 font-mono text-[10px] font-bold">PRO</span>
          </div>
          <nav className="space-y-1 px-3">
            <button
              id="nav-overview"
              onClick={() => onTabChange('OVERVIEW')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'OVERVIEW'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutDashboard className="w-4 h-4" />
                <span>Project Dashboard</span>
              </div>
              {activeTab === 'OVERVIEW' && <ChevronRight className="w-3.5 h-3.5" />}
            </button>

            <button
              id="nav-pow"
              onClick={() => onTabChange('POW')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'POW'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CalendarDays className="w-4 h-4" />
                <span>Program of Works (CPM)</span>
              </div>
              <span className={`text-[10px] px-1.5 py-0.5 font-mono border ${activeTab === 'POW' ? 'bg-stone-800 text-stone-200 border-stone-700' : 'bg-white text-stone-600 border-stone-300'}`}>
                Gantt
              </span>
            </button>

            <button
              id="nav-tasks"
              onClick={() => onTabChange('TASKS')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'TASKS'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CheckSquare className="w-4 h-4" />
                <span>Work Tracking & Tasks</span>
              </div>
              {pendingTasksCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 font-bold ${activeTab === 'TASKS' ? 'bg-stone-700 text-white' : 'bg-stone-200 text-stone-800 border border-stone-300'}`}>
                  {pendingTasksCount}
                </span>
              )}
            </button>

            <button
              id="nav-finance"
              onClick={() => onTabChange('FINANCE')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'FINANCE'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Receipt className="w-4 h-4" />
                <span>Finance & OCR Receipts</span>
              </div>
              <span className={`text-[10px] font-bold ${activeTab === 'FINANCE' ? 'text-stone-200' : 'text-stone-600'}`}>₦ / $</span>
            </button>

            <button
              id="nav-inventory"
              onClick={() => onTabChange('INVENTORY')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'INVENTORY'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Package className="w-4 h-4" />
                <span>Inventory & Deliveries</span>
              </div>
            </button>
          </nav>
        </div>

        {/* Specialized Modules */}
        <div>
          <div className="px-5 mb-2 text-[10px] font-bold text-stone-500 uppercase tracking-wider flex items-center justify-between">
            <span>Enterprise Modules</span>
            <span className="text-stone-600 text-[10px] font-bold">5 Modules</span>
          </div>
          <nav className="space-y-1 px-3">
            <button
              id="nav-sidap"
              onClick={() => onTabChange('SIDAP')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'SIDAP'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-stone-600" />
                <span>SIDAP Site Assessment</span>
              </div>
              <span className={`text-[9px] px-1 py-0.5 font-bold border ${activeTab === 'SIDAP' ? 'bg-stone-800 text-white border-stone-700' : 'bg-white text-stone-700 border-stone-300'}`}>
                GIS
              </span>
            </button>

            <button
              id="nav-marketplace"
              onClick={() => onTabChange('MARKETPLACE')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'MARKETPLACE'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Store className="w-4 h-4 text-stone-600" />
                <span>Material Marketplace</span>
              </div>
              <span className={`text-[9px] px-1 py-0.5 font-bold border ${activeTab === 'MARKETPLACE' ? 'bg-stone-800 text-white border-stone-700' : 'bg-white text-stone-700 border-stone-300'}`}>
                Radar
              </span>
            </button>

            <button
              id="nav-defects"
              onClick={() => onTabChange('DEFECTS')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'DEFECTS'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ScanEye className="w-4 h-4 text-stone-600" />
                <span>AI Defect & Safety</span>
              </div>
              {activeDefectCount > 0 ? (
                <span className="text-[10px] px-1.5 py-0.5 bg-stone-700 text-white font-bold">
                  {activeDefectCount}
                </span>
              ) : (
                <span className="text-[9px] text-stone-400 font-mono">Vision</span>
              )}
            </button>

            <button
              id="nav-sitelog"
              onClick={() => onTabChange('SITELOG')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'SITELOG'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileSignature className="w-4 h-4 text-stone-600" />
                <span>Site Log & Signatures</span>
              </div>
              {openInstructionsCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.5 bg-stone-200 text-stone-800 border border-stone-300 font-bold">
                  {openInstructionsCount} Open
                </span>
              )}
            </button>

            <button
              id="nav-documents"
              onClick={() => onTabChange('DOCUMENTS')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'DOCUMENTS'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-4 h-4 text-stone-600" />
                <span>Document Viewers Hub</span>
              </div>
              <span className={`text-[9px] px-1 py-0.5 font-mono border ${activeTab === 'DOCUMENTS' ? 'bg-stone-800 text-white border-stone-700' : 'bg-white text-stone-700 border-stone-300'}`}>
                CAD/BOQ
              </span>
            </button>

            <button
              id="nav-catalog"
              onClick={() => onTabChange('CATALOG')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'CATALOG'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Package className="w-4 h-4 text-stone-600" />
                <span>Photos, Notes & Catalog</span>
              </div>
              <span className={`text-[9px] px-1 py-0.5 font-mono border ${activeTab === 'CATALOG' ? 'bg-stone-800 text-white border-stone-700' : 'bg-white text-stone-700 border-stone-300'}`}>
                Dossier
              </span>
            </button>

            <button
              id="nav-team"
              onClick={() => onTabChange('TEAM')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold transition-colors cursor-pointer border ${
                activeTab === 'TEAM'
                  ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                  : 'text-stone-700 hover:bg-white hover:text-stone-950 border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-stone-600" />
                <span>Project Team & RBAC</span>
              </div>
              <span className={`text-[9px] px-1 py-0.5 font-mono border ${activeTab === 'TEAM' ? 'bg-stone-800 text-white border-stone-700' : 'bg-white text-stone-700 border-stone-300'}`}>
                Access
              </span>
            </button>
          </nav>
        </div>
      </div>

      {/* Footer Info & Security Seal */}
      <div className="p-3 m-3 bg-white border border-stone-200 text-xs">
        <div className="flex items-center gap-2 mb-1 text-stone-900 font-bold">
          <ShieldCheck className="w-4 h-4 text-stone-700 shrink-0" />
          <span className="text-[11px]">Integrity Verified</span>
        </div>
        <p className="text-[10px] text-stone-500 leading-relaxed">
          SHA-256 tamper-evident digital sign-off and Merkle root daily ledger active.
        </p>
      </div>
    </aside>
  );
};
