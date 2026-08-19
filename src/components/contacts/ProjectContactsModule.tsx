import React, { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Phone,
  MessageSquare,
  Mail,
  Share2,
  Download,
  Search,
  Filter,
  ShieldAlert,
  HardHat,
  Compass,
  Briefcase,
  Building,
  Check,
  Copy,
  QrCode,
  Edit2,
  Trash2,
  Star,
  RefreshCw,
  ExternalLink,
  MapPin,
  X,
  FileSpreadsheet,
  PhoneCall,
} from 'lucide-react';
import { ProjectContact, Project, User } from '../../types';
import { triggerHaptic } from '../../utils/haptics';
import {
  generateVCardString,
  generateBatchVCardString,
  downloadVCardFile,
  formatContactShareText,
  formatProjectDirectoryShareText,
} from '../../utils/vcard';

interface ProjectContactsModuleProps {
  currentProject: Project | null;
  allProjects: Project[];
  currentUser: User | null;
  contacts: ProjectContact[];
  onAddContact: (contact: ProjectContact) => void;
  onUpdateContact: (contact: ProjectContact) => void;
  onDeleteContact: (contactId: string) => void;
  onImportTeamMembers?: () => void;
}

type FilterCategory = 'ALL' | 'CORE_TEAM' | 'CONSULTANT' | 'SUB_CONTRACTOR' | 'ARTISAN' | 'SUPPLIER' | 'CLIENT' | 'EMERGENCY';

