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
  User as UserIcon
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
}

const ROLE_BADGES: Record<UserRole, { label: string; bg: string; text: string; icon: React.ReactNode }> = {
  ADMIN: { label: 'Admin / Executive', bg: 'bg-indigo-50 text-indigo-700 border-indigo-200', text: 'text-indigo-700', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
  MANAGER: { label: 'Project Manager (FNSE)', bg: 'bg-sky-50 text-sky-700 border-sky-200', text: 'text-sky-700', icon: <UserCheck className="w-3.5 h-3.5" /> },
  STAFF: { label: 'Site Engineer', bg: 'bg-amber-50 text-amber-700 border-amber-200', text: 'text-amber-700', icon: <HardHat className="w-3.5 h-3.5" /> },
  FINANCE: { label: 'QS & Finance Lead', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'text-emerald-700', icon: <Wallet className="w-3.5 h-3.5" /> },
  ARTISAN: { label: 'Artisan Trade Lead', bg: 'bg-orange-50 text-orange-700 border-orange-200', text: 'text-orange-700', icon: <Wrench className="w-3.5 h-3.5" /> },
  VENDOR: { label: 'Material Vendor', bg: 'bg-purple-50 text-purple-700 border-purple-200', text: 'text-purple-700', icon: <Truck className="w-3.5 h-3.5" /> },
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
}) => {
  const [showProjMenu, setShowProjMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const roleInfo = ROLE_BADGES[currentUser.role] || ROLE_BADGES.ADMIN;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <header id="app-header" className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="px-3 lg:px-6 py-2 flex items-center justify-between gap-3">
        {/* Brand & Project Selector */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-900 flex items-center justify-center text-white shadow-xs shrink-0">
              <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm tracking-tight">Eclectic Companion Pro</span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-300">
                  Android Edition
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Site Mobile Suite • Nigeria</p>
            </div>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden md:block" />

          {/* Project Switcher Dropdown */}
          <div className="relative">
            <button
              id="header-project-selector"
              onClick={() => {
                setShowProjMenu(!showProjMenu);
                setShowUserMenu(false);
              }}
              className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-semibold bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-800 transition-colors max-w-[160px] sm:max-w-[240px] md:max-w-[320px] truncate cursor-pointer"
            >
              <div className={`w-2 h-2 rounded-full shrink-0 ${currentProject ? 'bg-emerald-500' : 'bg-amber-400'}`} />
              <span className="truncate">
                {currentProject ? currentProject.name : 'No Project Selected'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-auto" />
            </button>

            {showProjMenu && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Your Projects</span>
                  <span className="text-[10px] font-mono">{allProjects.length} Total</span>
                </div>

                {allProjects.length === 0 ? (
                  <div className="px-3 py-3 text-center text-xs text-slate-500">
                    <p className="font-medium">No projects created yet.</p>
                  </div>
                ) : (
                  <div className="max-h-56 overflow-y-auto">
                    {allProjects.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          onSelectProject(p);
                          setShowProjMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs flex flex-col gap-0.5 hover:bg-slate-50 transition-colors cursor-pointer ${
                          currentProject && p.id === currentProject.id
                            ? 'bg-slate-50 font-semibold text-slate-900 border-l-2 border-slate-900'
                            : 'text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-900 truncate">{p.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                            {p.code}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 truncate">{p.location || p.city}</span>
                      </button>
                    ))}
                  </div>
                )}

                {onOpenCreateProject && (
                  <div className="pt-2 mt-1 border-t border-slate-100 px-2">
                    <button
                      onClick={() => {
                        setShowProjMenu(false);
                        onOpenCreateProject();
                      }}
                      className="w-full py-2 px-3 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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

        {/* Right Section: Android View Switcher, Install App, and Persona */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Viewport Simulation Mode Selector */}
          <div className="hidden lg:flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => {
                triggerHaptic('light');
                onChangeDeviceMode('phone');
              }}
              title="Android Phone View (Pixel 8 / Galaxy S24)"
              className={`px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'phone'
                  ? 'bg-slate-900 text-amber-400 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android Phone</span>
            </button>
            <button
              onClick={() => {
                triggerHaptic('light');
                onChangeDeviceMode('tablet');
              }}
              title="Android Tablet View (Galaxy Tab)"
              className={`px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'tablet'
                  ? 'bg-slate-900 text-amber-400 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
              <span>Tablet</span>
            </button>
            <button
              onClick={() => {
                triggerHaptic('light');
                onChangeDeviceMode('responsive');
              }}
              title="Responsive / Full Width View"
              className={`px-2 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'responsive'
                  ? 'bg-slate-900 text-amber-400 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Full View</span>
            </button>
          </div>

          {/* Android PWA Install Quick Button */}
          <button
            onClick={() => {
              triggerHaptic('medium');
              onOpenInstallModal();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">Install Android App</span>
            <span className="sm:hidden">Install</span>
          </button>

          {/* Daily Site Report Quick Action */}
          <button
            id="header-daily-report-btn"
            onClick={onOpenDailyReport}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-slate-600" />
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
              className="flex items-center gap-1.5 p-1 pl-1.5 pr-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-[11px] border border-slate-800">
                  {getInitials(currentUser.name)}
                </div>
              )}
              <div className="text-left hidden xl:block">
                <div className="text-xs font-semibold text-slate-900 leading-tight truncate max-w-[110px]">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  {currentUser.role}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-2 border-b border-slate-100">
                  <div className="font-bold text-slate-900 text-xs">{currentUser.name}</div>
                  <div className="text-[11px] text-slate-500 truncate">{currentUser.email}</div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${roleInfo.bg}`}>
                      {currentUser.role}
                    </span>
                    {currentUser.companyId && (
                      <span className="text-[10px] text-slate-400 truncate">• {currentUser.companyId}</span>
                    )}
                  </div>
                </div>

                {allUsers.length > 1 && onSelectUser && (
                  <div className="py-1">
                    <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Switch Active User
                    </div>
                    {allUsers.map((u) => {
                      const uBadge = ROLE_BADGES[u.role] || ROLE_BADGES.ADMIN;
                      return (
                        <button
                          key={u.id}
                          onClick={() => {
                            onSelectUser(u);
                            setShowUserMenu(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 text-xs flex items-center gap-2.5 hover:bg-slate-50 transition-colors cursor-pointer ${
                            u.id === currentUser.id ? 'bg-slate-50 font-semibold' : ''
                          }`}
                        >
                          <div className="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold">
                            {getInitials(u.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-slate-900 truncate">{u.name}</div>
                            <div className="text-[10px] text-slate-500">{u.role}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {onLogout && (
                  <div className="pt-1 mt-1 border-t border-slate-100 px-1">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out / Switch Account</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
