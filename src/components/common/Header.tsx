import React, { useState } from 'react';
import {
  Building2,
  Bell,
  ChevronDown,
  ShieldCheck,
  HardHat,
  Wallet,
  Wrench,
  Truck,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Smartphone,
  Tablet,
  Monitor,
  Download,
  Plus,
  LogOut,
  User as UserIcon,
  Cloud,
  Compass,
  Calculator,
} from 'lucide-react';
import { Project, User, UserRole } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface HeaderProps {
  currentProject?: Project | null;
  allProjects: Project[];
  onSelectProject: (proj: Project) => void;
  currentUser: User;
  allUsers?: User[];
  onSelectUser?: (user: User) => void;
  onOpenDailyReport: () => void;
  activeDefectCount: number;
  deviceMode: 'phone' | 'tablet' | 'responsive';
  onChangeDeviceMode: (mode: 'phone' | 'tablet' | 'responsive') => void;
  onOpenInstallModal: () => void;
  onOpenCreateProject?: () => void;
  onLogout?: () => void;
  onOpenLookahead?: () => void;
  upcomingTasksCount?: number;
}

const ROLE_BADGES: Record<UserRole, { label: string; bg: string; text: string; icon: React.ReactNode }> = {
  ADMIN: { label: 'Admin / Executive', bg: 'bg-[#F5F2EC] text-stone-800 border-stone-300', text: 'text-stone-800', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  MANAGER: { label: 'Project Manager (FNSE)', bg: 'bg-[#F5F2EC] text-stone-800 border-stone-300', text: 'text-stone-800', icon: <UserCheck className="w-3.5 h-3.5" /> },
  STAFF: { label: 'Site Engineer', bg: 'bg-[#F5F2EC] text-stone-800 border-stone-300', text: 'text-stone-800', icon: <HardHat className="w-3.5 h-3.5" /> },
  FINANCE: { label: 'QS & Finance Lead', bg: 'bg-[#F5F2EC] text-stone-800 border-stone-300', text: 'text-stone-800', icon: <Wallet className="w-3.5 h-3.5" /> },
  ARTISAN: { label: 'Artisan Trade Lead', bg: 'bg-[#F5F2EC] text-stone-800 border-stone-300', text: 'text-stone-800', icon: <Wrench className="w-3.5 h-3.5" /> },
  VENDOR: { label: 'Material Vendor', bg: 'bg-[#F5F2EC] text-stone-800 border-stone-300', text: 'text-stone-800', icon: <Truck className="w-3.5 h-3.5" /> },
  ARCHITECT: { label: 'Architect (NIA)', bg: 'bg-[#F5F2EC] text-stone-800 border-stone-300', text: 'text-stone-800', icon: <Compass className="w-3.5 h-3.5" /> },
  ENGINEER: { label: 'Structural Engineer (COREN)', bg: 'bg-[#F5F2EC] text-stone-800 border-stone-300', text: 'text-stone-800', icon: <HardHat className="w-3.5 h-3.5" /> },
  QS: { label: 'Quantity Surveyor (NIQS)', bg: 'bg-[#F5F2EC] text-stone-800 border-stone-300', text: 'text-stone-800', icon: <Calculator className="w-3.5 h-3.5" /> },
};

export const Header: React.FC<HeaderProps> = ({
  currentProject,
  allProjects,
  onSelectProject,
  currentUser,
  allUsers = [],
  onSelectUser,
  onOpenDailyReport,
  activeDefectCount,
  deviceMode,
  onChangeDeviceMode,
  onOpenInstallModal,
  onOpenCreateProject,
  onLogout,
  onOpenLookahead,
  upcomingTasksCount = 0,
}) => {
  const [showProjMenu, setShowProjMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <header id="app-header" className="sticky top-0 z-40 bg-white border-b border-stone-200 shadow-2xs">
      <div className="px-3 lg:px-6 py-2.5 flex items-center justify-between gap-3">
        {/* Brand & Project Selector */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 bg-stone-900 border border-stone-700 flex items-center justify-center text-[#F5F2EC] shadow-2xs shrink-0">
              <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-bold text-stone-900 text-sm tracking-tight">Eclectic Companion Pro</span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 bg-[#FAF8F5] text-stone-800 border border-stone-300">
                  Mobile Suite
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-stone-100 text-stone-700 border border-stone-200 flex items-center gap-1">
                  <Cloud className="w-3 h-3 text-stone-600" />
                  <span>Cloud Sync</span>
                </span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium tracking-wide uppercase">Minimalist Construction System</p>
            </div>
          </div>

          <div className="h-6 w-px bg-stone-200 hidden md:block" />

          {/* Project Switcher Dropdown with Straight Line Edges in white/stone/beige */}
          <div className="relative">
            <button
              id="header-project-selector"
              onClick={() => {
                setShowProjMenu(!showProjMenu);
                setShowUserMenu(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold bg-[#FAF8F5] hover:bg-white border border-stone-300 text-stone-900 transition-colors max-w-[160px] sm:max-w-[240px] md:max-w-[320px] truncate cursor-pointer shadow-2xs"
            >
              <div className={`w-2 h-2 shrink-0 ${currentProject ? 'bg-stone-800' : 'bg-stone-400'}`} />
              <span className="truncate">
                {currentProject ? currentProject.name : 'Select Project'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-stone-500 shrink-0 ml-auto" />
            </button>

            {showProjMenu && (
              <div className="absolute left-0 mt-1 w-80 bg-white shadow-lg border border-stone-300 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[11px] font-bold text-stone-500 uppercase tracking-wider flex items-center justify-between border-b border-stone-200">
                  <span>Projects</span>
                  <span className="text-[10px] font-mono text-stone-800 font-bold">{allProjects.length} Active</span>
                </div>

                {allProjects.length === 0 ? (
                  <div className="px-3 py-4 text-center text-xs text-stone-500">
                    <p className="font-medium">No projects created yet.</p>
                  </div>
                ) : (
                  <div className="max-h-56 overflow-y-auto divide-y divide-stone-100">
                    {allProjects.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          onSelectProject(p);
                          setShowProjMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex flex-col gap-0.5 hover:bg-[#FAF8F5] transition-colors cursor-pointer ${
                          currentProject && p.id === currentProject.id
                            ? 'bg-[#FAF8F5] font-semibold text-stone-900 border-l-3 border-stone-800'
                            : 'text-stone-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-stone-900 truncate">{p.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 bg-stone-100 text-stone-700 font-mono border border-stone-200">
                            {p.code}
                          </span>
                        </div>
                        <span className="text-[11px] text-stone-500 truncate">{p.location || p.city}</span>
                      </button>
                    ))}
                  </div>
                )}

                {onOpenCreateProject && (
                  <div className="pt-2 mt-1 border-t border-stone-200 px-2">
                    <button
                      onClick={() => {
                        setShowProjMenu(false);
                        onOpenCreateProject();
                      }}
                      className="w-full py-2 px-3 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-stone-900 shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Create New Project</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Section: Device Mode Switcher, Install App, and Persona */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Viewport Simulation Mode Selector (Desktop only) */}
          <div className="hidden lg:flex items-center bg-[#FAF8F5] p-0.5 border border-stone-300">
            <button
              onClick={() => {
                triggerHaptic(20);
                onChangeDeviceMode('phone');
              }}
              title="Phone View"
              className={`px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'phone'
                  ? 'bg-white text-stone-900 font-bold shadow-2xs border border-stone-300'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile Phone</span>
            </button>
            <button
              onClick={() => {
                triggerHaptic(20);
                onChangeDeviceMode('responsive');
              }}
              title="Full Responsive View"
              className={`px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'responsive'
                  ? 'bg-white text-stone-900 font-bold shadow-2xs border border-stone-300'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Full Screen</span>
            </button>
          </div>

          {/* Upcoming Tasks & Site Dispatch Lookahead Alert Button */}
          {onOpenLookahead && (
            <button
              onClick={() => {
                triggerHaptic(20);
                onOpenLookahead();
              }}
              title="Site Intelligence & Task Lookahead Dispatch"
              className="relative p-2 bg-[#FAF8F5] hover:bg-white text-stone-800 border border-stone-300 transition-colors cursor-pointer shadow-2xs flex items-center justify-center"
            >
              <Bell className="w-3.5 h-3.5" />
              {upcomingTasksCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1 min-w-[15px] h-3.5 bg-stone-900 text-white font-mono font-bold text-[9px] flex items-center justify-center border border-white">
                  {upcomingTasksCount}
                </span>
              )}
            </button>
          )}

          {/* Install App Quick Button */}
          <button
            onClick={() => {
              triggerHaptic(30);
              onOpenInstallModal();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-stone-900 bg-[#FAF8F5] hover:bg-white border border-stone-300 transition-colors cursor-pointer shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">Install App</span>
            <span className="sm:hidden">Install</span>
          </button>

          {/* Daily Site Report Quick Action */}
          <button
            id="header-daily-report-btn"
            onClick={onOpenDailyReport}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-stone-800 bg-white hover:bg-stone-50 border border-stone-300 shadow-2xs transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-stone-700" />
            <span>Site Report</span>
          </button>

          {/* Role & Persona Switcher */}
          <div className="relative">
            <button
              id="header-role-switcher"
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowProjMenu(false);
              }}
              className="flex items-center gap-1.5 p-1 pl-1.5 pr-2 border border-stone-300 bg-[#FAF8F5] hover:bg-white transition-colors cursor-pointer"
            >
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 object-cover border border-stone-300"
                />
              ) : (
                <div className="w-7 h-7 bg-stone-800 text-stone-100 flex items-center justify-center font-bold text-[11px]">
                  {getInitials(currentUser.name)}
                </div>
              )}
              <div className="text-left hidden xl:block">
                <div className="text-xs font-semibold text-stone-900 leading-tight truncate max-w-[110px]">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-stone-500 font-bold uppercase">
                  {currentUser.role}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-stone-500 ml-0.5" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-1 w-72 bg-white shadow-lg border border-stone-300 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-2 border-b border-stone-200 bg-[#FAF8F5]">
                  <div className="font-bold text-stone-900 text-xs">{currentUser.name}</div>
                  <div className="text-[11px] text-stone-500 truncate">{currentUser.email}</div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-stone-100 text-stone-800 border border-stone-300">
                      {currentUser.role}
                    </span>
                    {currentUser.companyName && (
                      <span className="text-[10px] text-stone-600 truncate">• {currentUser.companyName}</span>
                    )}
                  </div>
                </div>

                <div className="py-1">
                  {onLogout && (
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-stone-700 hover:bg-stone-100 flex items-center gap-2 transition-colors cursor-pointer font-medium"
                    >
                      <LogOut className="w-4 h-4 text-stone-600" />
                      <span>Sign Out / Switch Account</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
