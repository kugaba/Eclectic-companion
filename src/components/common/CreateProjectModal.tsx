import React, { useState } from 'react';
import {
  Building2,
  X,
  Plus,
  Calendar,
  MapPin,
  DollarSign,
  User,
  CheckCircle2,
  Layers,
  Globe,
  ShieldCheck
} from 'lucide-react';
import { Project } from '../../types';
import confetti from 'canvas-confetti';
import { triggerHaptic } from '../../utils/haptics';
import { ALL_NIGERIAN_STATES, getNigerianStateInfo } from '../../data/nigeriaStatesData';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateProject: (project: Project) => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onCreateProject,
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState(`ECP-SITE-${new Date().getFullYear()}`);
  const [client, setClient] = useState('');
  const [selectedState, setSelectedState] = useState('Abuja (FCT)');
  const [lgaOrCity, setLgaOrCity] = useState('');
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState(50000000);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [targetCompletionDate, setTargetCompletionDate] = useState(
    new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10)
  );
  const [projectType, setProjectType] = useState<Project['projectType']>('RESIDENTIAL');
  const [siteEngineer, setSiteEngineer] = useState('');

  if (!isOpen) return null;

  const stateInfo = getNigerianStateInfo(selectedState);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    triggerHaptic(50);

    const targetCity = lgaOrCity.trim() || stateInfo.capital;
    const targetAddress = location.trim() || `${targetCity}, ${selectedState}`;

    const newProject: Project = {
      id: 'proj-' + Date.now(),
      name: name.trim(),
      code: code.trim() || `ECP-${Date.now().toString().slice(-4)}`,
      client: client.trim() || 'Private Client',
      location: targetAddress,
      city: `${targetCity}, ${selectedState}`,
      coordinates: stateInfo.coordinates || { lat: 9.0765, lng: 7.3986 },
      budget: Number(budget) || 0,
      spent: 0,
      startDate,
      targetCompletionDate,
      status: 'ACTIVE',
      progress: 0,
      cpmStatus: 'ON_TRACK',
      projectType,
      siteEngineer: siteEngineer.trim() || 'Resident Site Engineer',
      totalTasks: 0,
      completedTasks: 0,
      activeDefects: 0,
    };

    onCreateProject(newProject);
    confetti({ particleCount: 35, spread: 50 });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-5 animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Create New Project</h2>
              <p className="text-xs text-slate-500">Nationwide site setup across all 36 States & FCT</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              Project Title / Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mixed-Use Commercial Complex Development"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Project Code
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ECP-SITE-2026"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Project Type
              </label>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
              >
                <option value="RESIDENTIAL">Residential</option>
                <option value="COMMERCIAL">Commercial Plaza</option>
                <option value="MIXED_USE">Mixed-Use Complex</option>
                <option value="INFRASTRUCTURE">Civil / Infrastructure</option>
                <option value="INDUSTRIAL">Industrial / Warehouse</option>
              </select>
            </div>
          </div>

          {/* Nationwide State & Jurisdiction Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-amber-500" />
                <span>State / Jurisdiction *</span>
              </label>
              <select
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setLgaOrCity('');
                }}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-semibold focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
              >
                {ALL_NIGERIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                LGA / City Area
              </label>
              {stateInfo.lgas && stateInfo.lgas.length > 0 ? (
                <select
                  value={lgaOrCity}
                  onChange={(e) => setLgaOrCity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                >
                  <option value="">{stateInfo.capital} (State Capital)</option>
                  {stateInfo.lgas.map((lga) => (
                    <option key={lga} value={lga}>
                      {lga}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={lgaOrCity}
                  onChange={(e) => setLgaOrCity(e.target.value)}
                  placeholder={`e.g. ${stateInfo.capital}`}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                />
              )}
            </div>
          </div>

          {/* Planning authority notification badge */}
          <div className="p-2.5 bg-slate-100 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-[11px] text-slate-700 font-medium">
                Authority: <strong className="text-slate-900">{stateInfo.planningAuthority.name}</strong> ({stateInfo.planningAuthority.acronym})
              </span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">{stateInfo.zone} Zone</span>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              Site Address / Street Name
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Plot 14, Commercial District, Airport Road"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Client / Developer Name
              </label>
              <input
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="e.g. Horizon Holdings Ltd"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Site Engineer
              </label>
              <input
                type="text"
                value={siteEngineer}
                onChange={(e) => setSiteEngineer(e.target.value)}
                placeholder="e.g. Resident Site Engineer"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              Total Budget (₦ NGN)
            </label>
            <input
              type="number"
              min="0"
              step="100000"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Target Completion
              </label>
              <input
                type="date"
                value={targetCompletionDate}
                onChange={(e) => setTargetCompletionDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Project</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
