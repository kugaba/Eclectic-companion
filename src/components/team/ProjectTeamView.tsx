import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Mail,
  Building,
  KeyRound,
  Lock,
  Search,
  Filter,
  Check,
  X,
  AlertCircle
} from 'lucide-react';
import { Project, ProjectMember, UserRole, ProjectPermissions, User as UserType } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface ProjectTeamViewProps {
  project: Project | null;
  currentUser?: UserType | null;
  currentUserRole?: UserRole;
  currentUserId?: string;
  allUsers?: UserType[];
}

const DEFAULT_PERMISSIONS_BY_ROLE: Record<UserRole, ProjectPermissions> = {
  ADMIN: {
    canViewFinance: true,
    canEditFinance: true,
    canEditSchedule: true,
    canSignSiteLogs: true,
    canApproveDefects: true,
    canManageTeam: true,
    canUploadDocuments: true,
    isAdmin: true,
  },
  MANAGER: {
    canViewFinance: true,
    canEditFinance: true,
    canEditSchedule: true,
    canSignSiteLogs: true,
    canApproveDefects: true,
    canManageTeam: true,
    canUploadDocuments: true,
    isAdmin: true,
  },
  ENGINEER: {
    canViewFinance: true,
    canEditFinance: false,
    canEditSchedule: true,
    canSignSiteLogs: true,
    canApproveDefects: true,
    canManageTeam: false,
    canUploadDocuments: true,
    isAdmin: false,
  },
  ARCHITECT: {
    canViewFinance: true,
    canEditFinance: false,
    canEditSchedule: true,
    canSignSiteLogs: true,
    canApproveDefects: true,
    canManageTeam: false,
    canUploadDocuments: true,
    isAdmin: false,
  },
  QS: {
    canViewFinance: true,
    canEditFinance: true,
    canEditSchedule: false,
    canSignSiteLogs: false,
    canApproveDefects: false,
    canManageTeam: false,
    canUploadDocuments: true,
    isAdmin: false,
  },
  STAFF: {
    canViewFinance: true,
    canEditFinance: false,
    canEditSchedule: true,
    canSignSiteLogs: true,
    canApproveDefects: true,
    canManageTeam: false,
    canUploadDocuments: true,
    isAdmin: false,
  },
  FINANCE: {
    canViewFinance: true,
    canEditFinance: true,
    canEditSchedule: false,
    canSignSiteLogs: false,
    canApproveDefects: false,
    canManageTeam: false,
    canUploadDocuments: true,
    isAdmin: false,
  },
  ARTISAN: {
    canViewFinance: false,
    canEditFinance: false,
    canEditSchedule: false,
    canSignSiteLogs: false,
    canApproveDefects: false,
    canManageTeam: false,
    canUploadDocuments: false,
    isAdmin: false,
  },
  VENDOR: {
    canViewFinance: false,
    canEditFinance: false,
    canEditSchedule: false,
    canSignSiteLogs: false,
    canApproveDefects: false,
    canManageTeam: false,
    canUploadDocuments: true,
    isAdmin: false,
  },
};

