import React, { useState } from 'react';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  UserPlus,
  X,
  Check,
  HardHat,
  Wallet,
  Briefcase,
  Wrench,
  Trash2,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Info,
  Sparkles,
  Search,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { Project, ProjectMember, ProjectMemberRole, ProjectPermissions, User } from '../../types';
import confetti from 'canvas-confetti';
import { triggerHaptic } from '../../utils/haptics';

interface ProjectTeamPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  currentUser: User;
  allAppUsers: User[];
  onUpdateProjectMembers: (projectId: string, updatedMembers: ProjectMember[]) => void;
}

const ROLE_TEMPLATES: Record<
  ProjectMemberRole,
  { label: string; defaultPermissions: ProjectPermissions; description: string; badgeColor: string }
> = {
  CREATOR: {
    label: 'Project Creator & Owner',
    description: 'Original creator with absolute project sovereignty and full control.',
    badgeColor: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    defaultPermissions: {
      isAdmin: true,
      canViewFinance: true,
      canEditFinance: true,
      canEditSchedule: true,
      canSignSiteLogs: true,
      canApproveDefects: true,
      canManageTeam: true,
      canUploadDocuments: true,
    },
  },
  ADMIN: {
    label: 'Executive Administrator',
    description: 'Full administrative access to project settings, finance, CPM schedule, and team.',
    badgeColor: 'bg-purple-100 text-purple-900 border-purple-300',
    defaultPermissions: {
      isAdmin: true,
      canViewFinance: true,
      canEditFinance: true,
      canEditSchedule: true,
      canSignSiteLogs: true,
      canApproveDefects: true,
      canManageTeam: true,
      canUploadDocuments: true,
    },
  },
  PROJECT_MANAGER: {
    label: 'Project Manager (FNSE)',
    description: 'Supervises Program of Works, milestones, task sequencing, and site reporting.',
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: true,
      canEditFinance: false,
      canEditSchedule: true,
      canSignSiteLogs: true,
      canApproveDefects: true,
      canManageTeam: true,
      canUploadDocuments: true,
    },
  },
  SITE_ENGINEER: {
    label: 'Resident Site Engineer (COREN)',
    description: 'Manages daily site operations, defect logging, and certified daily site reports.',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: false, // RESTRICTED FROM SENSITIVE FINANCE BY DEFAULT
      canEditFinance: false,
      canEditSchedule: true,
      canSignSiteLogs: true,
      canApproveDefects: true,
      canManageTeam: false,
      canUploadDocuments: true,
    },
  },
  QUANTITY_SURVEYOR: {
    label: 'Quantity Surveyor (QSRBN/FNIQS)',
    description: 'Full control of project BOQ, receipts, invoices, valuation certificates, and disbursements.',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: true, // FULL FINANCE CLEARANCE
      canEditFinance: true,
      canEditSchedule: false,
      canSignSiteLogs: false,
      canApproveDefects: false,
      canManageTeam: false,
      canUploadDocuments: true,
    },
  },
  STRUCTURAL_ENGINEER: {
    label: 'Structural Design Lead (COREN)',
    description: 'Reviews structural calculations, drawings, rebar schedules, and defect resolutions.',
    badgeColor: 'bg-blue-100 text-blue-900 border-blue-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: false,
      canEditFinance: false,
      canEditSchedule: false,
      canSignSiteLogs: true,
      canApproveDefects: true,
      canManageTeam: false,
      canUploadDocuments: true,
    },
  },
  ARCHITECT: {
    label: 'Principal Architect (NIA/ARCON)',
    description: 'Design governance, aesthetic inspections, space planning, and architectural BIM review.',
    badgeColor: 'bg-teal-100 text-teal-900 border-teal-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: false,
      canEditFinance: false,
      canEditSchedule: false,
      canSignSiteLogs: false,
      canApproveDefects: true,
      canManageTeam: false,
      canUploadDocuments: true,
    },
  },
  MEP_ENGINEER: {
    label: 'MEP Services Engineer',
    description: 'Mechanical, Electrical, and Plumbing engineering rough-in and compliance.',
    badgeColor: 'bg-cyan-100 text-cyan-900 border-cyan-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: false,
      canEditFinance: false,
      canEditSchedule: false,
      canSignSiteLogs: false,
      canApproveDefects: true,
      canManageTeam: false,
      canUploadDocuments: true,
    },
  },
  SUB_CONTRACTOR: {
    label: 'Specialist Sub-Contractor',
    description: 'Focused trade subcontractor (e.g. Piling, Aluminum Glazing, HVAC, Roofing).',
    badgeColor: 'bg-orange-100 text-orange-900 border-orange-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: false,
      canEditFinance: false,
      canEditSchedule: false,
      canSignSiteLogs: false,
      canApproveDefects: false,
      canManageTeam: false,
      canUploadDocuments: false,
    },
  },
  ARTISAN_LEAD: {
    label: 'Artisan Trade Foreman',
    description: 'Direct site trade leader (Carpentry, Masonry, Iron Bending, Plumbing).',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: false,
      canEditFinance: false,
      canEditSchedule: false,
      canSignSiteLogs: false,
      canApproveDefects: false,
      canManageTeam: false,
      canUploadDocuments: false,
    },
  },
  CLIENT_REP: {
    label: 'Client Representative / Owner',
    description: 'Project stakeholder monitoring progress, executive milestones, and high-level deliverables.',
    badgeColor: 'bg-slate-100 text-slate-900 border-slate-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: true,
      canEditFinance: false,
      canEditSchedule: false,
      canSignSiteLogs: false,
      canApproveDefects: false,
      canManageTeam: false,
      canUploadDocuments: false,
    },
  },
  AUDITOR: {
    label: 'Independent Project Auditor',
    description: 'Third-party compliance and financial auditing without operational edit privileges.',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
    defaultPermissions: {
      isAdmin: false,
      canViewFinance: true,
      canEditFinance: false,
      canEditSchedule: false,
      canSignSiteLogs: false,
      canApproveDefects: false,
      canManageTeam: false,
      canUploadDocuments: false,
    },
  },
};

