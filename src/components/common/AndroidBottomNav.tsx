import React, { useState } from 'react';
import {
  LayoutDashboard,
  ScanEye,
  FileSignature,
  ShoppingBag,
  MapPin,
  Menu,
  CalendarDays,
  CheckSquare2,
  Receipt as ReceiptIcon,
  Package,
  FolderOpen,
  X,
  Camera,
  Users as UsersIcon,
  PhoneCall,
  FileSpreadsheet,
  Compass,
  ArrowRight,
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
      id: 'BOQ' as NavigationTab,
      label: 'BOQ & Rates',
      icon: FileSpreadsheet,
      badge: 0,
    },
    {
      id: 'GEOBIM' as NavigationTab,
      label: 'Geo-BIM AR',
      icon: Compass,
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
      id: 'TASKS' as NavigationTab,
      label: 'Tasks',
      icon: CheckSquare2,
      badge: 0,
    },
  ];

  const moreItems = [
    { id: 'CONTACTS' as NavigationTab, label: 'Project Contacts Directory', icon: PhoneCall, desc: 'Call, WhatsApp & share site contacts' },
    { id: 'POW' as NavigationTab, label: 'Program of Works (Gantt & CPM)', icon: CalendarDays, desc: 'Critical path & milestone schedules' },
    { id: 'FINANCE' as NavigationTab, label: 'Finance & Receipts OCR', icon: ReceiptIcon, desc: 'Budgets & valuation certificates' },
    { id: 'INVENTORY' as NavigationTab, label: 'Inventory & Deliveries', icon: Package, desc: 'Stock levels & dispatch notes' },
    { id: 'SITELOG' as NavigationTab, label: 'Site Log & Signatures', icon: FileSignature, desc: 'Tamper-evident logs & approvals' },
    { id: 'MARKETPLACE' as NavigationTab, label: 'Materials Marketplace', icon: ShoppingBag, desc: 'Direct supply & bulk ordering' },
    { id: 'SIDAP' as NavigationTab, label: 'SIDAP Site Feasibility', icon: MapPin, desc: 'Soil profiles & risk assessments' },
    { id: 'DOCUMENTS' as NavigationTab, label: 'Document Hub & CAD Viewer', icon: FolderOpen, desc: 'Blueprints, drawings & specs' },
    { id: 'CATALOG' as NavigationTab, label: 'Site Photos & Catalog', icon: Camera, desc: 'Progressive visual documentation' },
    { id: 'TEAM' as NavigationTab, label: 'Project Team & RBAC', icon: UsersIcon, desc: 'Members & permission matrix' },
  ];

  const isMoreActive = moreItems.some((item) => item.id === activeTab);

  return (
    <>
      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-2 py-1.5 flex items-center justify-around shadow-lg safe-area-pb">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className="flex-1 flex flex-col items-center justify-center py-1 relative group"
            >
              <div
                className={`relative px-3.5 py-1 rounded-full transition-all duration-200 flex items-center justify-center ${
                  isActive
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.badge > 0 && (
                  <span
                    className={`absolute -top-1 -right-1 min-w-4 h-4 px-1 text-[9px] font-bold rounded-full flex items-center justify-center shadow-xs ${
                      item.badgeColor || 'bg-stone-900 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] tracking-tight mt-1 font-semibold transition-colors ${
                  isActive ? 'text-stone-900 font-bold' : 'text-stone-500'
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
          className="flex-1 flex flex-col items-center justify-center py-1 relative group"
        >
          <div
            className={`relative px-3.5 py-1 rounded-full transition-all duration-200 flex items-center justify-center ${
              isMoreActive
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            <Menu className="w-4 h-4" />
          </div>
          <span
            className={`text-[10px] tracking-tight mt-1 font-semibold transition-colors ${
              isMoreActive ? 'text-stone-900 font-bold' : 'text-stone-500'
            }`}
          >
            More
          </span>
        </button>
      </nav>

      {/* Modern Bottom Sheet Modal */}
      {showMoreMenu && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setShowMoreMenu(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl border-t border-stone-200 p-5 shadow-2xl animate-in slide-in-from-bottom-8 duration-200 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sheet Handle */}
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-3">
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  All Construction Modules
                </h3>
                <p className="text-xs text-stone-500">Eclectic Companion Pro Suite</p>
              </div>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Additional Navigation Links */}
            <div className="space-y-1">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const isItemActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all ${
                      isItemActive
                        ? 'bg-[#F4EFE6] text-stone-900 border border-[#C5B49D] font-bold'
                        : 'hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isItemActive ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-stone-900">{item.label}</div>
                        <div className="text-[11px] text-stone-500 mt-0.5">{item.desc}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-300 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
