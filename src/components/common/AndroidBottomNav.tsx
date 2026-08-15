import React, { useState } from 'react';
import {
  LayoutDashboard,
  ScanEye,
  FileSignature,
  ShoppingBag,
  ClipboardCheck,
  Menu,
  CalendarDays,
  CheckSquare2,
  Receipt as ReceiptIcon,
  Boxes,
  FolderOpen,
  X,
  Smartphone,
  Download,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface AndroidBottomNavProps {
  activeTab: NavigationTab;
  onNavigate: (tab: NavigationTab) => void;
  activeDefectCount: number;
  openInstructionsCount: number;
  onOpenInstallModal: () => void;
}

export const AndroidBottomNav: React.FC<AndroidBottomNavProps> = ({
  activeTab,
  onNavigate,
  activeDefectCount,
  openInstructionsCount,
  onOpenInstallModal,
}) => {
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const handleSelect = (tab: NavigationTab) => {
    triggerHaptic('light');
    onNavigate(tab);
    setShowMoreMenu(false);
  };

  const navItems = [
    {
      id: 'OVERVIEW' as NavigationTab,
      label: 'Overview',
      icon: LayoutDashboard,
      badge: 0,
    },
    {
      id: 'DEFECTS' as NavigationTab,
      label: 'Defect AI',
      icon: ScanEye,
      badge: activeDefectCount,
      badgeColor: 'bg-rose-500 text-white',
    },
    {
      id: 'SITELOG' as NavigationTab,
      label: 'Site Log',
      icon: FileSignature,
      badge: openInstructionsCount,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      id: 'MARKETPLACE' as NavigationTab,
      label: 'Materials',
      icon: ShoppingBag,
      badge: 0,
    },
    {
      id: 'SIDAP' as NavigationTab,
      label: 'SIDAP',
      icon: ClipboardCheck,
      badge: 0,
    },
  ];

  const moreItems = [
    { id: 'POW' as NavigationTab, label: 'Program of Works (Gantt)', icon: CalendarDays, desc: 'Critical path & stage tracking' },
    { id: 'TASKS' as NavigationTab, label: 'Tasks & Site Work', icon: CheckSquare2, desc: 'Trade assignments & Kanban' },
    { id: 'FINANCE' as NavigationTab, label: 'Finance & Receipts', icon: ReceiptIcon, desc: 'Cost tracking & valuation certificates' },
    { id: 'INVENTORY' as NavigationTab, label: 'Inventory & Deliveries', icon: Boxes, desc: 'Stock levels & waybills' },
    { id: 'DOCUMENTS' as NavigationTab, label: 'Document Viewers Hub', icon: FolderOpen, desc: 'Drawings, BOQ & CAD plans' },
  ];

  const isMoreActive = moreItems.some((item) => item.id === activeTab);

  return (
    <>
      {/* Android Bottom Navigation Bar (Material 3 Style) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-2 py-1 flex items-center justify-around shadow-2xl safe-area-pb">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className="flex-1 flex flex-col items-center justify-center py-1 relative group transition-all"
            >
              {/* Material 3 Active Indicator Pill */}
              <div
                className={`relative px-4 py-1 rounded-full transition-all duration-200 flex items-center justify-center ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                    : 'text-slate-400 group-hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
                {item.badge > 0 && (
                  <span
                    className={`absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center shadow-xs ${
                      item.badgeColor || 'bg-rose-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] tracking-tight mt-0.5 font-medium transition-colors ${
                  isActive ? 'text-amber-400 font-bold' : 'text-slate-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}

        {/* More Menu Toggle */}
        <button
          onClick={() => {
            triggerHaptic('light');
            setShowMoreMenu(true);
          }}
          className="flex-1 flex flex-col items-center justify-center py-1 relative group"
        >
          <div
            className={`relative px-4 py-1 rounded-full transition-all duration-200 flex items-center justify-center ${
              isMoreActive
                ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                : 'text-slate-400 group-hover:text-slate-200'
            }`}
          >
            <Menu className={`w-5 h-5 ${isMoreActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
          </div>
          <span
            className={`text-[10px] tracking-tight mt-0.5 font-medium transition-colors ${
              isMoreActive ? 'text-amber-400 font-bold' : 'text-slate-400'
            }`}
          >
            More
          </span>
        </button>
      </nav>

      {/* Android Bottom Sheet for "More" Navigation */}
      {showMoreMenu && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="w-full bg-slate-900 border-t border-slate-800 rounded-t-3xl p-5 shadow-2xl animate-in slide-in-from-bottom-8 duration-300 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet Handle */}
            <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-amber-400" />
                  Additional Modules
                </h3>
                <p className="text-xs text-slate-400">Eclectic Companion Pro Android Suite</p>
              </div>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Additional Navigation Links */}
            <div className="space-y-1.5 mb-5">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const isItemActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all ${
                      isItemActive
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'bg-slate-800/60 hover:bg-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          isItemActive ? 'bg-slate-950 text-amber-400' : 'bg-slate-700 text-amber-400'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className={`text-xs font-semibold ${isItemActive ? 'text-slate-950' : 'text-white'}`}>
                          {item.label}
                        </div>
                        <div className={`text-[11px] ${isItemActive ? 'text-slate-800' : 'text-slate-400'}`}>
                          {item.desc}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isItemActive ? 'text-slate-950' : 'text-slate-500'}`} />
                  </button>
                );
              })}
            </div>

            {/* Android PWA Install Banner inside More Menu */}
            <div className="p-3 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Install Android App</div>
                  <div className="text-[10px] text-slate-400">Add to Home Screen for Offline Access</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowMoreMenu(false);
                  onOpenInstallModal();
                }}
                className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] rounded-lg transition-colors shadow-xs"
              >
                Install
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