export const ProjectTeamPermissionsModal: React.FC<ProjectTeamPermissionsModalProps> = ({
  isOpen,
  onClose,
  project,
  currentUser,
  allAppUsers,
  onUpdateProjectMembers,
}) => {
  const [activeTab, setActiveTab] = useState<'MEMBERS' | 'ADD_MEMBER' | 'APP_USERS'>('MEMBERS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  // New Member Form State
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [newMemberCompany, setNewMemberCompany] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<ProjectMemberRole>('SITE_ENGINEER');
  const [newMemberDesignation, setNewMemberDesignation] = useState('COREN Registered Civil Engineer');
  const [customPermissions, setCustomPermissions] = useState<ProjectPermissions>(
    ROLE_TEMPLATES.SITE_ENGINEER.defaultPermissions
  );

  if (!isOpen) return null;

  const currentMembers = project.members || [];
  const isProjectCreator = project.creatorId === currentUser.id || currentUser.role === 'ADMIN';

  // Check if user has permission to manage team
  const userMembership = currentMembers.find((m) => m.userId === currentUser.id);
  const canManageTeam =
    isProjectCreator ||
    userMembership?.permissions?.isAdmin ||
    userMembership?.permissions?.canManageTeam ||
    false;

  const handleRoleChange = (role: ProjectMemberRole) => {
    setNewMemberRole(role);
    setCustomPermissions({ ...ROLE_TEMPLATES[role].defaultPermissions });
    if (role === 'QUANTITY_SURVEYOR') {
      setNewMemberDesignation('Principal Quantity Surveyor (FNIQS, QSRBN)');
    } else if (role === 'STRUCTURAL_ENGINEER') {
      setNewMemberDesignation('Senior Structural Design Lead (COREN)');
    } else if (role === 'ARCHITECT') {
      setNewMemberDesignation('Lead Project Architect (MNIA, ARCON)');
    } else if (role === 'PROJECT_MANAGER') {
      setNewMemberDesignation('Project Manager (FNSE, PMP)');
    } else if (role === 'SITE_ENGINEER') {
      setNewMemberDesignation('Resident Site Engineer (COREN)');
    } else if (role === 'ARTISAN_LEAD') {
      setNewMemberDesignation('Master Trade Foreman');
    }
  };

  // Toggle specific permission for an existing member
  const handleTogglePermission = (
    memberId: string,
    permissionKey: keyof ProjectPermissions
  ) => {
    if (!canManageTeam) return;
    triggerHaptic(25);

    const updated = currentMembers.map((m) => {
      if (m.id === memberId) {
        // Prevent disabling creator's permissions
        if (m.projectRole === 'CREATOR') return m;

        const newPermissions = {
          ...m.permissions,
          [permissionKey]: !m.permissions[permissionKey],
        };

        // If turning on isAdmin, also auto-enable canViewFinance & canManageTeam
        if (permissionKey === 'isAdmin' && newPermissions.isAdmin) {
          newPermissions.canViewFinance = true;
          newPermissions.canEditFinance = true;
          newPermissions.canManageTeam = true;
        }

        return {
          ...m,
          permissions: newPermissions,
        };
      }
      return m;
    });

    onUpdateProjectMembers(project.id, updated);
  };

  // Remove member from project
  const handleRemoveMember = (memberId: string) => {
    if (!canManageTeam) return;
    triggerHaptic(35);
    const updated = currentMembers.filter((m) => m.id !== memberId);
    onUpdateProjectMembers(project.id, updated);
  };

  // Add an existing App User to the project
  const handleAddAppUserToProject = (user: User, role: ProjectMemberRole = 'SITE_ENGINEER') => {
    if (!canManageTeam) return;
    triggerHaptic(40);

    // If user already in project, skip
    if (currentMembers.some((m) => m.userId === user.id || m.email.toLowerCase() === user.email.toLowerCase())) {
      return;
    }

    const template = ROLE_TEMPLATES[role] || ROLE_TEMPLATES.SITE_ENGINEER;

    const newMember: ProjectMember = {
      id: 'pmem-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      projectId: project.id,
      userId: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '+234 800 000 0000',
      avatar: user.avatar,
      company: user.companyName || 'Eclectic Construction Partner',
      projectRole: role,
      professionalDesignation: user.professionalTitle || template.label,
      permissions: { ...template.defaultPermissions },
      invitedAt: new Date().toISOString().slice(0, 10),
      invitedByUserId: currentUser.id,
      invitedByUserName: currentUser.name,
      status: 'ACTIVE',
      lastActiveAt: new Date().toISOString(),
    };

    const updated = [...currentMembers, newMember];
    onUpdateProjectMembers(project.id, updated);
    confetti({ particleCount: 25, spread: 45 });
  };

  // Submit custom invited professional
  const handleInviteCustomProfessional = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim() || !newMemberEmail.trim()) return;
    triggerHaptic(50);

    const newMember: ProjectMember = {
      id: 'pmem-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      projectId: project.id,
      userId: 'usr-ext-' + Date.now(),
      name: newMemberName.trim(),
      email: newMemberEmail.trim(),
      phone: newMemberPhone.trim() || '+234 800 000 0000',
      avatar: `https://images.unsplash.com/photo-${1530000000000 + Math.floor(Math.random() * 90000000)}?w=150&auto=format&fit=crop&q=80`,
      company: newMemberCompany.trim() || 'Consultant / Contractor Partner',
      projectRole: newMemberRole,
      professionalDesignation: newMemberDesignation.trim(),
      permissions: { ...customPermissions },
      invitedAt: new Date().toISOString().slice(0, 10),
      invitedByUserId: currentUser.id,
      invitedByUserName: currentUser.name,
      status: 'ACTIVE',
      lastActiveAt: new Date().toISOString(),
    };

    const updated = [...currentMembers, newMember];
    onUpdateProjectMembers(project.id, updated);

    // Reset form
    setNewMemberName('');
    setNewMemberEmail('');
    setNewMemberPhone('');
    setNewMemberCompany('');
    setActiveTab('MEMBERS');
    confetti({ particleCount: 40, spread: 60 });
  };

  // Filtered members for display
  const filteredMembers = currentMembers.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.projectRole.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.professionalDesignation && m.professionalDesignation.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Available app users not yet added to this project
  const availableAppUsers = allAppUsers.filter(
    (u) => !currentMembers.some((m) => m.userId === u.id || m.email.toLowerCase() === u.email.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in overflow-y-auto">
      <div
        className="w-full max-w-3xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 my-6 max-h-[92vh] flex flex-col animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-900 text-amber-400 flex items-center justify-center shadow-xs shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Project Team & Access Permissions
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold border border-slate-200">
                  {project.code}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage professionals on <strong className="text-slate-800">{project.name}</strong>, grant admin control, or restrict access to sensitive financial ledgers & receipts.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Security & Sovereignty Banner */}
        <div className="mt-4 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Project Creator:{' '}
              <strong className="text-slate-900">
                {project.creatorName || 'Project Director'}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">Active Team:</span>
            <span className="font-bold text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
              {currentMembers.length} Professionals
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-emerald-700 font-bold flex items-center gap-1">
              <Lock className="w-3 h-3 text-amber-600" />
              {currentMembers.filter((m) => m.permissions?.canViewFinance).length} Finance Cleared
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 mt-4 pb-2 shrink-0">
          <button
            onClick={() => {
              triggerHaptic(15);
              setActiveTab('MEMBERS');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'MEMBERS'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Active Project Members ({currentMembers.length})</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic(15);
              setActiveTab('APP_USERS');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'APP_USERS'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Add from App Directory ({availableAppUsers.length})</span>
          </button>

          <button
            onClick={() => {
              triggerHaptic(15);
              setActiveTab('ADD_MEMBER');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'ADD_MEMBER'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invite New Professional</span>
          </button>
        </div>

        {/* Tab 1: Active Project Members List */}
        {activeTab === 'MEMBERS' && (
          <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
            {/* Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search member by name, role, email or designation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {filteredMembers.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <Users className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs font-bold text-slate-700">No members matched your search</p>
                <p className="text-[11px] text-slate-500">Add professionals from the app directory or invite external team members.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMembers.map((member) => {
                  const roleConfig = ROLE_TEMPLATES[member.projectRole] || ROLE_TEMPLATES.SITE_ENGINEER;
                  const isCurrentUser = member.userId === currentUser.id;
                  const isCreator = member.projectRole === 'CREATOR' || member.userId === project.creatorId;

                  return (
                    <div
                      key={member.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 transition-all shadow-2xs space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <img
                              src={member.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                              alt={member.name}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200"
                            />
                            {member.permissions?.isAdmin && (
                              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-purple-600 text-white rounded-full flex items-center justify-center text-[9px] shadow-xs">
                                <ShieldCheck className="w-2.5 h-2.5" />
                              </div>
                            )}
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-bold text-xs text-slate-900">{member.name}</span>
                              {isCurrentUser && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-sky-100 text-sky-800 font-bold">
                                  You
                                </span>
                              )}
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${roleConfig.badgeColor}`}
                              >
                                {roleConfig.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                              <span>{member.email}</span>
                              <span>•</span>
                              <span className="font-medium text-slate-700">{member.professionalDesignation}</span>
                            </p>
                          </div>
                        </div>

                        {/* Fast Action Buttons */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {canManageTeam && !isCreator && (
                            <button
                              onClick={() => handleRemoveMember(member.id)}
                              title="Remove from project"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Granular Permission Control Toggles */}
                      <div className="pt-3 border-t border-slate-100">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                          <span>Granular Project Privileges</span>
                          {isCreator && (
                            <span className="text-indigo-600 font-semibold lowercase">creator sovereignty enabled</span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                          {/* 1. Admin Control Toggle */}
                          <div
                            onClick={() => !isCreator && handleTogglePermission(member.id, 'isAdmin')}
                            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all select-none ${
                              member.permissions?.isAdmin
                                ? 'bg-purple-50/80 border-purple-200 text-purple-950 font-semibold'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            } ${!canManageTeam || isCreator ? 'cursor-default' : 'cursor-pointer hover:border-purple-300'}`}
                          >
                            <div className="flex items-center gap-2">
                              <ShieldCheck
                                className={`w-3.5 h-3.5 ${
                                  member.permissions?.isAdmin ? 'text-purple-600' : 'text-slate-400'
                                }`}
                              />
                              <span className="text-[11px]">Admin Control</span>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                member.permissions?.isAdmin
                                  ? 'bg-purple-200 text-purple-900'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {member.permissions?.isAdmin ? 'GRANTED' : 'OFF'}
                            </span>
                          </div>

                          {/* 2. SENSITIVE FINANCE ACCESS TOGGLE */}
                          <div
                            onClick={() => !isCreator && handleTogglePermission(member.id, 'canViewFinance')}
                            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all select-none ${
                              member.permissions?.canViewFinance
                                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950 font-semibold'
                                : 'bg-rose-50/50 border-rose-200/80 text-rose-950 font-medium'
                            } ${!canManageTeam || isCreator ? 'cursor-default' : 'cursor-pointer hover:border-emerald-400'}`}
                          >
                            <div className="flex items-center gap-2">
                              {member.permissions?.canViewFinance ? (
                                <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Lock className="w-3.5 h-3.5 text-rose-600" />
                              )}
                              <span className="text-[11px]">Finance & Receipts</span>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                member.permissions?.canViewFinance
                                  ? 'bg-emerald-200 text-emerald-900'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {member.permissions?.canViewFinance ? 'UNLOCKED' : 'RESTRICTED'}
                            </span>
                          </div>

                          {/* 3. Program of Works (Schedule) */}
                          <div
                            onClick={() => !isCreator && handleTogglePermission(member.id, 'canEditSchedule')}
                            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all select-none ${
                              member.permissions?.canEditSchedule
                                ? 'bg-sky-50/80 border-sky-200 text-sky-950 font-semibold'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            } ${!canManageTeam || isCreator ? 'cursor-default' : 'cursor-pointer hover:border-sky-300'}`}
                          >
                            <div className="flex items-center gap-2">
                              <Sliders
                                className={`w-3.5 h-3.5 ${
                                  member.permissions?.canEditSchedule ? 'text-sky-600' : 'text-slate-400'
                                }`}
                              />
                              <span className="text-[11px]">POW & CPM Edit</span>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                member.permissions?.canEditSchedule
                                  ? 'bg-sky-200 text-sky-900'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {member.permissions?.canEditSchedule ? 'ACTIVE' : 'LOCKED'}
                            </span>
                          </div>

                          {/* 4. Certified Site Log Signing */}
                          <div
                            onClick={() => !isCreator && handleTogglePermission(member.id, 'canSignSiteLogs')}
                            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all select-none ${
                              member.permissions?.canSignSiteLogs
                                ? 'bg-amber-50/80 border-amber-200 text-amber-950 font-semibold'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            } ${!canManageTeam || isCreator ? 'cursor-default' : 'cursor-pointer hover:border-amber-300'}`}
                          >
                            <div className="flex items-center gap-2">
                              <CheckCircle2
                                className={`w-3.5 h-3.5 ${
                                  member.permissions?.canSignSiteLogs ? 'text-amber-600' : 'text-slate-400'
                                }`}
                              />
                              <span className="text-[11px]">Sign Daily Site Log</span>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                member.permissions?.canSignSiteLogs
                                  ? 'bg-amber-200 text-amber-900'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {member.permissions?.canSignSiteLogs ? 'PERMITTED' : 'OFF'}
                            </span>
                          </div>

                          {/* 5. Defect Verification */}
                          <div
                            onClick={() => !isCreator && handleTogglePermission(member.id, 'canApproveDefects')}
                            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all select-none ${
                              member.permissions?.canApproveDefects
                                ? 'bg-indigo-50/80 border-indigo-200 text-indigo-950 font-semibold'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            } ${!canManageTeam || isCreator ? 'cursor-default' : 'cursor-pointer hover:border-indigo-300'}`}
                          >
                            <div className="flex items-center gap-2">
                              <Check
                                className={`w-3.5 h-3.5 ${
                                  member.permissions?.canApproveDefects ? 'text-indigo-600' : 'text-slate-400'
                                }`}
                              />
                              <span className="text-[11px]">Approve Defects</span>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                member.permissions?.canApproveDefects
                                  ? 'bg-indigo-200 text-indigo-900'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {member.permissions?.canApproveDefects ? 'ALLOWED' : 'OFF'}
                            </span>
                          </div>

                          {/* 6. Manage Team & Invite */}
                          <div
                            onClick={() => !isCreator && handleTogglePermission(member.id, 'canManageTeam')}
                            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all select-none ${
                              member.permissions?.canManageTeam
                                ? 'bg-purple-50/80 border-purple-200 text-purple-950 font-semibold'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            } ${!canManageTeam || isCreator ? 'cursor-default' : 'cursor-pointer hover:border-purple-300'}`}
                          >
                            <div className="flex items-center gap-2">
                              <Users
                                className={`w-3.5 h-3.5 ${
                                  member.permissions?.canManageTeam ? 'text-purple-600' : 'text-slate-400'
                                }`}
                              />
                              <span className="text-[11px]">Invite & Manage Team</span>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                member.permissions?.canManageTeam
                                  ? 'bg-purple-200 text-purple-900'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {member.permissions?.canManageTeam ? 'ALLOWED' : 'OFF'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Add from App Directory */}
        {activeTab === 'APP_USERS' && (
          <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200/80 text-xs text-amber-950 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Quick Add Registered Construction Professionals:</strong> Select any professional currently registered on the app to immediately grant them project access with preset or customized role permissions.
              </div>
            </div>

            {availableAppUsers.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="text-xs font-bold text-slate-800">All registered app users are already assigned to this project!</p>
                <p className="text-[11px] text-slate-500">You can invite new external professionals using the Invite tab.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availableAppUsers.map((user) => {
                  return (
                    <div
                      key={user.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 transition-all shadow-2xs flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                          alt={user.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{user.name}</h4>
                          <p className="text-[11px] text-slate-500">{user.email}</p>
                          <span className="inline-block text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded mt-1">
                            {user.professionalTitle || user.role}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-400 font-medium">{user.companyName || 'Construction Specialist'}</span>
                        <button
                          onClick={() => {
                            let defaultRole: ProjectMemberRole = 'SITE_ENGINEER';
                            if (user.role === 'ADMIN') defaultRole = 'ADMIN';
                            else if (user.role === 'FINANCE') defaultRole = 'QUANTITY_SURVEYOR';
                            else if (user.role === 'ARTISAN') defaultRole = 'ARTISAN_LEAD';
                            handleAddAppUserToProject(user, defaultRole);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <UserPlus className="w-3 h-3 text-amber-400" />
                          <span>+ Add to Project</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Invite New Professional Form */}
        {activeTab === 'ADD_MEMBER' && (
          <form onSubmit={handleInviteCustomProfessional} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Professional Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Engr. Samuel Adeleke"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. samuel.adeleke@engineering.ng"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+234 803 123 4567"
                  value={newMemberPhone}
                  onChange={(e) => setNewMemberPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Firm / Subcontractor Organization</label>
                <input
                  type="text"
                  placeholder="e.g. Matrix Structural Consultants"
                  value={newMemberCompany}
                  onChange={(e) => setNewMemberCompany(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden text-xs"
                />
              </div>
            </div>

            {/* Role Template Selector */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">Project Role & Primary Discipline *</label>
              <select
                value={newMemberRole}
                onChange={(e) => handleRoleChange(e.target.value as ProjectMemberRole)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden text-xs font-semibold bg-white"
              >
                {Object.entries(ROLE_TEMPLATES).map(([roleKey, config]) => {
                  if (roleKey === 'CREATOR') return null;
                  return (
                    <option key={roleKey} value={roleKey}>
                      {config.label}
                    </option>
                  );
                })}
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                {ROLE_TEMPLATES[newMemberRole]?.description}
              </p>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Professional Seal / Title</label>
              <input
                type="text"
                placeholder="e.g. COREN Registered Engineer, QSRBN Quantity Surveyor"
                value={newMemberDesignation}
                onChange={(e) => setNewMemberDesignation(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-hidden text-xs"
              />
            </div>

            {/* Permission Configuration */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs">Security & Access Privileges</span>
                <span className="text-[10px] text-slate-500">Configure sensitive data clearance</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {/* Admin Control */}
                <label className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customPermissions.isAdmin}
                    onChange={(e) =>
                      setCustomPermissions((prev) => ({
                        ...prev,
                        isAdmin: e.target.checked,
                        canViewFinance: e.target.checked ? true : prev.canViewFinance,
                        canManageTeam: e.target.checked ? true : prev.canManageTeam,
                      }))
                    }
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block text-[11px]">Grant Admin Control</span>
                    <span className="text-[10px] text-slate-500">Full project configuration privileges</span>
                  </div>
                </label>

                {/* SENSITIVE FINANCE RESTRICTION TOGGLE */}
                <label className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customPermissions.canViewFinance}
                    onChange={(e) =>
                      setCustomPermissions((prev) => ({
                        ...prev,
                        canViewFinance: e.target.checked,
                        canEditFinance: e.target.checked ? prev.canEditFinance : false,
                      }))
                    }
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block text-[11px]">
                      Access Sensitive Finance & Receipts
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {customPermissions.canViewFinance ? 'Unlocked (Can view ledgers)' : 'Restricted (Hidden from user)'}
                    </span>
                  </div>
                </label>

                {/* Schedule Edit */}
                <label className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customPermissions.canEditSchedule}
                    onChange={(e) =>
                      setCustomPermissions((prev) => ({ ...prev, canEditSchedule: e.target.checked }))
                    }
                    className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block text-[11px]">Edit Program of Works (POW)</span>
                    <span className="text-[10px] text-slate-500">Modify CPM tasks and deadlines</span>
                  </div>
                </label>

                {/* Sign Site Logs */}
                <label className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customPermissions.canSignSiteLogs}
                    onChange={(e) =>
                      setCustomPermissions((prev) => ({ ...prev, canSignSiteLogs: e.target.checked }))
                    }
                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block text-[11px]">Sign Official Daily Site Logs</span>
                    <span className="text-[10px] text-slate-500">Stamp & certified daily entries</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('MEMBERS')}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                <span>Invite & Assign to Project</span>
              </button>
            </div>
          </form>
        )}

        {/* Modal Footer Summary */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            <span>Members with restricted finance access will see financial tabs & figures safely masked.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
