import React from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
  MapPin,
  FileText,
  FileSignature,
  ShoppingBag,
  Eye,
  Store,
  Plus,
  Building2,
  HardHat,
  Users,
  MessageSquare,
  Lock,
  Unlock,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { Project, POWStage, Task, DefectDetectionRun, DailySiteLog, User, ProjectMember } from '../../types';
import { NavigationTab } from '../../types';

interface ProjectOverviewProps {
  project?: Project | null;
  stages: POWStage[];
  tasks: Task[];
  defectRuns: DefectDetectionRun[];
  dailyLogs: DailySiteLog[];
  currentUser?: User;
  onNavigate: (tab: NavigationTab) => void;
  onOpenCreateProject?: () => void;
  onOpenTeamModal?: () => void;
}

export const ProjectOverview: React.FC<ProjectOverviewProps> = ({
  project,
  stages,
  tasks,
  defectRuns,
  dailyLogs,
  currentUser,
  onNavigate,
  onOpenCreateProject,
  onOpenTeamModal,
}) => {
  const formatNgn = (val: number) => {
    return '₦' + val.toLocaleString('en-NG');
  };

  // Determine user permissions for this project
  const members = project?.members || [];
  const currentMember = currentUser ? members.find((m) => m.userId === currentUser.id) : null;
  const isCreator = project?.creatorId === currentUser?.id || currentUser?.role === 'ADMIN';

  const canViewFinance =
    isCreator ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'FINANCE' ||
    currentMember?.permissions?.canViewFinance ||
    currentMember?.permissions?.isAdmin ||
    false;

  const canManageTeam =
    isCreator ||
    currentMember?.permissions?.isAdmin ||
    currentMember?.permissions?.canManageTeam ||
    currentUser?.role === 'ADMIN' ||
    false;

  // If no project exists yet, show clean Empty Slate Onboarding Card
  if (!project) {
    return (
      <div className="space-y-6 pb-12">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl border border-slate-800 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none" />
          
          <div className="relative z-10 max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center mx-auto shadow-lg">
              <Building2 className="w-8 h-8" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Welcome to Eclectic Companion Pro
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed font-normal">
              Your private, enterprise-grade construction management workspace. Create a project, assign team professionals, and collaborate securely with granular access controls.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              {onOpenCreateProject && (
                <button
                  onClick={onOpenCreateProject}
                  className="w-full sm:w-auto px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Your First Project</span>
                </button>
              )}
              <button
                onClick={() => onNavigate('SIDAP')}
                className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Run Site Audit (SIDAP)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-900 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-slate-900">In-App Professional Collaboration</h3>
            <p className="text-slate-500">
              Add Architects, Engineers, QS, and Artisans to projects. Chat in real-time, share site instructions, and attach inspection reports.
            </p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-900 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-slate-900">Granular Role & Finance Access</h3>
            <p className="text-slate-500">
              Grant admin control or restrict sensitive financial receipts, budgets, and cash flow ledgers from non-cleared members.
            </p>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-slate-900">Program of Works (CPM) & QA</h3>
            <p className="text-slate-500">
              Track 56-stage critical paths, AI vision defect scans, and certified daily site logs with Merkle cryptography.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const budgetPct = project.budget > 0 ? Math.round((project.spent / project.budget) * 100) : 0;
  const activeDefectsCount = defectRuns.reduce(
    (sum, run) => sum + run.defectsDetected.filter((d) => d.status !== 'RESOLVED').length,
    0
  );
  const criticalTasks = tasks.filter((t) => t.isCritical && t.status !== 'COMPLETED');
  const todaysLog = dailyLogs[0];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner / Welcome Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-700/50 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <span>{project.code}</span>
              <span>•</span>
              <span>{project.projectType} Development</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-slate-300 font-normal">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                {project.location}, {project.city}
              </span>
              <span>•</span>
              <span className="text-slate-300 font-normal">
                Creator: <strong className="text-white">{project.creatorName || 'Project Director'}</strong>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {project.name}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Unified enterprise construction management dashboard. Real-time CPM tracking, geolocated procurement, AI defect detection, and in-app professional communication.
            </p>
          </div>

          {/* Quick Actions Card */}
          <div className="flex flex-wrap md:flex-col gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('COMMUNICATIONS')}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Project Team Chat</span>
            </button>
            <button
              onClick={() => onNavigate('POW')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all cursor-pointer"
            >
              <Layers className="w-4 h-4 text-sky-400" />
              <span>CPM Program of Works</span>
            </button>
          </div>
        </div>
      </div>

      {/* PROJECT TEAM & ACCESS CONTROL BANNER */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xs sm:text-sm font-bold text-slate-900">
                  Project Collaboration Team ({members.length} Professionals)
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Active Workspace
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Multi-disciplinary professionals assigned to this project with role-based permission tiers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('COMMUNICATIONS')}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
              <span>Open Chat</span>
            </button>

            {onOpenTeamModal && (
              <button
                onClick={onOpenTeamModal}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-amber-400" />
                <span>{canManageTeam ? 'Manage Team & Permissions' : 'View Team Roster'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Member Avatars & Roles Strip */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-3">
          {members.length === 0 ? (
            <div className="text-xs text-slate-500 py-1">
              No additional professionals added yet.{' '}
              {onOpenTeamModal && (
                <button
                  onClick={onOpenTeamModal}
                  className="text-indigo-600 font-bold hover:underline cursor-pointer"
                >
                  + Add professionals from the app
                </button>
              )}
            </div>
          ) : (
            members.map((member) => {
              const hasFinance = member.permissions?.canViewFinance;

              return (
                <div
                  key={member.id}
                  className="p-2 pr-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs"
                >
                  <img
                    src={member.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt={member.name}
                    className="w-7 h-7 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <div className="font-bold text-slate-900 text-[11px] flex items-center gap-1">
                      <span>{member.name}</span>
                      {member.permissions?.isAdmin && (
                        <span title="Admin" className="text-purple-600 font-black">★</span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500 flex items-center gap-1">
                      <span>{member.projectRole}</span>
                      <span>•</span>
                      {hasFinance ? (
                        <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                          <Unlock className="w-2.5 h-2.5" /> Finance
                        </span>
                      ) : (
                        <span className="text-rose-600 font-medium flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5" /> Restricted
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Progress Card */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Overall Progress</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              {project.status}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{project.progress}%</span>
            <span className="text-xs text-slate-400 font-medium">Physical Completion</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>

        {/* Financial Spent vs Budget (ROLE-PROTECTED) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Disbursed Budget</span>
            {canViewFinance ? (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                {budgetPct}% Used
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" /> Confidential
              </span>
            )}
          </div>

          {canViewFinance ? (
            <>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900">{formatNgn(project.spent)}</span>
              </div>
              <div className="text-[11px] text-slate-400 font-medium flex justify-between">
                <span>Total Cap: {formatNgn(project.budget)}</span>
                <span className="text-emerald-600 font-semibold">Under Budget</span>
              </div>
            </>
          ) : (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1 text-center">
              <div className="font-bold text-slate-700 flex items-center justify-center gap-1">
                <Lock className="w-3.5 h-3.5 text-rose-500" />
                <span>Financial Data Restricted</span>
              </div>
              <p className="text-[10px] text-slate-400">
                Budget figures are hidden based on your project role permissions.
              </p>
            </div>
          )}
        </div>

        {/* CPM Critical Path Status */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Critical Path (CPM)</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">
              {project.cpmStatus}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{criticalTasks.length}</span>
            <span className="text-xs text-slate-400 font-medium">Active Critical Tasks</span>
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Total Tasks: {tasks.length}
          </div>
        </div>

        {/* Active Defects / QA */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Quality & Safety (HSE)</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">
              {activeDefectsCount} Open Issues
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-rose-600">{activeDefectsCount}</span>
            <span className="text-xs text-slate-400 font-medium">Pending Rectification</span>
          </div>
          <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Avg rectification SLA: 48h</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Stages vs Daily Digest */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Program of Works Stages Progress */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Program of Works (POW) — Construction Stages
              </h2>
              <p className="text-xs text-slate-500">
                Lagos State Building Control Agency (LASBCA) compliant milestones
              </p>
            </div>
            <button
              onClick={() => onNavigate('POW')}
              className="text-xs text-amber-600 font-bold hover:text-amber-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Full Gantt & CPM</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {stages.length === 0 ? (
            <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
              <Layers className="w-8 h-8 text-slate-300 mx-auto" />
              <div>
                <p className="text-xs font-bold text-slate-700">No Program of Works stages added yet.</p>
                <p className="text-[11px] text-slate-400">Add your project stages and critical path tasks.</p>
              </div>
              <button
                onClick={() => onNavigate('POW')}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                + Configure Stages & CPM
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {stages.map((stage) => {
                const isCompleted = stage.status === 'COMPLETED';
                const isActive = stage.status === 'ACTIVE';

                return (
                  <div
                    key={stage.id}
                    className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            isCompleted
                              ? 'bg-emerald-500 text-white'
                              : isActive
                              ? 'bg-amber-400 text-slate-950 font-black ring-2 ring-amber-300/60'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {stage.stageNumber}
                        </span>
                        <span className="text-xs font-bold text-slate-900">{stage.name}</span>
                        {stage.isCritical && (
                          <span className="text-[10px] uppercase font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded">
                            CPM Critical
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-700">{stage.progress}%</span>
                    </div>

                    <p className="text-xs text-slate-500 font-sans">{stage.description}</p>

                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-1.5 rounded-full ${
                          isCompleted ? 'bg-emerald-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${stage.progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Daily Site Log Summary & Merkle Status */}
        <div className="lg:col-span-4 space-y-4">
          {/* Daily Site Log Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Today's Site Log
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">{todaysLog?.date || 'Today'}</span>
            </div>

            {todaysLog ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 border border-slate-100">
                  <div className="flex justify-between text-slate-500">
                    <span>Weather:</span>
                    <span className="font-semibold text-slate-900">
                      {todaysLog.weather.condition} ({todaysLog.weather.tempCelsius}°C)
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Artisans on Site:</span>
                    <span className="font-semibold text-slate-900 font-mono">
                      {todaysLog.manpowerHeadcount.reduce((acc, h) => acc + h.count, 0)} Artisans
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Plant & Equipment:</span>
                    <span className="font-semibold text-slate-900 font-mono">
                      {todaysLog.equipmentOnSite.reduce((acc, e) => acc + e.operationalCount, 0)} Operational
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase">
                    Work Executed
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans line-clamp-3">
                    {todaysLog.workExecutedSummary}
                  </p>
                </div>

                {/* Merkle Root Badge */}
                <div className="p-2.5 bg-slate-900 text-slate-300 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-amber-400 font-mono font-bold">
                    <span>SHA-256 MERKLE ROOT</span>
                    <span className="text-emerald-400">Tamper-Evident</span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 truncate">
                    {todaysLog.merkleDailyRootHash}
                  </div>
                </div>

                <button
                  onClick={() => onNavigate('SITELOG')}
                  className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>View All Signed Entries ({todaysLog.entries.length})</span>
                </button>
              </div>
            ) : (
              <div className="text-xs text-slate-400 py-6 text-center space-y-2">
                <p>No site logs recorded for today yet.</p>
                <button
                  onClick={() => onNavigate('SITELOG')}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  + Start Today's Log
                </button>
              </div>
            )}
          </div>

          {/* Enterprise Extension Modules Navigation */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50/40 p-4 rounded-2xl border border-indigo-200/60 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-950">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>Project Inter-Discipline Workspace</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => onNavigate('COMMUNICATIONS')}
                className="p-2.5 bg-white rounded-xl border border-indigo-100 shadow-2xs hover:border-indigo-300 text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-slate-900 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Team Chat</span>
                </div>
                <div className="text-[11px] text-slate-500">Live Channels & DMs</div>
              </button>
              <button
                onClick={() => onNavigate('SIDAP')}
                className="p-2.5 bg-white rounded-xl border border-indigo-100 shadow-2xs hover:border-indigo-300 text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-slate-900">SIDAP Feasibility</div>
                <div className="text-[11px] text-slate-500">GIS & Soil Density</div>
              </button>
              <button
                onClick={() => onNavigate('MARKETPLACE')}
                className="p-2.5 bg-white rounded-xl border border-indigo-100 shadow-2xs hover:border-indigo-300 text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-slate-900">Marketplace</div>
                <div className="text-[11px] text-slate-500">Building Materials</div>
              </button>
              <button
                onClick={() => onNavigate('DEFECTS')}
                className="p-2.5 bg-white rounded-xl border border-indigo-100 shadow-2xs hover:border-indigo-300 text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-slate-900">AI Defects</div>
                <div className="text-[11px] text-slate-500">Vision QA & Safety</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

