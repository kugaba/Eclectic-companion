import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  FileSpreadsheet,
  Compass,
  CalendarDays,
  CheckSquare,
  Receipt,
  Package,
  MapPin,
  Store,
  ScanEye,
  FileSignature,
  FileText,
  Users,
  PhoneCall,
  Plus,
  ArrowRight,
  Sparkles,
  Layers,
  X,
} from 'lucide-react';
import { NavigationTab, Project, Task } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: NavigationTab) => void;
  allProjects: Project[];
  currentProject: Project | null;
  onSelectProject: (proj: Project) => void;
  tasks: Task[];
  onOpenCreateProject?: () => void;
  onOpenDailyReport?: () => void;
  onOpenLookahead?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  allProjects,
  currentProject,
  onSelectProject,
  tasks,
  onOpenCreateProject,
  onOpenDailyReport,
  onOpenLookahead,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Keyboard shortcut listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open
        }
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const NAVIGATION_ITEMS: Array<{ id: NavigationTab; title: string; category: string; icon: React.ComponentType<{ className?: string }>; desc: string }> = [
    { id: 'OVERVIEW', title: 'Project Overview', category: 'General', icon: LayoutDashboard, desc: 'Key KPIs, progress, budget & milestone summary' },
    { id: 'BOQ', title: 'BOQ & Artisan Rates', category: 'Plan & Cost', icon: FileSpreadsheet, desc: 'Extract BOQ items & optimize 70% artisan pay rates' },
    { id: 'GEOBIM', title: 'Geo-BIM AR Verification', category: 'Field & Site', icon: Compass, desc: '3D BIM georeferencing & AR deviation verification' },
    { id: 'POW', title: 'Program of Works (CPM)', category: 'Plan & Cost', icon: CalendarDays, desc: 'Critical Path Method, stages & Gantt timeline' },
    { id: 'TASKS', title: 'Tasks & Work Tracking', category: 'Execution', icon: CheckSquare, desc: 'Kanban boards, field assignments & trade progress' },
    { id: 'FINANCE', title: 'Finance & Receipts OCR', category: 'Plan & Cost', icon: Receipt, desc: 'Budget tracking, OCR scan receipts & valuations' },
    { id: 'INVENTORY', title: 'Inventory & Deliveries', category: 'Execution', icon: Package, desc: 'Material logs, waybills & stock thresholds' },
    { id: 'SIDAP', title: 'SIDAP Site Feasibility', category: 'Intelligence', icon: MapPin, desc: 'Soil profile, flood risk, topography & zoning' },
    { id: 'MARKETPLACE', title: 'Materials Marketplace', category: 'Execution', icon: Store, desc: 'Direct sourcing, verified vendors & quote requests' },
    { id: 'DEFECTS', title: 'AI Defect Scanner', category: 'Field & Site', icon: ScanEye, desc: 'Computer vision analysis & safety hazard logging' },
    { id: 'SITELOG', title: 'Site Log & Signatures', category: 'Field & Site', icon: FileSignature, desc: 'Tamper-evident logs & digital client signoffs' },
    { id: 'DOCUMENTS', title: 'Document Hub & CAD', category: 'Intelligence', icon: FileText, desc: 'Blueprints, DWG/DXF viewer & structural specs' },
    { id: 'CATALOG', title: 'Photos & Catalog', category: 'Intelligence', icon: Layers, desc: 'Field image timeline & progressive photo archive' },
    { id: 'CONTACTS', title: 'Project Contacts Directory', category: 'Intelligence & Stakeholders', icon: PhoneCall, desc: 'Direct phone, WhatsApp & 1-tap vCard sharing for all site contacts' },
    { id: 'TEAM', title: 'Project Team & RBAC', category: 'Intelligence & Stakeholders', icon: Users, desc: 'Role permissions, COREN/NIQS/NIA team directory' },
  ];

  // Filter commands
  const filteredNav = NAVIGATION_ITEMS.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()) ||
    item.desc.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(query.toLowerCase()) ||
    t.trade.toLowerCase().includes(query.toLowerCase()) ||
    t.assignedTo.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 4);

  const filteredProjects = allProjects.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.client.toLowerCase().includes(query.toLowerCase()) ||
    p.location.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-stone-100 bg-[#FDFCFB]">
          <Search className="w-5 h-5 text-stone-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, search modules, projects, or tasks..."
            className="flex-1 bg-transparent text-sm text-stone-900 placeholder:text-stone-400 focus:outline-hidden font-medium"
          />
          <kbd className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded-md bg-stone-100 text-stone-500 border border-stone-200">
            ESC
          </kbd>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-100 sm:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action List */}
        <div className="overflow-y-auto p-2 space-y-3">
          {/* Quick Actions if query is short */}
          {!query && (
            <div className="px-2 pt-1 pb-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-2 px-1">
                Quick Shortcuts
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {onOpenLookahead && (
                  <button
                    onClick={() => {
                      triggerHaptic(20);
                      onClose();
                      onOpenLookahead();
                    }}
                    className="flex items-center gap-2 p-2 rounded-xl text-left bg-stone-50 hover:bg-[#F4EFE6] text-stone-800 text-xs font-semibold border border-stone-200/70 hover:border-[#C5B49D] transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-[#8C765B]" />
                    <span>7-Day Lookahead</span>
                  </button>
                )}
                {onOpenDailyReport && (
                  <button
                    onClick={() => {
                      triggerHaptic(20);
                      onClose();
                      onOpenDailyReport();
                    }}
                    className="flex items-center gap-2 p-2 rounded-xl text-left bg-stone-50 hover:bg-[#F4EFE6] text-stone-800 text-xs font-semibold border border-stone-200/70 hover:border-[#C5B49D] transition-colors"
                  >
                    <FileSignature className="w-4 h-4 text-stone-700" />
                    <span>Daily Site Report</span>
                  </button>
                )}
                {onOpenCreateProject && (
                  <button
                    onClick={() => {
                      triggerHaptic(20);
                      onClose();
                      onOpenCreateProject();
                    }}
                    className="flex items-center gap-2 p-2 rounded-xl text-left bg-stone-50 hover:bg-[#F4EFE6] text-stone-800 text-xs font-semibold border border-stone-200/70 hover:border-[#C5B49D] transition-colors"
                  >
                    <Plus className="w-4 h-4 text-stone-700" />
                    <span>New Project</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Navigation Results */}
          {filteredNav.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5 px-3">
                Modules & Tools
              </div>
              <div className="space-y-0.5">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        triggerHaptic(20);
                        onNavigate(item.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl text-left hover:bg-[#F4EFE6]/60 text-stone-800 group transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center shrink-0 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <div className="text-xs font-bold text-stone-900 group-hover:text-stone-950 flex items-center gap-2">
                            <span>{item.title}</span>
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-600">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-500 truncate mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-stone-300 group-hover:text-stone-700 shrink-0 ml-2" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Projects Results */}
          {query && filteredProjects.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5 px-3">
                Projects
              </div>
              <div className="space-y-0.5">
                {filteredProjects.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      triggerHaptic(20);
                      onSelectProject(p);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left hover:bg-stone-50 transition-colors ${
                      currentProject?.id === p.id ? 'bg-[#F4EFE6] border border-[#C5B49D]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-stone-900">{p.name}</div>
                        <div className="text-[10px] text-stone-500 font-mono">
                          {p.code} • {p.location}
                        </div>
                      </div>
                    </div>
                    {currentProject?.id === p.id && (
                      <span className="text-[10px] font-bold text-[#8C765B] bg-white px-2 py-0.5 rounded-md border border-[#E2D6C5]">
                        Active
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Task Results */}
          {query && filteredTasks.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5 px-3">
                Tasks ({filteredTasks.length})
              </div>
              <div className="space-y-0.5">
                {filteredTasks.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      triggerHaptic(20);
                      onNavigate('TASKS');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl text-left hover:bg-stone-50 text-stone-800 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-stone-900 truncate">{t.title}</div>
                      <div className="text-[10px] text-stone-500 flex items-center gap-2 mt-0.5">
                        <span>{t.trade}</span>
                        <span>•</span>
                        <span>{t.assignedTo}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-700">
                      {t.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {query && filteredNav.length === 0 && filteredProjects.length === 0 && filteredTasks.length === 0 && (
            <div className="py-8 text-center text-stone-400 text-xs">
              No matching modules, projects, or tasks found for &quot;{query}&quot;
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-stone-50 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-stone-200 text-[10px] font-mono text-stone-600">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-stone-200 text-[10px] font-mono text-stone-600">↓</kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-stone-200 text-[10px] font-mono text-stone-600">↵</kbd>
              Select
            </span>
          </div>
          <div className="text-stone-400 font-medium">
            Eclectic Companion Pro • Enterprise Standard
          </div>
        </div>
      </div>
    </div>
  );
};
