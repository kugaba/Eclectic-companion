import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MessageSquare,
  Hash,
  Lock,
  Unlock,
  Send,
  Paperclip,
  Smile,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  HardHat,
  Wallet,
  Users,
  Search,
  CheckCircle2,
  Mic,
  MicOff,
  Image as ImageIcon,
  Check,
  Plus,
  Play,
  Pause,
  Clock,
  Sparkles,
  Info,
  ChevronRight,
  X,
  FileText,
  ScanEye,
  Sliders,
  MoreVertical,
  Volume2
} from 'lucide-react';
import {
  Project,
  ProjectMember,
  ProjectMessage,
  ProjectChannel,
  User,
  Task,
  DefectDetectionRun,
  DailySiteLog,
  MessageAttachment,
} from '../../types';
import confetti from 'canvas-confetti';
import { triggerHaptic } from '../../utils/haptics';

interface CommunicationHubProps {
  project: Project | null;
  currentUser: User;
  allUsers: User[];
  tasks: Task[];
  defectRuns: DefectDetectionRun[];
  dailyLogs: DailySiteLog[];
  messages: ProjectMessage[];
  channels: ProjectChannel[];
  onSendMessage: (msg: ProjectMessage) => void;
  onOpenTeamModal: () => void;
  onNavigateToTab?: (tab: any) => void;
}

