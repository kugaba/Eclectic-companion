import React, { useState } from 'react';
import {
  Project,
  POWStage,
  Task,
  DefectScanRun,
  DailySiteLog,
  NavigationTab,
  ProjectMember,
  User,
} from '../../types';
import {
  Calendar,
  AlertTriangle,
  FileText,
  MapPin,
  TrendingUp,
  Receipt,
  Layers,
  Sparkles,
  ArrowRight,
  Plus,
  Compass,
  Zap,
  Phone,
  Store,
  FileSignature,
  FileSpreadsheet,
  ScanEye,
  CheckCircle2,
  Users,
  MessageSquare,
  Lock,
  Unlock,
  ShieldCheck,
  UserPlus
} from 'lucide-react';

interface ProjectOverviewProps {
  project: Project | null;
  stages: POWStage[];
  tasks: Task[];
  defectRuns: DefectScanRun[];
  dailyLogs: DailySiteLog[];
  onNavigate: (tab: NavigationTab) => void;
  onOpenCreateProject?: () => void;
  currentUser?: User;
}

export const ProjectOverview: React.FC<ProjectOverviewProps> = ({
  project,
  stages,
  tasks,
  defectRuns,
  dailyLogs,
  onNavigate,
  onOpenCreateProject,
  currentUser,
}) => {
  const [members] = useState<ProjectMember[]>([]);

  if (!project) {
    return (
      <div className="bg-white border border-stone-300 p-8 text-center space-y-4">
        <div className="w-12 h-12 bg-[#FAF8F5] text-stone-700 flex items-center justify-center mx-auto border border-stone-300">
          <Compass className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-stone-900">No Active Project Selected</h3>
        <p className="text-xs text-stone-500 max-w-md mx-auto">
          Select an existing site or initialize a new project workspace.
        </p>
        {onOpenCreateProject && (
          <button
            onClick={onOpenCreateProject}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-900"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Project</span>
          </button>
        )}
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
      {/* Top Banner / Welcome Card with Minimalist Straight Edges & Stone/Beige Palette */}
      <div className="bg-white border border-stone-300 p-6 sm:p-8 text-stone-900 shadow-2xs relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-stone-600 uppercase tracking-wider">
              <span className="font-mono text-stone-900 font-bold bg-[#FAF8F5] px-1.5 py-0.5 border border-stone-300">{project.code}</span>
              <span>•</span>
              <span>{project.projectType} Development</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-stone-600 font-normal">
                <MapPin className="w-3.5 h-3.5 text-stone-700" />
                {project.location}, {project.city}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
              {project.name}
            </h1>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
              Unified enterprise construction management dashboard. Real-time CPM tracking, geolocated procurement, AI defect detection, and daily site reporting.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap md:flex-col gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('POW')}
              className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border border-stone-900 shadow-2xs"
            >
              <Layers className="w-4 h-4 text-stone-200" />
              <span>CPM Program of Works</span>
            </button>
            <button
              onClick={() => onNavigate('TASKS')}
              className="px-4 py-2.5 bg-[#FAF8F5] hover:bg-white text-stone-900 font-semibold text-xs flex items-center justify-center gap-2 border border-stone-300 transition-all cursor-pointer shadow-2xs"
            >
              <FileSignature className="w-4 h-4 text-stone-700" />
              <span>Track Site Tasks</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid in Minimalist White/Beige/Grey Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Progress Card */}
        <div className="bg-white p-5 border border-stone-300 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Overall Progress</span>
            <span className="text-xs font-bold px-2 py-0.5 bg-[#FAF8F5] text-stone-800 border border-stone-300">
              {project.status}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-stone-900">{project.progress}%</span>
            <span className="text-xs text-stone-500 font-medium">Physical Completion</span>
          </div>
          <div className="w-full bg-stone-100 h-2 overflow-hidden border border-stone-200">
            <div
              className="bg-stone-800 h-2 transition-all duration-500"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>

        {/* Financial Spent vs Budget */}
        <div className="bg-white p-5 border border-stone-300 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Disbursed Budget</span>
            <span className="text-xs font-bold px-2 py-0.5 bg-[#FAF8F5] text-stone-800 border border-stone-300">
              {budgetPct}% Used
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-stone-900">
              ₦{(project.spent / 1000000).toFixed(1)}M
            </span>
            <span className="text-xs text-stone-500 font-mono">
              of ₦{(project.budget / 1000000).toFixed(0)}M
            </span>
          </div>
          <div className="w-full bg-stone-100 h-2 overflow-hidden border border-stone-200">
            <div
              className="bg-stone-800 h-2 transition-all duration-500"
              style={{ width: `${Math.min(budgetPct, 100)}%` }}
            />
          </div>
        </div>

        {/* Schedule & Critical Path */}
        <div className="bg-white p-5 border border-stone-300 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Schedule Health</span>
            <span className="text-xs font-bold px-2 py-0.5 bg-[#FAF8F5] text-stone-800 border border-stone-300">
              {project.cpmStatus === 'ON_TRACK' ? 'On Schedule' : 'Needs Review'}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-stone-900">{criticalTasks.length}</span>
            <span className="text-xs text-stone-500 font-medium">Critical Path Tasks</span>
          </div>
          <div className="text-[11px] text-stone-500 flex items-center justify-between">
            <span>Target End Date:</span>
            <span className="font-mono font-semibold text-stone-800">
              {project.targetCompletionDate}
            </span>
          </div>
        </div>

        {/* Defects & QA Safety */}
        <div className="bg-white p-5 border border-stone-300 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">QA & Defect Radar</span>
            <span className="text-xs font-bold px-2 py-0.5 bg-[#FAF8F5] text-stone-800 border border-stone-300">
              {activeDefectsCount === 0 ? 'Clear' : `${activeDefectsCount} Open`}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-stone-900">{activeDefectsCount}</span>
            <span className="text-xs text-stone-500 font-medium">Flagged Items</span>
          </div>
          <div className="text-[11px] text-stone-500 flex items-center justify-between">
            <span>Vision Scans:</span>
            <span className="font-semibold text-stone-800">{defectRuns.length} Total Runs</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: CPM Stages & Active Tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Program of Works Active Stages */}
          <div className="bg-white p-5 border border-stone-300 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-stone-700" />
                  Program of Works (CPM Stages)
                </h2>
                <p className="text-xs text-stone-500">
                  Critical path breakdown and stage-by-stage progression.
                </p>
              </div>
              <button
                onClick={() => onNavigate('POW')}
                className="text-xs font-bold text-stone-900 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Full Gantt View</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {stages.slice(0, 4).map((stage) => {
                const stageTasks = tasks.filter((t) => t.stageId === stage.id);
                const completedCount = stageTasks.filter((t) => t.status === 'COMPLETED').length;
                const percent = stageTasks.length > 0 ? Math.round((completedCount / stageTasks.length) * 100) : 0;

                return (
                  <div
                    key={stage.id}
                    className="p-3.5 bg-[#FAF8F5] border border-stone-200 space-y-2 hover:border-stone-400 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-stone-900">{stage.name}</span>
                        {stage.isCritical && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-stone-900 text-white font-mono font-bold">
                            CRITICAL PATH
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono font-bold text-stone-800">{percent}%</span>
                    </div>

                    <div className="w-full bg-white h-2 overflow-hidden border border-stone-300">
                      <div
                        className="bg-stone-800 h-2 transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-stone-500">
                      <span>{completedCount} of {stageTasks.length} tasks completed</span>
                      <span className="font-mono">{stage.startDate} to {stage.endDate}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Critical & Upcoming Tasks */}
          <div className="bg-white p-5 border border-stone-300 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div>
                <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-stone-700" />
                  Active Site Tasks & Action Items
                </h2>
                <p className="text-xs text-stone-500">
                  Prioritized trade assignments and inspection checkpoints.
                </p>
              </div>
              <button
                onClick={() => onNavigate('TASKS')}
                className="text-xs font-bold text-stone-900 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Kanban Board</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-stone-200">
              {tasks.slice(0, 5).map((task) => (
                <div key={task.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-900">{task.title}</span>
                      {task.isCritical && (
                        <span className="text-[9px] px-1 py-0.2 bg-stone-100 text-stone-800 font-bold border border-stone-300">
                          CRITICAL
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-stone-500 flex items-center gap-2">
                      <span>Assigned: <strong className="text-stone-700">{task.assignedTo}</strong></span>
                      <span>•</span>
                      <span>Trade: {task.trade}</span>
                      <span>•</span>
                      <span>Due: {task.dueDate}</span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold px-2 py-1 bg-[#FAF8F5] text-stone-800 border border-stone-300 shrink-0">
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Today's Site Log & Merkle Integrity */}
        <div className="space-y-6">
          <div className="bg-white p-5 border border-stone-300 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-stone-700" />
                <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                  Today's Site Log
                </h3>
              </div>
              <span className="text-xs font-mono text-stone-500">{todaysLog?.date || 'Today'}</span>
            </div>

            {todaysLog ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-[#FAF8F5] space-y-1.5 border border-stone-200">
                  <div className="flex justify-between text-stone-500">
                    <span>Weather:</span>
                    <span className="font-semibold text-stone-900">
                      {todaysLog.weather.condition} ({todaysLog.weather.tempCelsius}°C)
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-500">
                    <span>Artisans on Site:</span>
                    <span className="font-semibold text-stone-900 font-mono">
                      {todaysLog.manpowerHeadcount.reduce((acc, h) => acc + h.count, 0)} Artisans
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-500">
                    <span>Plant & Equipment:</span>
                    <span className="font-semibold text-stone-900 font-mono">
                      {todaysLog.equipmentOnSite.reduce((acc, e) => acc + e.operationalCount, 0)} Operational
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-stone-500 uppercase">
                    Work Executed
                  </div>
                  <p className="text-xs text-stone-700 leading-relaxed font-sans line-clamp-3">
                    {todaysLog.workExecutedSummary}
                  </p>
                </div>

                {/* Merkle Root Badge */}
                <div className="p-2.5 bg-stone-900 text-stone-300 space-y-1 border border-stone-800">
                  <div className="flex items-center justify-between text-[10px] text-stone-400 font-mono font-bold">
                    <span>SHA-256 MERKLE ROOT</span>
                    <span className="text-stone-200">Tamper-Evident</span>
                  </div>
                  <div className="text-[10px] font-mono text-stone-400 truncate">
                    {todaysLog.merkleDailyRootHash}
                  </div>
                </div>

                <button
                  onClick={() => onNavigate('SITELOG')}
                  className="w-full py-2 px-3 bg-[#FAF8F5] hover:bg-white text-stone-900 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-stone-300"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>View All Signed Entries ({todaysLog.entries.length})</span>
                </button>
              </div>
            ) : (
              <div className="text-xs text-stone-500 py-6 text-center space-y-2">
                <p>No site logs recorded for today yet.</p>
                <button
                  onClick={() => onNavigate('SITELOG')}
                  className="px-3 py-1.5 bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 transition-colors cursor-pointer border border-stone-900"
                >
                  + Start Today's Log
                </button>
              </div>
            )}
          </div>

          {/* Quick Modules */}
          <div className="bg-[#FAF8F5] p-4 border border-stone-300 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-900">
              <ShieldCheck className="w-4 h-4 text-stone-700" />
              <span>Specialized Site Modules</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => onNavigate('SIDAP')}
                className="p-2.5 bg-white border border-stone-300 shadow-2xs hover:border-stone-500 text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-stone-900">SIDAP Audit</div>
                <div className="text-[11px] text-stone-500">GIS & Soil Density</div>
              </button>
              <button
                onClick={() => onNavigate('MARKETPLACE')}
                className="p-2.5 bg-white border border-stone-300 shadow-2xs hover:border-stone-500 text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-stone-900">Marketplace</div>
                <div className="text-[11px] text-stone-500">Direct Procurement</div>
              </button>
              <button
                onClick={() => onNavigate('DEFECTS')}
                className="p-2.5 bg-white border border-stone-300 shadow-2xs hover:border-stone-500 text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-stone-900">AI Defects</div>
                <div className="text-[11px] text-stone-500">Vision QA & Safety</div>
              </button>
              <button
                onClick={() => onNavigate('DOCUMENTS')}
                className="p-2.5 bg-white border border-stone-300 shadow-2xs hover:border-stone-500 text-left transition-all cursor-pointer"
              >
                <div className="font-bold text-stone-900">CAD & BOQ</div>
                <div className="text-[11px] text-stone-500">Document Hub</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
