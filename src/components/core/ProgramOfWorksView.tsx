import React, { useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  ArrowRight,
  Filter,
  Search,
  Plus,
  GitBranch,
  AlertCircle,
  TrendingUp,
  Info
} from 'lucide-react';
import { Project, POWStage, Task } from '../../types';

interface ProgramOfWorksViewProps {
  project: Project;
  stages: POWStage[];
  tasks: Task[];
  onUpdateTaskStatus: (taskId: string, newStatus: Task['status']) => void;
  onAddTask: (task: Omit<Task, 'id'>) => void;
}

export const ProgramOfWorksView: React.FC<ProgramOfWorksViewProps> = ({
  project,
  stages,
  tasks,
  onUpdateTaskStatus,
  onAddTask,
}) => {
  const [selectedStageId, setSelectedStageId] = useState<string>('ALL');
  const [filterCriticalOnly, setFilterCriticalOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'SCHEDULE' | 'CONCURRENCY' | 'STAGES'>('SCHEDULE');
  const [showAddModal, setShowAddModal] = useState(false);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newStageId, setNewStageId] = useState(stages[0]?.id || '');
  const [newTrade, setNewTrade] = useState('Masonry');
  const [newDuration, setNewDuration] = useState(5);
  const [newPriority, setNewPriority] = useState<Task['priority']>('MEDIUM');
  const [newIsCritical, setNewIsCritical] = useState(false);

  const filteredTasks = tasks.filter((t) => {
    if (selectedStageId !== 'ALL' && t.stageId !== selectedStageId) return false;
    if (filterCriticalOnly && !t.isCritical) return false;
    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const criticalTasksCount = tasks.filter((t) => t.isCritical).length;
  const zeroFloatCount = tasks.filter((t) => t.totalFloat === 0).length;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    onAddTask({
      projectId: project.id,
      stageId: newStageId,
      title: newTitle,
      source: 'MANUAL',
      status: 'PENDING',
      priority: newPriority,
      trade: newTrade,
      durationDays: Number(newDuration),
      earlyStart: 50,
      earlyFinish: 50 + Number(newDuration),
      lateStart: newIsCritical ? 50 : 56,
      lateFinish: newIsCritical ? 50 + Number(newDuration) : 56 + Number(newDuration),
      totalFloat: newIsCritical ? 0 : 6,
      isCritical: newIsCritical,
      dependencies: [],
      dueDate: new Date(Date.now() + Number(newDuration) * 86400000).toISOString().slice(0, 10),
    });

    setNewTitle('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Title & Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-700 font-semibold mb-1">
              <CalendarDays className="w-4 h-4" />
              <span>Program of Works Engine • CPM Concurrency Model</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Critical Path Method (CPM) 56-Task Master Schedule
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Deterministic early/late event dates, float distribution, and stage concurrency for {project.name}.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Add Schedule Task</span>
            </button>
          </div>
        </div>

        {/* CPM Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-4 border-t border-slate-100">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="text-[11px] text-slate-500 uppercase font-semibold">Total Baseline Tasks</div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">{tasks.length}</div>
            <div className="text-[10px] text-slate-500">Across 8 POW stages</div>
          </div>
          <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
            <div className="text-[11px] text-rose-800 uppercase font-semibold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-rose-600" />
              Critical Path Items
            </div>
            <div className="text-xl font-bold text-rose-900 mt-0.5">{criticalTasksCount}</div>
            <div className="text-[10px] text-rose-700">0 Days Float (Zero Tolerance)</div>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
            <div className="text-[11px] text-emerald-800 uppercase font-semibold">Concurrency Tracks</div>
            <div className="text-xl font-bold text-emerald-900 mt-0.5">4 Parallel</div>
            <div className="text-[10px] text-emerald-700">Masonry, MEP & Framing</div>
          </div>
          <div className="p-3 bg-sky-50 rounded-xl border border-sky-200">
            <div className="text-[11px] text-sky-800 uppercase font-semibold">Target Handover</div>
            <div className="text-xl font-bold text-sky-900 mt-0.5">{project.targetCompletionDate}</div>
            <div className="text-[10px] text-sky-700">Est. 54% Completed</div>
          </div>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('SCHEDULE')}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'SCHEDULE'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            CPM Matrix Table ({filteredTasks.length})
          </button>
          <button
            onClick={() => setActiveTab('CONCURRENCY')}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'CONCURRENCY'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5 text-amber-600" />
            <span>Concurrency & Float Analysis</span>
          </button>
          <button
            onClick={() => setActiveTab('STAGES')}
            className={`pb-3 px-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'STAGES'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            POW Stage Progression ({stages.length})
          </button>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3 pb-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search task title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-900 w-44"
            />
          </div>

          <button
            onClick={() => setFilterCriticalOnly(!filterCriticalOnly)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer flex items-center gap-1.5 ${
              filterCriticalOnly
                ? 'bg-rose-50 text-rose-800 border-rose-300 font-semibold'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Flame className="w-3 h-3 text-rose-500" />
            <span>Critical Only</span>
          </button>
        </div>
      </div>

      {/* Tab Content 1: CPM Matrix Table */}
      {activeTab === 'SCHEDULE' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          {/* Stage Quick Filter Pills */}
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto text-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase mr-2">Filter Stage:</span>
            <button
              onClick={() => setSelectedStageId('ALL')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                selectedStageId === 'ALL'
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              All Stages ({tasks.length})
            </button>
            {stages.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedStageId(s.id)}
                className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedStageId === s.id
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                Stg {s.stageNumber}: {s.name.replace(/^Stage \d+: /, '').slice(0, 18)}...
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="py-3 px-4">Task / Title</th>
                  <th className="py-3 px-3">Trade / Source</th>
                  <th className="py-3 px-3">Duration</th>
                  <th className="py-3 px-3 font-mono">ES / EF</th>
                  <th className="py-3 px-3 font-mono">LS / LF</th>
                  <th className="py-3 px-3">Total Float</th>
                  <th className="py-3 px-3">Path Status</th>
                  <th className="py-3 px-4 text-right">Status Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((task) => {
                  const isDone = task.status === 'COMPLETED';
                  const inProg = task.status === 'IN_PROGRESS';

                  return (
                    <tr
                      key={task.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        task.isCritical ? 'bg-amber-50/20' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-semibold text-slate-900 line-clamp-1">{task.title}</div>
                        <div className="text-[11px] text-slate-500 line-clamp-1">
                          {task.locationDetails || task.description || 'General Site Execution'}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {task.trade || 'General'}
                        </span>
                        {task.source === 'CORRECTION' && (
                          <span className="ml-1 text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-100 text-rose-800">
                            CORRECTION
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 font-mono text-slate-800 font-medium">
                        {task.durationDays} days
                      </td>

                      <td className="py-3.5 px-3 font-mono text-slate-600 text-[11px]">
                        Day {task.earlyStart} → Day {task.earlyFinish}
                      </td>

                      <td className="py-3.5 px-3 font-mono text-slate-600 text-[11px]">
                        Day {task.lateStart} → Day {task.lateFinish}
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                            task.totalFloat === 0
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {task.totalFloat}d Float
                        </span>
                      </td>

                      <td className="py-3.5 px-3">
                        {task.isCritical ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700">
                            <Flame className="w-3.5 h-3.5 text-rose-500" />
                            Critical Path
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-500">Non-Critical</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <select
                          value={task.status}
                          onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as Task['status'])}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                            isDone
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : inProg
                              ? 'bg-amber-50 text-amber-800 border-amber-300'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          <option value="PENDING">Pending</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="IN_REVIEW">In Review</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="BLOCKED">Blocked</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Content 2: Concurrency & Float Analysis */}
      {activeTab === 'CONCURRENCY' && (
        <div className="space-y-4">
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 space-y-1">
            <div className="font-bold text-sm flex items-center gap-1.5 text-amber-950">
              <Info className="w-4 h-4 text-amber-700" />
              <span>CPM Concurrency & Parallel Execution Analysis</span>
            </div>
            <p>
              In construction CPM networks, tasks with <strong>Float &gt; 0</strong> can execute concurrently alongside the critical path without extending the project handover deadline.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Stream A: Critical Path Stream */}
            <div className="bg-white p-5 rounded-2xl border border-rose-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-rose-100 pb-2">
                <div className="font-bold text-sm text-rose-950 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-rose-600" />
                  <span>Primary Critical Path Chain (Zero Float)</span>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                  Critical
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Any delay on these tasks directly postpones the final project completion date.
              </p>
              <div className="space-y-2">
                {tasks
                  .filter((t) => t.isCritical)
                  .map((t, idx) => (
                    <div
                      key={t.id}
                      className="p-3 bg-rose-50/50 rounded-xl border border-rose-200/80 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-rose-600 text-white font-mono text-[10px] font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-semibold text-slate-900">{t.title}</div>
                          <div className="text-[11px] text-slate-500">{t.trade} • {t.durationDays} Days</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-rose-700">
                        Float: 0d
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Stream B: Concurrent Parallel Streams */}
            <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                <div className="font-bold text-sm text-emerald-950 flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-emerald-600" />
                  <span>Concurrent Parallel Tasks (Float &gt; 0)</span>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Buffer Available
                </span>
              </div>
              <p className="text-xs text-slate-600">
                These trades run concurrently with slab curing and structural frame casting without risking schedule delay.
              </p>
              <div className="space-y-2">
                {tasks
                  .filter((t) => !t.isCritical)
                  .map((t, idx) => (
                    <div
                      key={t.id}
                      className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/80 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-mono text-[10px] font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-semibold text-slate-900">{t.title}</div>
                          <div className="text-[11px] text-slate-500">{t.trade} • {t.durationDays} Days</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                        +{t.totalFloat}d Float
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 3: Stage Progression */}
      {activeTab === 'STAGES' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stages.map((stage) => (
            <div
              key={stage.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  Stage {stage.stageNumber} of 8
                </span>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded ${
                    stage.status === 'COMPLETED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : stage.status === 'ACTIVE'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {stage.status}
                </span>
              </div>

              <h3 className="font-bold text-sm text-slate-900">{stage.name}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{stage.description}</p>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Planned: {stage.plannedDurationDays} Days</span>
                  <span className="font-semibold text-slate-900">{stage.progress}% Complete</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-slate-900 h-2 rounded-full transition-all"
                    style={{ width: `${stage.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Schedule Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 mb-1">Add Task to Program of Works</h3>
            <p className="text-xs text-slate-500 mb-4">
              Create a work package with deterministic CPM parameters for {project.name}.
            </p>

            <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Electrical Conduit Chasing in Ground Floor Blockwork"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-slate-900 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Stage</label>
                  <select
                    value={newStageId}
                    onChange={(e) => setNewStageId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-slate-900 focus:outline-hidden"
                  >
                    {stages.map((s) => (
                      <option key={s.id} value={s.id}>
                        Stage {s.stageNumber}: {s.name.slice(0, 24)}...
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Trade / Craft</label>
                  <select
                    value={newTrade}
                    onChange={(e) => setNewTrade(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-slate-900 focus:outline-hidden"
                  >
                    <option value="Masonry">Masonry</option>
                    <option value="Carpentry & Formwork">Carpentry & Formwork</option>
                    <option value="Steel Fixing">Steel Fixing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Waterproofing">Waterproofing</option>
                    <option value="Finishes">Finishes</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-slate-900 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as Task['priority'])}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-1 focus:ring-slate-900 focus:outline-hidden"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="chk-critical"
                  checked={newIsCritical}
                  onChange={(e) => setNewIsCritical(e.target.checked)}
                  className="rounded text-slate-900 focus:ring-slate-900 cursor-pointer"
                />
                <label htmlFor="chk-critical" className="font-semibold text-slate-800 cursor-pointer">
                  Mark as Critical Path Task (0 Days Float)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer shadow-xs"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
