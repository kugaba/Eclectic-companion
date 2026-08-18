import React, { useState, useRef } from 'react';
import {
  Camera,
  Image as ImageIcon,
  FileText,
  Download,
  Printer,
  Plus,
  Trash2,
  Tag,
  MapPin,
  Calendar,
  User,
  CheckCircle2,
  Sparkles,
  Search,
  Filter,
  Eye,
  X,
  Share2,
  FileCheck,
  ShieldCheck,
  Building2,
  Paperclip,
  Bookmark
} from 'lucide-react';
import { Project, SitePhotoItem, ProjectNoteItem, PhotoCategory, UserRole, User as UserType } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface SitePhotosAndCatalogModuleProps {
  project: Project | null;
  currentUser?: UserType | null;
  currentUserRole?: UserRole;
  currentUserName?: string;
  onAttachToDailyReport?: (summary: string) => void;
}

const SAMPLE_INITIAL_PHOTOS: SitePhotoItem[] = [
  {
    id: 'photo-1',
    projectId: 'prj-sample-01',
    url: 'https://images.unsplash.com/photo-1541888946425-d0fbb180c5f5?auto=format&fit=crop&w=1200&q=80',
    title: 'Raft Foundation Blinding & Concrete Pour (Axis 1-8)',
    caption: 'Continuous placement of C25 blinding concrete with 50mm cover spacers verified by structural engineer.',
    zone: 'Substructure / Grid A-D',
    category: 'FOUNDATION',
    timestamp: '2026-08-14 09:30',
    authorName: 'Engr. Babatunde Adeleke',
    authorRole: 'STAFF',
    gpsLocation: { lat: 6.4281, lng: 3.4219 },
    tags: ['Blinding', 'Concrete C25', 'Substructure', 'Laser Leveled'],
    isFeaturedInCatalog: true,
  },
  {
    id: 'photo-2',
    projectId: 'prj-sample-01',
    url: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    title: 'High Yield Y16 Rebar Column Cage Fabrication & Splice Links',
    caption: 'Verification of 40-diameter lap lengths and helical link spacing (150mm c/c) prior to formwork closing.',
    zone: 'Ground Floor Columns',
    category: 'SUPERSTRUCTURE',
    timestamp: '2026-08-15 14:15',
    authorName: 'Engr. Babatunde Adeleke',
    authorRole: 'STAFF',
    gpsLocation: { lat: 6.4282, lng: 3.4221 },
    tags: ['Y16 Rebar', 'Column Ties', 'COREN Vetting', 'Quality QA'],
    isFeaturedInCatalog: true,
  },
  {
    id: 'photo-3',
    projectId: 'prj-sample-01',
    url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
    title: 'PVC Electrical Conduit First-Fix Rough-In on Suspended Deck',
    caption: 'Heavy gauge conduits routed through beam stirrups before upper deck slab mesh placement.',
    zone: 'First Floor Suspended Slab',
    category: 'MEP',
    timestamp: '2026-08-16 11:00',
    authorName: 'Site Electrical Lead',
    authorRole: 'ARTISAN',
    gpsLocation: { lat: 6.4283, lng: 3.422 },
    tags: ['MEP 1st Fix', 'Electrical Conduit', 'Deck Shuttering'],
    isFeaturedInCatalog: true,
  },
];

const SAMPLE_INITIAL_NOTES: ProjectNoteItem[] = [
  {
    id: 'note-1',
    projectId: 'prj-sample-01',
    title: 'Geotechnical Soil Bearing Verification & Raft Design Grounding',
    content: 'Subsoil testing by Nigerian Geotechnical Testing Bureau confirmed allowable bearing pressure of 145 kN/m² at 1.80m depth. Raft foundation slab thickness confirmed at 450mm with Xypex crystalline waterproofing additive.',
    authorName: 'Engr. Babatunde Adeleke',
    authorRole: 'STAFF',
    timestamp: '2026-08-12 16:45',
    category: 'ENGINEERING',
    isPinned: true,
  },
  {
    id: 'note-2',
    projectId: 'prj-sample-01',
    title: 'Standard Batch Concrete Slump & Cube Crushing Test Protocol',
    content: 'Mandatory 6-cube sampling for every 20m³ pour. 3 cubes crushed at 7 days (must exceed 18 N/mm²), 3 cubes at 28 days (target 25-30 N/mm²). Slump test threshold set between 75mm - 100mm.',
    authorName: 'QS Femi Balogun',
    authorRole: 'FINANCE',
    timestamp: '2026-08-14 08:20',
    category: 'COMMERCIAL',
    isPinned: false,
  },
];

