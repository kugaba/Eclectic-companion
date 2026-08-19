import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Percent,
  Sliders,
  TrendingDown,
  Coins,
  HardHat,
  Package,
  Sparkles,
  Download,
  Plus,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  Layers,
  ArrowRight,
  Calculator,
  Building2,
  FileText,
  Upload,
  RefreshCw,
  ShoppingBag,
  UserCheck,
  Printer,
  FileCheck
} from 'lucide-react';
import { BOQExtractionResult, BOQItem, BOQSection, Project } from '../../types';

interface BOQModuleProps {
  currentProject: Project;
  onNavigateToTab?: (tab: string) => void;
  onAssignArtisanRate?: (item: BOQItem) => void;
}

export const BOQModule: React.FC<BOQModuleProps> = ({
  currentProject,
  onNavigateToTab,
  onAssignArtisanRate,
}) => {
  // Master Suggestion Percentage Slider (default 70% as requested by user)
  const [laborPercentage, setLaborPercentage] = useState<number>(70);
  const [materialPercentage, setMaterialPercentage] = useState<number>(70);
  
  // Custom trade overrides
  const [tradeOverrides, setTradeOverrides] = useState<Record<string, { laborPct: number; materialPct: number }>>({});
  
  // State for BOQ extraction
  const [boqData, setBoqData] = useState<BOQExtractionResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [rawText, setRawText] = useState<string>('');
  const [documentName, setDocumentName] = useState<string>('Freedom_Way_Comprehensive_BOQ_2026.pdf');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [approvedItems, setApprovedItems] = useState<Record<string, boolean>>({});
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Load initial benchmark BOQ on mount
  useEffect(() => {
    fetchInitialBOQ(70, 70);
  }, []);

  const fetchInitialBOQ = async (labPct: number, matPct: number) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/extract-boq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: currentProject.name,
          currency: 'NGN',
          defaultLaborPercentage: labPct,
          defaultMaterialPercentage: matPct,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setBoqData(data.data);
        // Expand first two sections by default
        const initExpanded: Record<string, boolean> = {};
        data.data.sections.forEach((s: BOQSection, idx: number) => {
          initExpanded[s.id] = idx < 2;
        });
        setExpandedSections(initExpanded);
      }
    } catch (err) {
      console.error('Failed to load BOQ:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExtractFromDocument = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/extract-boq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentText: rawText,
          documentName: documentName || 'Uploaded_BOQ_Document.pdf',
          projectName: currentProject.name,
          currency: 'NGN',
          defaultLaborPercentage: laborPercentage,
          defaultMaterialPercentage: materialPercentage,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setBoqData(data.data);
        setSuccessToast(`Extracted ${data.data.sections.length} trade sections with dynamic ${laborPercentage}% rate recommendations.`);
        setTimeout(() => setSuccessToast(null), 4000);
      }
    } catch (err) {
      console.error('Failed to extract BOQ:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocumentName(file.name);
    
    // Read text or trigger simulated parsing
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setRawText(text || `Uploaded BOQ File: ${file.name} (${Math.round(file.size / 1024)} KB)`);
      handleExtractFromDocument();
    };
    reader.readAsText(file);
  };

  // Recalculate on slider change
  const handleMasterLaborChange = (newPct: number) => {
    setLaborPercentage(newPct);
    if (!boqData) return;

    const labFactor = newPct / 100;
    const matFactor = materialPercentage / 100;

    let totRec = 0;
    let totLabRec = 0;
    let totMatRec = 0;

    const updatedSections = boqData.sections.map((sec) => {
      const secOverride = tradeOverrides[sec.tradeCategory];
      const effectiveLabFactor = secOverride ? secOverride.laborPct / 100 : labFactor;
      const effectiveMatFactor = secOverride ? secOverride.materialPct / 100 : matFactor;

      let secRec = 0;
      let secLabRec = 0;
      let secMatRec = 0;

      const items = sec.items.map((it) => {
        const recLabor = Math.round(it.boqLaborRate * effectiveLabFactor);
        const recMat = Math.round(it.boqMaterialRate * effectiveMatFactor);
        const recUnit = recLabor + recMat + (it.boqEquipmentRate || 0);
        const recTotal = recUnit * it.quantity;
        const savings = it.boqTotalAmount - recTotal;
        const savingsPct = it.boqTotalAmount > 0 ? Math.round((savings / it.boqTotalAmount) * 100) : 0;

        secRec += recTotal;
        secLabRec += (recLabor * it.quantity);
        secMatRec += (recMat * it.quantity);

        return {
          ...it,
          recommendedLaborRate: recLabor,
          recommendedMaterialRate: recMat,
          recommendedTotalUnitRate: recUnit,
          recommendedTotalAmount: recTotal,
          savingsAmount: savings,
          savingsPercent: savingsPct,
        };
      });

      totRec += secRec;
      totLabRec += secLabRec;
      totMatRec += secMatRec;

      return {
        ...sec,
        subtotalRecommended: secRec,
        laborSubtotalRecommended: secLabRec,
        materialSubtotalRecommended: secMatRec,
        items,
      };
    });

    setBoqData({
      ...boqData,
      defaultLaborPercentage: newPct,
      totalRecommendedAmount: totRec,
      totalLaborRecommended: totLabRec,
      totalMaterialRecommended: totMatRec,
      totalPotentialSavings: boqData.totalBOQAmount - totRec,
      sections: updatedSections,
    });
  };

  const handleMasterMaterialChange = (newPct: number) => {
    setMaterialPercentage(newPct);
    if (!boqData) return;

    const labFactor = laborPercentage / 100;
    const matFactor = newPct / 100;

    let totRec = 0;
    let totLabRec = 0;
    let totMatRec = 0;

    const updatedSections = boqData.sections.map((sec) => {
      const secOverride = tradeOverrides[sec.tradeCategory];
      const effectiveLabFactor = secOverride ? secOverride.laborPct / 100 : labFactor;
      const effectiveMatFactor = secOverride ? secOverride.materialPct / 100 : matFactor;

      let secRec = 0;
      let secLabRec = 0;
      let secMatRec = 0;

      const items = sec.items.map((it) => {
        const recLabor = Math.round(it.boqLaborRate * effectiveLabFactor);
        const recMat = Math.round(it.boqMaterialRate * effectiveMatFactor);
        const recUnit = recLabor + recMat + (it.boqEquipmentRate || 0);
        const recTotal = recUnit * it.quantity;
        const savings = it.boqTotalAmount - recTotal;
        const savingsPct = it.boqTotalAmount > 0 ? Math.round((savings / it.boqTotalAmount) * 100) : 0;

        secRec += recTotal;
        secLabRec += (recLabor * it.quantity);
        secMatRec += (recMat * it.quantity);

        return {
          ...it,
          recommendedLaborRate: recLabor,
          recommendedMaterialRate: recMat,
          recommendedTotalUnitRate: recUnit,
          recommendedTotalAmount: recTotal,
          savingsAmount: savings,
          savingsPercent: savingsPct,
        };
      });

      totRec += secRec;
      totLabRec += secLabRec;
      totMatRec += secMatRec;

      return {
        ...sec,
        subtotalRecommended: secRec,
        laborSubtotalRecommended: secLabRec,
        materialSubtotalRecommended: secMatRec,
        items,
      };
    });

    setBoqData({
      ...boqData,
      defaultMaterialPercentage: newPct,
      totalRecommendedAmount: totRec,
      totalLaborRecommended: totLabRec,
      totalMaterialRecommended: totMatRec,
      totalPotentialSavings: boqData.totalBOQAmount - totRec,
      sections: updatedSections,
    });
  };

  const toggleSection = (secId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [secId]: !prev[secId],
    }));
  };

  const toggleApproveItem = (itemId: string) => {
    setApprovedItems((prev) => {
      const next = { ...prev, [itemId]: !prev[itemId] };
      setSuccessToast(next[itemId] ? 'Rate card approved for artisan agreement!' : 'Item rate approval cleared.');
      setTimeout(() => setSuccessToast(null), 3000);
      return next;
    });
  };

  const handleExportRateCard = () => {
    if (!boqData) return;
    
    // Generate clean CSV content
    const headers = [
      'Item Code',
      'Trade Section',
      'Description',
      'Quantity',
      'Unit',
      'BOQ Labor Rate (₦)',
      'Recommended Artisan Rate (₦)',
      'Labor Discount (%)',
      'BOQ Material Rate (₦)',
      'Recommended Material Target (₦)',
      'Total Recommended Line (₦)',
      'Projected Savings (₦)',
    ];

    const rows: string[] = [headers.join(',')];

    boqData.sections.forEach((sec) => {
      sec.items.forEach((it) => {
        rows.push([
          `"${it.itemCode}"`,
          `"${sec.title}"`,
          `"${it.description.replace(/"/g, '""')}"`,
          it.quantity,
          `"${it.unit}"`,
          it.boqLaborRate,
          it.recommendedLaborRate,
          `${100 - laborPercentage}%`,
          it.boqMaterialRate,
          it.recommendedMaterialRate,
          it.recommendedTotalAmount,
          it.savingsAmount,
        ].join(','));
      });
    });

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${currentProject.name}_Approved_Artisan_Rate_Card_${laborPercentage}pct.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setSuccessToast(`Exported Rate Card at ${laborPercentage}% Benchmark.`);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  // Filter sections by trade category or search query
  const filteredSections = (boqData?.sections || []).filter((sec) => {
    const matchesCat = selectedCategory === 'ALL' || sec.tradeCategory === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      sec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sec.items.some(
        (it) =>
          it.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          it.tradeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          it.itemCode.toLowerCase().includes(searchQuery.toLowerCase())
      );
    return matchesCat && matchesSearch;
  });

  const formatNaira = (val: number) => {
    return `₦${(val || 0).toLocaleString('en-NG')}`;
  };

  return (
    <div id="boq-module-container" className="space-y-6 pb-12">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-900 text-emerald-100 border border-emerald-500 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-medium">{successToast}</span>
        </div>
      )}

      {/* Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 border border-stone-200 rounded-2xl shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-stone-900 flex items-center gap-2">
                AI Bill of Quantities (BOQ) & Rate Recommendation Engine
              </h1>
              <p className="text-xs text-stone-500">
                Extract line items from BOQ schedules and dynamically calculate recommended artisan payment rates & material target costs based on custom margin suggestions.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="cursor-pointer px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl flex items-center gap-2 border border-stone-300 transition-colors">
            <Upload className="w-4 h-4 text-stone-600" />
            <span>Upload BOQ File</span>
            <input type="file" accept=".pdf,.csv,.xlsx,.txt" className="hidden" onChange={handleFileUpload} />
          </label>

          <button
            id="btn-export-rate-card"
            onClick={handleExportRateCard}
            disabled={!boqData}
            className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Export Approved Rate Card (CSV)</span>
          </button>
        </div>
      </div>

      {/* Dynamic Recommendation Suggestion Sliders & Financial Impact Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sliders Card */}
        <div className="lg:col-span-2 bg-gradient-to-br from-stone-900 via-stone-950 to-slate-900 text-white p-6 rounded-2xl border border-stone-800 shadow-md space-y-6">
          <div className="flex items-center justify-between border-b border-stone-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-400 flex items-center justify-center font-mono font-bold text-sm">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Rate Suggestion Multiplier Controls
                </h2>
                <p className="text-xs text-stone-400">
                  Set target disbursement percentages against official BOQ contract benchmarks.
                </p>
              </div>
            </div>

            <span className="px-3 py-1 bg-amber-400/10 border border-amber-400/30 text-amber-400 text-xs font-mono font-bold rounded-full">
              LIVE ENGINE ACTIVE
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Artisan Payment Rate Slider */}
            <div className="bg-stone-800/60 p-4 rounded-xl border border-stone-700/60 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HardHat className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-stone-200">Artisan Payment Target</span>
                </div>
                <div className="flex items-center gap-1.5 bg-amber-400/20 px-2.5 py-1 rounded-lg border border-amber-400/40">
                  <span className="text-sm font-mono font-extrabold text-amber-400">{laborPercentage}%</span>
                  <span className="text-[10px] text-amber-300/80">of BOQ</span>
                </div>
              </div>

              <input
                id="slider-artisan-labor-rate"
                type="range"
                min="40"
                max="100"
                step="1"
                value={laborPercentage}
                onChange={(e) => handleMasterLaborChange(Number(e.target.value))}
                className="w-full h-2 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />

              <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
                <span>40% (Aggressive Saving)</span>
                <span className="text-amber-300 font-bold">Recommended: 70%</span>
                <span>100% (Full BOQ)</span>
              </div>

              <p className="text-[11px] text-stone-300 leading-relaxed bg-stone-900/50 p-2.5 rounded-lg border border-stone-800">
                💡 <strong className="text-white">Example:</strong> If BOQ labor rate is ₦1,500/m² for blocklaying, the app suggests paying artisans <strong className="text-amber-300">{formatNaira(Math.round(1500 * (laborPercentage / 100)))}/m²</strong> (yielding a {100 - laborPercentage}% contractor margin).
              </p>
            </div>

            {/* Material Target Procurement Rate Slider */}
            <div className="bg-stone-800/60 p-4 rounded-xl border border-stone-700/60 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-stone-200">Material Purchase Target</span>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-400/20 px-2.5 py-1 rounded-lg border border-emerald-400/40">
                  <span className="text-sm font-mono font-extrabold text-emerald-400">{materialPercentage}%</span>
                  <span className="text-[10px] text-emerald-300/80">of BOQ</span>
                </div>
              </div>

              <input
                id="slider-material-target-rate"
                type="range"
                min="50"
                max="100"
                step="1"
                value={materialPercentage}
                onChange={(e) => handleMasterMaterialChange(Number(e.target.value))}
                className="w-full h-2 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />

              <div className="flex items-center justify-between text-[10px] font-mono text-stone-400">
                <span>50% Target</span>
                <span className="text-emerald-300 font-bold">Standard: 70%</span>
                <span>100% (Ceiling)</span>
              </div>

              <p className="text-[11px] text-stone-300 leading-relaxed bg-stone-900/50 p-2.5 rounded-lg border border-stone-800">
                🛒 <strong className="text-white">Example:</strong> If BOQ material allowance is ₦8,500/bag for cement, target purchase price is <strong className="text-emerald-300">{formatNaira(Math.round(8500 * (materialPercentage / 100)))}/bag</strong> for negotiations in Marketplace.
              </p>
            </div>
          </div>
        </div>

        {/* Financial Valuation Summary Card */}
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Project BOQ Valuation</span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 bg-stone-100 text-stone-800 rounded">
                {boqData?.currency || 'NGN'}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-600">Contract Total BOQ:</span>
                <span className="text-sm font-mono font-bold text-stone-900">
                  {formatNaira(boqData?.totalBOQAmount || 0)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5 text-emerald-600" />
                  Recommended Budget Target:
                </span>
                <span className="text-sm font-mono font-bold text-emerald-700">
                  {formatNaira(boqData?.totalRecommendedAmount || 0)}
                </span>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 flex items-center gap-1">
                    <TrendingDown className="w-4 h-4 text-emerald-600" />
                    Projected Contractor Savings:
                  </span>
                  <span className="text-base font-mono font-extrabold text-emerald-800">
                    {formatNaira(boqData?.totalPotentialSavings || 0)}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-700">
                  Effective overall cost reduction of{' '}
                  <strong className="font-bold">
                    {boqData?.totalBOQAmount
                      ? Math.round((boqData.totalPotentialSavings / boqData.totalBOQAmount) * 100)
                      : 0}
                    %
                  </strong>{' '}
                  across labor & materials.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="text-stone-500">Document:</span>
            <span className="font-mono text-stone-800 font-bold truncate max-w-[180px]">
              {boqData?.documentName || 'Freedom_Way_BOQ.pdf'}
            </span>
          </div>
        </div>
      </div>

      {/* Trade Category Filters & Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 border border-stone-200 rounded-2xl shadow-xs">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search trade, item code, description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Trade Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {[
            { id: 'ALL', label: 'All Trades' },
            { id: 'DEMOLITION_EARTHWORKS', label: 'Earthworks' },
            { id: 'CONCRETE_FORMWORK_REBAR', label: 'Concrete & Rebar' },
            { id: 'MASONRY_BLOCKWORK', label: 'Masonry' },
            { id: 'ROOFING_WATERPROOFING', label: 'Roofing' },
            { id: 'PLASTERING_SCREEDING', label: 'Finishes' },
            { id: 'PLUMBING_DRAINAGE', label: 'Plumbing' },
            { id: 'ELECTRICAL_INSTALLATION', label: 'Electrical' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === tab.id
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* BOQ Sections and Item Breakdown Tables */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="bg-white p-12 rounded-2xl border border-stone-200 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mx-auto" />
            <h3 className="text-sm font-bold text-stone-800">Analyzing Bill of Quantities Schedule...</h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Extracting structural quantities, labor breakdowns, and calculating dynamic rate recommendations.
            </p>
          </div>
        ) : filteredSections.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-stone-200 text-center space-y-2">
            <FileSpreadsheet className="w-8 h-8 text-stone-400 mx-auto" />
            <h3 className="text-sm font-bold text-stone-800">No BOQ items match your search</h3>
            <p className="text-xs text-stone-500">Try clearing the search query or selecting All Trades.</p>
          </div>
        ) : (
          filteredSections.map((section) => {
            const isExpanded = expandedSections[section.id] ?? true;

            return (
              <div
                key={section.id}
                className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs transition-shadow hover:shadow-sm"
              >
                {/* Section Header */}
                <div
                  onClick={() => toggleSection(section.id)}
                  className="p-4 bg-stone-50/80 hover:bg-stone-100/80 border-b border-stone-200 flex items-center justify-between cursor-pointer select-none transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-stone-800 text-amber-400 font-mono font-bold text-xs flex items-center justify-center">
                      {section.sectionNumber}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                        <span>{section.title}</span>
                        <span className="text-[11px] font-normal text-stone-500">({section.items.length} line items)</span>
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center gap-4 text-xs font-mono">
                      <div>
                        <span className="text-stone-400">BOQ:</span>{' '}
                        <span className="font-bold text-stone-700">{formatNaira(section.subtotalBOQ)}</span>
                      </div>
                      <div className="text-emerald-700">
                        <span className="text-emerald-500">Rec ({laborPercentage}%):</span>{' '}
                        <span className="font-bold">{formatNaira(section.subtotalRecommended)}</span>
                      </div>
                    </div>

                    <button className="p-1 text-stone-500 hover:text-stone-900">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Items Table */}
                {isExpanded && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-stone-100/60 text-stone-600 font-bold border-b border-stone-200">
                        <tr>
                          <th className="py-3 px-4 w-12 text-center">Code</th>
                          <th className="py-3 px-4 min-w-[240px]">Description & Trade</th>
                          <th className="py-3 px-3 text-right">Quantity</th>
                          <th className="py-3 px-3 text-right text-stone-500">BOQ Labor</th>
                          <th className="py-3 px-3 text-right bg-amber-50/50 text-amber-950 font-bold">
                            Rec. Artisan Rate ({laborPercentage}%)
                          </th>
                          <th className="py-3 px-3 text-right text-stone-500">BOQ Material</th>
                          <th className="py-3 px-3 text-right bg-emerald-50/50 text-emerald-950 font-bold">
                            Rec. Material Target
                          </th>
                          <th className="py-3 px-3 text-right font-bold text-stone-900">Total Rec. Amount</th>
                          <th className="py-3 px-4 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {section.items.map((item) => {
                          const isApproved = approvedItems[item.id] || false;

                          return (
                            <tr
                              key={item.id}
                              className={`hover:bg-amber-50/20 transition-colors ${
                                isApproved ? 'bg-emerald-50/30' : ''
                              }`}
                            >
                              <td className="py-3 px-4 text-center font-mono font-bold text-stone-600 text-[11px]">
                                {item.itemCode}
                              </td>

                              <td className="py-3 px-4">
                                <div className="font-semibold text-stone-900 leading-snug">{item.description}</div>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[10px] px-1.5 py-0.5 bg-stone-100 text-stone-600 font-medium rounded">
                                    {item.tradeName}
                                  </span>
                                  {isApproved && (
                                    <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded flex items-center gap-1">
                                      <FileCheck className="w-3 h-3" /> Approved for Artisan
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="py-3 px-3 text-right font-mono text-stone-800">
                                <span className="font-bold">{item.quantity.toLocaleString()}</span>{' '}
                                <span className="text-stone-500 text-[11px]">{item.unit}</span>
                              </td>

                              {/* BOQ Labor Benchmark */}
                              <td className="py-3 px-3 text-right font-mono text-stone-500">
                                {item.boqLaborRate > 0 ? formatNaira(item.boqLaborRate) : '—'}
                              </td>

                              {/* Recommended Artisan Rate (Calculated dynamically) */}
                              <td className="py-3 px-3 text-right font-mono font-bold text-amber-900 bg-amber-50/40">
                                {item.boqLaborRate > 0 ? (
                                  <div>
                                    <span>{formatNaira(item.recommendedLaborRate)}</span>
                                    <span className="text-[10px] text-stone-400 block font-normal">
                                      /{item.unit}
                                    </span>
                                  </div>
                                ) : (
                                  '—'
                                )}
                              </td>

                              {/* BOQ Material Benchmark */}
                              <td className="py-3 px-3 text-right font-mono text-stone-500">
                                {item.boqMaterialRate > 0 ? formatNaira(item.boqMaterialRate) : '—'}
                              </td>

                              {/* Recommended Material Target Rate */}
                              <td className="py-3 px-3 text-right font-mono font-bold text-emerald-900 bg-emerald-50/40">
                                {item.boqMaterialRate > 0 ? (
                                  <div>
                                    <span>{formatNaira(item.recommendedMaterialRate)}</span>
                                    <span className="text-[10px] text-stone-400 block font-normal">
                                      /{item.unit}
                                    </span>
                                  </div>
                                ) : (
                                  '—'
                                )}
                              </td>

                              {/* Total Recommended Line Cost & Savings Badge */}
                              <td className="py-3 px-3 text-right font-mono">
                                <div className="font-bold text-stone-900">
                                  {formatNaira(item.recommendedTotalAmount)}
                                </div>
                                <div className="text-[10px] text-emerald-700 font-medium">
                                  Save {formatNaira(item.savingsAmount)} ({item.savingsPercent}%)
                                </div>
                              </td>

                              {/* Actions: Approve / Assign Artisan / Procure */}
                              <td className="py-3 px-4 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    onClick={() => toggleApproveItem(item.id)}
                                    title={isApproved ? 'Unapprove rate' : 'Approve recommended rate for artisan contract'}
                                    className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                      isApproved
                                        ? 'bg-emerald-600 text-white border-emerald-700'
                                        : 'bg-stone-50 hover:bg-stone-200 text-stone-600 border-stone-300'
                                    }`}
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  </button>

                                  {item.boqMaterialRate > 0 && onNavigateToTab && (
                                    <button
                                      onClick={() => onNavigateToTab('MARKETPLACE')}
                                      title="Order material via Marketplace"
                                      className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg border border-emerald-300 transition-colors cursor-pointer"
                                    >
                                      <ShoppingBag className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