const INITIAL_MEMBERS: ProjectMember[] = [
  {
    id: 'mem-01',
    userId: 'user-01',
    projectId: 'prj-sample-01',
    name: 'Engr. Babatunde Adeleke',
    email: 'vickysporty2021@gmail.com',
    projectRole: 'SITE_ENGINEER',
    role: 'ADMIN',
    company: 'Eclectic Design & Build Ltd',
    jobTitle: 'Principal Project Director & Lead Structural Engineer (COREN/FNSE)',
    professionalDesignation: 'COREN Registered Structural Engineer',
    invitedAt: '2026-08-01',
    invitedByUserId: 'usr-admin',
    invitedByUserName: 'Lead Admin',
    status: 'ACTIVE',
    permissions: {
      canViewFinance: true,
      canEditFinance: true,
      canEditSchedule: true,
      canSignSiteLogs: true,
      canApproveDefects: true,
      canManageTeam: true,
      canUploadDocuments: true,
      isAdmin: true,
    },
  },
  {
    id: 'mem-02',
    userId: 'user-02',
    projectId: 'prj-sample-01',
    name: 'Arc. Zainab Al-Hassan',
    email: 'zainab.alhassan@eclectic-ng.com',
    projectRole: 'ARCHITECT',
    role: 'ARCHITECT',
    company: 'Studio Al-Hassan Architects (ARCON)',
    jobTitle: 'Lead Project Architect',
    professionalDesignation: 'ARCON Registered Architect',
    invitedAt: '2026-08-03',
    invitedByUserId: 'usr-admin',
    invitedByUserName: 'Engr. Babatunde Adeleke',
    status: 'ACTIVE',
    permissions: {
      canViewFinance: true,
      canEditFinance: false,
      canEditSchedule: true,
      canSignSiteLogs: true,
      canApproveDefects: true,
      canManageTeam: false,
      canUploadDocuments: true,
      isAdmin: false,
    },
  },
  {
    id: 'mem-03',
    userId: 'user-03',
    projectId: 'prj-sample-01',
    name: 'QS Femi Balogun',
    email: 'femi.balogun@apexquantities.ng',
    projectRole: 'QUANTITY_SURVEYOR',
    role: 'QS',
    company: 'Apex Quantity Surveyors (QSRBN)',
    jobTitle: 'Senior Quantity Surveyor & Cost Controller',
    professionalDesignation: 'QSRBN Registered Quantity Surveyor',
    invitedAt: '2026-08-05',
    invitedByUserId: 'usr-admin',
    invitedByUserName: 'Engr. Babatunde Adeleke',
    status: 'ACTIVE',
    permissions: {
      canViewFinance: true,
      canEditFinance: true,
      canEditSchedule: false,
      canSignSiteLogs: false,
      canApproveDefects: false,
      canManageTeam: false,
      canUploadDocuments: true,
      isAdmin: false,
    },
  },
  {
    id: 'mem-04',
    userId: 'user-04',
    projectId: 'prj-sample-01',
    name: 'Chief Emeka Okonkwo',
    email: 'emeka.okonkwo@holdingcorp.ng',
    projectRole: 'CLIENT_REP',
    role: 'STAFF',
    company: 'Okonkwo Holdings & Asset Mgmt',
    jobTitle: 'Client Representative / Project Sponsor',
    professionalDesignation: 'Project Promoter',
    invitedAt: '2026-08-08',
    invitedByUserId: 'usr-admin',
    invitedByUserName: 'Engr. Babatunde Adeleke',
    status: 'ACTIVE',
    permissions: {
      canViewFinance: true,
      canEditFinance: false,
      canEditSchedule: false,
      canSignSiteLogs: false,
      canApproveDefects: false,
      canManageTeam: false,
      canUploadDocuments: false,
      isAdmin: false,
    },
  },
];