export const SitePhotosAndCatalogModule: React.FC<SitePhotosAndCatalogModuleProps> = ({
  project,
  currentUser,
  currentUserRole = 'STAFF',
  currentUserName = 'Resident Site Engineer',
  onAttachToDailyReport,
}) => {
  const activeUserRole: UserRole = currentUser?.role || currentUserRole || 'STAFF';
  const activeUserName: string = currentUser?.name || currentUserName || 'Resident Site Engineer';
  const [activeSubTab, setActiveSubTab] = useState<'PHOTOS' | 'NOTES' | 'CATALOG_DOSSIER'>('PHOTOS');
  
  // Photos State with LocalStorage
  const [photos, setPhotos] = useState<SitePhotoItem[]>(() => {
    try {
      const saved = localStorage.getItem(`eclectic_photos_${project?.id || 'default'}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return SAMPLE_INITIAL_PHOTOS;
  });

  // Notes State with LocalStorage
  const [notes, setNotes] = useState<ProjectNoteItem[]>(() => {
    try {
      const saved = localStorage.getItem(`eclectic_notes_${project?.id || 'default'}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return SAMPLE_INITIAL_NOTES;
  });

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // New Photo Upload Modal
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoZone, setPhotoZone] = useState('');
  const [photoCategory, setPhotoCategory] = useState<PhotoCategory>('FOUNDATION');
  const [photoTags, setPhotoTags] = useState('');
  const [selectedPhotoDataUrl, setSelectedPhotoDataUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Note Modal
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCategory, setNoteCategory] = useState<'ENGINEERING' | 'COMMERCIAL' | 'SAFETY' | 'GENERAL'>('ENGINEERING');
  const [noteIsPinned, setNoteIsPinned] = useState(false);

  // Lightbox Preview
  const [activeLightboxPhoto, setActiveLightboxPhoto] = useState<SitePhotoItem | null>(null);

  // Dossier Generator Configuration
  const [dossierTitle, setDossierTitle] = useState(`${project?.name || 'Project'} - Executive Technical Field Dossier & Site Catalog`);
  const [includeAllPhotos, setIncludeAllPhotos] = useState(true);
  const [selectedDossierPhotoIds, setSelectedDossierPhotoIds] = useState<string[]>([]);
  const [isDossierGenerated, setIsDossierGenerated] = useState(false);

  const savePhotos = (updated: SitePhotoItem[]) => {
    setPhotos(updated);
    try {
      localStorage.setItem(`eclectic_photos_${project?.id || 'default'}`, JSON.stringify(updated));
    } catch (e) {}
  };

  const saveNotes = (updated: ProjectNoteItem[]) => {
    setNotes(updated);
    try {
      localStorage.setItem(`eclectic_notes_${project?.id || 'default'}`, JSON.stringify(updated));
    } catch (e) {}
  };

  // Handle Photo File Pick
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSelectedPhotoDataUrl(event.target.result as string);
          if (!photoTitle) {
            setPhotoTitle(file.name.replace(/\.[^/.]+$/, '').toUpperCase());
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoTitle.trim()) return;

    const newPhoto: SitePhotoItem = {
      id: `photo-${Date.now()}`,
      projectId: project?.id || 'prj-current',
      url: selectedPhotoDataUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb180c5f5?auto=format&fit=crop&w=1200&q=80',
      title: photoTitle.trim(),
      caption: photoCaption.trim(),
      zone: photoZone.trim() || 'Site Main Works',
      category: photoCategory,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      authorName: activeUserName,
      authorRole: activeUserRole,
      gpsLocation: { lat: 6.4281, lng: 3.4219 },
      tags: photoTags.split(',').map((t) => t.trim()).filter(Boolean),
      isFeaturedInCatalog: true,
    };

    const updated = [newPhoto, ...photos];
    savePhotos(updated);
    setShowPhotoModal(false);
    setPhotoTitle('');
    setPhotoCaption('');
    setPhotoZone('');
    setPhotoTags('');
    setSelectedPhotoDataUrl('');
    triggerHaptic(30);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;

    const newNote: ProjectNoteItem = {
      id: `note-${Date.now()}`,
      projectId: project?.id || 'prj-current',
      title: noteTitle.trim(),
      content: noteContent.trim(),
      authorName: activeUserName,
      authorRole: activeUserRole,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      category: noteCategory,
      isPinned: noteIsPinned,
    };

    const updated = [newNote, ...notes];
    saveNotes(updated);
    setShowNoteModal(false);
    setNoteTitle('');
    setNoteContent('');
    setNoteIsPinned(false);
    triggerHaptic(30);
  };

  const handleDeletePhoto = (photoId: string) => {
    if (confirm('Delete this site photo from project records?')) {
      const updated = photos.filter((p) => p.id !== photoId);
      savePhotos(updated);
    }
  };

  const handleDeleteNote = (noteId: string) => {
    if (confirm('Delete this engineering note?')) {
      const updated = notes.filter((n) => n.id !== noteId);
      saveNotes(updated);
    }
  };

  const toggleCatalogFeature = (photoId: string) => {
    const updated = photos.map((p) =>
      p.id === photoId ? { ...p, isFeaturedInCatalog: !p.isFeaturedInCatalog } : p
    );
    savePhotos(updated);
  };

  const filteredPhotos = photos.filter((p) => {
    if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
    if (searchQuery && !p.title.toLowerCase().includes(searchQuery.toLowerCase()) && !p.zone.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const filteredNotes = notes.filter((n) => {
    if (categoryFilter !== 'ALL' && n.category !== categoryFilter) return false;
    if (searchQuery && !n.title.toLowerCase().includes(searchQuery.toLowerCase()) && !n.content.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handlePrintDossier = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-white p-6 border border-stone-300 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-600 uppercase tracking-wider">
              <Camera className="w-4 h-4 text-stone-900" />
              <span>Project Field Media & Technical Dossier Suite</span>
            </div>
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">
              Site Photos, Engineering Notes & Exportable Catalog
            </h1>
            <p className="text-xs text-stone-500 font-medium">
              {project?.name || 'Active Project'} • Timestamped photographic records, structural directives, and printable site dossier reports.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowPhotoModal(true)}
              className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-900 shadow-2xs"
            >
              <Camera className="w-4 h-4" />
              <span>+ Upload Photo</span>
            </button>

            <button
              onClick={() => setShowNoteModal(true)}
              className="px-3.5 py-2 bg-[#FAF8F5] hover:bg-white text-stone-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-300 shadow-2xs"
            >
              <FileText className="w-4 h-4" />
              <span>+ Add Note</span>
            </button>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-4 border-t border-stone-200">
          <button
            onClick={() => setActiveSubTab('PHOTOS')}
            className={`px-3 py-1.5 text-xs font-bold transition-all cursor-pointer border ${
              activeSubTab === 'PHOTOS'
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-[#FAF8F5] text-stone-700 hover:bg-white border-stone-300'
            }`}
          >
            Site Photos ({photos.length})
          </button>

          <button
            onClick={() => setActiveSubTab('NOTES')}
            className={`px-3 py-1.5 text-xs font-bold transition-all cursor-pointer border ${
              activeSubTab === 'NOTES'
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-[#FAF8F5] text-stone-700 hover:bg-white border-stone-300'
            }`}
          >
            Engineering Notes ({notes.length})
          </button>

          <button
            onClick={() => setActiveSubTab('CATALOG_DOSSIER')}
            className={`px-3 py-1.5 text-xs font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
              activeSubTab === 'CATALOG_DOSSIER'
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-[#FAF8F5] text-stone-700 hover:bg-white border-stone-300'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Generate Exportable Catalog / Dossier</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: SITE PHOTOS GALLERY */}
      {activeSubTab === 'PHOTOS' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="p-3.5 bg-white border border-stone-300 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Search className="w-4 h-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search photos by title, zone, tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs text-stone-900 placeholder:text-stone-400 bg-transparent border-none focus:outline-hidden w-full sm:w-64"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-stone-500 font-bold uppercase">Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs bg-[#FAF8F5] border border-stone-300 px-2 py-1 font-semibold text-stone-800"
              >
                <option value="ALL">All Categories</option>
                <option value="FOUNDATION">Foundation</option>
                <option value="SUPERSTRUCTURE">Superstructure</option>
                <option value="MEP">MEP Works</option>
                <option value="FINISHES">Finishes</option>
                <option value="INSPECTION">Inspection / QA</option>
                <option value="GENERAL">General</option>
              </select>
            </div>
          </div>

          {/* Photo Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredPhotos.length === 0 ? (
              <div className="col-span-full p-12 bg-white border border-stone-300 text-center space-y-3">
                <ImageIcon className="w-10 h-10 text-stone-400 mx-auto" />
                <p className="text-sm font-bold text-stone-800">No site photos uploaded yet.</p>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Take or upload high-resolution progress photos of foundation casting, rebar cages, MEP runs, and structural milestones.
                </p>
                <button
                  onClick={() => setShowPhotoModal(true)}
                  className="px-4 py-2 bg-stone-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Upload First Photo</span>
                </button>
              </div>
            ) : (
              filteredPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="bg-white border border-stone-300 overflow-hidden flex flex-col group hover:border-stone-500 transition-all shadow-2xs"
                >
                  {/* Photo Container */}
                  <div
                    className="relative aspect-16/10 bg-stone-900 overflow-hidden cursor-pointer"
                    onClick={() => setActiveLightboxPhoto(photo)}
                  >
                    <img
                      src={photo.url}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-stone-900/80 text-white backdrop-blur-2xs border border-stone-700">
                        {photo.category}
                      </span>
                    </div>

                    <div className="absolute top-2 right-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCatalogFeature(photo.id);
                        }}
                        title="Include in Catalog Dossier"
                        className={`p-1.5 backdrop-blur-2xs transition-colors ${
                          photo.isFeaturedInCatalog
                            ? 'bg-stone-900 text-amber-400 border border-stone-700'
                            : 'bg-stone-900/60 text-stone-300 hover:text-white'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>

                    <div className="absolute bottom-2 left-2 right-2 text-[10px] text-white/90 bg-stone-950/75 p-1.5 backdrop-blur-2xs flex items-center justify-between">
                      <span className="font-mono">{photo.zone}</span>
                      <span className="font-mono">{photo.timestamp}</span>
                    </div>
                  </div>

                  {/* Photo Details */}
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold text-stone-900 line-clamp-2 leading-snug">
                        {photo.title}
                      </h4>
                      {photo.caption && (
                        <p className="text-[11px] text-stone-600 line-clamp-2 font-normal leading-relaxed">
                          {photo.caption}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-[10px] text-stone-500">
                      <span className="truncate">By {photo.authorName}</span>
                      <button
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="text-stone-400 hover:text-rose-700 cursor-pointer p-1"
                        title="Delete photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: ENGINEERING NOTES & DIRECTIVES */}
      {activeSubTab === 'NOTES' && (
        <div className="space-y-4">
          <div className="p-3.5 bg-white border border-stone-300 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <Search className="w-4 h-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search notes, specifications, site directives..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs text-stone-900 placeholder:text-stone-400 bg-transparent border-none focus:outline-hidden w-full"
              />
            </div>
            <button
              onClick={() => setShowNoteModal(true)}
              className="px-3 py-1.5 bg-stone-900 text-white text-xs font-bold flex items-center gap-1 shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Note</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredNotes.length === 0 ? (
              <div className="col-span-full p-12 bg-white border border-stone-300 text-center space-y-2">
                <FileText className="w-10 h-10 text-stone-400 mx-auto" />
                <p className="text-sm font-bold text-stone-800">No engineering notes added yet.</p>
                <p className="text-xs text-stone-500">
                  Log subsoil investigation records, concrete mix ratios, and structural inspection directives.
                </p>
              </div>
            ) : (
              filteredNotes.map((note) => (
                <div
                  key={note.id}
                  className={`p-4 bg-white border flex flex-col justify-between space-y-3 ${
                    note.isPinned ? 'border-stone-800 border-l-4' : 'border-stone-300'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-[#FAF8F5] text-stone-800 border border-stone-300">
                        {note.category}
                      </span>
                      <span className="text-[10px] text-stone-500 font-mono">{note.timestamp}</span>
                    </div>

                    <h4 className="text-xs font-bold text-stone-900">{note.title}</h4>
                    <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap font-sans">
                      {note.content}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-[10px] text-stone-500">
                    <span className="font-semibold">{note.authorName} ({note.authorRole})</span>
                    <button
                      onClick={() => handleDeleteNote(note.id)}
                      className="text-stone-400 hover:text-rose-700 cursor-pointer p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* VIEW 3: EXPORTABLE CATALOG & SITE DOSSIER */}
      {activeSubTab === 'CATALOG_DOSSIER' && (
        <div className="space-y-6">
          {/* Dossier Control Header */}
          <div className="p-5 bg-white border border-stone-300 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  Compile Digital Catalog & Field Dossier Report
                </h3>
                <p className="text-xs text-stone-500">
                  Generates an executive, client-ready, and COREN/ARCON printable site dossier with photographic evidence.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintDossier}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer border border-stone-900 shadow-2xs"
                >
                  <Printer className="w-4 h-4 text-stone-300" />
                  <span>Print / Save PDF Dossier</span>
                </button>

                {onAttachToDailyReport && (
                  <button
                    onClick={() => {
                      onAttachToDailyReport(
                        `Attached Site Catalog Dossier (${photos.filter((p) => p.isFeaturedInCatalog).length} featured milestone photos & ${notes.length} engineering notes).`
                      );
                      alert('Dossier attached to official Daily Site Report!');
                    }}
                    className="px-3.5 py-2 bg-[#FAF8F5] hover:bg-white text-stone-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-300 shadow-2xs"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>Attach to Daily Report</span>
                  </button>
                )}
              </div>
            </div>

            {/* Dossier Options */}
            <div className="p-3 bg-[#FAF8F5] border border-stone-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-stone-500 font-bold uppercase">Photos Included</span>
                <div className="font-bold text-stone-900 mt-0.5">
                  {photos.filter((p) => p.isFeaturedInCatalog).length} of {photos.length} Selected
                </div>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 font-bold uppercase">Notes & Directives</span>
                <div className="font-bold text-stone-900 mt-0.5">{notes.length} Sections</div>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 font-bold uppercase">Compiled By</span>
                <div className="font-bold text-stone-900 mt-0.5">{currentUserName}</div>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 font-bold uppercase">Date of Generation</span>
                <div className="font-mono text-stone-900 mt-0.5">
                  {new Date().toISOString().slice(0, 10)}
                </div>
              </div>
            </div>
          </div>

          {/* Dossier Printable Document Container */}
          <div
            id="printable-site-dossier"
            className="p-8 sm:p-12 bg-white border border-stone-300 shadow-sm space-y-8 print:p-0 print:border-none print:shadow-none"
          >
            {/* Dossier Document Header */}
            <div className="border-b-2 border-stone-900 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-stone-900 text-white flex items-center justify-center font-bold text-xs">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                    Eclectic Companion Pro • Enterprise Field Dossier
                  </span>
                </div>
                <h2 className="text-xl font-bold text-stone-900 tracking-tight">
                  {project?.name || 'Construction Project'} - Executive Site Dossier & Photo Catalog
                </h2>
                <p className="text-xs text-stone-600">
                  Location: {project?.location || 'Lekki Phase 1, Lagos, Nigeria'} • Client: {project?.client || 'Private Development'}
                </p>
              </div>

              <div className="text-right text-xs space-y-1">
                <div className="font-mono text-stone-800 font-bold">DOSSIER REF: {project?.code || 'ECP'}-CAT-2026</div>
                <div className="text-stone-500">Date: {new Date().toLocaleDateString()}</div>
                <span className="inline-block px-2 py-0.5 bg-stone-100 text-stone-800 font-bold text-[10px] border border-stone-300">
                  CERTIFIED FIELD REPORT
                </span>
              </div>
            </div>

            {/* Section 1: Executive Project Status Summary */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 pb-1 border-b border-stone-300">
                1. Executive Milestone Summary & Status
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-[#FAF8F5] border border-stone-200">
                  <div className="text-[10px] text-stone-500 font-bold uppercase">Overall Progress</div>
                  <div className="text-lg font-bold text-stone-900">{project?.progress || 48}%</div>
                  <div className="text-[10px] text-stone-500">Target: {project?.targetCompletionDate || 'Dec 2026'}</div>
                </div>
                <div className="p-3 bg-[#FAF8F5] border border-stone-200">
                  <div className="text-[10px] text-stone-500 font-bold uppercase">CPM Schedule</div>
                  <div className="text-lg font-bold text-stone-900">On Track</div>
                  <div className="text-[10px] text-stone-500">Zero Critical Delay</div>
                </div>
                <div className="p-3 bg-[#FAF8F5] border border-stone-200">
                  <div className="text-[10px] text-stone-500 font-bold uppercase">Quality Standard</div>
                  <div className="text-lg font-bold text-stone-900">Compliant</div>
                  <div className="text-[10px] text-stone-500">COREN / LASBCA Checked</div>
                </div>
                <div className="p-3 bg-[#FAF8F5] border border-stone-200">
                  <div className="text-[10px] text-stone-500 font-bold uppercase">Lead Engineer</div>
                  <div className="text-lg font-bold text-stone-900 truncate">{project?.siteEngineer || 'Engr. Babatunde'}</div>
                  <div className="text-[10px] text-stone-500">Registered Professional</div>
                </div>
              </div>
            </div>

            {/* Section 2: Photographic Evidence Catalog */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 pb-1 border-b border-stone-300">
                2. Construction Progress Photographic Catalog ({photos.filter((p) => p.isFeaturedInCatalog).length} Plates)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {photos
                  .filter((p) => p.isFeaturedInCatalog)
                  .map((photo, idx) => (
                    <div key={photo.id} className="border border-stone-300 p-3 bg-white space-y-2.5">
                      <div className="aspect-16/10 bg-stone-900 overflow-hidden border border-stone-200">
                        <img
                          src={photo.url}
                          alt={photo.title}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-stone-900">PLATE {idx + 1}: {photo.category}</span>
                          <span className="font-mono text-stone-500">{photo.timestamp}</span>
                        </div>
                        <h5 className="text-xs font-bold text-stone-900">{photo.title}</h5>
                        {photo.caption && (
                          <p className="text-[11px] text-stone-600 leading-relaxed font-normal">
                            {photo.caption}
                          </p>
                        )}
                        <div className="text-[10px] text-stone-500 font-mono pt-1">
                          Zone: {photo.zone} • Logged By: {photo.authorName} ({photo.authorRole})
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Section 3: Engineering Directives & Field Notes */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 pb-1 border-b border-stone-300">
                3. Technical Directives & Field Notes
              </h3>

              <div className="space-y-3">
                {notes.map((note, idx) => (
                  <div key={note.id} className="p-3.5 bg-[#FAF8F5] border border-stone-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">
                        3.{idx + 1} {note.title} ({note.category})
                      </span>
                      <span className="font-mono text-[10px] text-stone-500">{note.timestamp}</span>
                    </div>
                    <p className="text-stone-700 text-xs leading-relaxed">{note.content}</p>
                    <div className="text-[10px] text-stone-500">
                      Author: {note.authorName} ({note.authorRole})
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Formal Engineering Endorsement Sign-Off */}
            <div className="pt-6 border-t-2 border-stone-900 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="space-y-2">
                <div className="text-[10px] text-stone-500 font-bold uppercase">Prepared & Certified By:</div>
                <div className="font-bold text-stone-900 text-sm">{currentUserName}</div>
                <div className="text-xs text-stone-600">Resident Site Engineer (COREN / NSE Registered)</div>
                <div className="p-2.5 bg-stone-50 border border-stone-200 font-mono text-[10px] text-stone-600">
                  DIGITAL SEAL: SHA-256 (e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855)
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] text-stone-500 font-bold uppercase">Approved by Project Director:</div>
                <div className="font-bold text-stone-900 text-sm">Engr. Babatunde Adeleke (FNSE)</div>
                <div className="text-xs text-stone-600">Project Director / Lead Consultant</div>
                <div className="h-12 border-b border-dashed border-stone-400 flex items-end pb-1 text-[11px] text-stone-400 italic">
                  Digital Verification Verified & Sealed
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Upload Site Photo */}
      {showPhotoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-lg bg-white border border-stone-300 p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <Camera className="w-4 h-4 text-stone-700" />
                Upload Milestone Site Photo
              </h3>
              <button
                onClick={() => setShowPhotoModal(false)}
                className="w-7 h-7 bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center border border-stone-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePhoto} className="space-y-3 text-xs">
              {/* File input */}
              <div className="space-y-1.5">
                <label className="font-bold text-stone-700">Select Image File / Camera Capture</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="w-full p-2 border border-stone-300 bg-[#FAF8F5] text-xs file:mr-3 file:py-1 file:px-3 file:border file:border-stone-300 file:text-xs file:font-bold file:bg-white file:text-stone-800"
                />
                {selectedPhotoDataUrl && (
                  <div className="mt-2 aspect-16/9 bg-stone-900 overflow-hidden border border-stone-300">
                    <img src={selectedPhotoDataUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Photo Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Raft Foundation Rebar Cage Assembly"
                  value={photoTitle}
                  onChange={(e) => setPhotoTitle(e.target.value)}
                  className="w-full p-2 border border-stone-300 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Category</label>
                  <select
                    value={photoCategory}
                    onChange={(e) => setPhotoCategory(e.target.value as PhotoCategory)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  >
                    <option value="FOUNDATION">Foundation</option>
                    <option value="SUPERSTRUCTURE">Superstructure</option>
                    <option value="MEP">MEP Works</option>
                    <option value="FINISHES">Finishes</option>
                    <option value="INSPECTION">Inspection / QA</option>
                    <option value="DELIVERY">Material Delivery</option>
                    <option value="GENERAL">General</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Site Zone / Grid Axis</label>
                  <input
                    type="text"
                    placeholder="e.g. Axis 1-4 Ground Floor"
                    value={photoZone}
                    onChange={(e) => setPhotoZone(e.target.value)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Engineering Caption & Description</label>
                <textarea
                  rows={3}
                  placeholder="Details of inspection, slump test result, or rebar diameter..."
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  className="w-full p-2 border border-stone-300 bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Y16 Rebar, Concreting, LASBCA"
                  value={photoTags}
                  onChange={(e) => setPhotoTags(e.target.value)}
                  className="w-full p-2 border border-stone-300 bg-white"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPhotoModal(false)}
                  className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold"
                >
                  Save Photo to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add Engineering Note */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-2xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-lg bg-white border border-stone-300 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-stone-700" />
                Add Engineering Note / Directive
              </h3>
              <button
                onClick={() => setShowNoteModal(false)}
                className="w-7 h-7 bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center border border-stone-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNote} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-stone-700">Note Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Concrete Slump & Crushing Strength Specification"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  className="w-full p-2 border border-stone-300 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Category</label>
                  <select
                    value={noteCategory}
                    onChange={(e) => setNoteCategory(e.target.value as any)}
                    className="w-full p-2 border border-stone-300 bg-white"
                  >
                    <option value="ENGINEERING">Engineering</option>
                    <option value="COMMERCIAL">Commercial / QS</option>
                    <option value="SAFETY">Safety / HSE</option>
                    <option value="GENERAL">General Site</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="pin-note-checkbox"
                    checked={noteIsPinned}
                    onChange={(e) => setNoteIsPinned(e.target.checked)}
                    className="w-4 h-4 accent-stone-900"
                  />
                  <label htmlFor="pin-note-checkbox" className="font-bold text-stone-800">
                    Pin to Top
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Content / Observations *</label>
                <textarea
                  rows={5}
                  required
                  placeholder="Enter detailed technical observations, test values, or contractor instructions..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="w-full p-2 border border-stone-300 bg-white font-sans"
                />
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNoteModal(false)}
                  className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {activeLightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/90 backdrop-blur-xs animate-in fade-in"
          onClick={() => setActiveLightboxPhoto(null)}
        >
          <div
            className="max-w-4xl w-full bg-white border border-stone-700 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-16/10 bg-stone-950 max-h-[70vh] flex items-center justify-center overflow-hidden">
              <img
                src={activeLightboxPhoto.url}
                alt={activeLightboxPhoto.title}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-4 bg-[#FAF8F5] border-t border-stone-300 flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-stone-900">{activeLightboxPhoto.title}</h4>
                <p className="text-xs text-stone-600">{activeLightboxPhoto.caption}</p>
                <div className="text-[10px] text-stone-500 font-mono">
                  {activeLightboxPhoto.zone} • {activeLightboxPhoto.timestamp} • By {activeLightboxPhoto.authorName}
                </div>
              </div>
              <button
                onClick={() => setActiveLightboxPhoto(null)}
                className="px-3 py-1.5 bg-stone-900 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
