import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Building2,
  ChevronDown,
  ShieldCheck,
  HardHat,
  Wallet,
  Wrench,
  Truck,
  UserCheck,
  Compass,
  Calculator,
  Plus,
  Bell,
  CheckCircle2,
  LogOut,
  Sparkles,
  Smartphone,
  Tablet,
  Monitor,
  Download,
  FolderGit2,
  CalendarDays,
  FileSignature,
} from 'lucide-react';
import { Project, User, UserRole } from '../../types';
import { triggerHaptic } from '../../utils/haptics';
import { EclecticLogo } from './EclecticLogo';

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
  onOpenCommandPalette?: () => void;
  onOpenContacts?: () => void;
  contactsCount?: number;
  upcomingTasksCount?: number;
}

const ROLE_BADGES: Record<UserRole, { label: string; credential?: string; icon: React.ComponentType<{ className?: string }> }> = {
  ADMIN: { label: 'Admin / Executive', icon: ShieldCheck },
  MANAGER: { label: 'Project Manager', credential: 'FNSE', icon: UserCheck },
  STAFF: { label: 'Site Engineer', credential: 'COREN', icon: HardHat },
  FINANCE: { label: 'QS & Cost Lead', credential: 'NIQS', icon: Wallet },
  ARTISAN: { label: 'Artisan Trade Lead', icon: Wrench },
  VENDOR: { label: 'Material Vendor', icon: Truck },
  ARCHITECT: { label: 'Lead Architect', credential: 'NIA', icon: Compass },
  ENGINEER: { label: 'Structural Engineer', credential: 'COREN', icon: HardHat },
  QS: { label: 'Quantity Surveyor', credential: 'NIQS', icon: Calculator },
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
  onOpenCommandPalette,
  onOpenContacts,
  contactsCount,
  upcomingTasksCount = 0,
}) => {
  const [showProjMenu, setShowProjMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const projMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (projMenuRef.current && !projMenuRef.current.contains(e.target as Node)) {
        setShowProjMenu(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roleInfo = ROLE_BADGES[currentUser.role] || { label: currentUser.role, icon: HardHat };
  const RoleIcon = roleInfo.icon;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <header id="app-header" className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="px-3 sm:px-5 lg:px-7 py-2.5 flex items-center justify-between gap-3">
        {/* Left: Brand Identity & Project Selector */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <EclecticLogo size="md" showText={true} />

          <div className="h-6 w-px bg-stone-200 hidden md:block" />

          {/* Project Switcher Pill */}
          <div className="relative" ref={projMenuRef}>
            <button
              id="header-project-selector"
              onClick={() => {
                triggerHaptic(15);
                setShowProjMenu(!showProjMenu);
                setShowUserMenu(false);
              }}
              className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-[#F4EFE6] border border-stone-200/80 hover:border-[#C5B49D] text-left transition-all max-w-[200px] sm:max-w-[280px]"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] text-stone-500 uppercase tracking-wider font-bold truncate leading-none">
                  {currentProject?.code || 'ACTIVE PROJECT'}
                </div>
                <div className="text-xs font-bold text-stone-900 truncate mt-0.5">
                  {currentProject?.name || 'Select Project'}
                </div>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-stone-400 shrink-0 transition-transform duration-200 ${showProjMenu ? 'rotate-180 text-stone-800' : ''}`} />
            </button>

            {/* Project Dropdown */}
            {showProjMenu && (
              <div className="absolute left-0 top-full mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-stone-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-stone-100 flex items-center justify-between text-xs font-bold text-stone-500 uppercase tracking-wider">
                  <span>Switch Construction Site</span>
                  <span className="text-[10px] font-mono bg-stone-100 px-1.5 py-0.5 rounded-md text-stone-700">
                    {allProjects.length} Projects
                  </span>
                </div>

                <div className="max-h-60 overflow-y-auto py-1 space-y-1">
                  {allProjects.map((p) => {
                    const isSelected = currentProject?.id === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => {
                          triggerHaptic(20);
                          onSelectProject(p);
                          setShowProjMenu(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between transition-colors ${
                          isSelected
                            ? 'bg-[#F4EFE6] text-stone-900 border border-[#C5B49D]/80 font-bold'
                            : 'hover:bg-stone-50 text-stone-700 border border-transparent'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <div className="text-xs font-bold text-stone-900 truncate">{p.name}</div>
                          <div className="text-[10px] text-stone-500 font-mono flex items-center gap-1.5 mt-0.5">
                            <span>{p.code}</span>
                            <span>•</span>
                            <span>{p.location}</span>
                          </div>
                        </div>
                        {isSelected && (
                          <span className="text-[9px] font-bold text-[#8C765B] bg-white px-2 py-0.5 rounded-md border border-[#E2D6C5] shrink-0">
                            Active
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {onOpenCreateProject && (
                  <div className="pt-2 mt-1 border-t border-stone-100">
                    <button
                      onClick={() => {
                        triggerHaptic(20);
                        setShowProjMenu(false);
                        onOpenCreateProject();
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-all shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create New Project Site</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Center: Universal Command Search Bar (Desktop) */}
        <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
          <button
            onClick={() => {
              triggerHaptic(10);
              onOpenCommandPalette?.();
            }}
            className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-xl bg-stone-100/80 hover:bg-stone-100 text-stone-500 border border-stone-200/70 hover:border-stone-300 text-xs transition-all shadow-2xs group"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-stone-400 group-hover:text-stone-600" />
              <span className="font-medium">Quick search modules, BOQs, tasks...</span>
            </div>
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-white text-stone-500 border border-stone-200 shadow-2xs">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: Quick Action Controls, Lookahead & Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Quick Search on Mobile / Tablet */}
          <button
            onClick={() => {
              triggerHaptic(10);
              onOpenCommandPalette?.();
            }}
            className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 lg:hidden"
            title="Search (⌘K)"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* 7-Day Lookahead Button */}
          {onOpenLookahead && (
            <button
              onClick={() => {
                triggerHaptic(20);
                onOpenLookahead();
              }}
              className="relative hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-[#F4EFE6] text-stone-800 text-xs font-bold border border-stone-200/80 hover:border-[#C5B49D] transition-colors shadow-2xs cursor-pointer"
              title="7-Day Lookahead & Trade Dispatches"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8C765B]" />
              <span>Lookahead</span>
              {upcomingTasksCount > 0 && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-stone-900 text-white">
                  {upcomingTasksCount}
                </span>
              )}
            </button>
          )}

          {/* Daily Site Report Button */}
          <button
            onClick={() => {
              triggerHaptic(20);
              onOpenDailyReport();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition-all shadow-xs"
          >
            <FileSignature className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Daily Log</span>
          </button>

          {/* User Profile & Role Switcher */}
          <div className="relative" ref={userMenuRef}>
            <button
              id="header-user-profile"
              onClick={() => {
                triggerHaptic(15);
                setShowUserMenu(!showUserMenu);
                setShowProjMenu(false);
              }}
              className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200/80 text-left transition-all"
            >
              <div className="w-7 h-7 rounded-lg bg-stone-900 text-white font-bold text-xs flex items-center justify-center shadow-2xs">
                {getInitials(currentUser.name)}
              </div>
              <div className="hidden md:block min-w-0">
                <div className="text-xs font-bold text-stone-900 truncate leading-none">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-stone-500 font-semibold flex items-center gap-1 mt-0.5">
                  <span>{roleInfo.label}</span>
                  {roleInfo.credential && (
                    <span className="text-[9px] font-bold px-1 py-0.1 rounded-sm bg-[#F4EFE6] text-[#8C765B] border border-[#E2D6C5]">
                      {roleInfo.credential}
                    </span>
                  )}
                </div>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-stone-400 hidden sm:block transition-transform duration-200 ${showUserMenu ? 'rotate-180 text-stone-800' : ''}`} />
            </button>

            {/* User Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-stone-200 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="p-3 bg-stone-50 rounded-xl mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-stone-900 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                      {getInitials(currentUser.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-stone-900 truncate">{currentUser.name}</div>
                      <div className="text-[11px] text-stone-500 truncate">{currentUser.email}</div>
                    </div>
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-stone-200/60 flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-stone-600 flex items-center gap-1">
                      <RoleIcon className="w-3.5 h-3.5 text-stone-700" />
                      {roleInfo.label}
                    </span>
                    {roleInfo.credential && (
                      <span className="font-bold px-1.5 py-0.5 rounded-md bg-[#F4EFE6] text-[#8C765B] border border-[#E2D6C5]">
                        {roleInfo.credential} Certified
                      </span>
                    )}
                  </div>
                </div>

                {/* Role Simulation Switcher */}
                {allUsers.length > 0 && onSelectUser && (
                  <div className="py-1">
                    <div className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      Switch Role View (RBAC Simulation)
                    </div>
                    <div className="max-h-44 overflow-y-auto space-y-0.5">
                      {allUsers.map((u) => {
                        const isSelected = currentUser.id === u.id;
                        return (
                          <button
                            key={u.id}
                            onClick={() => {
                              triggerHaptic(20);
                              onSelectUser(u);
                              setShowUserMenu(false);
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between text-xs transition-colors ${
                              isSelected
                                ? 'bg-[#F4EFE6] text-stone-900 font-bold border border-[#C5B49D]'
                                : 'hover:bg-stone-50 text-stone-700'
                            }`}
                          >
                            <span className="truncate">{u.name} ({u.role})</span>
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#8C765B]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Logout Button */}
                {onLogout && (
                  <div className="pt-2 mt-1 border-t border-stone-100">
                    <button
                      onClick={() => {
                        triggerHaptic(20);
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full flex items-center justify-center gap-2 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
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
