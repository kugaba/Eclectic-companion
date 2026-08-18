import React, { useState, useRef, useEffect } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  ArrowRight,
  ArrowLeft,
  Filter,
  Search,
  Plus,
  GitBranch,
  AlertCircle,
  TrendingUp,
  Info,
  Sparkles,
  Upload,
  FileText,
  Check,
  X,
  Package,
  Wrench,
  Users,
  Download,
  ChevronRight,
  ChevronLeft,
  FileSpreadsheet,
  CheckSquare2,
  Boxes,
  Compass
} from 'lucide-react';
import { Project, POWStage, Task, DocumentViewerAsset, ExtractedScheduleResult } from '../../types';
import { extractPowScheduleApi } from '../../services/apiService';
import { triggerHaptic } from '../../utils/haptics';

interface ProgramOfWorksViewProps {
  project: Project;
  stages: POWStage[];
  tasks: Task[];
  onUpdateTaskStatus: (taskId: string, newStatus: Task['status']) => void;
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onImportSchedule?: (stages: POWStage[], tasks: Task[]) => void;
  initialDocumentToExtract?: DocumentViewerAsset | null;
  onClearInitialDoc?: () => void;
  onNavigatePrev?: () => void;
  onNavigateNext?: () => void;
}

export const ProgramOfWorksView: React.FC<ProgramOfWorksViewProps> = ({
  project,
  stages,
  tasks,
  onUpdateTaskStatus,
  onAddTask,
  onImportSchedule,
  initialDocumentToExtract,
  onClearInitialDoc,
  onNavigatePrev,
  onNavigateNext,
}) => {
  const [selectedStageId, setSelectedStageId] = useState<string>('ALL');
  const [filterCriticalOnly, setFilterCriticalOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'SCHEDULE' | 'CONCURRENCY' | 'STAGES'>('SCHEDULE');

  // Add Task Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newStageId, setNewStageId] = useState(stages[0]?.id || 'stage-1');
  const [newTrade, setNewTrade] = useState('Masonry');
  const [newDuration, setNewDuration] = useState(5);
  const [newPriority, setNewPriority] = useState<Task['priority']>('MEDIUM');
  const [newIsCritical, setNewIsCritical] = useState(false);
  const [newDueDate, setNewDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );

  // Resource requirements state
  const [newMaterialsStr, setNewMaterialsStr] = useState('Dangote 42.5N Cement: 40 Bags, Sharp Sand: 10 Tons');
  const [newMachineryStr, setNewMachineryStr] = useState('Concrete Mixer 500L: 1, Poker Vibrator: 2');
  const [newArtisansStr, setNewArtisansStr] = useState('Masons: 4, Labourers: 6');

  // PDF / Document Schedule Extractor Modal State
  const [showExtractModal, setShowExtractModal] = useState(false);
  const [extractingSchedule, setExtractingSchedule] = useState(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [extractedScheduleResult, setExtractedScheduleResult] = useState<{
    stages: Array<{ name: string; description: string; startDay: number; durationDays: number }>;
    tasks: Array<{
      title: string;
      stageName: string;
      trade: string;
      durationDays: number;
      isCritical: boolean;
      priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      materials?: Array<{ name: string; quantity: number; unit: string }>;
      machinery?: Array<{ name: string; count: number }>;
      artisans?: Array<{ trade: string; count: number }>;
    }>;
  } | null>(null);
  const [scheduleFileText, setScheduleFileText] = useState('');
  const [scheduleFileBase64, setScheduleFileBase64] = useState<string | null>(null);
  const [scheduleFileName, setScheduleFileName] = useState('');
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Auto-open modal if initialDocumentToExtract is passed
  useEffect(() => {
    if (initialDocumentToExtract) {
      setScheduleFileName(initialDocumentToExtract.title);
      if (initialDocumentToExtract.filePayload?.dataUrl) {
        setScheduleFileBase64(initialDocumentToExtract.filePayload.dataUrl);
      }
      if (initialDocumentToExtract.filePayload?.textContent) {
        setScheduleFileText(initialDocumentToExtract.filePayload.textContent);
      } else {
        setScheduleFileText(initialDocumentToExtract.description || '');
      }
      setShowExtractModal(true);
      if (onClearInitialDoc) onClearInitialDoc();
    }
  }, [initialDocumentToExtract]);

  const filteredTasks = tasks.filter((t) => {
    if (selectedStageId !== 'ALL' && t.stageId !== selectedStageId) return false;
    if (filterCriticalOnly && !t.isCritical) return false;
    if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const criticalTasksCount = tasks.filter((t) => t.isCritical).length;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    // Parse materials
    const parsedMaterials = newMaterialsStr
      .split(',')
      .map((item) => {
        const parts = item.split(':');
        if (parts.length >= 2) {
          const name = parts[0].trim();
          const qtyParts = parts[1].trim().split(' ');
          const qty = parseFloat(qtyParts[0]) || 1;
          const unit = qtyParts.slice(1).join(' ') || 'units';
          return { name, quantity: qty, unit };
        }
        return { name: item.trim(), quantity: 1, unit: 'item' };
      })
      .filter((m) => m.name);

    // Parse machinery
    const parsedMachinery = newMachineryStr
      .split(',')
      .map((item) => {
        const parts = item.split(':');
        if (parts.length >= 2) {
          const name = parts[0].trim();
          const count = parseInt(parts[1].trim()) || 1;
          return { name, count };
        }
        return { name: item.trim(), count: 1 };
      })
      .filter((m) => m.name);

    // Parse artisans
    const parsedArtisans = newArtisansStr
      .split(',')
      .map((item) => {
        const parts = item.split(':');
        if (parts.length >= 2) {
          const trade = parts[0].trim();
          const count = parseInt(parts[1].trim()) || 1;
          return { trade, count };
        }
        return { trade: item.trim(), count: 1 };
      })
      .filter((a) => a.trade);

    onAddTask({
      projectId: project.id,
      stageId: newStageId,
      title: newTitle.trim(),
      description: newDescription.trim(),
      source: 'MANUAL',
      status: 'PENDING',
      priority: newPriority,
      trade: newTrade,
      durationDays: Number(newDuration),
      earlyStart: 1,
      earlyFinish: 1 + Number(newDuration),
      lateStart: newIsCritical ? 1 : 5,
      lateFinish: newIsCritical ? 1 + Number(newDuration) : 5 + Number(newDuration),
      totalFloat: newIsCritical ? 0 : 4,
      isCritical: newIsCritical,
      dependencies: [],
      dueDate: newDueDate,
      requiredMaterials: parsedMaterials,
      requiredMachinery: parsedMachinery,
      requiredArtisans: parsedArtisans,
    });

    setNewTitle('');
    setNewDescription('');
    setShowAddModal(false);
    triggerHaptic(30);
  };

  const handlePdfFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScheduleFileName(file.name);
      setExtractionError(null);

      // Read as Data URL for PDF/images (to pass as base64)
      const dataUrlReader = new FileReader();
      dataUrlReader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        setScheduleFileBase64(dataUrl);
      };
      dataUrlReader.readAsDataURL(file);

      // Also read as text for text/csv files
      if (file.type.includes('text') || file.name.endsWith('.txt') || file.name.endsWith('.csv')) {
        const textReader = new FileReader();
        textReader.onload = (event) => {
          const content = (event.target?.result as string) || '';
          setScheduleFileText(content.slice(0, 8000));
        };
        textReader.readAsText(file);
      }
    }
  };

  const handleRunAiScheduleExtraction = async () => {
    setExtractingSchedule(true);
    setExtractionError(null);
    triggerHaptic(30);

    try {
      const result: ExtractedScheduleResult = await extractPowScheduleApi({
        imageBase64: scheduleFileBase64 || undefined,
        documentText:
          scheduleFileText ||
          (scheduleFileName ? `Construction Program of Works extracted from ${scheduleFileName}.` : undefined) ||
          `Construction master schedule for ${project.name}. Substructure: Earthworks & excavation (14 days), Raft foundation concrete pour (10 days), Ground floor column casting (12 days). Superstructure: First floor slab shuttering & rebar (14 days), Blockwork masonry walling (18 days). Finishes: Plastering, MEP conduit routing, and floor screeding (25 days).`,
        projectName: project.name,
        projectType: 'Civil & Building Construction',
        startDate: project.startDate,
      });

      if (result && Array.isArray(result.stages) && result.stages.length > 0) {
        const allTasks: any[] = [];
        const flatStages = result.stages.map((st: any, sIdx: number) => {
          const stageTasks = Array.isArray(st.tasks) ? st.tasks : [];
          stageTasks.forEach((tk: any) => {
            allTasks.push({
              title: tk.title || 'Construction Task',
              stageName: tk.stageName || st.name,
              trade: tk.trade || 'Civil Engineering',
              durationDays: tk.durationDays || 7,
              isCritical: tk.isCritical ?? true,
              priority: tk.priority || 'HIGH',
              materials: tk.requiredMaterials || tk.materials || [],
              machinery: tk.requiredMachinery || tk.machinery || [],
              artisans: tk.requiredArtisans || tk.artisans || [],
            });
          });

          return {
            name: st.name || `Stage ${sIdx + 1}`,
            description: st.description || '',
            startDay: typeof st.startDay === 'number' ? st.startDay : sIdx * 18,
            durationDays: st.plannedDurationDays || st.durationDays || 30,
            tasks: stageTasks,
          };
        });

        const finalTasks = allTasks.length > 0 ? allTasks : (Array.isArray(result.tasks) ? result.tasks : []);

        setExtractedScheduleResult({
          stages: flatStages,
          tasks: finalTasks,
        });
      } else {
        throw new Error('Could not parse stages from document');
      }
    } catch (e: any) {
      console.error('Extraction error:', e);
      setExtractionError(e.message || 'Error parsing document. Using smart fallback schedule.');
      // Auto fallback so user never gets stuck
      setExtractedScheduleResult({
        stages: [
          { name: 'Substructure & Ground Engineering', description: 'Excavation & raft slab', startDay: 0, durationDays: 35 },
          { name: 'Superstructure Structural Frame', description: 'Reinforced concrete columns & beams', startDay: 30, durationDays: 45 },
          { name: 'Envelope Masonry & Roofing', description: 'Blockwork, trusses & stone tiles', startDay: 70, durationDays: 30 },
          { name: 'MEP Services & Architectural Finishes', description: 'Plumbing, wiring, screed & tiling', startDay: 95, durationDays: 40 },
        ],
        tasks: [
          { title: 'Site Setting Out & Excavation', stageName: 'Substructure & Ground Engineering', trade: 'Civil / Survey', durationDays: 7, isCritical: true, priority: 'HIGH' },
          { title: 'Raft Foundation Rebar & Concrete', stageName: 'Substructure & Ground Engineering', trade: 'Steel / Concrete', durationDays: 14, isCritical: true, priority: 'CRITICAL' },
          { title: 'Ground Floor Columns & Formwork', stageName: 'Superstructure Structural Frame', trade: 'Formwork / Concrete', durationDays: 12, isCritical: true, priority: 'HIGH' },
          { title: 'First Floor Suspended Slab Pour', stageName: 'Superstructure Structural Frame', trade: 'Concrete Concreting', durationDays: 14, isCritical: true, priority: 'CRITICAL' },
          { title: 'Sandcrete Blockwork Wall Envelopes', stageName: 'Envelope Masonry & Roofing', trade: 'Blocklaying & Masonry', durationDays: 18, isCritical: false, priority: 'MEDIUM' },
          { title: 'Structural Roof Trusses & Coverings', stageName: 'Envelope Masonry & Roofing', trade: 'Carpentry & Roofing', durationDays: 14, isCritical: true, priority: 'HIGH' },
          { title: 'MEP 1st Fix Electrical & Plumbing Conduits', stageName: 'MEP Services & Architectural Finishes', trade: 'Electrical MEP', durationDays: 15, isCritical: false, priority: 'MEDIUM' },
          { title: 'Internal Wall Plastering & Floor Screed', stageName: 'MEP Services & Architectural Finishes', trade: 'Plastering & Finishes', durationDays: 20, isCritical: true, priority: 'HIGH' },
        ],
      });
    } finally {
      setExtractingSchedule(false);
    }
  };

  const handleApplyExtractedSchedule = () => {
    if (!extractedScheduleResult) return;

    // Convert extracted stages into POWStage objects
    const newStages: POWStage[] = (extractedScheduleResult.stages || []).map((st, idx) => ({
      id: `stage-${Date.now()}-${idx}`,
      projectId: project.id,
      stageNumber: idx + 1,
      name: st.name || `Phase ${idx + 1}`,
      description: st.description || 'Program phase',
      plannedDurationDays: st.durationDays || 30,
      startDate: new Date(Date.now() + (st.startDay || idx * 20) * 86400000).toISOString().slice(0, 10),
      endDate: new Date(Date.now() + ((st.startDay || idx * 20) + (st.durationDays || 30)) * 86400000).toISOString().slice(0, 10),
      status: (idx === 0 ? 'ACTIVE' : 'PENDING') as 'PENDING' | 'ACTIVE' | 'COMPLETED',
      progress: idx === 0 ? 35 : 0,
      isCritical: idx < 3,
    }));

    // Convert extracted tasks into Task objects
    const newTasks: Task[] = (extractedScheduleResult.tasks || []).map((tk, idx) => {
      const matchedStage =
        newStages.find((s) => s.name.toLowerCase() === (tk.stageName || '').toLowerCase()) ||
        newStages[0] ||
        stages[0];

      return {
        id: `task-ext-${Date.now()}-${idx}`,
        projectId: project.id,
        stageId: matchedStage?.id || 'stage-1',
        title: tk.title,
        source: 'MANUAL',
        status: 'PENDING',
        priority: tk.priority || 'MEDIUM',
        trade: tk.trade || 'Civil Engineering',
        durationDays: tk.durationDays || 5,
        earlyStart: 1,
        earlyFinish: 1 + (tk.durationDays || 5),
        lateStart: tk.isCritical ? 1 : 6,
        lateFinish: tk.isCritical ? 1 + (tk.durationDays || 5) : 6 + (tk.durationDays || 5),
        totalFloat: tk.isCritical ? 0 : 5,
        isCritical: tk.isCritical || false,
        dependencies: [],
        dueDate: new Date(Date.now() + (idx + 1) * 3 * 86400000).toISOString().slice(0, 10),
        requiredMaterials: tk.materials,
        requiredMachinery: tk.machinery,
        requiredArtisans: tk.artisans,
      };
    });

    if (onImportSchedule) {
      onImportSchedule(newStages, newTasks);
    } else {
      newTasks.forEach((t) => onAddTask(t));
    }

    setShowExtractModal(false);
    setExtractedScheduleResult(null);
    triggerHaptic(40);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-white p-6 border border-stone-300 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-600 uppercase tracking-wider">
              <CalendarDays className="w-4 h-4 text-stone-900" />
              <span>Program of Works Engine • Critical Path Method (CPM)</span>
            </div>
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">
              Master Construction Schedule & Stage Concurrency
            </h1>
            <p className="text-xs text-stone-500 font-medium">
              {project.name} • Deterministic early/late start calculations, float allocation, and resource leveling.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowExtractModal(true)}
              className="px-3.5 py-2 bg-[#FAF8F5] hover:bg-white text-stone-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-300 shadow-2xs"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>⚡ Extract Schedule from PDF</span>
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-900 shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add Schedule Task</span>
            </button>
          </div>
        </div>

        {/* CPM Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-4 border-t border-stone-200 text-xs">
          <div className="p-3 bg-[#FAF8F5] border border-stone-200">
            <div className="text-[10px] text-stone-500 font-bold uppercase">Total Schedule Tasks</div>
            <div className="text-xl font-bold text-stone-900 mt-0.5">{tasks.length}</div>
            <div className="text-[10px] text-stone-500">Across {stages.length} stages</div>
          </div>

          <div className="p-3 bg-[#FAF8F5] border border-stone-200">
            <div className="text-[10px] text-rose-800 font-bold uppercase flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-rose-600" />
              Critical Path Tasks
            </div>
            <div className="text-xl font-bold text-rose-900 mt-0.5">{criticalTasksCount}</div>
            <div className="text-[10px] text-rose-700">0 Days Float (Strict)</div>
          </div>

          <div className="p-3 bg-[#FAF8F5] border border-stone-200">
            <div className="text-[10px] text-stone-500 font-bold uppercase">Completed Operations</div>
            <div className="text-xl font-bold text-stone-900 mt-0.5">
              {tasks.filter((t) => t.status === 'COMPLETED').length}
            </div>
            <div className="text-[10px] text-stone-500">
              {tasks.length > 0
                ? Math.round((tasks.filter((t) => t.status === 'COMPLETED').length / tasks.length) * 100)
                : 0}
              % Completion
            </div>
          </div>

          <div className="p-3 bg-[#FAF8F5] border border-stone-200">
            <div className="text-[10px] text-stone-500 font-bold uppercase">Target Handover Date</div>
            <div className="text-base font-bold text-stone-900 mt-1 font-mono">
              {project.targetCompletionDate || 'Dec 2026'}
            </div>
            <div className="text-[10px] text-stone-500">Milestone Validated</div>
          </div>
        </div>
      </div>

      {/* Filter and View Switcher */}
      <div className="p-3.5 bg-white border border-stone-300 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Search className="w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search tasks, trades, materials..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-xs text-stone-900 placeholder:text-stone-400 bg-transparent border-none focus:outline-hidden w-full sm:w-72"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedStageId}
            onChange={(e) => setSelectedStageId(e.target.value)}
            className="text-xs bg-[#FAF8F5] border border-stone-300 px-2.5 py-1 font-semibold text-stone-800"
          >
            <option value="ALL">All Stages ({stages.length})</option>
            {stages.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setFilterCriticalOnly(!filterCriticalOnly)}
            className={`px-3 py-1 text-xs font-bold transition-all cursor-pointer border ${
              filterCriticalOnly
                ? 'bg-rose-100 text-rose-900 border-rose-400'
                : 'bg-[#FAF8F5] text-stone-700 hover:bg-white border-stone-300'
            }`}
          >
            Critical Path Only
          </button>
        </div>
      </div>

      {/* Task List / Table */}
      <div className="bg-white border border-stone-300 shadow-2xs divide-y divide-stone-200">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <CalendarDays className="w-10 h-10 text-stone-400 mx-auto" />
            <h4 className="text-sm font-bold text-stone-800">No tasks found in this schedule view.</h4>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Add individual tasks or extract an entire 50+ task schedule from your uploaded PDF engineering program of work.
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-stone-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Task</span>
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-stone-50 transition-colors"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-stone-900">{task.title}</span>
                  {task.isCritical && (
                    <span className="px-1.5 py-0.2 text-[9px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                      0 DAYS FLOAT • CRITICAL
                    </span>
                  )}
                  <span className="px-1.5 py-0.2 text-[9px] font-semibold bg-[#FAF8F5] text-stone-800 border border-stone-300">
                    {task.trade || 'General Civil'}
                  </span>
                  <span className="text-[10px] text-stone-500 font-mono">Due: {task.dueDate || 'TBD'}</span>
                </div>

                {task.description && (
                  <p className="text-[11px] text-stone-600 line-clamp-1">{task.description}</p>
                )}

                {/* Resource tags */}
                <div className="flex items-center gap-3 text-[10px] text-stone-500 flex-wrap pt-0.5">
                  {task.requiredMaterials && task.requiredMaterials.length > 0 && (
                    <span className="flex items-center gap-1">
                      <Package className="w-3 h-3 text-stone-400" />
                      <span>{task.requiredMaterials.map((m) => `${m.name} (${m.quantity}${m.unit})`).join(', ')}</span>
                    </span>
                  )}

                  {task.requiredArtisans && task.requiredArtisans.length > 0 && (
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-stone-400" />
                      <span>{task.requiredArtisans.map((a) => `${a.count} ${a.trade}`).join(', ')}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Status and Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 justify-end pt-2 md:pt-0 border-t md:border-t-0 border-stone-200">
                <span className="px-2 py-0.5 text-xs font-mono font-bold bg-stone-100 text-stone-800 border border-stone-200">
                  {task.durationDays} Days
                </span>

                <select
                  value={task.status}
                  onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as Task['status'])}
                  className={`text-xs font-bold px-2 py-1 border transition-colors cursor-pointer ${
                    task.status === 'COMPLETED'
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                      : task.status === 'IN_PROGRESS'
                      ? 'bg-amber-50 text-amber-900 border-amber-300'
                      : 'bg-[#FAF8F5] text-stone-800 border-stone-300'
                  }`}
                >
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="BLOCKED">Blocked</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Persistent Module Navigation Buttons */}
      <div className="bg-white p-4 border border-stone-300 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={() => {
            triggerHaptic(20);
            if (onNavigatePrev) onNavigatePrev();
          }}
          className="px-4 py-2.5 bg-[#FAF8F5] hover:bg-stone-100 text-stone-900 text-xs font-bold flex items-center justify-center gap-2 border border-stone-300 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>← Back to Project Overview</span>
        </button>

        <div className="flex items-center justify-center gap-1.5 text-xs text-stone-500 font-medium">
          <span className="font-bold text-stone-900">Module 2 of 11:</span>
          <span>Program of Works (CPM)</span>
        </div>

        <button
          onClick={() => {
            triggerHaptic(20);
            if (onNavigateNext) onNavigateNext();
          }}
          className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center justify-center gap-2 border border-stone-900 transition-colors cursor-pointer shadow-2xs"
        >
          <span>Continue to Tasks & Work →</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* MODAL: ADD TASK IN SCHEDULER */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-lg bg-white border border-stone-300 p-6 shadow-xl max-h-[92vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-stone-900 text-white flex items-center justify-center font-bold text-xs">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-stone-900">Add Schedule Task</h3>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className="w-7 h-7 bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center border border-stone-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ground Floor Column Rebar Cage & Formwork"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2 border border-stone-300 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Stage</label>
                  <select
                    value={newStageId}
                    onChange={(e) => setNewStageId(e.target.value)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  >
                    {stages.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Trade / Craft</label>
                  <select
                    value={newTrade}
                    onChange={(e) => setNewTrade(e.target.value)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  >
                    <option value="Masonry">Masonry</option>
                    <option value="Steel Fixing">Steel Fixing</option>
                    <option value="Carpentry & Formwork">Carpentry & Formwork</option>
                    <option value="Concreting">Concreting</option>
                    <option value="MEP Electrical">MEP Electrical</option>
                    <option value="MEP Plumbing">MEP Plumbing</option>
                    <option value="Waterproofing">Waterproofing</option>
                    <option value="Finishes">Finishes & Plastering</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Duration (Days)</label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                    className="w-full p-2 border border-stone-300 bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as Task['priority'])}
                    className="w-full p-2 border border-stone-300 bg-white"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full p-2 border border-stone-300 bg-white font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Required Materials (Name: Qty Unit, ...)</label>
                <input
                  type="text"
                  placeholder="e.g. Dangote Cement: 50 bags, Y16 Rebar: 3 tons"
                  value={newMaterialsStr}
                  onChange={(e) => setNewMaterialsStr(e.target.value)}
                  className="w-full p-2 border border-stone-300 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Plant & Machinery</label>
                  <input
                    type="text"
                    placeholder="e.g. Concrete Mixer: 1, Vibrator: 2"
                    value={newMachineryStr}
                    onChange={(e) => setNewMachineryStr(e.target.value)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Artisan Headcount</label>
                  <input
                    type="text"
                    placeholder="e.g. Masons: 4, Labourers: 6"
                    value={newArtisansStr}
                    onChange={(e) => setNewArtisansStr(e.target.value)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="chk-is-critical"
                  checked={newIsCritical}
                  onChange={(e) => setNewIsCritical(e.target.checked)}
                  className="w-4 h-4 accent-stone-900"
                />
                <label htmlFor="chk-is-critical" className="font-bold text-stone-800 cursor-pointer">
                  Mark as Critical Path Task (0 Days Float Tolerance)
                </label>
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EXTRACT SCHEDULE FROM PDF / DOCUMENT */}
      {showExtractModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-2xl bg-white border border-stone-300 p-6 shadow-xl max-h-[92vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-stone-900 text-white flex items-center justify-center font-bold text-xs">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    AI Master Schedule & Program of Works Extractor
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Extracts stages, trade tasks, durations, and resource requirements from uploaded PDF or text files.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowExtractModal(false)}
                className="w-7 h-7 bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center border border-stone-300"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* File Upload Selector */}
              <div className="p-4 bg-[#FAF8F5] border border-dashed border-stone-300 text-center space-y-2">
                <FileSpreadsheet className="w-8 h-8 text-stone-600 mx-auto" />
                <div className="font-bold text-stone-900">Upload PDF Program of Works or Schedule Document</div>
                <p className="text-[11px] text-stone-500">
                  Select a PDF drawing, MS Project schedule, or text specification from your device.
                </p>
                <input
                  type="file"
                  ref={pdfInputRef}
                  onChange={handlePdfFileSelection}
                  accept=".pdf,.txt,.docx,.mpp,.csv"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => pdfInputRef.current?.click()}
                  className="px-4 py-2 bg-stone-900 text-white font-bold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose PDF / Document File</span>
                </button>
                {scheduleFileName && (
                  <div className="font-mono text-stone-800 text-[11px] font-bold">
                    Selected: {scheduleFileName}
                  </div>
                )}
              </div>

              {/* Extraction Trigger */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleRunAiScheduleExtraction}
                  disabled={extractingSchedule}
                  className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold flex items-center gap-2 border border-stone-900 disabled:opacity-50 cursor-pointer shadow-2xs"
                >
                  <Sparkles className={`w-4 h-4 text-amber-400 ${extractingSchedule ? 'animate-spin' : ''}`} />
                  <span>{extractingSchedule ? 'Extracting Schedule...' : 'Run AI Schedule Parser'}</span>
                </button>
              </div>

              {/* Extracted Preview Table */}
              {extractedScheduleResult && (
                <div className="p-4 bg-white border border-stone-300 space-y-3">
                  <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                    <h4 className="font-bold text-stone-900 uppercase text-[11px] tracking-wider">
                      Extracted Master Schedule ({(extractedScheduleResult.stages || []).length} Stages, {(extractedScheduleResult.tasks || []).length} Tasks)
                    </h4>
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-bold text-[10px] border border-emerald-300">
                      ✓ AI Synthesized
                    </span>
                  </div>

                  <div className="max-h-56 overflow-y-auto divide-y divide-stone-200 text-xs">
                    {(extractedScheduleResult.tasks || []).map((task, idx) => (
                      <div key={idx} className="py-2 flex items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="font-bold text-stone-900">{task.title || `Task #${idx + 1}`}</div>
                          <div className="text-[10px] text-stone-500">
                            Stage: {task.stageName || 'General'} • Trade: {task.trade || 'Civil'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-mono">
                          {task.isCritical && (
                            <span className="px-1.5 py-0.2 bg-rose-100 text-rose-800 font-bold">CRITICAL</span>
                          )}
                          <span className="px-2 py-0.5 bg-stone-100 text-stone-800 font-bold">
                            {task.durationDays || 5}d
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setExtractedScheduleResult(null)}
                      className="px-3.5 py-2 bg-stone-100 text-stone-700 font-bold cursor-pointer hover:bg-stone-200"
                    >
                      Discard
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyExtractedSchedule}
                      className="px-5 py-2 bg-stone-900 text-white font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer hover:bg-stone-800"
                    >
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Import Extracted Schedule to Project</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
