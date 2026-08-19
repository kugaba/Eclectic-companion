import React, { useState } from 'react';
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
  Compass,
  FileText,
  Camera,
  Users,
  PhoneCall,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface SidebarProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  pendingTasksCount: number;
  activeDefectCount: number;
  openInstructionsCount: number;
  contactsCount?: number;
}

interface NavSection {
  title: string;
  items: Array<{
    id: NavigationTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string | number;
    badgeColor?: string;
    tag?: string;
  }>;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  pendingTasksCount,
  activeDefectCount,
  openInstructionsCount,
  contactsCount,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const SECTIONS: NavSection[] = [
    {
      title: 'Plan & Cost',
      items: [
        { id: 'OVERVIEW', label: 'Project Dashboard', icon: LayoutDashboard },
        {
          id: 'BOQ',
          label: 'BOQ & Artisan Rates',
          icon: FileSpreadsheet,
          tag: '70% AI',
          badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
        },
        { id: 'POW', label: 'Program of Works (CPM)', icon: CalendarDays, tag: 'Gantt' },
        { id: 'FINANCE', label: 'Finance & Receipts OCR', icon: Receipt },
      ],
    },
    {
      title: 'Field & Site AR',
      items: [
        {
          id: 'GEOBIM',
          label: 'Geo-BIM AR 3D Verify',
          icon: Compass,
          tag: '3D AR',
          badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
        },
        {
          id: 'DEFECTS',
          label: 'AI Defect Scanner',
          icon: ScanEye,
          badge: activeDefectCount > 0 ? activeDefectCount : undefined,
          badgeColor: 'bg-rose-100 text-rose-700 font-bold',
        },
        {
          id: 'SITELOG',
          label: 'Site Log & Signatures',
          icon: FileSignature,
          badge: openInstructionsCount > 0 ? openInstructionsCount : undefined,
          badgeColor: 'bg-amber-100 text-amber-800',
        },
      ],
    },
    {
      title: 'Execution & Logistics',
      items: [
        {
          id: 'TASKS',
          label: 'Work Tasks & Kanban',
          icon: CheckSquare,
          badge: pendingTasksCount > 0 ? pendingTasksCount : undefined,
          badgeColor: 'bg-stone-200 text-stone-800 font-bold',
        },
        { id: 'INVENTORY', label: 'Inventory & Deliveries', icon: Package },
        { id: 'MARKETPLACE', label: 'Materials Marketplace', icon: Store },
      ],
    },
    {
      title: 'Intelligence & Specs',
      items: [
        {
          id: 'CONTACTS',
          label: 'Project Contacts & Roster',
          icon: PhoneCall,
          badge: contactsCount && contactsCount > 0 ? contactsCount : undefined,
          badgeColor: 'bg-emerald-100 text-emerald-800 font-bold',
        },
        { id: 'TEAM', label: 'Project Team & RBAC', icon: Users },
        { id: 'DOCUMENTS', label: 'Document Hub & CAD', icon: FileText },
        { id: 'CATALOG', label: 'Photos & Catalog', icon: Camera },
        { id: 'SIDAP', label: 'SIDAP Feasibility', icon: MapPin, tag: 'AI' },
      ],
    },
  ];

  return (
    <aside
      id="app-sidebar"
      className={`shrink-0 bg-white border-r border-stone-200/80 flex flex-col justify-between transition-all duration-300 select-none ${
        isCollapsed ? 'w-16' : 'w-60 lg:w-64'
      }`}
    >
      {/* Navigation Sections */}
      <div className="py-3 px-2 flex flex-col gap-4 overflow-y-auto overflow-x-hidden flex-1">
        {SECTIONS.map((section, idx) => (
          <div key={idx}>
            {!isCollapsed && (
              <div className="px-3 mb-1.5 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                {section.title}
              </div>
            )}
            {isCollapsed && <div className="h-px bg-stone-100 my-2 mx-2" />}

            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    id={`nav-${item.id.toLowerCase()}`}
                    onClick={() => {
                      triggerHaptic(15);
                      onTabChange(item.id);
                    }}
                    title={isCollapsed ? item.label : undefined}
                    className={`w-full flex items-center ${
                      isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2'
                    } rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-stone-900 text-white shadow-xs'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-950'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#C5B49D]'
                            : 'text-stone-500 group-hover:text-stone-800'
                        }`}
                      />
                      {!isCollapsed && (
                        <span className="truncate text-left">{item.label}</span>
                      )}
                    </div>

                    {!isCollapsed && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.tag && (
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md border ${
                              isActive
                                ? 'bg-stone-800 text-[#E6DDD2] border-stone-700'
                                : item.badgeColor || 'bg-stone-100 text-stone-600 border-stone-200'
                            }`}
                          >
                            {item.tag}
                          </span>
                        )}
                        {item.badge !== undefined && (
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                              isActive
                                ? 'bg-stone-800 text-white'
                                : item.badgeColor || 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Collapse Toggle Footer */}
      <div className="p-2 border-t border-stone-100 bg-[#FDFCFB]">
        <button
          onClick={() => {
            triggerHaptic(10);
            setIsCollapsed(!isCollapsed);
          }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 text-xs font-semibold transition-colors"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="text-[11px] text-stone-400">Collapse menu</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
