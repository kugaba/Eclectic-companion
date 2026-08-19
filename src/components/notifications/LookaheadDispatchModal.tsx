import React, { useState, useEffect } from 'react';
import {
  Bell,
  Calendar,
  AlertTriangle,
  Package,
  Wrench,
  Users,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Truck,
  ExternalLink,
  ShieldCheck,
  X,
  RefreshCw,
  SunMedium,
  CloudRain
} from 'lucide-react';
import { Project, Task, InventoryItem, POWStage, UserRole } from '../../types';
import { fetchSiteIntelligenceApi } from '../../services/apiService';
import { triggerHaptic } from '../../utils/haptics';

interface LookaheadDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  tasks: Task[];
  stages: POWStage[];
  inventory: InventoryItem[];
  onNavigateToMarketplace?: () => void;
  onNavigateToPow?: () => void;
}

export const LookaheadDispatchModal: React.FC<LookaheadDispatchModalProps> = ({
  isOpen,
  onClose,
  project,
  tasks,
  stages,
  inventory,
  onNavigateToMarketplace,
  onNavigateToPow,
}) => {
  const [timeHorizonDays, setTimeHorizonDays] = useState<number>(7);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiBriefing, setAiBriefing] = useState<{
    executiveSummary: string;
    materialAlerts: string[];
    machineryAlerts: string[];
    manpowerAlerts: string[];
    weatherAdvisory: string;
  } | null>(null);

  // Compute upcoming tasks based on time horizon
  const today = new Date();
  const upcomingTasks = tasks.filter((task) => {
    if (task.status === 'COMPLETED') return false;
    if (!task.dueDate) return true;
    const taskDate = new Date(task.dueDate);
    const diffDays = Math.ceil((taskDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= -2 && diffDays <= timeHorizonDays;
  });

  // Aggregate Material Requirements
  const aggregatedMaterials: Record<string, { name: string; requiredQty: number; unit: string; currentStock: number; isShortage: boolean }> = {};
  
  upcomingTasks.forEach((t) => {
    if (t.requiredMaterials && t.requiredMaterials.length > 0) {
      t.requiredMaterials.forEach((mat) => {
        const key = mat.name.toLowerCase().trim();
        const matchedInv = inventory.find((inv) =>
          inv.name.toLowerCase().includes(mat.name.toLowerCase()) || mat.name.toLowerCase().includes(inv.name.toLowerCase())
        );
        const currentStock = matchedInv ? matchedInv.currentStock : 0;
        
        if (!aggregatedMaterials[key]) {
          aggregatedMaterials[key] = {
            name: mat.name,
            requiredQty: mat.quantity,
            unit: mat.unit,
            currentStock,
            isShortage: currentStock < mat.quantity,
          };
        } else {
          aggregatedMaterials[key].requiredQty += mat.quantity;
          aggregatedMaterials[key].isShortage = currentStock < aggregatedMaterials[key].requiredQty;
        }
      });
    }
  });

  // Aggregate Plant & Machinery
  const aggregatedMachinery: Record<string, { name: string; count: number; tasks: string[] }> = {};
  upcomingTasks.forEach((t) => {
    if (t.requiredMachinery && t.requiredMachinery.length > 0) {
      t.requiredMachinery.forEach((mach) => {
        const key = mach.name.toLowerCase().trim();
        if (!aggregatedMachinery[key]) {
          aggregatedMachinery[key] = { name: mach.name, count: mach.count, tasks: [t.title] };
        } else {
          aggregatedMachinery[key].count = Math.max(aggregatedMachinery[key].count, mach.count);
          if (!aggregatedMachinery[key].tasks.includes(t.title)) {
            aggregatedMachinery[key].tasks.push(t.title);
          }
        }
      });
    }
  });

  // Aggregate Artisan Manpower Headcount
  const aggregatedArtisans: Record<string, { trade: string; count: number; tasks: string[] }> = {};
  upcomingTasks.forEach((t) => {
    if (t.requiredArtisans && t.requiredArtisans.length > 0) {
      t.requiredArtisans.forEach((art) => {
        const key = art.trade.toLowerCase().trim();
        if (!aggregatedArtisans[key]) {
          aggregatedArtisans[key] = { trade: art.trade, count: art.count, tasks: [t.title] };
        } else {
          aggregatedArtisans[key].count += art.count;
          if (!aggregatedArtisans[key].tasks.includes(t.title)) {
            aggregatedArtisans[key].tasks.push(t.title);
          }
        }
      });
    }
  });

  const materialsList = Object.values(aggregatedMaterials);
  const machineryList = Object.values(aggregatedMachinery);
  const artisansList = Object.values(aggregatedArtisans);
  const shortageCount = materialsList.filter((m) => m.isShortage).length;

  const handleGenerateAiBriefing = async () => {
    setLoadingAi(true);
    triggerHaptic(30);
    try {
      const data = await fetchSiteIntelligenceApi({
        upcomingTasks: upcomingTasks.map((t) => ({
          title: t.title,
          trade: t.trade,
          isCritical: t.isCritical,
          dueDate: t.dueDate,
          materials: t.requiredMaterials,
        })),
        activeDefects: [],
        currentInventory: inventory,
        weatherCondition: 'Clear & Sunny, 31°C (Optimal Curing)',
      });
      if (data) {
        setAiBriefing(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    if (isOpen && !aiBriefing) {
      handleGenerateAiBriefing();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-2xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white border border-stone-300 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden animate-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#FAF8F5] border-b border-stone-300 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-stone-900 text-white flex items-center justify-center border border-stone-800 shadow-2xs">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-stone-900 tracking-tight">
                  Intelligent Task & Resource Lookahead Hub
                </h3>
                {shortageCount > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    {shortageCount} Material Shortages
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500">
                {project?.name || 'Active Project'} • Predictive dispatch for upcoming construction operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Horizon Filter Tabs */}
            <div className="flex items-center bg-white p-0.5 border border-stone-300">
              <button
                onClick={() => setTimeHorizonDays(2)}
                className={`px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                  timeHorizonDays === 2 ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                48 Hours
              </button>
              <button
                onClick={() => setTimeHorizonDays(7)}
                className={`px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                  timeHorizonDays === 7 ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                7 Days
              </button>
              <button
                onClick={() => setTimeHorizonDays(14)}
                className={`px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                  timeHorizonDays === 14 ? 'bg-stone-900 text-white' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                14 Days
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 bg-white hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors cursor-pointer border border-stone-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 bg-[#FDFCFB]">
          {/* AI Lookahead Executive Briefing Banner */}
          <div className="p-4 bg-stone-900 text-white border border-stone-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  AI Executive Lookahead Advisory (Next {timeHorizonDays} Days)
                </span>
              </div>
              <button
                onClick={handleGenerateAiBriefing}
                disabled={loadingAi}
                className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-stone-700 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${loadingAi ? 'animate-spin' : ''}`} />
                <span>Refresh AI Briefing</span>
              </button>
            </div>

            <p className="text-xs text-stone-200 leading-relaxed font-sans">
              {aiBriefing?.executiveSummary ||
                `Synthesizing lookahead demand across ${upcomingTasks.length} scheduled tasks. Substructure and rebar works require urgent material clearance.`}
            </p>

            {aiBriefing?.weatherAdvisory && (
              <div className="pt-2 border-t border-stone-800 flex items-center gap-2 text-xs text-amber-200">
                <SunMedium className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Weather Notice: {aiBriefing.weatherAdvisory}</span>
              </div>
            )}
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 bg-white border border-stone-300">
              <div className="text-[11px] font-bold text-stone-500 uppercase flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-stone-700" />
                Upcoming Tasks
              </div>
              <div className="text-xl font-bold text-stone-900 mt-1">{upcomingTasks.length}</div>
              <div className="text-[10px] text-stone-500 font-medium">Scheduled in lookahead</div>
            </div>

            <div className="p-3.5 bg-white border border-stone-300">
              <div className="text-[11px] font-bold text-stone-500 uppercase flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-rose-600" />
                Critical Path
              </div>
              <div className="text-xl font-bold text-rose-900 mt-1">
                {upcomingTasks.filter((t) => t.isCritical).length}
              </div>
              <div className="text-[10px] text-stone-500 font-medium">Zero float impact</div>
            </div>

            <div className="p-3.5 bg-white border border-stone-300">
              <div className="text-[11px] font-bold text-stone-500 uppercase flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-stone-700" />
                Required Materials
              </div>
              <div className="text-xl font-bold text-stone-900 mt-1">{materialsList.length} Items</div>
              <div className={`text-[10px] font-bold ${shortageCount > 0 ? 'text-amber-700' : 'text-stone-600'}`}>
                {shortageCount > 0 ? `${shortageCount} shortages flagged` : 'Stock sufficient'}
              </div>
            </div>

            <div className="p-3.5 bg-white border border-stone-300">
              <div className="text-[11px] font-bold text-stone-500 uppercase flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-stone-700" />
                Artisans Needed
              </div>
              <div className="text-xl font-bold text-stone-900 mt-1">
                {artisansList.reduce((acc, curr) => acc + curr.count, 0)} Artisans
              </div>
              <div className="text-[10px] text-stone-500 font-medium">Across {artisansList.length} trades</div>
            </div>
          </div>

          {/* Section 1: Upcoming Tasks Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-stone-700" />
                Upcoming Operations ({upcomingTasks.length})
              </h4>
              {onNavigateToPow && (
                <button
                  onClick={() => {
                    onClose();
                    onNavigateToPow();
                  }}
                  className="text-xs font-bold text-stone-900 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Open Full Master Schedule</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto divide-y divide-stone-200 border border-stone-300 bg-white">
              {upcomingTasks.length === 0 ? (
                <div className="p-4 text-center text-xs text-stone-500">
                  No upcoming tasks scheduled within this {timeHorizonDays}-day window.
                </div>
              ) : (
                upcomingTasks.map((t) => (
                  <div key={t.id} className="p-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-stone-50">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-900">{t.title}</span>
                        {t.isCritical && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                            CRITICAL PATH
                          </span>
                        )}
                        <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-stone-100 text-stone-700 border border-stone-200">
                          {t.trade || 'General Civil'}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-500 truncate max-w-md">
                        {t.description || 'Standard engineering task sequence.'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-stone-600 font-mono text-[11px]">
                      <span>Due: {t.dueDate || 'TBD'}</span>
                      <span className="px-2 py-0.5 bg-stone-100 text-stone-800 font-bold border border-stone-200">
                        {t.durationDays} Days
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section 2: Detailed Required Materials, Plant & Manpower */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Materials Breakdown */}
            <div className="p-4 bg-white border border-stone-300 space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-stone-700" />
                  Materials Demand
                </h5>
                {shortageCount > 0 && onNavigateToMarketplace && (
                  <button
                    onClick={() => {
                      onClose();
                      onNavigateToMarketplace();
                    }}
                    className="text-[10px] font-bold text-amber-800 underline cursor-pointer"
                  >
                    Procure
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
                {materialsList.length === 0 ? (
                  <div className="p-3 text-center text-[11px] text-stone-400">
                    No material requirements specified.
                  </div>
                ) : (
                  materialsList.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 border text-[11px] flex flex-col gap-1 ${
                        m.isShortage ? 'bg-amber-50/70 border-amber-300' : 'bg-stone-50 border-stone-200'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-stone-900">{m.name}</span>
                        <span className="font-mono text-stone-800">
                          {m.requiredQty} {m.unit}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-stone-500">
                        <span>Current Stock: {m.currentStock} {m.unit}</span>
                        {m.isShortage ? (
                          <span className="text-amber-800 font-bold">⚠️ Shortage Alert</span>
                        ) : (
                          <span className="text-stone-700 font-semibold">✓ In Stock</span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Machinery Breakdown */}
            <div className="p-4 bg-white border border-stone-300 space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-stone-700" />
                Machinery & Equipment
              </h5>

              <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
                {machineryList.length === 0 ? (
                  <div className="p-3 text-center text-[11px] text-stone-400">
                    No plant or machinery mobilized.
                  </div>
                ) : (
                  machineryList.map((m, idx) => (
                    <div key={idx} className="p-2.5 bg-stone-50 border border-stone-200 text-[11px] space-y-1">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-stone-900">{m.name}</span>
                        <span className="px-1.5 py-0.5 bg-white text-stone-800 border border-stone-300 font-mono">
                          {m.count} Unit{m.count > 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="text-[10px] text-stone-500 truncate">
                        For: {m.tasks.join(', ')}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Artisans Breakdown */}
            <div className="p-4 bg-white border border-stone-300 space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-stone-700" />
                Artisans & Manpower
              </h5>

              <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
                {artisansList.length === 0 ? (
                  <div className="p-3 text-center text-[11px] text-stone-400">
                    No artisan trades scheduled.
                  </div>
                ) : (
                  artisansList.map((a, idx) => (
                    <div key={idx} className="p-2.5 bg-stone-50 border border-stone-200 text-[11px] space-y-1">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-stone-900">{a.trade}</span>
                        <span className="px-1.5 py-0.5 bg-stone-900 text-white font-mono">
                          {a.count} Headcount
                        </span>
                      </div>
                      <div className="text-[10px] text-stone-500 truncate">
                        Assigned to: {a.tasks.join(', ')}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#FAF8F5] border-t border-stone-300 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-stone-500 font-medium">
            Lookahead automatically syncs with Critical Path Method (CPM) milestones.
          </div>

          <div className="flex items-center gap-2">
            {shortageCount > 0 && onNavigateToMarketplace && (
              <button
                onClick={() => {
                  onClose();
                  onNavigateToMarketplace();
                }}
                className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-900 shadow-2xs"
              >
                <Truck className="w-3.5 h-3.5 text-amber-400" />
                <span>Procure Shortage Items via Marketplace</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-stone-100 text-stone-800 text-xs font-bold transition-colors cursor-pointer border border-stone-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