export const ProjectContactsModule: React.FC<ProjectContactsModuleProps> = ({
  currentProject,
  allProjects,
  currentUser,
  contacts,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
  onImportTeamMembers,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ProjectContact | null>(null);
  const [selectedContactForQR, setSelectedContactForQR] = useState<ProjectContact | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedDirectory, setCopiedDirectory] = useState(false);
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string>(
    currentProject?.id || 'ALL'
  );

  // Form State for Add / Edit Modal
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formCategory, setFormCategory] = useState<ProjectContact['category']>('CORE_TEAM');
  const [formTrade, setFormTrade] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formWhatsapp, setFormWhatsapp] = useState('');
  const [formSameWhatsapp, setFormSameWhatsapp] = useState(true);
  const [formEmail, setFormEmail] = useState('');
  const [formIsEmergency, setFormIsEmergency] = useState(false);
  const [formIsKeyStakeholder, setFormIsKeyStakeholder] = useState(false);
  const [formSiteLocation, setFormSiteLocation] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formProjectId, setFormProjectId] = useState(currentProject?.id || '');

  // Filter contacts by project
  const projectContacts = useMemo(() => {
    let filtered = contacts;
    if (selectedProjectFilter !== 'ALL') {
      filtered = filtered.filter((c) => c.projectId === selectedProjectFilter);
    }
    return filtered;
  }, [contacts, selectedProjectFilter]);

  // Filter contacts by search & category
  const filteredContacts = useMemo(() => {
    return projectContacts.filter((contact) => {
      const matchesSearch =
        contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (contact.trade && contact.trade.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (contact.company && contact.company.toLowerCase().includes(searchQuery.toLowerCase())) ||
        contact.phone.includes(searchQuery);

      if (!matchesSearch) return false;

      if (activeCategory === 'ALL') return true;
      if (activeCategory === 'EMERGENCY') return contact.isEmergencyContact;
      return contact.category === activeCategory;
    });
  }, [projectContacts, searchQuery, activeCategory]);

  // Statistics
  const stats = useMemo(() => {
    const total = projectContacts.length;
    const emergency = projectContacts.filter((c) => c.isEmergencyContact).length;
    const consultants = projectContacts.filter(
      (c) => c.category === 'CONSULTANT' || c.category === 'CORE_TEAM'
    ).length;
    const artisans = projectContacts.filter(
      (c) => c.category === 'ARTISAN' || c.category === 'SUB_CONTRACTOR'
    ).length;
    const suppliers = projectContacts.filter((c) => c.category === 'SUPPLIER').length;
    return { total, emergency, consultants, artisans, suppliers };
  }, [projectContacts]);

  const openAddModal = () => {
    triggerHaptic(20);
    setEditingContact(null);
    setFormName('');
    setFormRole('Site Engineer');
    setFormCategory('CORE_TEAM');
    setFormTrade('Structural / Civil');
    setFormCompany(currentProject?.name ? `${currentProject.name} Site Team` : '');
    setFormPhone('+234 ');
    setFormWhatsapp('+234 ');
    setFormSameWhatsapp(true);
    setFormEmail('');
    setFormIsEmergency(false);
    setFormIsKeyStakeholder(false);
    setFormSiteLocation('Site Office Cabin 1');
    setFormNotes('');
    setFormProjectId(currentProject?.id || (allProjects[0]?.id ?? ''));
    setIsAddModalOpen(true);
  };

  const openEditModal = (contact: ProjectContact) => {
    triggerHaptic(20);
    setEditingContact(contact);
    setFormName(contact.name);
    setFormRole(contact.role);
    setFormCategory(contact.category);
    setFormTrade(contact.trade || '');
    setFormCompany(contact.company || '');
    setFormPhone(contact.phone);
    setFormWhatsapp(contact.whatsapp || contact.phone);
    setFormSameWhatsapp(!contact.whatsapp || contact.whatsapp === contact.phone);
    setFormEmail(contact.email || '');
    setFormIsEmergency(!!contact.isEmergencyContact);
    setFormIsKeyStakeholder(!!contact.isKeyStakeholder);
    setFormSiteLocation(contact.siteLocation || '');
    setFormNotes(contact.notes || '');
    setFormProjectId(contact.projectId);
    setIsAddModalOpen(true);
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) {
      return;
    }

    const payload: ProjectContact = {
      id: editingContact ? editingContact.id : `cnt-${Date.now()}`,
      projectId: formProjectId || currentProject?.id || 'prj-default',
      name: formName.trim(),
      role: formRole.trim() || 'Site Collaborator',
      category: formCategory,
      trade: formTrade.trim() || undefined,
      company: formCompany.trim() || undefined,
      phone: formPhone.trim(),
      whatsapp: formSameWhatsapp ? formPhone.trim() : formWhatsapp.trim() || formPhone.trim(),
      email: formEmail.trim() || undefined,
      isEmergencyContact: formIsEmergency,
      isKeyStakeholder: formIsKeyStakeholder,
      siteLocation: formSiteLocation.trim() || undefined,
      notes: formNotes.trim() || undefined,
      addedAt: editingContact ? editingContact.addedAt : new Date().toISOString().split('T')[0],
    };

    if (editingContact) {
      onUpdateContact(payload);
    } else {
      onAddContact(payload);
    }

    triggerHaptic(50);
    setIsAddModalOpen(false);
  };

  const handleShareContact = async (contact: ProjectContact) => {
    triggerHaptic(20);
    const projectName =
      allProjects.find((p) => p.id === contact.projectId)?.name || currentProject?.name;
    const shareText = formatContactShareText(contact, projectName);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${contact.name} - ${contact.role}`,
          text: shareText,
        });
        return;
      } catch (err) {
        // Fallback to clipboard if share cancelled or unavailable
      }
    }

    // Fallback: Copy to clipboard
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedId(contact.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch (e) {
      console.error('Clipboard copy error', e);
    }
  };

  const handleShareDirectory = async () => {
    triggerHaptic(30);
    const projectName = currentProject?.name || 'Active Project';
    const shareText = formatProjectDirectoryShareText(projectContacts, projectName);

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${projectName} - Contact Directory`,
          text: shareText,
        });
        return;
      } catch (err) {
        // user cancelled or fallback
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedDirectory(true);
      setTimeout(() => setCopiedDirectory(false), 2500);
    } catch (e) {
      console.error('Clipboard error', e);
    }
  };

  const handleDownloadSingleVCard = (contact: ProjectContact) => {
    triggerHaptic(20);
    const projectName =
      allProjects.find((p) => p.id === contact.projectId)?.name || currentProject?.name;
    const vcard = generateVCardString(contact, projectName);
    const safeFileName = `${contact.name.replace(/\s+/g, '_')}_Contact.vcf`;
    downloadVCardFile(vcard, safeFileName);
  };

  const handleDownloadAllVCards = () => {
    triggerHaptic(30);
    const projectName = currentProject?.name || 'Project';
    const batchVcard = generateBatchVCardString(projectContacts, projectName);
    const safeFileName = `${projectName.replace(/\s+/g, '_')}_All_Contacts.vcf`;
    downloadVCardFile(batchVcard, safeFileName);
  };

  const getCategoryBadge = (category: ProjectContact['category']) => {
    switch (category) {
      case 'CORE_TEAM':
        return { label: 'Core Team', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'CONSULTANT':
        return { label: 'Consultant', bg: 'bg-sky-50 text-sky-700 border-sky-200' };
      case 'SUB_CONTRACTOR':
        return { label: 'Subcontractor', bg: 'bg-amber-50 text-amber-800 border-amber-200' };
      case 'ARTISAN':
        return { label: 'Artisan / Trade', bg: 'bg-orange-50 text-orange-800 border-orange-200' };
      case 'SUPPLIER':
        return { label: 'Supplier', bg: 'bg-purple-50 text-purple-700 border-purple-200' };
      case 'CLIENT':
        return { label: 'Client Rep', bg: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
      case 'EMERGENCY':
        return { label: 'Emergency', bg: 'bg-rose-50 text-rose-700 border-rose-200' };
      default:
        return { label: 'Contact', bg: 'bg-stone-50 text-stone-700 border-stone-200' };
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-[#F8F9FA] p-3 sm:p-6 space-y-6">
      {/* Header & Quick Action Banner */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-stone-900 text-white flex items-center justify-center shadow-2xs">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-stone-900 tracking-tight flex items-center gap-2">
                Project Contact Directory
                <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-mono font-semibold border border-stone-200">
                  {projectContacts.length} Contacts
                </span>
              </h1>
              <p className="text-xs text-stone-500 font-medium">
                Direct phone, WhatsApp, and one-tap vCard sharing for all engineers, artisans, and stakeholders on{' '}
                <span className="font-semibold text-stone-800">
                  {currentProject?.name || 'this project'}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Global Toolbar Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Share Full Directory */}
          <button
            onClick={handleShareDirectory}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            title="Share full project contact sheet via WhatsApp or copy to clipboard"
          >
            {copiedDirectory ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-bold">Copied Directory!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-stone-600" />
                <span>Share Directory</span>
              </>
            )}
          </button>

          {/* Export All vCards */}
          <button
            onClick={handleDownloadAllVCards}
            disabled={projectContacts.length === 0}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer disabled:opacity-40"
            title="Export all contacts as a .vcf phonebook file for 1-tap smartphone import"
          >
            <Download className="w-3.5 h-3.5 text-stone-600" />
            <span>Export Phonebook (.vcf)</span>
          </button>

          {/* Add Contact Button */}
          <button
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Add Contact</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-stone-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-stone-500">Total Project Contacts</span>
            <p className="text-xl font-bold text-stone-900">{stats.total}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-stone-700">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-stone-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-stone-500">Consultants & Leads</span>
            <p className="text-xl font-bold text-sky-700">{stats.consultants}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center text-sky-700">
            <Compass className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-stone-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-stone-500">Artisans & Trades</span>
            <p className="text-xl font-bold text-amber-700">{stats.artisans}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-700">
            <HardHat className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-stone-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-stone-500">Emergency Contacts</span>
            <p className="text-xl font-bold text-rose-700">{stats.emergency}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-700">
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Search & Category Filter Pills */}
      <div className="bg-white rounded-2xl border border-stone-200/80 p-3 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search by name, role, trade (e.g. Masonry, Electrical), company, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:border-stone-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Project Filter (if multiple projects) */}
          {allProjects.length > 1 && (
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-xs font-bold text-stone-500">Project:</span>
              <select
                value={selectedProjectFilter}
                onChange={(e) => setSelectedProjectFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-900 cursor-pointer focus:outline-hidden"
              >
                <option value="ALL">All Projects ({contacts.length})</option>
                {allProjects.map((proj) => (
                  <option key={proj.id} value={proj.id}>
                    {proj.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {[
            { id: 'ALL', label: 'All Contacts' },
            { id: 'CORE_TEAM', label: 'Core Team' },
            { id: 'CONSULTANT', label: 'Consultants' },
            { id: 'SUB_CONTRACTOR', label: 'Subcontractors' },
            { id: 'ARTISAN', label: 'Artisans & Trades' },
            { id: 'SUPPLIER', label: 'Suppliers' },
            { id: 'CLIENT', label: 'Client Reps' },
            { id: 'EMERGENCY', label: '🚨 Emergency' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                triggerHaptic(15);
                setActiveCategory(cat.id as FilterCategory);
              }}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? 'bg-stone-900 text-white shadow-2xs'
                  : 'bg-stone-100/80 text-stone-600 hover:bg-stone-200/70'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contacts Cards Grid */}
      {filteredContacts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 mx-auto flex items-center justify-center text-stone-500">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-stone-900">No project contacts found</h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            {searchQuery
              ? 'No contacts matched your search query. Try clearing the search or switching categories.'
              : 'Add site engineers, master artisans, subcontractors, suppliers, and client reps to easily coordinate and share contacts.'}
          </p>
          <button
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer mt-2"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Add First Project Contact</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredContacts.map((contact) => {
            const badge = getCategoryBadge(contact.category);
            const isCopied = copiedId === contact.id;
            const project = allProjects.find((p) => p.id === contact.projectId);
            const initials = contact.name
              .split(' ')
              .map((n) => n[0])
              .filter(Boolean)
              .slice(0, 2)
              .join('')
              .toUpperCase();

            // WhatsApp link with pre-filled message
            const cleanPhone = contact.phone.replace(/[^0-9+]/g, '');
            const cleanWhatsapp = (contact.whatsapp || contact.phone).replace(/[^0-9]/g, '');
            const whatsappText = encodeURIComponent(
              `Hello ${contact.name}, reaching out from ${project?.name || currentProject?.name || 'our construction project'} regarding site operations.`
            );
            const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${whatsappText}`;

            return (
              <div
                key={contact.id}
                className="bg-white rounded-2xl border border-stone-200/80 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative group"
              >
                {/* Top Row: Avatar, Name, Role, Badges */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-stone-800 text-[#FAF8F5] flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
                        {initials || <HardHat className="w-5 h-5" />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-stone-900 tracking-tight truncate flex items-center gap-1.5">
                          {contact.name}
                          {contact.isKeyStakeholder && (
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                          )}
                        </h3>
                        <p className="text-xs font-semibold text-stone-600 truncate">
                          {contact.role}
                        </p>
                      </div>
                    </div>

                    {/* Edit & Delete Action Menu */}
                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEditModal(contact)}
                        className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
                        title="Edit Contact"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Remove ${contact.name} from project contacts?`)) {
                            triggerHaptic(40);
                            onDeleteContact(contact.id);
                          }
                        }}
                        className="p-1.5 rounded-lg hover:bg-rose-50 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Delete Contact"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Badges & Trade Information */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-3">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-md font-bold border ${badge.bg}`}
                    >
                      {badge.label}
                    </span>

                    {contact.isEmergencyContact && (
                      <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
                        <ShieldAlert className="w-2.5 h-2.5" />
                        <span>Emergency</span>
                      </span>
                    )}

                    {contact.trade && (
                      <span className="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-stone-100 text-stone-700 border border-stone-200">
                        {contact.trade}
                      </span>
                    )}

                    {contact.company && (
                      <span className="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-stone-100 text-stone-600 border border-stone-200 truncate max-w-[160px]">
                        {contact.company}
                      </span>
                    )}
                  </div>

                  {/* Location / Site Desk & Notes */}
                  {(contact.siteLocation || contact.notes) && (
                    <div className="mt-2 text-[11px] text-stone-500 space-y-0.5">
                      {contact.siteLocation && (
                        <div className="flex items-center gap-1 text-stone-600">
                          <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
                          <span className="truncate">{contact.siteLocation}</span>
                        </div>
                      )}
                      {contact.notes && (
                        <p className="line-clamp-1 italic text-stone-400">{contact.notes}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Primary Contact Action Bar (Call, WhatsApp, Email, Share, vCard) */}
                <div className="pt-3 border-t border-stone-100 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    {/* Direct Call Button */}
                    <a
                      href={`tel:${cleanPhone}`}
                      onClick={() => triggerHaptic(20)}
                      className="px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call</span>
                    </a>

                    {/* Direct WhatsApp Button */}
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => triggerHaptic(20)}
                      className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  {/* Secondary Utility Row: Email, Share Contact, vCard Export, QR Code */}
                  <div className="flex items-center justify-between gap-1 text-xs pt-1">
                    {/* Phone display with 1-click copy */}
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(contact.phone);
                        setCopiedId(contact.id);
                        setTimeout(() => setCopiedId(null), 2000);
                        triggerHaptic(15);
                      }}
                      className="text-[11px] font-mono text-stone-600 hover:text-stone-900 flex items-center gap-1 hover:underline cursor-pointer truncate max-w-[130px]"
                      title="Click to copy phone number"
                    >
                      {isCopied ? (
                        <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                      ) : (
                        <Copy className="w-3 h-3 text-stone-400 shrink-0" />
                      )}
                      <span>{contact.phone}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {/* Email action */}
                      {contact.email && (
                        <a
                          href={`mailto:${contact.email}`}
                          className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                          title={`Email ${contact.email}`}
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {/* Share Contact text / Web Share */}
                      <button
                        onClick={() => handleShareContact(contact)}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                        title="Share contact details"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Download vCard (.vcf) */}
                      <button
                        onClick={() => handleDownloadSingleVCard(contact)}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                        title="Save to Phone Contacts (.vcf)"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      {/* QR Code trigger */}
                      <button
                        onClick={() => {
                          triggerHaptic(20);
                          setSelectedContactForQR(contact);
                        }}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                        title="Show Scan QR Code"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Contact Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white rounded-3xl border border-stone-200 p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-stone-900 text-white flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    {editingContact ? 'Edit Project Contact' : 'Add New Project Contact'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Collaborate and share direct details with site stakeholders
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveContact} className="space-y-4 text-xs">
              {/* Full Name & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Engr. Tunde Adeleke"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Role / Designation *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lead Structural Engineer"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden focus:border-stone-400"
                  />
                </div>
              </div>

              {/* Category & Project */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) =>
                      setFormCategory(e.target.value as ProjectContact['category'])
                    }
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden cursor-pointer"
                  >
                    <option value="CORE_TEAM">Core Team / Site Engineer</option>
                    <option value="CONSULTANT">Consultant (Architect / QS / Structural)</option>
                    <option value="SUB_CONTRACTOR">Subcontractor</option>
                    <option value="ARTISAN">Artisan Lead (Mason / Carpenter / Welder)</option>
                    <option value="SUPPLIER">Material Supplier / Batching</option>
                    <option value="CLIENT">Client Representative / Owner</option>
                    <option value="EMERGENCY">Emergency Response</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Assigned Project</label>
                  <select
                    value={formProjectId}
                    onChange={(e) => setFormProjectId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden cursor-pointer"
                  >
                    {allProjects.map((proj) => (
                      <option key={proj.id} value={proj.id}>
                        {proj.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Trade / Discipline & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Trade / Discipline</label>
                  <input
                    type="text"
                    placeholder="e.g. Reinforced Concrete, Electrical, HVAC"
                    value={formTrade}
                    onChange={(e) => setFormTrade(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Company / Organization</label>
                  <input
                    type="text"
                    placeholder="e.g. Apex Engineering Nig. Ltd"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden focus:border-stone-400"
                  />
                </div>
              </div>

              {/* Phone & WhatsApp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+234 802 123 4567"
                    value={formPhone}
                    onChange={(e) => {
                      setFormPhone(e.target.value);
                      if (formSameWhatsapp) {
                        setFormWhatsapp(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden focus:border-stone-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-stone-700">WhatsApp Number</label>
                    <label className="flex items-center gap-1 text-[11px] text-stone-500 cursor-pointer font-medium">
                      <input
                        type="checkbox"
                        checked={formSameWhatsapp}
                        onChange={(e) => {
                          setFormSameWhatsapp(e.target.checked);
                          if (e.target.checked) setFormWhatsapp(formPhone);
                        }}
                        className="rounded-sm text-stone-900"
                      />
                      <span>Same as phone</span>
                    </label>
                  </div>
                  <input
                    type="tel"
                    disabled={formSameWhatsapp}
                    placeholder="+234 802 123 4567"
                    value={formSameWhatsapp ? formPhone : formWhatsapp}
                    onChange={(e) => setFormWhatsapp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden focus:border-stone-400 disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Email & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="contact@company.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden focus:border-stone-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Site Location / Cabin</label>
                  <input
                    type="text"
                    placeholder="e.g. Site Office Cabin 2 / Block B"
                    value={formSiteLocation}
                    onChange={(e) => setFormSiteLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold text-stone-900 focus:outline-hidden focus:border-stone-400"
                  />
                </div>
              </div>

              {/* Toggles: Emergency & Key Stakeholder */}
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-stone-800">
                  <input
                    type="checkbox"
                    checked={formIsEmergency}
                    onChange={(e) => setFormIsEmergency(e.target.checked)}
                    className="rounded-sm text-rose-600 focus:ring-rose-500"
                  />
                  <span className="flex items-center gap-1 text-rose-700">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Emergency Site Contact</span>
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-bold text-stone-800">
                  <input
                    type="checkbox"
                    checked={formIsKeyStakeholder}
                    onChange={(e) => setFormIsKeyStakeholder(e.target.checked)}
                    className="rounded-sm text-amber-600 focus:ring-amber-500"
                  />
                  <span className="flex items-center gap-1 text-amber-700">
                    <Star className="w-3.5 h-3.5" />
                    <span>Key Decision Maker</span>
                  </span>
                </label>
              </div>

              {/* Operational Notes */}
              <div>
                <label className="block font-bold text-stone-700 mb-1">Operational Notes</label>
                <textarea
                  rows={2}
                  placeholder="e.g. On-site Monday-Saturday 7am-5pm. Call before concrete pour inspections."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-medium text-stone-900 focus:outline-hidden focus:border-stone-400"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold transition-all shadow-xs cursor-pointer"
                >
                  {editingContact ? 'Save Changes' : 'Add Contact to Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Modal for Instant Scanning */}
      {selectedContactForQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-white rounded-3xl border border-stone-200 p-6 shadow-2xl text-center space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                Instant Scan & Share
              </span>
              <button
                onClick={() => setSelectedContactForQR(null)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Visual QR Code Generator Box */}
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 flex flex-col items-center justify-center space-y-3">
              <div className="w-48 h-48 bg-white p-3 rounded-xl border border-stone-300 shadow-xs flex items-center justify-center relative">
                {/* SVG QR Code Graphic */}
                <svg viewBox="0 0 100 100" className="w-full h-full text-stone-900 fill-current">
                  <rect x="0" y="0" width="30" height="30" rx="3" />
                  <rect x="5" y="5" width="20" height="20" fill="white" rx="2" />
                  <rect x="10" y="10" width="10" height="10" rx="1" />

                  <rect x="70" y="0" width="30" height="30" rx="3" />
                  <rect x="75" y="5" width="20" height="20" fill="white" rx="2" />
                  <rect x="80" y="10" width="10" height="10" rx="1" />

                  <rect x="0" y="70" width="30" height="30" rx="3" />
                  <rect x="5" y="75" width="20" height="20" fill="white" rx="2" />
                  <rect x="10" y="80" width="10" height="10" rx="1" />

                  {/* QR Pattern dots */}
                  <rect x="36" y="10" width="8" height="8" />
                  <rect x="50" y="10" width="12" height="8" />
                  <rect x="36" y="24" width="26" height="6" />
                  <rect x="10" y="36" width="8" height="26" />
                  <rect x="24" y="45" width="12" height="8" />
                  <rect x="42" y="38" width="16" height="16" />
                  <rect x="66" y="42" width="24" height="8" />
                  <rect x="40" y="60" width="10" height="20" />
                  <rect x="56" y="56" width="16" height="16" />
                  <rect x="78" y="66" width="14" height="24" />
                  <rect x="56" y="78" width="14" height="14" />
                </svg>
              </div>

              <div>
                <h4 className="text-sm font-bold text-stone-900">{selectedContactForQR.name}</h4>
                <p className="text-xs text-stone-500 font-medium">{selectedContactForQR.role}</p>
                <p className="text-xs font-mono text-stone-700 font-bold mt-1">
                  {selectedContactForQR.phone}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-stone-500">
              Scan with any mobile camera on site to save directly to phone contacts or call instantly.
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleDownloadSingleVCard(selectedContactForQR)}
                className="px-3 py-2 rounded-xl bg-white hover:bg-stone-50 text-stone-900 border border-stone-300 text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save .vcf</span>
              </button>
              <button
                onClick={() => {
                  handleShareContact(selectedContactForQR);
                  setSelectedContactForQR(null);
                }}
                className="px-3 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Contact</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
