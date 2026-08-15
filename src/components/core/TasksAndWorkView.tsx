import React, { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Flame,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Filter,
  User,
  Wrench,
  Camera,
  ShieldAlert,
  ArrowRight,
  List,
  Columns
} from 'lucide-react';
import { Task, TaskStatus, TaskSource, TaskPriority, UserRole } from '../../types';

interface TasksAndWorkViewProps {
  tasks: Task[];
  onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
  currentUserRole: UserRole;
  onAddTask: (task: Omit<Task, 'id'>) => void;
}

const STATUS_COLUMNS: { key: TaskStatus; label: string; bg: string; border: string }[] = [
  { key: 'PENDING', label: 'Pending / To Do', bg: 'bg-slate-50', border: 'border-slate-200' },
  { key: 'IN_PROGRESS', label: 'In Progress', bg: 'bg-amber-50/40', border: 'border-amber-200' },
  { key: 'IN_REVIEW', label: 'In Verification', bg: 'bg-sky-50/40', border: 'border-sky-200' },
  { key: 'COMPLETED', label: 'Completed & Signed', bg: 'bg-emerald-50/40', border: 'border-emerald-200' },
];

export const TasksAndWorkView: React.FC<TasksAndWorkViewProps> = ({
  tasks,
  onUpdateTaskStatus,
  currentUserRole,
  onAddTask,
}) => {
  const [viewMode, setViewMode] = useState<'KANBAN' | 'LIST'>('KANBAN');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | TaskSource>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | TaskPriority>('ALL');
  const [tradeFilter, setTradeFilter] = useState<string>('ALL');

  const trades = Array.from(new Set(tasks.map((t) => t.trade).filter(Boolean))) as string[];

  const filteredTasks = tasks.filter((t) => {
    if (sourceFilter !== 'ALL' && t.source !== sourceFilter) return false;
    if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
    if (tradeFilter !== 'ALL' && t.trade !== tradeFilter) return false;
    return true;
  });

  const correctionsCount = tasks.filter((t) => t.source === 'CORRECTION').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-amber-700 font-semibold mb-1">
              <CheckSquare className="w-4 h-4" />
              <span>Multi-Source Work Management</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Site Tasks, Auto-POW & Correction Punch-List
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Tracking scheduled Program of Works packages, manual tasks, and AI defect remedial actions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setViewMode('KANBAN')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                  viewMode === 'KANBAN'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Kanban</span>
              </button>
              <button
                onClick={() => setViewMode('LIST')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                  viewMode === 'LIST'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Source Highlights */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-bold uppercase text-[10px] mr-2">Filter Source:</span>
          <button
            onClick={() => setSourceFilter('ALL')}
            className={`px-3 py-1 rounded-lg font-medium cursor-pointer ${
              sourceFilter === 'ALL'
                ? 'bg-slate-900 text-white font-semibold'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Sources ({tasks.length})
          </button>
          <button
            onClick={() => setSourceFilter('AUTO_POW')}
            className={`px-3 py-1 rounded-lg font-medium cursor-pointer ${
              sourceFilter === 'AUTO_POW'
                ? 'bg-amber-500 text-slate-950 font-semibold'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Auto-POW ({tasks.filter((t) => t.source === 'AUTO_POW').length})
          </button>
          <button
            onClick={() => setSourceFilter('CORRECTION')}
            className={`px-3 py-1 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer ${
              sourceFilter === 'CORRECTION'
                ? 'bg-rose-600 text-white font-semibold'
                : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>AI Defect Corrections ({correctionsCount})</span>
          </button>
          <button
            onClick={() => setSourceFilter('MANUAL')}
            className={`px-3 py-1 rounded-lg font-medium cursor-pointer ${
              sourceFilter === 'MANUAL'
                ? 'bg-slate-900 text-white font-semibold'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Manual ({tasks.filter((t) => t.source === 'MANUAL').length})
          </button>

          {trades.length > 0 && (
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Trade:</span>
              <select
                value={tradeFilter}
                onChange={(e) => setTradeFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1"
              >
                <option value="ALL">All Crafts</option>
                {trades.map((tr) => (
                  <option key={tr} value={tr}>
                    {tr}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === 'KANBAN' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {STATUS_COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.key);

            return (
              <div
                key={col.key}
                className={`bg-white rounded-2xl border ${col.border} p-4 shadow-2xs min-h-[400px] flex flex-col`}
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                  <span className="font-bold text-xs text-slate-900">{col.label}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold font-mono">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1">
                  {colTasks.map((task) => {
                    const isCorrection = task.source === 'CORRECTION';

                    return (
                      <div
                        key={task.id}
                        className={`p-3.5 rounded-xl border transition-all hover:shadow-xs ${
                          isCorrection
                            ? 'bg-rose-50/50 border-rose-200'
                            : task.isCritical
                            ? 'bg-amber-50/30 border-amber-200'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span
                            className={`text-[10px] font-bold uppercase px-1.5 py-0.2 rounded ${
                              task.priority === 'CRITICAL'
                                ? 'bg-rose-600 text-white'
                                : task.priority === 'HIGH'
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {task.priority}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {task.durationDays}d • Due {task.dueDate}
                          </span>
                        </div>

                        <h4 className="font-bold text-xs text-slate-900 line-clamp-2 mb-1">
                          {task.title}
                        </h4>

                        {task.description && (
                          <p className="text-[11px] text-slate-500 line-clamp-2 mb-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        {isCorrection && (
                          <div className="mb-2 p-1.5 rounded bg-rose-100/70 border border-rose-200 text-[10px] font-medium text-rose-900 flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                            <span>Linked AI Defect • Requires Review</span>
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                          <div className="flex items-center gap-1 truncate max-w-[130px]">
                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{task.assignedTo || 'Unassigned'}</span>
                          </div>

                          <select
                            value={task.status}
                            onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as TaskStatus)}
                            className="text-[10px] font-semibold bg-white border border-slate-200 rounded px-1.5 py-0.5 cursor-pointer"
                          >
                            <option value="PENDING">Pending</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="IN_REVIEW">In Review</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="BLOCKED">Blocked</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}

                  {colTasks.length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                      No tasks in this lane
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List Table View */}
      {viewMode === 'LIST' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="py-3 px-4">Task Title</th>
                  <th className="py-3 px-3">Source</th>
                  <th className="py-3 px-3">Priority</th>
                  <th className="py-3 px-3">Trade</th>
                  <th className="py-3 px-3">Assigned Lead</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-4 text-right">Status Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-900 max-w-sm">
                      <div className="truncate">{t.title}</div>
                      {t.locationDetails && (
                        <div className="text-[11px] font-normal text-slate-500 truncate">{t.locationDetails}</div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700">
                        {t.source}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-[11px]">
                      {t.priority}
                    </td>
                    <td className="py-3 px-3 text-slate-600">{t.trade || 'General'}</td>
                    <td className="py-3 px-3 text-slate-600">{t.assignedTo || 'Unassigned'}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600">{t.dueDate}</td>
                    <td className="py-3 px-4 text-right">
                      <select
                        value={t.status}
                        onChange={(e) => onUpdateTaskStatus(t.id, e.target.value as TaskStatus)}
                        className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 font-semibold"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="IN_REVIEW">In Review</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="BLOCKED">Blocked</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