export const ProjectTeamView: React.FC<ProjectTeamViewProps> = ({
  project,
  currentUser,
  currentUserRole = 'ADMIN',
  currentUserId,
  allUsers = [],
}) => {
  const [members, setMembers] = useState<ProjectMember[]>(() => {
    try {
      const saved = localStorage.getItem(`eclectic_team_${project?.id || 'default'}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_MEMBERS;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');

  // Add / Edit Modal
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('ENGINEER');
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [permissions, setPermissions] = useState<ProjectPermissions>(
    DEFAULT_PERMISSIONS_BY_ROLE.ENGINEER
  );

  const saveMembers = (updated: ProjectMember[]) => {
    setMembers(updated);
    try {
      localStorage.setItem(`eclectic_team_${project?.id || 'default'}`, JSON.stringify(updated));
    } catch (e) {}
  };

  const handleOpenAdd = () => {
    setEditingMemberId(null);
    setName('');
    setEmail('');
    setRole('ENGINEER');
    setCompany('');
    setJobTitle('');
    setPermissions(DEFAULT_PERMISSIONS_BY_ROLE.ENGINEER);
    setShowMemberModal(true);
  };

  const handleOpenEdit = (m: ProjectMember) => {
    setEditingMemberId(m.id);
    setName(m.name);
    setEmail(m.email);
    setRole(m.role || 'STAFF');
    setCompany(m.company || '');
    setJobTitle(m.jobTitle || '');
    setPermissions({ ...m.permissions });
    setShowMemberModal(true);
  };

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setPermissions({ ...DEFAULT_PERMISSIONS_BY_ROLE[newRole] });
  };

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (editingMemberId) {
      // Edit
      const updated = members.map((m) =>
        m.id === editingMemberId
          ? {
              ...m,
              name: name.trim(),
              email: email.trim(),
              role,
              company: company.trim() || 'Eclectic Project Partner',
              jobTitle: jobTitle.trim() || `${role} Specialist`,
              permissions,
            }
          : m
      );
      saveMembers(updated);
    } else {
      // Add
      const newMember: ProjectMember = {
        id: `mem-${Date.now()}`,
        userId: `user-${Date.now()}`,
        projectId: project?.id || 'prj-current',
        name: name.trim(),
        email: email.trim(),
        projectRole: 'SITE_ENGINEER',
        role,
        company: company.trim() || 'Eclectic Project Partner',
        jobTitle: jobTitle.trim() || `${role} Specialist`,
        invitedAt: new Date().toISOString().slice(0, 10),
        invitedByUserId: currentUser?.id || 'usr-current',
        invitedByUserName: currentUser?.name || 'Lead Admin',
        status: 'ACTIVE',
        permissions,
      };
      saveMembers([...members, newMember]);
    }

    setShowMemberModal(false);
    triggerHaptic(30);
  };

  const handleDeleteMember = (memberId: string) => {
    if (confirm('Are you sure you want to remove this user from the project team?')) {
      const updated = members.filter((m) => m.id !== memberId);
      saveMembers(updated);
      triggerHaptic(30);
    }
  };

  const togglePermission = (key: keyof ProjectPermissions) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.company && m.company.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (m.jobTitle && m.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole = roleFilter === 'ALL' || m.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-stone-900" />
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">
              Project Team & Access Permissions (RBAC)
            </h1>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Manage site professionals, client representatives, and trade specialists with granular module access controls.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer border border-stone-900 shadow-2xs self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite Team Member</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white border border-stone-200">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, company or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-[#FAF8F5] border border-stone-300 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-900"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-stone-500" />
          <span className="text-xs font-semibold text-stone-600">Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-[#FAF8F5] border border-stone-300 text-xs font-medium text-stone-800 focus:outline-none focus:border-stone-900 cursor-pointer"
          >
            <option value="ALL">All Roles ({members.length})</option>
            <option value="ADMIN">Admin / Director</option>
            <option value="ENGINEER">Site Engineer</option>
            <option value="ARCHITECT">Architect</option>
            <option value="QS">Quantity Surveyor</option>
            <option value="FINANCE">Finance & Accounts</option>
            <option value="STAFF">Project Staff / Client</option>
            <option value="ARTISAN">Artisan Lead</option>
            <option value="VENDOR">Vendor / Supplier</option>
          </select>
        </div>
      </div>

      {/* Team Members List */}
      <div className="grid grid-cols-1 gap-3">
        {filteredMembers.map((member) => (
          <div
            key={member.id}
            className="p-4 bg-white border border-stone-200 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-stone-400 transition-colors"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 bg-stone-900 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
                {member.name.slice(0, 2).toUpperCase()}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-stone-900">{member.name}</h3>
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-800 border border-stone-300">
                    {member.role || member.projectRole}
                  </span>
                  {member.permissions.isAdmin && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-stone-900 text-white border border-stone-900">
                      Full Admin
                    </span>
                  )}
                </div>

                <div className="text-xs text-stone-600 flex items-center gap-4 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-stone-400" />
                    {member.email}
                  </span>
                  {member.company && (
                    <span className="flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-stone-400" />
                      {member.company}
                    </span>
                  )}
                </div>

                {member.jobTitle && (
                  <p className="text-[11px] text-stone-500 font-medium">{member.jobTitle}</p>
                )}

                {/* Permission Badges */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span
                    className={`text-[10px] px-1.5 py-0.5 border ${
                      member.permissions.canViewFinance
                        ? 'bg-stone-100 text-stone-800 border-stone-300 font-semibold'
                        : 'bg-stone-50 text-stone-400 border-stone-200 line-through'
                    }`}
                  >
                    Finance
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 border ${
                      member.permissions.canEditSchedule
                        ? 'bg-stone-100 text-stone-800 border-stone-300 font-semibold'
                        : 'bg-stone-50 text-stone-400 border-stone-200 line-through'
                    }`}
                  >
                    Schedule (POW)
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 border ${
                      member.permissions.canSignSiteLogs
                        ? 'bg-stone-100 text-stone-800 border-stone-300 font-semibold'
                        : 'bg-stone-50 text-stone-400 border-stone-200 line-through'
                    }`}
                  >
                    Sign Logs
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 border ${
                      member.permissions.canApproveDefects
                        ? 'bg-stone-100 text-stone-800 border-stone-300 font-semibold'
                        : 'bg-stone-50 text-stone-400 border-stone-200 line-through'
                    }`}
                  >
                    QA / Defects
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 border ${
                      member.permissions.canUploadDocuments
                        ? 'bg-stone-100 text-stone-800 border-stone-300 font-semibold'
                        : 'bg-stone-50 text-stone-400 border-stone-200 line-through'
                    }`}
                  >
                    Docs & CAD
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
              <button
                onClick={() => handleOpenEdit(member)}
                className="px-2.5 py-1.5 bg-[#FAF8F5] hover:bg-white text-stone-800 border border-stone-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5 text-stone-600" />
                <span>Edit Access</span>
              </button>
              <button
                onClick={() => handleDeleteMember(member.id)}
                className="px-2.5 py-1.5 bg-[#FAF8F5] hover:bg-stone-200 text-stone-700 border border-stone-300 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Member Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-2xs animate-in fade-in duration-200">
          <div
            className="w-full max-w-xl bg-white border border-stone-300 p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-6 animate-in zoom-in-95 duration-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-stone-900 text-white flex items-center justify-center shadow-2xs">
                  <UserPlus className="w-5 h-5 text-stone-200" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 text-base">
                    {editingMemberId ? 'Edit Team Member Permissions' : 'Invite Project Professional'}
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">
                    Configure granular RBAC permissions for site operations
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowMemberModal(false)}
                className="w-8 h-8 bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors cursor-pointer border border-stone-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveMember} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Engr. Samuel Oladipo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-stone-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. samuel.oladipo@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-stone-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                    Project Role Preset *
                  </label>
                  <select
                    value={role}
                    onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-stone-300 text-xs font-medium text-stone-900 focus:outline-none focus:border-stone-900"
                  >
                    <option value="ADMIN">ADMIN (Full Authority)</option>
                    <option value="ENGINEER">ENGINEER (Site & Structural)</option>
                    <option value="ARCHITECT">ARCHITECT (Design & Submittals)</option>
                    <option value="QS">QUANTITY SURVEYOR (BOQ & Valuation)</option>
                    <option value="FINANCE">FINANCE (Disbursements & Receipts)</option>
                    <option value="STAFF">STAFF (Client Representative)</option>
                    <option value="ARTISAN">ARTISAN (Trade Foreman)</option>
                    <option value="VENDOR">VENDOR (Supplier Deliveries)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sterling Engineering Ltd"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF8F5] border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Job Title & Professional Designation
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior Project Manager (PMP, COREN)"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF8F5] border border-stone-300 text-xs text-stone-900 focus:outline-none focus:border-stone-900"
                />
              </div>

              {/* Granular Permissions Checklist */}
              <div className="p-4 bg-[#FAF8F5] border border-stone-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-stone-700" />
                    Granular Access Control
                  </span>
                  <span className="text-[10px] font-mono text-stone-500">
                    Auto-configured by Role
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <label className="flex items-center gap-2 p-2 bg-white border border-stone-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permissions.canViewFinance}
                      onChange={() => togglePermission('canViewFinance')}
                      className="w-3.5 h-3.5 accent-stone-900"
                    />
                    <span className="font-medium text-stone-800">View Finance & Receipts</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 bg-white border border-stone-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permissions.canEditFinance}
                      onChange={() => togglePermission('canEditFinance')}
                      className="w-3.5 h-3.5 accent-stone-900"
                    />
                    <span className="font-medium text-stone-800">Edit / Add Receipts & Costs</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 bg-white border border-stone-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permissions.canEditSchedule}
                      onChange={() => togglePermission('canEditSchedule')}
                      className="w-3.5 h-3.5 accent-stone-900"
                    />
                    <span className="font-medium text-stone-800">Edit Schedule & Tasks (POW)</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 bg-white border border-stone-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permissions.canSignSiteLogs}
                      onChange={() => togglePermission('canSignSiteLogs')}
                      className="w-3.5 h-3.5 accent-stone-900"
                    />
                    <span className="font-medium text-stone-800">Sign Daily Site Log & Orders</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 bg-white border border-stone-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permissions.canApproveDefects}
                      onChange={() => togglePermission('canApproveDefects')}
                      className="w-3.5 h-3.5 accent-stone-900"
                    />
                    <span className="font-medium text-stone-800">Approve Defect Closeouts</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 bg-white border border-stone-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permissions.canUploadDocuments}
                      onChange={() => togglePermission('canUploadDocuments')}
                      className="w-3.5 h-3.5 accent-stone-900"
                    />
                    <span className="font-medium text-stone-800">Upload CAD / PDF Documents</span>
                  </label>

                  <label className="flex items-center gap-2 p-2 bg-white border border-stone-200 cursor-pointer sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={permissions.canManageTeam}
                      onChange={() => togglePermission('canManageTeam')}
                      className="w-3.5 h-3.5 accent-stone-900"
                    />
                    <span className="font-bold text-stone-900">Manage Team & Access Roles</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setShowMemberModal(false)}
                  className="px-4 py-2 bg-[#FAF8F5] hover:bg-stone-200 text-stone-700 text-xs font-bold border border-stone-300 cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold border border-stone-900 shadow-2xs cursor-pointer transition-colors"
                >
                  {editingMemberId ? 'Save Permissions' : 'Send Invite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
