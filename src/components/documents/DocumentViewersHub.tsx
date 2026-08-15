import React, { useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Layers,
  Calendar,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Eye,
  CheckCircle2,
  FolderOpen,
  Search,
  Compass,
  Sliders,
  Upload,
  Plus,
  X,
  FileCheck,
  ShieldCheck,
  Building,
  RotateCcw,
  Sparkles,
  Info
} from 'lucide-react';
import { DocumentViewerAsset, DocumentViewerType } from '../../types';
import { INITIAL_DOCUMENT_ASSETS } from '../../data/mockDatabase';

interface DocumentViewersHubProps {
  documents?: DocumentViewerAsset[];
  onAddDocument?: (doc: DocumentViewerAsset) => void;
}

export const DocumentViewersHub: React.FC<DocumentViewersHubProps> = ({
  documents = [],
  onAddDocument,
}) => {
  const docList = documents && documents.length > 0 ? documents : INITIAL_DOCUMENT_ASSETS;
  
  const [selectedDocId, setSelectedDocId] = useState<string>(
    docList[0]?.id || ''
  );
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [activeCadLayer, setActiveCadLayer] = useState<{ [key: string]: boolean }>({
    'S-GRID': true,
    'S-COLS': true,
    'A-WALL-EXTR': true,
    'A-WALL-INTR': true,
    'P-SANR': true,
    'E-LITE': false,
  });

  // Excel sheet switcher state
  const [activeExcelTab, setActiveExcelTab] = useState<'SUBSTRUCTURE' | 'CONCRETE_FRAME' | 'MASONRY' | 'MEP'>('SUBSTRUCTURE');

  // MS Project filter
  const [mppFilterCriticalOnly, setMppFilterCriticalOnly] = useState(false);

  // PDF Page Viewer state
  const [pdfCurrentPage, setPdfCurrentPage] = useState(1);
  const pdfTotalPages = 38;

  // New Document Upload Modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadType, setUploadType] = useState<DocumentViewerType>('DWG');
  const [uploadCategory, setUploadCategory] = useState<DocumentViewerAsset['category']>('ARCHITECTURAL');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadedByName, setUploadedByName] = useState('Resident Site Engineer (COREN)');

  const selectedDoc: DocumentViewerAsset | null =
    docList.find((d) => d.id === selectedDocId) || docList[0] || null;

  const toggleCadLayer = (layer: string) => {
    setActiveCadLayer((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim()) return;

    const newDoc: DocumentViewerAsset = {
      id: `doc-${Date.now()}`,
      projectId: 'prj-current',
      title: uploadTitle.trim().toUpperCase(),
      fileType: uploadType,
      fileSizeMb: Number((Math.random() * 8 + 2).toFixed(1)),
      uploadedAt: new Date().toISOString().split('T')[0],
      uploadedBy: uploadedByName,
      version: 'Rev 1.0 (Uploaded)',
      category: uploadCategory,
      fileUrl: '#',
      description: uploadDescription || 'User-uploaded construction project asset.',
      meta: {
        engine: uploadType === 'DWG' ? 'Autodesk APS Engine' : 'Eclectic Viewer Engine',
        status: 'VERIFIED',
      },
    };

    if (onAddDocument) {
      onAddDocument(newDoc);
    }
    setSelectedDocId(newDoc.id);
    setShowUploadModal(false);
    setUploadTitle('');
    setUploadDescription('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 p-6 sm:p-8 rounded-3xl border border-indigo-900/40 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-indigo-300 font-bold uppercase tracking-wider">
              <FileSpreadsheet className="w-4 h-4 text-amber-400" />
              <span>Multi-Format Engineering Viewers</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              PDF Drawings, Excel BOQ, AutoCAD DWG & MS Project MPP
            </h1>
            <p className="text-xs text-indigo-200/80 leading-relaxed font-normal">
              Zero-install inline visualizers for statutory building permits, priced bills of quantities, Autodesk CAD models, and CPM scheduling files.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setShowUploadModal(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Document</span>
            </button>
            {selectedDoc && (
              <button
                onClick={() => alert(`Downloading ${selectedDoc.title}...`)}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
            )}
          </div>
        </div>

        {/* Document Selector Pills */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-indigo-800/40 overflow-x-auto text-xs pb-1">
          <span className="text-indigo-400 font-semibold text-[11px] uppercase mr-1 whitespace-nowrap">
            Available Documents:
          </span>
          {docList.map((doc) => {
            const isSelected = selectedDoc?.id === doc.id;
            return (
              <button
                key={doc.id}
                onClick={() => setSelectedDocId(doc.id)}
                className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-xs'
                    : 'bg-indigo-950/60 text-indigo-200 border border-indigo-800/60 hover:bg-indigo-900/60'
                }`}
              >
                <span
                  className={`font-mono text-[10px] uppercase px-1.5 py-0.5 rounded font-bold ${
                    isSelected ? 'bg-slate-950 text-white' : 'bg-black/40 text-indigo-300'
                  }`}
                >
                  {doc.fileType}
                </span>
                <span className="truncate max-w-xs">{doc.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Document Viewer Stage */}
      {selectedDoc ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left/Main: Viewer Canvas */}
          <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200 uppercase">
                  {selectedDoc.fileType} Engine
                </span>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 truncate max-w-sm sm:max-w-md">
                    {selectedDoc.title}
                  </h3>
                  <div className="text-[11px] text-slate-400 font-medium">
                    {selectedDoc.category} • {selectedDoc.version}
                  </div>
                </div>
              </div>

              {/* Viewer Control Bar */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setZoomLevel((z) => Math.max(50, z - 10))}
                  title="Zoom Out"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-mono font-bold text-slate-700 w-12 text-center">
                  {zoomLevel}%
                </span>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(200, z + 10))}
                  title="Zoom In"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoomLevel(100)}
                  title="Reset Zoom"
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer text-[10px] font-bold"
                >
                  100%
                </button>
              </div>
            </div>

            {/* VIEW TYPE 1: DWG CAD Viewer Canvas */}
            {selectedDoc.fileType === 'DWG' && (
              <div className="space-y-3">
                <div className="relative w-full h-[400px] sm:h-[460px] bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center p-4 border border-slate-800 shadow-inner">
                  <svg
                    className="w-full h-full transition-transform duration-200 select-none"
                    style={{ transform: `scale(${zoomLevel / 100})` }}
                    viewBox="0 0 640 380"
                  >
                    {/* CAD Grid */}
                    {activeCadLayer['S-GRID'] && (
                      <g className="stroke-slate-800 stroke-1">
                        <line x1="60" y1="50" x2="580" y2="50" strokeDasharray="4,4" />
                        <line x1="60" y1="180" x2="580" y2="180" strokeDasharray="4,4" />
                        <line x1="60" y1="310" x2="580" y2="310" strokeDasharray="4,4" />
                        <line x1="120" y1="30" x2="120" y2="340" strokeDasharray="4,4" />
                        <line x1="320" y1="30" x2="320" y2="340" strokeDasharray="4,4" />
                        <line x1="520" y1="30" x2="520" y2="340" strokeDasharray="4,4" />

                        <circle cx="120" cy="30" r="10" className="fill-indigo-950 stroke-amber-400 stroke-1" />
                        <text x="120" y="34" textAnchor="middle" className="fill-amber-400 font-mono text-[9px] font-bold">1</text>

                        <circle cx="320" cy="30" r="10" className="fill-indigo-950 stroke-amber-400 stroke-1" />
                        <text x="320" y="34" textAnchor="middle" className="fill-amber-400 font-mono text-[9px] font-bold">2</text>

                        <circle cx="520" cy="30" r="10" className="fill-indigo-950 stroke-amber-400 stroke-1" />
                        <text x="520" y="34" textAnchor="middle" className="fill-amber-400 font-mono text-[9px] font-bold">3</text>
                      </g>
                    )}

                    {/* Outer Slab Foundation Outline */}
                    <rect
                      x="90"
                      y="40"
                      width="460"
                      height="280"
                      rx="4"
                      className="fill-indigo-950/30 stroke-slate-700 stroke-1"
                    />

                    {/* Structural Columns */}
                    {activeCadLayer['S-COLS'] && (
                      <g>
                        {[
                          [110, 50], [310, 50], [510, 50],
                          [110, 170], [310, 170], [510, 170],
                          [110, 290], [310, 290], [510, 290],
                        ].map(([cx, cy], i) => (
                          <g key={i}>
                            <rect
                              x={cx}
                              y={cy}
                              width="22"
                              height="22"
                              className="fill-amber-400 stroke-white stroke-1 shadow-sm"
                            />
                            <line x1={cx} y1={cy} x2={cx + 22} y2={cy + 22} className="stroke-slate-900 stroke-1" />
                            <line x1={cx + 22} y1={cy} x2={cx} y2={cy + 22} className="stroke-slate-900 stroke-1" />
                            <text
                              x={cx + 11}
                              y={cy + 32}
                              textAnchor="middle"
                              className="fill-amber-300 font-mono text-[8px] font-bold"
                            >
                              C{i + 1} (450x450)
                            </text>
                          </g>
                        ))}
                      </g>
                    )}

                    {/* External Blockwall Masonry */}
                    {activeCadLayer['A-WALL-EXTR'] && (
                      <g className="stroke-emerald-400 stroke-2 fill-none">
                        <line x1="132" y1="61" x2="310" y2="61" />
                        <line x1="332" y1="61" x2="510" y2="61" />
                        <line x1="132" y1="301" x2="310" y2="301" />
                        <line x1="332" y1="301" x2="510" y2="301" />
                        <line x1="121" y1="72" x2="121" y2="170" />
                        <line x1="121" y1="192" x2="121" y2="290" />
                        <line x1="521" y1="72" x2="521" y2="170" />
                        <line x1="521" y1="192" x2="521" y2="290" />
                      </g>
                    )}

                    {/* Internal Partition Walls */}
                    {activeCadLayer['A-WALL-INTR'] && (
                      <g className="stroke-sky-400 stroke-1.5 stroke-dasharray[2,2]">
                        <line x1="132" y1="181" x2="310" y2="181" />
                        <line x1="321" y1="72" x2="321" y2="170" />
                        <line x1="321" y1="192" x2="321" y2="290" />
                        <text x="210" y="125" className="fill-slate-400 font-mono text-[9px]">LIVING / FOYER (45m²)</text>
                        <text x="410" y="125" className="fill-slate-400 font-mono text-[9px]">CONFERENCE ROOM (38m²)</text>
                        <text x="210" y="245" className="fill-slate-400 font-mono text-[9px]">EXECUTIVE SUITE (40m²)</text>
                        <text x="410" y="245" className="fill-slate-400 font-mono text-[9px]">UTILITIES & HVAC (24m²)</text>
                      </g>
                    )}

                    {/* Plumbing & Sanitary Services */}
                    {activeCadLayer['P-SANR'] && (
                      <g className="stroke-purple-400 stroke-1">
                        <circle cx="480" cy="270" r="12" className="fill-purple-950/60 stroke-purple-400 stroke-1" />
                        <text x="480" y="273" textAnchor="middle" className="fill-purple-300 font-mono text-[7px] font-bold">110mm SVP</text>
                        <line x1="480" y1="282" x2="480" y2="340" className="stroke-purple-400 stroke-1" />
                      </g>
                    )}

                    {/* Electrical Lighting */}
                    {activeCadLayer['E-LITE'] && (
                      <g className="stroke-amber-300 stroke-1">
                        <circle cx="220" cy="120" r="6" className="fill-amber-400/20" />
                        <circle cx="420" cy="120" r="6" className="fill-amber-400/20" />
                        <circle cx="220" cy="240" r="6" className="fill-amber-400/20" />
                        <circle cx="420" cy="240" r="6" className="fill-amber-400/20" />
                        <line x1="220" y1="120" x2="420" y2="120" strokeDasharray="2,2" />
                      </g>
                    )}
                  </svg>

                  <div className="absolute bottom-3 left-3 bg-slate-950/90 text-white p-2.5 rounded-xl border border-slate-800 text-[10px] space-y-0.5 shadow-md">
                    <div className="font-bold text-amber-400 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Autodesk APS Engine: Active</span>
                    </div>
                    <div className="text-slate-400">Scale: 1:100 • Projection: Ground Floor GA Plan</div>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW TYPE 2: Excel BOQ Spreadsheet Viewer */}
            {selectedDoc.fileType === 'EXCEL' && (
              <div className="space-y-3">
                {/* Excel Sheet Tabs */}
                <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 text-xs overflow-x-auto">
                  <span className="text-[11px] font-bold text-slate-400 uppercase mr-1">Worksheets:</span>
                  {[
                    { id: 'SUBSTRUCTURE', label: '1. Substructure Bill' },
                    { id: 'CONCRETE_FRAME', label: '2. Reinforced Concrete' },
                    { id: 'MASONRY', label: '3. Blockwork & Masonry' },
                    { id: 'MEP', label: '4. MEP Services' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveExcelTab(tab.id as any)}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        activeExcelTab === tab.id
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Item</th>
                        <th className="py-2.5 px-4">Bill Description</th>
                        <th className="py-2.5 px-2 font-mono">Qty</th>
                        <th className="py-2.5 px-2">Unit</th>
                        <th className="py-2.5 px-3 font-mono">Rate (₦)</th>
                        <th className="py-2.5 px-4 text-right font-mono">Amount (₦)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-sans">
                      {activeExcelTab === 'SUBSTRUCTURE' && (
                        <>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">1.01</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">Site clearance, topsoil stripping (150mm deep)</td>
                            <td className="py-2.5 px-2 font-mono">3,888</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">m²</td>
                            <td className="py-2.5 px-3 font-mono">1,200</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦4,665,600</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">1.02</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">Excavate foundation trench to firm laterite stratum</td>
                            <td className="py-2.5 px-2 font-mono">1,450</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">m³</td>
                            <td className="py-2.5 px-3 font-mono">4,500</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦6,525,000</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">1.03</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">Reinforced Concrete Grade C30 in 600mm thick Raft Slab</td>
                            <td className="py-2.5 px-2 font-mono">680</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">m³</td>
                            <td className="py-2.5 px-3 font-mono">145,000</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦98,600,000</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">1.04</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">High yield deformed rebar Y16/Y20 bent to schedule</td>
                            <td className="py-2.5 px-2 font-mono">42</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">Tonnes</td>
                            <td className="py-2.5 px-3 font-mono">1,780,000</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦74,760,000</td>
                          </tr>
                        </>
                      )}

                      {activeExcelTab === 'CONCRETE_FRAME' && (
                        <>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">2.01</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">Reinforced Concrete Grade C35 in columns and shear walls</td>
                            <td className="py-2.5 px-2 font-mono">240</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">m³</td>
                            <td className="py-2.5 px-3 font-mono">160,000</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦38,400,000</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">2.02</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">Marine plywood formwork with steel telescopic props</td>
                            <td className="py-2.5 px-2 font-mono">1,820</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">m²</td>
                            <td className="py-2.5 px-3 font-mono">9,500</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦17,290,000</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">2.03</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">Suspended First Floor solid slab concrete Grade C30</td>
                            <td className="py-2.5 px-2 font-mono">310</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">m³</td>
                            <td className="py-2.5 px-3 font-mono">148,000</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦45,880,000</td>
                          </tr>
                        </>
                      )}

                      {activeExcelTab === 'MASONRY' && (
                        <>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">3.01</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">225mm (9-inch) vibrated hollow sandcrete blockwork</td>
                            <td className="py-2.5 px-2 font-mono">2,400</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">m²</td>
                            <td className="py-2.5 px-3 font-mono">11,500</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦27,600,000</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">3.02</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">150mm (6-inch) internal partition blockwork</td>
                            <td className="py-2.5 px-2 font-mono">1,100</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">m²</td>
                            <td className="py-2.5 px-3 font-mono">9,200</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦10,120,000</td>
                          </tr>
                        </>
                      )}

                      {activeExcelTab === 'MEP' && (
                        <>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">4.01</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">Electrical conduit embedment and galvanized junction boxes</td>
                            <td className="py-2.5 px-2 font-mono">1</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">Item</td>
                            <td className="py-2.5 px-3 font-mono">18,500,000</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦18,500,000</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">4.02</td>
                            <td className="py-2.5 px-4 font-medium text-slate-900">PPR piping rough-in and soil stack drainage network</td>
                            <td className="py-2.5 px-2 font-mono">1</td>
                            <td className="py-2.5 px-2 font-bold text-slate-500">Item</td>
                            <td className="py-2.5 px-3 font-mono">14,200,000</td>
                            <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">₦14,200,000</td>
                          </tr>
                        </>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VIEW TYPE 3: PDF Document Viewer */}
            {selectedDoc.fileType === 'PDF' && (
              <div className="space-y-3">
                <div className="h-[420px] sm:h-[480px] bg-slate-100 rounded-2xl border border-slate-200 p-6 flex flex-col justify-between overflow-y-auto relative shadow-inner">
                  {/* PDF Document Header Page */}
                  <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xs border border-slate-200 space-y-4 max-w-2xl mx-auto w-full">
                    <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-900 text-white flex items-center justify-center font-bold">
                          <Building className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">
                            LAGOS STATE BUILDING CONTROL AGENCY (LASBCA)
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            Statutory Stage Inspection Certificate & Structural Endorsement
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          OFFICIAL APPROVED
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div>
                        <span className="text-slate-400">Permit Ref:</span>
                        <div className="font-bold text-slate-900 font-mono">LASBCA/IKJ/DEV/2026/0882</div>
                      </div>
                      <div>
                        <span className="text-slate-400">Building Class:</span>
                        <div className="font-bold text-slate-900">Commercial Mixed-Use G+5</div>
                      </div>
                      <div>
                        <span className="text-slate-400">COREN Lead:</span>
                        <div className="font-bold text-slate-900">Engr. Babatunde Adeleke (R.24881)</div>
                      </div>
                      <div>
                        <span className="text-slate-400">Vetting Status:</span>
                        <div className="font-bold text-emerald-700 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" /> Approved For Execution
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs text-slate-700 leading-relaxed font-sans">
                      <p>
                        This is to certify that the structural calculations, soil density geotechnical reports, and architectural general arrangement drawings submitted for the development have been duly vetted in compliance with the Lagos State Urban and Regional Planning and Development Law.
                      </p>
                      <p className="text-slate-500 italic text-[11px]">
                        Mandatory stage inspections are required prior to each slab casting operation.
                      </p>
                    </div>

                    {/* Stamp */}
                    <div className="flex justify-end pt-2">
                      <div className="p-3 border-2 border-emerald-600 rounded-xl text-emerald-700 text-center font-bold text-[11px] rotate-[-3deg] uppercase tracking-wider">
                        <div>★ LASBCA VETTED & SEALED ★</div>
                        <div className="text-[9px] font-mono">DATE: 2026-08-09 • LAGOS, NG</div>
                      </div>
                    </div>
                  </div>

                  {/* PDF Navigation Footer */}
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 text-xs shadow-2xs mt-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPdfCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={pdfCurrentPage <= 1}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-bold cursor-pointer"
                      >
                        Prev
                      </button>
                      <span className="font-mono text-slate-700">
                        Page {pdfCurrentPage} of {pdfTotalPages}
                      </span>
                      <button
                        onClick={() => setPdfCurrentPage((p) => Math.min(pdfTotalPages, p + 1))}
                        disabled={pdfCurrentPage >= pdfTotalPages}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40 font-bold cursor-pointer"
                      >
                        Next
                      </button>
                    </div>

                    <span className="text-[11px] text-slate-400">PDF.js Engine 3.11</span>
                  </div>
                </div>
              </div>
            )}

            {/* VIEW TYPE 4: MS Project Gantt Viewer */}
            {selectedDoc.fileType === 'MS_PROJECT' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Microsoft Project .MPP Engine</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-bold">
                      MPXJ 11.2 Active
                    </span>
                  </div>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mppFilterCriticalOnly}
                      onChange={(e) => setMppFilterCriticalOnly(e.target.checked)}
                      className="rounded text-rose-600"
                    />
                    <span className="text-[11px] font-semibold text-rose-700">Critical Path Only</span>
                  </label>
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-x-auto text-xs p-4 bg-slate-50 space-y-3">
                  {[
                    { id: 1, name: '1. Site Mobilization & LASBCA Setting Out', duration: '14 Days', progress: 100, isCritical: true, status: 'DONE' },
                    { id: 2, name: '2. Raft Excavation & Dewatering Pit Setup', duration: '18 Days', progress: 100, isCritical: true, status: 'DONE' },
                    { id: 3, name: '3. 600mm Reinforced Concrete Raft Slab Casting', duration: '12 Days', progress: 85, isCritical: true, status: 'IN_PROGRESS' },
                    { id: 4, name: '4. Ground Floor Heavy Structural Columns', duration: '20 Days', progress: 30, isCritical: true, status: 'IN_PROGRESS' },
                    { id: 5, name: '5. Substructure Bituminous Waterproofing', duration: '8 Days', progress: 100, isCritical: false, status: 'DONE' },
                    { id: 6, name: '6. First Floor Suspended Slab Beam & Decking', duration: '22 Days', progress: 0, isCritical: true, status: 'PENDING' },
                    { id: 7, name: '7. 9-Inch External Sandcrete Masonry', duration: '28 Days', progress: 0, isCritical: false, status: 'PENDING' },
                  ]
                    .filter((t) => (mppFilterCriticalOnly ? t.isCritical : true))
                    .map((item) => (
                      <div key={item.id} className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{item.name}</span>
                            {item.isCritical && (
                              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-mono">
                                Critical
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[11px] text-slate-500">{item.duration}</span>
                            <span className="font-mono font-bold text-slate-800">{item.progress}%</span>
                          </div>
                        </div>

                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${
                              item.progress === 100
                                ? 'bg-emerald-500'
                                : item.isCritical
                                ? 'bg-rose-500'
                                : 'bg-sky-500'
                            }`}
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Layer Control & Meta */}
          <div className="lg:col-span-4 space-y-4 text-xs">
            {/* Document Metadata Card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <h3 className="font-bold text-sm text-slate-900">Document Specification</h3>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-slate-600">
                <div className="flex justify-between">
                  <span>File Type:</span>
                  <strong className="font-mono text-slate-900">{selectedDoc.fileType}</strong>
                </div>
                <div className="flex justify-between">
                  <span>File Size:</span>
                  <strong className="font-mono text-slate-900">{selectedDoc.fileSizeMb} MB</strong>
                </div>
                <div className="flex justify-between">
                  <span>Version:</span>
                  <strong className="font-mono text-slate-900">{selectedDoc.version}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Uploaded By:</span>
                  <strong className="text-slate-900 truncate max-w-[160px]">{selectedDoc.uploadedBy}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Upload Date:</span>
                  <strong className="font-mono text-slate-900">{selectedDoc.uploadedAt}</strong>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Scope & Summary:</span>
                <p className="text-slate-600 leading-relaxed font-sans">{selectedDoc.description}</p>
              </div>
            </div>

            {/* CAD Layer Switchers for DWG */}
            {selectedDoc.fileType === 'DWG' && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">CAD Layers (Visibility)</h3>
                  <span className="text-[10px] text-indigo-600 font-bold">AutoCAD / DWG</span>
                </div>
                <div className="space-y-1.5">
                  {Object.keys(activeCadLayer).map((layer) => (
                    <label
                      key={layer}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-100"
                    >
                      <span className="font-mono text-[11px] font-semibold text-slate-700">{layer}</span>
                      <input
                        type="checkbox"
                        checked={activeCadLayer[layer]}
                        onChange={() => toggleCadLayer(layer)}
                        className="rounded text-indigo-600 cursor-pointer w-4 h-4"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <FolderOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Documents Uploaded Yet</h3>
            <p className="text-xs text-slate-500">
              Upload your engineering drawings, bill of quantities, statutory permits, or CPM files to inspect them inline.
            </p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            + Upload Construction Document
          </button>
        </div>
      )}

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-base text-slate-900">Upload Project Document</h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Document Title / Reference *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. STRUCT-COL-REBAR-REV2.DWG"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">File Type Engine *</label>
                  <select
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value as DocumentViewerType)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
                  >
                    <option value="DWG">AutoCAD Drawing (.DWG)</option>
                    <option value="EXCEL">Excel Bill of Quantities (.XLSX)</option>
                    <option value="PDF">Statutory Permit / Drawing (.PDF)</option>
                    <option value="MS_PROJECT">MS Project CPM Schedule (.MPP)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category *</label>
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
                  >
                    <option value="ARCHITECTURAL">Architectural</option>
                    <option value="STRUCTURAL">Structural</option>
                    <option value="BOQ_FINANCE">BOQ & Valuation</option>
                    <option value="CPM_SCHEDULE">CPM Schedule</option>
                    <option value="STATUTORY_PERMITS">Statutory Permits</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Uploaded By *</label>
                <input
                  type="text"
                  value={uploadedByName}
                  onChange={(e) => setUploadedByName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Description / Scope Notes</label>
                <textarea
                  rows={3}
                  placeholder="Notes on revisions, approval stamps, or contractor instructions..."
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  Upload & Register Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
