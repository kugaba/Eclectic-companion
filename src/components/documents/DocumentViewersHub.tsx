import React, { useState, useRef } from 'react';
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
  Info,
  Edit2,
  Trash2,
  FileCode,
  Paperclip,
  Check,
  ExternalLink,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { DocumentViewerAsset, DocumentViewerType } from '../../types';
import { INITIAL_DOCUMENT_ASSETS } from '../../data/mockDatabase';
import { triggerHaptic } from '../../utils/haptics';

interface DocumentViewersHubProps {
  documents?: DocumentViewerAsset[];
  onAddDocument?: (doc: DocumentViewerAsset) => void;
  onUpdateDocument?: (doc: DocumentViewerAsset) => void;
  onDeleteDocument?: (docId: string) => void;
  onExtractPowFromDoc?: (doc: DocumentViewerAsset) => void;
}

export const DocumentViewersHub: React.FC<DocumentViewersHubProps> = ({
  documents = [],
  onAddDocument,
  onUpdateDocument,
  onDeleteDocument,
  onExtractPowFromDoc,
}) => {
  const docList = documents && documents.length > 0 ? documents : INITIAL_DOCUMENT_ASSETS;

  const [selectedDocId, setSelectedDocId] = useState<string>(docList[0]?.id || '');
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
  const [excelSearchQuery, setExcelSearchQuery] = useState('');

  // PDF Page Viewer state
  const [pdfCurrentPage, setPdfCurrentPage] = useState(1);
  const pdfTotalPages = 38;

  // New Document / Edit Document Modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadType, setUploadType] = useState<DocumentViewerType>('PDF');
  const [uploadCategory, setUploadCategory] = useState<DocumentViewerAsset['category']>('ARCHITECTURAL');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadVersion, setUploadVersion] = useState('Rev 1.0');
  const [uploadedByName, setUploadedByName] = useState('Resident Site Engineer (COREN)');
  const [selectedFilePayload, setSelectedFilePayload] = useState<{
    name: string;
    sizeMb: number;
    dataUrl?: string;
    textContent?: string;
    fileType: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedDoc: DocumentViewerAsset | null =
    docList.find((d) => d.id === selectedDocId) || docList[0] || null;

  const toggleCadLayer = (layer: string) => {
    setActiveCadLayer((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const handleOpenAdd = () => {
    setEditingDocId(null);
    setUploadTitle('');
    setUploadType('PDF');
    setUploadCategory('ARCHITECTURAL');
    setUploadDescription('');
    setUploadVersion('Rev 1.0');
    setSelectedFilePayload(null);
    setShowUploadModal(true);
  };

  const handleOpenEdit = (doc: DocumentViewerAsset) => {
    setEditingDocId(doc.id);
    setUploadTitle(doc.title);
    setUploadType(doc.fileType);
    setUploadCategory(doc.category);
    setUploadDescription(doc.description || '');
    setUploadVersion(doc.version || 'Rev 1.0');
    setUploadedByName(doc.uploadedBy || 'Resident Site Engineer');
    setSelectedFilePayload(
      doc.filePayload
        ? {
            name: doc.filePayload.fileName,
            sizeMb: doc.fileSizeMb,
            dataUrl: doc.filePayload.dataUrl,
            textContent: doc.filePayload.textContent,
            fileType: doc.filePayload.mimeType || doc.fileType,
          }
        : null
    );
    setShowUploadModal(true);
  };

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeMb = Number((file.size / (1024 * 1024)).toFixed(2));
      const ext = file.name.split('.').pop()?.toLowerCase();
      
      let inferredType: DocumentViewerType = 'PDF';
      if (ext === 'dwg' || ext === 'dxf') inferredType = 'DWG';
      else if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') inferredType = 'EXCEL';
      else if (ext === 'mpp') inferredType = 'MS_PROJECT';
      else if (ext === 'pdf') inferredType = 'PDF';
      
      setUploadType(inferredType);
      if (!uploadTitle) {
        setUploadTitle(file.name.toUpperCase());
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setSelectedFilePayload({
          name: file.name,
          sizeMb,
          dataUrl: result,
          fileType: file.type || ext || 'application/octet-stream',
        });
      };

      if (file.type.includes('text') || ext === 'csv') {
        const textReader = new FileReader();
        textReader.onload = (event) => {
          setSelectedFilePayload((prev) => ({
            name: file.name,
            sizeMb,
            dataUrl: prev?.dataUrl,
            textContent: event.target?.result as string,
            fileType: file.type || ext || 'text/plain',
          }));
        };
        textReader.readAsText(file);
      }

      reader.readAsDataURL(file);
      triggerHaptic(20);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim()) return;

    if (editingDocId) {
      // Update existing document
      const updatedDoc: DocumentViewerAsset = {
        ...selectedDoc!,
        id: editingDocId,
        title: uploadTitle.trim().toUpperCase(),
        fileType: uploadType,
        fileSizeMb: selectedFilePayload?.sizeMb || selectedDoc?.fileSizeMb || 2.5,
        version: uploadVersion.trim(),
        category: uploadCategory,
        uploadedBy: uploadedByName.trim(),
        description: uploadDescription || 'User-updated engineering drawing asset.',
        filePayload: selectedFilePayload
          ? {
              fileName: selectedFilePayload.name,
              mimeType: selectedFilePayload.fileType,
              dataUrl: selectedFilePayload.dataUrl,
              textContent: selectedFilePayload.textContent,
            }
          : selectedDoc?.filePayload,
      };

      if (onUpdateDocument) {
        onUpdateDocument(updatedDoc);
      }
    } else {
      // Create new document
      const newDoc: DocumentViewerAsset = {
        id: `doc-${Date.now()}`,
        projectId: 'prj-current',
        title: uploadTitle.trim().toUpperCase(),
        fileType: uploadType,
        fileSizeMb: selectedFilePayload?.sizeMb || 3.2,
        uploadedAt: new Date().toISOString().split('T')[0],
        uploadedBy: uploadedByName.trim(),
        version: uploadVersion.trim(),
        category: uploadCategory,
        fileUrl: '#',
        filePayload: selectedFilePayload
          ? {
              fileName: selectedFilePayload.name,
              mimeType: selectedFilePayload.fileType,
              dataUrl: selectedFilePayload.dataUrl,
              textContent: selectedFilePayload.textContent,
            }
          : undefined,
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
    }

    setShowUploadModal(false);
    setUploadTitle('');
    setUploadDescription('');
    setSelectedFilePayload(null);
    triggerHaptic(30);
  };

  const handleDownloadSelected = () => {
    if (!selectedDoc) return;
    triggerHaptic(20);

    if (selectedDoc.filePayload?.dataUrl) {
      const link = document.createElement('a');
      link.href = selectedDoc.filePayload.dataUrl;
      link.download = selectedDoc.filePayload.fileName || `${selectedDoc.title}.${selectedDoc.fileType.toLowerCase()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      alert(`Downloading ${selectedDoc.title} from project cloud repository...`);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-white p-6 border border-stone-300 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-600 uppercase tracking-wider">
              <FileSpreadsheet className="w-4 h-4 text-stone-900" />
              <span>Multi-Format Engineering Viewers & CAD Engine</span>
            </div>
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">
              PDF Drawings, Excel BOQ, AutoCAD DWG & MS Project MPP Hub
            </h1>
            <p className="text-xs text-stone-500 font-medium">
              Zero-install inline visualizers for statutory building permits, priced bills of quantities, Autodesk CAD models, and CPM scheduling files.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-900 shadow-2xs"
            >
              <Upload className="w-4 h-4" />
              <span>+ Upload Document</span>
            </button>
            {selectedDoc && (
              <button
                onClick={handleDownloadSelected}
                className="px-3.5 py-2 bg-[#FAF8F5] hover:bg-white text-stone-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-300 shadow-2xs"
              >
                <Download className="w-4 h-4" />
                <span>Export File</span>
              </button>
            )}
          </div>
        </div>

        {/* Document Selector Pills */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-stone-200 overflow-x-auto text-xs pb-1">
          <span className="text-stone-500 font-bold text-[11px] uppercase mr-1 whitespace-nowrap">
            Documents ({docList.length}):
          </span>
          {docList.map((doc) => {
            const isSelected = selectedDoc?.id === doc.id;
            return (
              <button
                key={doc.id}
                onClick={() => {
                  setSelectedDocId(doc.id);
                  triggerHaptic(15);
                }}
                className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                    : 'bg-[#FAF8F5] text-stone-700 hover:bg-white hover:text-stone-950 border-stone-300'
                }`}
              >
                {doc.fileType === 'DWG' && <Layers className="w-3.5 h-3.5" />}
                {doc.fileType === 'EXCEL' && <FileSpreadsheet className="w-3.5 h-3.5" />}
                {doc.fileType === 'PDF' && <FileText className="w-3.5 h-3.5" />}
                {doc.fileType === 'MS_PROJECT' && <Calendar className="w-3.5 h-3.5" />}
                <span className="truncate max-w-[200px]">{doc.title}</span>
                <span className={`text-[9px] px-1 py-0.2 font-mono ${isSelected ? 'bg-stone-800 text-stone-200' : 'bg-stone-200 text-stone-700'}`}>
                  {doc.fileSizeMb}MB
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedDoc ? (
        <div className="space-y-4">
          {/* Document Header & Metadata Bar */}
          <div className="p-4 bg-white border border-stone-300 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-stone-900">{selectedDoc.title}</h2>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-[#FAF8F5] text-stone-800 border border-stone-300">
                  {selectedDoc.version}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-stone-100 text-stone-700 border border-stone-200">
                  {selectedDoc.category}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Uploaded by {selectedDoc.uploadedBy} on {selectedDoc.uploadedAt} • {selectedDoc.fileSizeMb} MB
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Extract Schedule button for PDFs or Schedule documents */}
              {(selectedDoc.fileType === 'PDF' || selectedDoc.fileType === 'MS_PROJECT' || selectedDoc.category === 'CPM_SCHEDULE') && onExtractPowFromDoc && (
                <button
                  onClick={() => onExtractPowFromDoc(selectedDoc)}
                  className="px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-900 shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Extract Program of Works Schedule</span>
                </button>
              )}

              <button
                onClick={() => handleOpenEdit(selectedDoc)}
                className="px-3 py-1.5 bg-[#FAF8F5] hover:bg-white text-stone-800 text-xs font-bold flex items-center gap-1 border border-stone-300 cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Update Document</span>
              </button>
            </div>
          </div>

          {/* VIEWER ENGINE 1: AUTOCAD DWG / CAD VIEWER */}
          {selectedDoc.fileType === 'DWG' && (
            <div className="bg-stone-950 border border-stone-800 p-4 space-y-4 text-white">
              <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-300">
                    Autodesk APS WebGL 2D/3D CAD Render Engine
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => setZoomLevel((z) => Math.max(50, z - 10))}
                    className="p-1.5 bg-stone-900 hover:bg-stone-800 border border-stone-700 cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-stone-300 px-1">{zoomLevel}%</span>
                  <button
                    onClick={() => setZoomLevel((z) => Math.min(200, z + 10))}
                    className="p-1.5 bg-stone-900 hover:bg-stone-800 border border-stone-700 cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* CAD Interactive Canvas Area */}
              <div className="relative h-[480px] bg-[#0c1017] border border-stone-800 overflow-hidden flex items-center justify-center">
                {/* SVG Blueprint Mock Render */}
                <svg
                  viewBox="0 0 800 500"
                  className="w-full h-full"
                  style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'center' }}
                >
                  {/* Grid Lines */}
                  {activeCadLayer['S-GRID'] && (
                    <g stroke="#2d3748" strokeWidth="0.8" strokeDasharray="5,5">
                      {[100, 200, 300, 400, 500, 600, 700].map((x) => (
                        <line key={`gx-${x}`} x1={x} y1="40" x2={x} y2="460" />
                      ))}
                      {[80, 160, 240, 320, 400].map((y) => (
                        <line key={`gy-${y}`} x1="80" y1={y} x2="720" y2={y} />
                      ))}
                    </g>
                  )}

                  {/* Columns */}
                  {activeCadLayer['S-COLS'] && (
                    <g fill="#4ade80" stroke="#22c55e" strokeWidth="1.5">
                      {[100, 300, 500, 700].map((x) =>
                        [80, 240, 400].map((y) => (
                          <rect key={`col-${x}-${y}`} x={x - 10} y={y - 10} width="20" height="20" />
                        ))
                      )}
                    </g>
                  )}

                  {/* Exterior Walls */}
                  {activeCadLayer['A-WALL-EXTR'] && (
                    <polygon
                      points="100,80 700,80 700,400 100,400"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="3.5"
                    />
                  )}

                  {/* Interior Walls */}
                  {activeCadLayer['A-WALL-INTR'] && (
                    <g stroke="#cbd5e1" strokeWidth="2.5">
                      <line x1="300" y1="80" x2="300" y2="400" />
                      <line x1="500" y1="80" x2="500" y2="240" />
                      <line x1="100" y1="240" x2="500" y2="240" />
                    </g>
                  )}

                  {/* Coordinates & Text */}
                  <text x="110" y="70" fill="#94a3b8" fontSize="12" fontFamily="monospace">
                    AXIS A1 (0.00, 0.00)
                  </text>
                  <text x="630" y="70" fill="#94a3b8" fontSize="12" fontFamily="monospace">
                    AXIS D1 (18.00m)
                  </text>
                  <text x="350" y="160" fill="#38bdf8" fontSize="14" fontWeight="bold">
                    PRIMARY PRODUCTION ATRIUM
                  </text>
                  <text x="150" y="320" fill="#e2e8f0" fontSize="13">
                    HVAC & SERVICE SHAFT
                  </text>
                </svg>

                {/* Layer Control Floating Panel */}
                <div className="absolute top-4 left-4 p-3 bg-stone-900/90 backdrop-blur-md border border-stone-700 text-xs space-y-2 max-w-[180px]">
                  <div className="font-bold text-stone-300 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-amber-400" />
                    CAD Layer Toggles
                  </div>
                  <div className="space-y-1">
                    {Object.keys(activeCadLayer).map((layer) => (
                      <label key={layer} className="flex items-center gap-2 text-[11px] text-stone-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeCadLayer[layer]}
                          onChange={() => toggleCadLayer(layer)}
                          className="accent-amber-400"
                        />
                        <span>{layer}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEWER ENGINE 2: EXCEL BOQ VIEWER */}
          {selectedDoc.fileType === 'EXCEL' && (
            <div className="bg-white border border-stone-300 p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-stone-800" />
                  <span className="text-xs font-bold text-stone-900">
                    Bill of Quantities (BOQ) Interactive Pricing Spreadsheet
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-stone-400" />
                  <input
                    type="text"
                    placeholder="Search item, trade, rate..."
                    value={excelSearchQuery}
                    onChange={(e) => setExcelSearchQuery(e.target.value)}
                    className="text-xs border border-stone-300 px-2 py-1 bg-[#FAF8F5] focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Excel Table */}
              <div className="overflow-x-auto border border-stone-300">
                <table className="w-full text-left text-xs border-collapse font-sans">
                  <thead>
                    <tr className="bg-stone-900 text-white font-bold border-b border-stone-800 text-[11px]">
                      <th className="p-2.5 border-r border-stone-800">ITEM</th>
                      <th className="p-2.5 border-r border-stone-800">DESCRIPTION</th>
                      <th className="p-2.5 border-r border-stone-800">QTY</th>
                      <th className="p-2.5 border-r border-stone-800">UNIT</th>
                      <th className="p-2.5 border-r border-stone-800">UNIT RATE (₦)</th>
                      <th className="p-2.5">TOTAL AMOUNT (₦)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    <tr className="hover:bg-stone-50">
                      <td className="p-2.5 font-mono font-bold text-stone-800 border-r border-stone-200">1.01</td>
                      <td className="p-2.5 text-stone-900 border-r border-stone-200">
                        Excavate trench in firm soil for strip/pad foundation not exceeding 2.0m depth.
                      </td>
                      <td className="p-2.5 font-mono border-r border-stone-200">450.00</td>
                      <td className="p-2.5 border-r border-stone-200">m³</td>
                      <td className="p-2.5 font-mono border-r border-stone-200">₦4,500</td>
                      <td className="p-2.5 font-mono font-bold text-stone-900">₦2,025,000</td>
                    </tr>
                    <tr className="hover:bg-stone-50">
                      <td className="p-2.5 font-mono font-bold text-stone-800 border-r border-stone-200">1.02</td>
                      <td className="p-2.5 text-stone-900 border-r border-stone-200">
                        Reinforced in-situ vibrated concrete (1:2:4 - Grade 25) in raft foundation beams and slab.
                      </td>
                      <td className="p-2.5 font-mono border-r border-stone-200">220.00</td>
                      <td className="p-2.5 border-r border-stone-200">m³</td>
                      <td className="p-2.5 font-mono border-r border-stone-200">₦145,000</td>
                      <td className="p-2.5 font-mono font-bold text-stone-900">₦31,900,000</td>
                    </tr>
                    <tr className="hover:bg-stone-50">
                      <td className="p-2.5 font-mono font-bold text-stone-800 border-r border-stone-200">1.03</td>
                      <td className="p-2.5 text-stone-900 border-r border-stone-200">
                        High yield deformed steel rebar (Y12 & Y16mm) cut, bent, and fixed in foundation cages.
                      </td>
                      <td className="p-2.5 font-mono border-r border-stone-200">18.50</td>
                      <td className="p-2.5 border-r border-stone-200">Tons</td>
                      <td className="p-2.5 font-mono border-r border-stone-200">₦1,420,000</td>
                      <td className="p-2.5 font-mono font-bold text-stone-900">₦26,270,000</td>
                    </tr>
                    <tr className="hover:bg-stone-50">
                      <td className="p-2.5 font-mono font-bold text-stone-800 border-r border-stone-200">1.04</td>
                      <td className="p-2.5 text-stone-900 border-r border-stone-200">
                        225mm thick solid sandcrete blockwork in cement-sand mortar (1:4) filled solid with concrete.
                      </td>
                      <td className="p-2.5 font-mono border-r border-stone-200">850.00</td>
                      <td className="p-2.5 border-r border-stone-200">m²</td>
                      <td className="p-2.5 font-mono border-r border-stone-200">₦12,500</td>
                      <td className="p-2.5 font-mono font-bold text-stone-900">₦10,625,000</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEWER ENGINE 3: PDF / PERMIT VIEWER */}
          {selectedDoc.fileType === 'PDF' && (
            <div className="bg-white border border-stone-300 p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-stone-800" />
                  <span className="text-xs font-bold text-stone-900">
                    PDF Document & Statutory Stamp Inspector
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => setPdfCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={pdfCurrentPage <= 1}
                    className="p-1 bg-[#FAF8F5] border border-stone-300 disabled:opacity-50 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-stone-800 font-semibold">
                    Page {pdfCurrentPage} of {pdfTotalPages}
                  </span>
                  <button
                    onClick={() => setPdfCurrentPage((p) => Math.min(pdfTotalPages, p + 1))}
                    disabled={pdfCurrentPage >= pdfTotalPages}
                    className="p-1 bg-[#FAF8F5] border border-stone-300 disabled:opacity-50 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* PDF Document Render Container */}
              {selectedDoc.filePayload?.dataUrl ? (
                <div className="space-y-3">
                  <div className="h-[480px] w-full border border-stone-300 bg-stone-50 overflow-hidden relative">
                    <object
                      data={selectedDoc.filePayload.dataUrl}
                      type="application/pdf"
                      className="w-full h-full"
                    >
                      <div className="h-full flex flex-col items-center justify-center p-6 text-center bg-[#FAF8F5] space-y-3">
                        <FileText className="w-12 h-12 text-stone-500" />
                        <div className="text-xs font-bold text-stone-900">{selectedDoc.title}</div>
                        <p className="text-[11px] text-stone-500 max-w-sm">
                          Your browser sandboxing prevents inline PDF embedding. You can download or extract schedule data directly.
                        </p>
                        <div className="flex items-center gap-2 pt-2">
                          <button
                            onClick={handleDownloadSelected}
                            className="px-3.5 py-1.5 bg-stone-900 text-white text-xs font-bold flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download PDF</span>
                          </button>
                        </div>
                      </div>
                    </object>
                  </div>

                  <div className="flex items-center justify-between bg-[#FAF8F5] p-3 border border-stone-200 text-xs">
                    <div className="flex items-center gap-2 text-stone-700 font-medium">
                      <FileText className="w-4 h-4 text-stone-900" />
                      <span>{selectedDoc.filePayload.fileName || selectedDoc.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleDownloadSelected}
                        className="px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-800 font-bold border border-stone-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                      {onExtractPowFromDoc && (
                        <button
                          onClick={() => onExtractPowFromDoc(selectedDoc)}
                          className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-bold border border-stone-900 flex items-center gap-1 cursor-pointer shadow-2xs"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>Extract Schedule with AI</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-[480px] bg-[#FAF8F5] border border-stone-300 p-8 flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="w-16 h-16 bg-white border border-stone-300 text-stone-800 flex items-center justify-center shadow-2xs">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className="space-y-1 max-w-md">
                    <h4 className="text-sm font-bold text-stone-900">{selectedDoc.title}</h4>
                    <p className="text-xs text-stone-600 leading-relaxed font-sans">
                      {selectedDoc.description || 'Statutory engineering document and structural computation sheets.'}
                    </p>
                    <div className="text-[11px] text-stone-500 font-mono pt-2">
                      Permit Ref: LASBCA/2026/0882 • Vetted by COREN Registered Structural Engineer
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={handleDownloadSelected}
                      className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-2 border border-stone-900"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF Asset</span>
                    </button>
                    {onExtractPowFromDoc && (
                      <button
                        onClick={() => onExtractPowFromDoc(selectedDoc)}
                        className="px-4 py-2 bg-white hover:bg-stone-100 text-stone-900 text-xs font-bold flex items-center gap-2 border border-stone-300"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>Extract Schedule with AI</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEWER ENGINE 4: MS PROJECT MPP VIEWER */}
          {selectedDoc.fileType === 'MS_PROJECT' && (
            <div className="bg-white border border-stone-300 p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-stone-800" />
                  <span className="text-xs font-bold text-stone-900">
                    Microsoft Project (.MPP) Native Gantt Schedule View
                  </span>
                </div>
                {onExtractPowFromDoc && (
                  <button
                    onClick={() => onExtractPowFromDoc(selectedDoc)}
                    className="px-3 py-1 bg-stone-900 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Sync to Project CPM Engine</span>
                  </button>
                )}
              </div>

              <div className="p-6 bg-[#FAF8F5] border border-stone-300 text-center space-y-3">
                <Calendar className="w-10 h-10 text-stone-600 mx-auto" />
                <h4 className="text-sm font-bold text-stone-900">{selectedDoc.title}</h4>
                <p className="text-xs text-stone-600 max-w-md mx-auto">
                  56-stage Gantt schedule with critical path early/late start constraints and resource leveling.
                </p>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* MODAL: Upload or Update Document */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-lg bg-white border border-stone-300 p-6 shadow-xl max-h-[92vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-stone-900 text-white flex items-center justify-center font-bold text-xs">
                  <Upload className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-stone-900">
                  {editingDocId ? 'Update Existing Project Document' : 'Upload Engineering Document / Drawing'}
                </h3>
              </div>

              <button
                onClick={() => setShowUploadModal(false)}
                className="w-7 h-7 bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center border border-stone-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3 text-xs">
              {/* File Input Selection */}
              <div className="space-y-1.5">
                <label className="font-bold text-stone-700">Select File from Device (PDF, DWG, XLSX, CSV, MPP) *</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelection}
                  accept=".pdf,.dwg,.dxf,.xlsx,.xls,.csv,.mpp,.doc,.docx"
                  className="w-full p-2 border border-stone-300 bg-[#FAF8F5] text-xs file:mr-3 file:py-1 file:px-3 file:border file:border-stone-300 file:text-xs file:font-bold file:bg-white file:text-stone-800"
                />
                {selectedFilePayload && (
                  <div className="p-2.5 bg-stone-50 border border-stone-300 text-[11px] flex items-center justify-between font-mono">
                    <span className="truncate">{selectedFilePayload.name}</span>
                    <span className="font-bold text-stone-900">{selectedFilePayload.sizeMb} MB</span>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Document Title / Reference Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ARCH-GA-FL01-REV-D.DWG"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full p-2 border border-stone-300 bg-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">File Type Engine</label>
                  <select
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value as DocumentViewerType)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  >
                    <option value="PDF">PDF Drawing / Permit</option>
                    <option value="DWG">AutoCAD DWG / DXF</option>
                    <option value="EXCEL">Excel BOQ / Spreadsheet</option>
                    <option value="MS_PROJECT">MS Project CPM (.MPP)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Category</label>
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as any)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  >
                    <option value="ARCHITECTURAL">Architectural</option>
                    <option value="STRUCTURAL">Structural</option>
                    <option value="BOQ_FINANCE">BOQ & Finance</option>
                    <option value="CPM_SCHEDULE">CPM Schedule</option>
                    <option value="STATUTORY_PERMITS">Statutory Permits</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Revision Version</label>
                  <input
                    type="text"
                    value={uploadVersion}
                    onChange={(e) => setUploadVersion(e.target.value)}
                    className="w-full p-2 border border-stone-300 bg-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Author / Vetting Engineer</label>
                  <input
                    type="text"
                    value={uploadedByName}
                    onChange={(e) => setUploadedByName(e.target.value)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Description & Engineering Scope</label>
                <textarea
                  rows={3}
                  placeholder="Notes on approvals, drawing scale, or contractor specifications..."
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  className="w-full p-2 border border-stone-300 bg-white font-sans"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold"
                >
                  {editingDocId ? 'Save Revisions' : 'Upload & Register Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
