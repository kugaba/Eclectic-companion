import React, { useState } from 'react';
import {
  ScanEye,
  Upload,
  Camera,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Flame,
  Plus,
  ArrowRight,
  RefreshCw,
  Sliders,
  Check,
  HardHat,
  Eye,
  Image as ImageIcon,
  Trash2
} from 'lucide-react';
import { DefectDetectionRun, DefectItem, DefectCategory, Task } from '../../types';
import { detectDefectsApi } from '../../services/apiService';
import confetti from 'canvas-confetti';
import { triggerHaptic } from '../../utils/haptics';

interface DefectDetectionModuleProps {
  defectRuns: DefectDetectionRun[];
  onAddDefectRun: (run: DefectDetectionRun) => void;
  onGenerateCorrectionTask: (task: Omit<Task, 'id'>) => void;
}

export const DefectDetectionModule: React.FC<DefectDetectionModuleProps> = ({
  defectRuns,
  onAddDefectRun,
  onGenerateCorrectionTask,
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<string>(defectRuns[0]?.photoUrl || '');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeRun, setActiveRun] = useState<DefectDetectionRun | null>(defectRuns[0] || null);
  const [siteZone, setSiteZone] = useState('Ground Floor Level - Grid B3');
  const [activeDefectIndex, setActiveDefectIndex] = useState<number | null>(0);
  const [errorMessage, setErrorMessage] = useState('');

  // Handle User File Upload or Camera Capture
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    triggerHaptic(30);
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result as string;
      setSelectedPhoto(result);
      // Automatically trigger analysis on upload
      handleRunAiDetection(result, siteZone);
    };
    reader.readAsDataURL(file);
  };

  const handleRunAiDetection = async (imgUrl: string, zone: string) => {
    if (!imgUrl) return;

    setSelectedPhoto(imgUrl);
    setSiteZone(zone);
    setIsAnalyzing(true);
    setErrorMessage('');
    setActiveDefectIndex(0);
    triggerHaptic(50);

    try {
      const result = await detectDefectsApi(imgUrl, zone, 'Residential/Commercial Building');

      const newRun: DefectDetectionRun = {
        id: 'run-' + Date.now(),
        projectId: 'proj-site',
        photoId: 'photo-' + Date.now(),
        photoUrl: imgUrl,
        siteZone: zone,
        uploadedBy: 'Current User',
        timestamp: new Date().toISOString(),
        overallRiskLevel: result.overallRiskLevel,
        rawAiSummary: result.rawAiSummary,
        defectsDetected: result.defectsDetected.map((d, i) => ({
          id: 'defect-' + Date.now() + '-' + i,
          photoId: 'photo-' + Date.now(),
          category: d.category as DefectCategory,
          title: d.title,
          description: d.description,
          severity: d.severity,
          confidenceScore: d.confidenceScore,
          boundingBox: d.boundingBox,
          recommendedAction: d.recommendedAction,
          potentialRisk: d.potentialRisk,
          requiresProfessionalReview: d.requiresProfessionalReview,
          status: 'DETECTED',
        })),
      };

      onAddDefectRun(newRun);
      setActiveRun(newRun);
      confetti({ particleCount: 40, spread: 50 });
    } catch (err) {
      console.error('Detection failed', err);
      setErrorMessage('Could not analyze photo. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCreateTaskFromDefect = (defect: DefectItem) => {
    triggerHaptic(50);
    onGenerateCorrectionTask({
      projectId: activeRun?.projectId || 'proj-site',
      title: `Rectify Defect: ${defect.title} (${defect.category})`,
      description: `${defect.description}\nRecommended Action: ${defect.recommendedAction}`,
      source: 'CORRECTION',
      status: 'PENDING',
      priority: defect.severity === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
      trade: defect.category.includes('CONCRETE')
        ? 'Masonry & Concreting'
        : defect.category.includes('ELECTRICAL')
        ? 'Electrical Services'
        : defect.category.includes('PLUMBING')
        ? 'Plumbing Services'
        : 'General Site Team',
      durationDays: defect.severity === 'CRITICAL' ? 1 : 3,
      earlyStart: 0,
      earlyFinish: 3,
      lateStart: 0,
      lateFinish: 3,
      totalFloat: 0,
      isCritical: true,
      dependencies: [],
      linkedDefectId: defect.id,
      requiresProfessionalReview: defect.requiresProfessionalReview,
      dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    });

    defect.status = 'TASK_CREATED';
    confetti({ particleCount: 30, spread: 50 });
  };

  const activeDefect =
    activeRun && activeDefectIndex !== null
      ? activeRun.defectsDetected[activeDefectIndex]
      : null;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950/60 to-slate-900 p-6 rounded-2xl border border-rose-900/30 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-rose-400 font-bold mb-1 uppercase tracking-wider">
              <ScanEye className="w-4 h-4" />
              <span>AI Vision & Defect Detection Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              AI Site Defect Screening & HSE Safety Auditor
            </h1>
            <p className="text-xs text-rose-200/80 mt-1 max-w-2xl">
              Upload your site photos or capture live images from your device camera. The vision model identifies structural cracks, honeycombing, rebar exposure, and HSE violations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Native Hardware Camera Button */}
            <label className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer">
              <Camera className="w-4 h-4" />
              <span>Snap Site Photo</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>

            {/* Standard File Upload */}
            <label className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center gap-2 border border-slate-700 transition-all cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>
        </div>

        {/* Site Zone Input */}
        <div className="mt-4 pt-4 border-t border-rose-900/40 flex flex-wrap items-center gap-3 text-xs">
          <span className="text-rose-300 font-medium">Inspection Zone:</span>
          <input
            type="text"
            value={siteZone}
            onChange={(e) => setSiteZone(e.target.value)}
            placeholder="e.g. First Floor Column B4 / Sump Pit"
            className="bg-black/30 border border-rose-800/40 rounded-lg px-3 py-1 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-700 text-xs font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Analysis Stage */}
      {!selectedPhoto ? (
        /* Empty Upload Dropzone */
        <div className="bg-white rounded-3xl border-2 border-dashed border-slate-300 p-8 sm:p-14 text-center space-y-4 shadow-2xs">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto shadow-xs">
            <ScanEye className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Site Photo Uploaded Yet</h3>
            <p className="text-xs text-slate-500">
              Upload any construction site image or use your device camera to run automatic AI defect and safety risk analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <label className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer">
              <Camera className="w-4 h-4" />
              <span>Take Photo with Camera</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
            <label className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Browse Image File</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>
        </div>
      ) : (
        /* Analysis Results View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Image Canvas with AI Bounding Box Overlays */}
          <div className="lg:col-span-7 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-slate-500" />
                <span>Annotated Site Vision Feed</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleRunAiDetection(selectedPhoto, siteZone)}
                  disabled={isAnalyzing}
                  className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                  <span>Re-Analyze</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedPhoto('');
                    setActiveRun(null);
                  }}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                  title="Clear image"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Image Canvas Container */}
            <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-4/3 flex items-center justify-center group">
              <img
                src={selectedPhoto}
                alt="Site Inspection"
                className="w-full h-full object-contain"
              />

              {/* Analyzing Scanning Radar Bar */}
              {isAnalyzing && (
                <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex flex-col items-center justify-center text-white space-y-3 z-30">
                  <div className="w-12 h-12 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
                  <div className="text-xs font-bold font-mono tracking-wider text-amber-400">
                    SCANNING REBAR & CONCRETE INTEGRITY...
                  </div>
                </div>
              )}

              {/* Bounding Box Highlights */}
              {!isAnalyzing &&
                activeRun?.defectsDetected.map((defect, idx) => {
                  const box = defect.boundingBox || {
                    topPct: 20 + idx * 15,
                    leftPct: 20 + idx * 10,
                    widthPct: 40,
                    heightPct: 35,
                  };
                  const isSelected = activeDefectIndex === idx;

                  return (
                    <div
                      key={defect.id}
                      onClick={() => {
                        triggerHaptic(20);
                        setActiveDefectIndex(idx);
                      }}
                      className={`absolute border-2 transition-all cursor-pointer z-20 ${
                        isSelected
                          ? 'border-amber-400 bg-amber-400/20 ring-4 ring-amber-400/30'
                          : defect.severity === 'CRITICAL'
                          ? 'border-rose-500 bg-rose-500/10'
                          : 'border-amber-500 bg-amber-500/10'
                      }`}
                      style={{
                        top: `${box.topPct}%`,
                        left: `${box.leftPct}%`,
                        width: `${box.widthPct}%`,
                        height: `${box.heightPct}%`,
                      }}
                    >
                      <div
                        className={`absolute -top-6 left-0 px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap shadow-xs ${
                          isSelected
                            ? 'bg-amber-400 text-slate-950 font-black'
                            : 'bg-slate-900 text-white'
                        }`}
                      >
                        #{idx + 1} {defect.title} ({defect.confidenceScore}%)
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Right: Technical Breakdown & Corrective Action */}
          <div className="lg:col-span-5 space-y-4">
            {activeRun && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Defect Diagnosis
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {activeRun.defectsDetected.length} Anomalies Detected
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      activeRun.overallRiskLevel === 'CRITICAL_HAZARD'
                        ? 'bg-rose-100 text-rose-800'
                        : activeRun.overallRiskLevel === 'WARNING'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {activeRun.overallRiskLevel.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed font-sans">
                  {activeRun.rawAiSummary}
                </p>

                {/* Detected Items List */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {activeRun.defectsDetected.map((d, i) => (
                    <button
                      key={d.id}
                      onClick={() => {
                        triggerHaptic(20);
                        setActiveDefectIndex(i);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        activeDefectIndex === i
                          ? 'border-amber-400 bg-amber-50/50 ring-1 ring-amber-400'
                          : 'border-slate-100 hover:border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-xs text-slate-900 truncate">
                          #{i + 1} {d.title}
                        </div>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            d.severity === 'CRITICAL'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {d.severity}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                        {d.description}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Active Defect Action Sheet */}
                {activeDefect && (
                  <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
                    <div className="text-xs font-bold text-amber-400">
                      Recommended Remediation:
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {activeDefect.recommendedAction}
                    </p>

                    <button
                      onClick={() => handleCreateTaskFromDefect(activeDefect)}
                      disabled={activeDefect.status === 'TASK_ASSIGNED'}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs ${
                        activeDefect.status === 'TASK_ASSIGNED'
                          ? 'bg-emerald-600 text-white cursor-default'
                          : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      }`}
                    >
                      {activeDefect.status === 'TASK_ASSIGNED' ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Task Assigned to Schedule</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>Auto-Generate Correction Task</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
