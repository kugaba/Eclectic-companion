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
  ChevronRight,
  Image as ImageIcon,
  Users as UsersIcon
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
    triggerHaptic(20);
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
      badgeColor: 'bg-stone-700 text-white',
    },
    {
      id: 'SITELOG' as NavigationTab,
      label: 'Site Log',
      icon: FileSignature,
      badge: openInstructionsCount,
      badgeColor: 'bg-stone-800 text-white',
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
    { id: 'CATALOG' as NavigationTab, label: 'Site Photos & Catalog', icon: ImageIcon, desc: 'Photo log, notes & printable report' },
    { id: 'TEAM' as NavigationTab, label: 'Project Team & RBAC', icon: UsersIcon, desc: 'Invite members & manage permissions' },
  ];

  const isMoreActive = moreItems.some((item) => item.id === activeTab);

  return (
    <>
      {/* Android Bottom Navigation Bar with White, Grey & Beige minimalist straight lines */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F5] border-t border-stone-300 px-2 py-1 flex items-center justify-around shadow-sm safe-area-pb">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className="flex-1 flex flex-col items-center justify-center py-1.5 relative group transition-all"
            >
              {/* Straight Line Active Indicator */}
              <div
                className={`relative px-3.5 py-1 transition-all duration-150 flex items-center justify-center ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-2xs border border-stone-900'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.2]' : 'stroke-[1.8]'}`} />
                {item.badge > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 text-[10px] font-bold flex items-center justify-center shadow-xs ${
                      item.badgeColor || 'bg-stone-700 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] tracking-tight mt-1 font-medium transition-colors ${
                  isActive ? 'text-stone-900 font-bold' : 'text-stone-600'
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
            triggerHaptic(20);
            setShowMoreMenu(true);
          }}
          className="flex-1 flex flex-col items-center justify-center py-1.5 relative group"
        >
          <div
            className={`relative px-3.5 py-1 transition-all duration-150 flex items-center justify-center ${
              isMoreActive
                ? 'bg-stone-900 text-white shadow-2xs border border-stone-900'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Menu className={`w-5 h-5 ${isMoreActive ? 'stroke-[2.2]' : 'stroke-[1.8]'}`} />
          </div>
          <span
            className={`text-[10px] tracking-tight mt-1 font-medium transition-colors ${
              isMoreActive ? 'text-stone-900 font-bold' : 'text-stone-600'
            }`}
          >
            More
          </span>
        </button>
      </nav>

      {/* Android Bottom Sheet for "More" Navigation in white/beige */}
      {showMoreMenu && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-stone-900/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div
            className="w-full bg-[#FAF8F5] border-t border-stone-300 p-5 shadow-xl animate-in slide-in-from-bottom-8 duration-200 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet Handle */}
            <div className="w-12 h-1 bg-stone-300 mx-auto mb-4" />

            <div className="flex items-center justify-between pb-3 border-b border-stone-300 mb-3">
              <div>
                <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-stone-700" />
                  Additional Modules
                </h3>
                <p className="text-xs text-stone-500">Eclectic Companion Pro Construction Suite</p>
              </div>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="w-8 h-8 bg-white hover:bg-stone-100 text-stone-700 flex items-center justify-center transition-colors border border-stone-300"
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
                    className={`w-full flex items-center justify-between p-3 text-left transition-all border ${
                      isItemActive
                        ? 'bg-white border-stone-900 text-stone-950 font-bold border-l-4'
                        : 'bg-white hover:bg-[#F5F2EC] border-stone-200 text-stone-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 flex items-center justify-center border ${
                          isItemActive ? 'bg-stone-900 text-white border-stone-900' : 'bg-[#FAF8F5] text-stone-700 border-stone-300'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className={`text-xs font-semibold ${isItemActive ? 'text-stone-950' : 'text-stone-900'}`}>
                          {item.label}
                        </div>
                        <div className={`text-[11px] ${isItemActive ? 'text-stone-700' : 'text-stone-500'}`}>
                          {item.desc}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isItemActive ? 'text-stone-900' : 'text-stone-400'}`} />
                  </button>
                );
              })}
            </div>

            {/* Install Banner inside More Menu */}
            <div className="p-3 bg-white border border-stone-300 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-stone-900 text-white flex items-center justify-center shrink-0 border border-stone-900">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-stone-900">Install Mobile App</div>
                  <div className="text-[10px] text-stone-500">Add to Home Screen for Offline Access</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowMoreMenu(false);
                  onOpenInstallModal();
                }}
                className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-[11px] transition-colors border border-stone-900 shadow-2xs"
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
