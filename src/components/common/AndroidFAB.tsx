import React, { useState } from 'react';
import {
  Plus,
  Camera,
  FileSignature,
  ShoppingBag,
  ClipboardCheck,
  Share2,
  X,
  Sparkles
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface AndroidFABProps {
  onNavigate: (tab: NavigationTab) => void;
  onOpenDailyReport: () => void;
}

export const AndroidFAB: React.FC<AndroidFABProps> = ({ onNavigate, onOpenDailyReport }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => {
    triggerHaptic('medium');
    setIsOpen(!isOpen);
  };

  const handleAction = (tab?: NavigationTab, callback?: () => void) => {
    triggerHaptic('light');
    setIsOpen(false);
    if (tab) onNavigate(tab);
    if (callback) callback();
  };

  const handleShare = async () => {
    triggerHaptic('success');
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Eclectic Companion Pro — Site Summary',
          text: 'Daily Construction Site Status, SHA-256 Ledger & AI Defect Audit for Royal Gardens Estate.',
          url: window.location.href,
        });
      } catch {
        // Share cancelled or unavailable
      }
    } else {
      onOpenDailyReport();
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end gap-2.5">
      {/* Speed Dial Menu Items */}
      {isOpen && (
        <div className="flex flex-col items-end gap-2 mb-1 animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Action 1: AI Defect Scan */}
          <div className="flex items-center gap-2">
            <span className="bg-slate-900/90 text-white text-[11px] font-medium px-2.5 py-1 rounded-md shadow-md border border-slate-700">
              AI Defect Scan
            </span>
            <button
              onClick={() => handleAction('DEFECTS')}
              className="w-11 h-11 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>

          {/* Action 2: Site Instruction */}
          <div className="flex items-center gap-2">
            <span className="bg-slate-900/90 text-white text-[11px] font-medium px-2.5 py-1 rounded-md shadow-md border border-slate-700">
              Sign Site Log
            </span>
            <button
              onClick={() => handleAction('SITELOG')}
              className="w-11 h-11 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg transition-transform active:scale-95"
            >
              <FileSignature className="w-5 h-5" />
            </button>
          </div>

          {/* Action 3: Order Material */}
          <div className="flex items-center gap-2">
            <span className="bg-slate-900/90 text-white text-[11px] font-medium px-2.5 py-1 rounded-md shadow-md border border-slate-700">
              Buy Material
            </span>
            <button
              onClick={() => handleAction('MARKETPLACE')}
              className="w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
            >
              <ShoppingBag className="w-5 h-5" />
            </button>
          </div>

          {/* Action 4: SIDAP Audit */}
          <div className="flex items-center gap-2">
            <span className="bg-slate-900/90 text-white text-[11px] font-medium px-2.5 py-1 rounded-md shadow-md border border-slate-700">
              SIDAP Audit
            </span>
            <button
              onClick={() => handleAction('SIDAP')}
              className="w-11 h-11 rounded-full bg-sky-600 hover:bg-sky-500 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
            >
              <ClipboardCheck className="w-5 h-5" />
            </button>
          </div>

          {/* Action 5: Native Share */}
          <div className="flex items-center gap-2">
            <span className="bg-slate-900/90 text-white text-[11px] font-medium px-2.5 py-1 rounded-md shadow-md border border-slate-700">
              Share Report
            </span>
            <button
              onClick={handleShare}
              className="w-11 h-11 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Material 3 Floating Action Button (FAB) */}
      <button
        id="android-fab-main"
        onClick={toggle}
        className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-300 active:scale-90 ${
          isOpen
            ? 'bg-slate-900 text-amber-400 rotate-45 border-2 border-amber-400'
            : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-400/30'
        }`}
        aria-label="Quick Android Action"
      >
        <Plus className="w-7 h-7 stroke-[2.5]" />
      </button>
    </div>
  );
};