export const CommunicationHub: React.FC<CommunicationHubProps> = ({
  project,
  currentUser,
  allUsers,
  tasks,
  defectRuns,
  dailyLogs,
  messages,
  channels,
  onSendMessage,
  onOpenTeamModal,
  onNavigateToTab,
}) => {
  const [selectedChannelId, setSelectedChannelId] = useState<string>('general-site-desk');
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [priority, setPriority] = useState<'NORMAL' | 'URGENT' | 'SAFETY_CRITICAL'>('NORMAL');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState<MessageAttachment | null>(null);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const voiceTimerRef = useRef<any>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedChannelId]);

  // Voice recording timer
  useEffect(() => {
    if (isRecordingVoice) {
      voiceTimerRef.current = setInterval(() => {
        setVoiceDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (voiceTimerRef.current) clearInterval(voiceTimerRef.current);
      setVoiceDuration(0);
    }
    return () => {
      if (voiceTimerRef.current) clearInterval(voiceTimerRef.current);
    };
  }, [isRecordingVoice]);

  // Project membership details
  const members = project?.members || [];
  const currentMember = members.find((m) => m.userId === currentUser.id);
  const isCreator = project?.creatorId === currentUser.id || currentUser.role === 'ADMIN';

  const userPermissions = currentMember?.permissions || {
    isAdmin: isCreator,
    canViewFinance: isCreator || currentUser.role === 'ADMIN' || currentUser.role === 'FINANCE',
    canEditFinance: isCreator || currentUser.role === 'ADMIN' || currentUser.role === 'FINANCE',
    canEditSchedule: isCreator || currentUser.role === 'MANAGER' || currentUser.role === 'STAFF',
    canSignSiteLogs: true,
    canApproveDefects: true,
    canManageTeam: isCreator,
    canUploadDocuments: true,
  };

  // Channels for this project
  const projectChannels = useMemo(() => {
    if (!project) return [];
    return channels.filter((c) => c.projectId === project.id);
  }, [channels, project]);

  // Current active channel
  const activeChannel = useMemo(() => {
    return projectChannels.find((c) => c.id === selectedChannelId) || projectChannels[0] || null;
  }, [projectChannels, selectedChannelId]);

  // Filter messages for current channel
  const currentChannelMessages = useMemo(() => {
    if (!project || !activeChannel) return [];
    return messages.filter(
      (m) => m.projectId === project.id && m.channelId === activeChannel.id
    );
  }, [messages, project, activeChannel]);

  // Check if current user has permission to view this channel
  const isChannelAccessDenied = useMemo(() => {
    if (!activeChannel) return false;
    if (activeChannel.isPrivate && activeChannel.requiredPermission) {
      return !userPermissions[activeChannel.requiredPermission];
    }
    return false;
  }, [activeChannel, userPermissions]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && !selectedAttachment && !isRecordingVoice) return;
    if (!project || !activeChannel) return;

    triggerHaptic(30);

    const attachments: MessageAttachment[] = [];
    if (selectedAttachment) {
      attachments.push(selectedAttachment);
    }

    if (isRecordingVoice) {
      attachments.push({
        id: 'voice-' + Date.now(),
        type: 'AUDIO_VOICE_NOTE',
        title: `Site Audio Dispatch (${voiceDuration}s)`,
        extraMeta: `${voiceDuration} seconds • Recorded by ${currentUser.name}`,
      });
      setIsRecordingVoice(false);
    }

    const newMsg: ProjectMessage = {
      id: 'msg-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      projectId: project.id,
      channelId: activeChannel.id,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentMember?.projectRole || (currentUser.role as any),
      senderAvatar: currentUser.avatar,
      senderProfessionalBadge:
        currentMember?.professionalDesignation || currentUser.professionalTitle || currentUser.role,
      content: inputText.trim() || (isRecordingVoice ? '🎙️ Voice note dispatch' : 'Attached project item'),
      timestamp: new Date().toISOString(),
      attachments: attachments.length > 0 ? attachments : undefined,
      priority,
      pinned: priority === 'SAFETY_CRITICAL',
    };

    onSendMessage(newMsg);
    setInputText('');
    setSelectedAttachment(null);
    setPriority('NORMAL');
    setShowAttachMenu(false);
  };

  const handleAddReaction = (messageId: string, emoji: string) => {
    triggerHaptic(15);
    // In-memory reaction toggle
  };

  if (!project) {
    return (
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center max-w-2xl mx-auto space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center mx-auto shadow-xs">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">No Active Project Selected</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Please select or create a project to collaborate with fellow engineers, quantity surveyors, and project managers.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-12">
      {/* Top Banner / Channel Title & Team Access Trigger */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 p-4 sm:p-6 rounded-3xl border border-slate-800 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-amber-400 font-bold uppercase tracking-wider">
              <MessageSquare className="w-4 h-4" />
              <span>Project Inter-Disciplinary Communication Hub</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <span>{project.name}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {project.code}
              </span>
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl">
              Encrypted channel collaboration between Architects, COREN Engineers, Quantity Surveyors, and Artisans with role-based access to sensitive finance records.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => {
                triggerHaptic(25);
                onOpenTeamModal();
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>Project Team & Permissions ({members.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Chat Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[720px] max-h-[82vh]">
        {/* Left Column: Channels & Members Drawer (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden">
          {/* Channel Search & Quick Filters */}
          <div className="p-3.5 border-b border-slate-100 space-y-2.5 bg-slate-50/70 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter channels or members..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Channels & DMs List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
            {/* Project Channels */}
            <div className="space-y-1">
              <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Discipline Channels</span>
                <span className="text-[9px] font-mono text-slate-400">{projectChannels.length}</span>
              </div>

              {projectChannels.map((channel) => {
                const isSelected = channel.id === selectedChannelId;
                const isRestricted = channel.isPrivate && channel.requiredPermission && !userPermissions[channel.requiredPermission];

                return (
                  <button
                    key={channel.id}
                    onClick={() => {
                      triggerHaptic(15);
                      setSelectedChannelId(channel.id);
                    }}
                    className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white font-semibold shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {channel.isPrivate ? (
                        <Lock className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-amber-400' : 'text-amber-600'}`} />
                      ) : (
                        <Hash className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-sky-400' : 'text-slate-400'}`} />
                      )}
                      <span className="truncate text-xs">{channel.name}</span>
                    </div>

                    {isRestricted && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 font-bold shrink-0">
                        Locked
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Assigned Project Members Section */}
            <div className="space-y-1 pt-2 border-t border-slate-100">
              <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Professionals on Project</span>
                <button
                  onClick={onOpenTeamModal}
                  className="text-[10px] text-indigo-600 font-semibold hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add</span>
                </button>
              </div>

              {members.map((member) => {
                const isYou = member.userId === currentUser.id;
                const hasFinance = member.permissions?.canViewFinance;

                return (
                  <div
                    key={member.id}
                    className="p-2 rounded-xl bg-slate-50/80 hover:bg-slate-100 border border-slate-100 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={member.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                          alt={member.name}
                          className="w-7 h-7 rounded-full object-cover border border-slate-200"
                        />
                        <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full ring-1 ring-white" />
                      </div>

                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate flex items-center gap-1">
                          <span>{member.name}</span>
                          {isYou && <span className="text-[9px] font-medium text-slate-400">(You)</span>}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {member.professionalDesignation || member.projectRole}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1">
                      {member.permissions?.isAdmin && (
                        <span title="Project Admin" className="p-1 rounded bg-purple-100 text-purple-700 text-[10px]">
                          <ShieldCheck className="w-3 h-3" />
                        </span>
                      )}
                      {hasFinance ? (
                        <span title="Finance Unlocked" className="p-1 rounded bg-emerald-100 text-emerald-700 text-[10px]">
                          <Unlock className="w-3 h-3" />
                        </span>
                      ) : (
                        <span title="Finance Restricted" className="p-1 rounded bg-rose-50 text-rose-700 text-[10px]">
                          <Lock className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Active Conversation & Composer (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden">
          {/* Active Channel Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/60 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                {activeChannel?.isPrivate ? <Lock className="w-4 h-4" /> : <Hash className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900 truncate">
                    #{activeChannel?.name || 'general-site-desk'}
                  </h3>
                  {activeChannel?.isPrivate && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                      Confidential & Restricted
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 truncate">{activeChannel?.topic}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onOpenTeamModal}
                className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                <span className="hidden sm:inline">Permissions</span>
              </button>
            </div>
          </div>

          {/* Access Restricted Lock View for Private Finance Channel */}
          {isChannelAccessDenied ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4 bg-slate-50/50">
              <div className="w-16 h-16 rounded-3xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shadow-xs">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 className="text-base font-bold text-slate-900">
                  Access Restricted to Verified Finance Professionals
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  This channel contains sensitive interim payment certificates, BOQ valuations, and contractor disbursement audits. Your current project role does not have financial clearance.
                </p>
              </div>

              <div className="p-4 bg-white rounded-2xl border border-slate-200 text-xs text-left max-w-sm space-y-2 shadow-xs">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>How to gain clearance:</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Contact the Project Creator (<strong className="text-slate-800">{project.creatorName || 'Project Director'}</strong>) or an assigned Executive Admin to enable the <span className="font-mono text-emerald-700">"canViewFinance"</span> privilege on your account.
                </p>
              </div>

              <button
                onClick={() => setSelectedChannelId('general-site-desk')}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Return to #general-site-desk
              </button>
            </div>
          ) : (
            <>
              {/* Message Timeline */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                {/* Channel Welcome Notice */}
                <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 text-xs space-y-1">
                  <div className="font-bold text-indigo-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Welcome to #{activeChannel?.name}!</span>
                  </div>
                  <p className="text-indigo-900 text-[11px] leading-relaxed">
                    This is the dedicated channel for {activeChannel?.topic}. Messages and attachments are tamper-evident and synced across all assigned site professionals.
                  </p>
                </div>

                {/* Message List */}
                {currentChannelMessages.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs space-y-1">
                    <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
                    <p className="font-medium text-slate-600">No messages in this channel yet.</p>
                    <p className="text-[11px]">Start the conversation by posting an update or site instruction below.</p>
                  </div>
                ) : (
                  currentChannelMessages.map((msg) => {
                    const isCurrentUser = msg.senderId === currentUser.id;

                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-3 text-xs ${
                          msg.priority === 'SAFETY_CRITICAL'
                            ? 'p-3.5 rounded-2xl bg-rose-50 border border-rose-200'
                            : msg.priority === 'URGENT'
                            ? 'p-3.5 rounded-2xl bg-amber-50 border border-amber-200'
                            : ''
                        }`}
                      >
                        <img
                          src={msg.senderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                          alt={msg.senderName}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0 mt-0.5"
                        />

                        <div className="flex-1 space-y-1 min-w-0">
                          {/* Sender Meta Header */}
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-bold text-slate-900 text-xs">{msg.senderName}</span>
                            <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-slate-100 text-slate-700">
                              {msg.senderProfessionalBadge || msg.senderRole}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>

                            {msg.priority === 'SAFETY_CRITICAL' && (
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-rose-600 text-white flex items-center gap-1">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                <span>SAFETY CRITICAL</span>
                              </span>
                            )}
                            {msg.priority === 'URGENT' && (
                              <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-500 text-slate-950 flex items-center gap-1">
                                <span>URGENT</span>
                              </span>
                            )}
                          </div>

                          {/* Message Body */}
                          <div className="text-slate-800 text-xs leading-relaxed break-words">
                            {msg.content}
                          </div>

                          {/* Attachments (Tasks, Defects, Photos, Voice Notes) */}
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="pt-2 space-y-2">
                              {msg.attachments.map((att) => (
                                <div
                                  key={att.id}
                                  className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between gap-3 text-xs"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                      {att.type === 'TASK' && <CheckCircle2 className="w-4 h-4 text-sky-600" />}
                                      {att.type === 'DEFECT' && <ScanEye className="w-4 h-4 text-rose-600" />}
                                      {att.type === 'SITE_LOG' && <FileText className="w-4 h-4 text-amber-600" />}
                                      {att.type === 'PHOTO' && <ImageIcon className="w-4 h-4 text-teal-600" />}
                                      {att.type === 'AUDIO_VOICE_NOTE' && <Volume2 className="w-4 h-4 text-purple-600" />}
                                    </div>
                                    <div className="min-w-0">
                                      <span className="font-bold text-slate-900 block truncate">{att.title}</span>
                                      <span className="text-[10px] text-slate-400 block">{att.extraMeta || att.type}</span>
                                    </div>
                                  </div>

                                  {att.type === 'TASK' && onNavigateToTab && (
                                    <button
                                      onClick={() => onNavigateToTab('TASKS')}
                                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold shrink-0 cursor-pointer"
                                    >
                                      View Task
                                    </button>
                                  )}
                                  {att.type === 'DEFECT' && onNavigateToTab && (
                                    <button
                                      onClick={() => onNavigateToTab('DEFECTS')}
                                      className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 text-[11px] font-bold shrink-0 cursor-pointer"
                                    >
                                      Inspect Defect
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Quick Reactions */}
                          <div className="flex items-center gap-1 pt-1">
                            {['👍', '🏗️', '⚠️', '📋', '👏'].map((emoji) => (
                              <button
                                key={emoji}
                                onClick={() => handleAddReaction(msg.id, emoji)}
                                className="px-1.5 py-0.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-900 text-xs transition-colors cursor-pointer"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Message Composer Area */}
              <div className="p-3 sm:p-4 border-t border-slate-200 bg-white space-y-3 shrink-0">
                {/* Active Attachment Pill */}
                {selectedAttachment && (
                  <div className="p-2 bg-indigo-50 rounded-xl border border-indigo-200 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip className="w-3.5 h-3.5 text-indigo-600" />
                      <span className="font-bold text-indigo-950 truncate">
                        Attached: {selectedAttachment.title}
                      </span>
                    </div>
                    <button
                      onClick={() => setSelectedAttachment(null)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Priority Selector & Quick Actions */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(15);
                        setPriority((p) => (p === 'NORMAL' ? 'URGENT' : p === 'URGENT' ? 'SAFETY_CRITICAL' : 'NORMAL'));
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                        priority === 'SAFETY_CRITICAL'
                          ? 'bg-rose-600 text-white'
                          : priority === 'URGENT'
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {priority === 'SAFETY_CRITICAL' ? (
                        <>
                          <AlertTriangle className="w-3 h-3" />
                          <span>Safety Notice</span>
                        </>
                      ) : priority === 'URGENT' ? (
                        <span>Urgent Alert</span>
                      ) : (
                        <span>Normal Priority</span>
                      )}
                    </button>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic(15);
                          setShowAttachMenu(!showAttachMenu);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Paperclip className="w-3 h-3" />
                        <span>Attach...</span>
                      </button>

                      {/* Attach Dropdown Menu */}
                      {showAttachMenu && (
                        <div className="absolute bottom-full left-0 mb-2 w-56 bg-white rounded-2xl p-2 shadow-xl border border-slate-200 z-50 space-y-1 text-xs animate-in zoom-in-95">
                          <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase">
                            Attach Project Asset
                          </div>

                          {tasks.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const t = tasks[0];
                                setSelectedAttachment({
                                  id: 'att-task-' + t.id,
                                  type: 'TASK',
                                  title: `Task: ${t.title}`,
                                  extraMeta: `Status: ${t.status} • Assigned: ${t.assignedTo || 'Trade'}`,
                                });
                                setShowAttachMenu(false);
                              }}
                              className="w-full text-left p-2 rounded-xl hover:bg-slate-100 text-slate-800 font-medium flex items-center gap-2 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                              <span className="truncate">Latest Site Task</span>
                            </button>
                          )}

                          {defectRuns.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const d = defectRuns[0]?.defectsDetected?.[0];
                                setSelectedAttachment({
                                  id: 'att-defect-' + (d?.id || Date.now()),
                                  type: 'DEFECT',
                                  title: d?.description || 'Defect Investigation Report',
                                  extraMeta: `Severity: ${d?.severity || 'HIGH'} • Location: ${d?.location || 'Site'}`,
                                });
                                setShowAttachMenu(false);
                              }}
                              className="w-full text-left p-2 rounded-xl hover:bg-slate-100 text-slate-800 font-medium flex items-center gap-2 cursor-pointer"
                            >
                              <ScanEye className="w-3.5 h-3.5 text-rose-600" />
                              <span className="truncate">Defect Audit Photo</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAttachment({
                                id: 'att-photo-' + Date.now(),
                                type: 'PHOTO',
                                title: 'Site Inspection Photo Evidence.jpg',
                                extraMeta: '2.4 MB • High-Res Geo-Tagged Site Capture',
                              });
                              setShowAttachMenu(false);
                            }}
                            className="w-full text-left p-2 rounded-xl hover:bg-slate-100 text-slate-800 font-medium flex items-center gap-2 cursor-pointer"
                          >
                            <ImageIcon className="w-3.5 h-3.5 text-teal-600" />
                            <span>Capture Site Photo</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Voice Note Quick Dispatch */}
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(30);
                      setIsRecordingVoice(!isRecordingVoice);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                      isRecordingVoice
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {isRecordingVoice ? (
                      <>
                        <Mic className="w-3 h-3" />
                        <span>Recording ({voiceDuration}s)...</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3 h-3 text-purple-600" />
                        <span>Voice Note</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Input Text Box and Send Button */}
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder={`Message #${activeChannel?.name || 'channel'}...`}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!inputText.trim() && !selectedAttachment && !isRecordingVoice}
                    className="p-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white font-bold transition-all shadow-xs cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4 text-amber-400" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
