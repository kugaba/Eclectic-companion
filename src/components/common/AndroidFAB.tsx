import React, { useState } from 'react';
import {
  Plus,
  Camera,
  FileSignature,
  ShoppingBag,
  ClipboardCheck,
  Share2,
  X,
} from 'lucide-react';
import { NavigationTab } from '../../types';
import { triggerHaptic } from '../../utils/haptics';

interface AndroidFABProps {
  onNavigate: (tab: NavigationTab) => void;
  onOpenDailyReport: () => void;
}

export const AndroidFAB: React.FC<AndroidFABProps> = ({
  onNavigate,
  onOpenDailyReport,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => {
    triggerHaptic(20);
    setIsOpen(!isOpen);
  };

  const handleAction = (tab?: NavigationTab, callback?: () => void) => {
    triggerHaptic(30);
    setIsOpen(false);
    if (tab) onNavigate(tab);
    if (callback) callback();
  };

  const handleShare = async () => {
    triggerHaptic(30);
    setIsOpen(false);
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Eclectic Construction Pro - Site Report',
          text: 'Daily site progress log, CPM status, and QA inspections.',
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share dismissed');
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Project link copied to clipboard!');
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end gap-2.5">
      {/* Speed Dial Menu Items */}
      {isOpen && (
        <div className="flex flex-col items-end gap-2 mb-1 animate-in fade-in slide-in-from-bottom-5 duration-150">
          {/* Action 1: AI Defect Scan */}
          <div className="flex items-center gap-2">
            <span className="bg-white text-stone-900 text-[11px] font-semibold px-2.5 py-1 shadow-2xs border border-stone-300">
              AI Defect Scan
            </span>
            <button
              onClick={() => handleAction('DEFECTS')}
              className="w-10 h-10 bg-stone-800 hover:bg-stone-900 text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 border border-stone-900 cursor-pointer"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>

          {/* Action 2: Site Instruction */}
          <div className="flex items-center gap-2">
            <span className="bg-white text-stone-900 text-[11px] font-semibold px-2.5 py-1 shadow-2xs border border-stone-300">
              Sign Site Log
            </span>
            <button
              onClick={() => handleAction('SITELOG')}
              className="w-10 h-10 bg-stone-800 hover:bg-stone-900 text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 border border-stone-900 cursor-pointer"
            >
              <FileSignature className="w-5 h-5" />
            </button>
          </div>

          {/* Action 3: Order Material */}
          <div className="flex items-center gap-2">
            <span className="bg-white text-stone-900 text-[11px] font-semibold px-2.5 py-1 shadow-2xs border border-stone-300">
              Buy Material
            </span>
            <button
              onClick={() => handleAction('MARKETPLACE')}
              className="w-10 h-10 bg-stone-800 hover:bg-stone-900 text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 border border-stone-900 cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
            </button>
          </div>

          {/* Action 4: SIDAP Audit */}
          <div className="flex items-center gap-2">
            <span className="bg-white text-stone-900 text-[11px] font-semibold px-2.5 py-1 shadow-2xs border border-stone-300">
              SIDAP Audit
            </span>
            <button
              onClick={() => handleAction('SIDAP')}
              className="w-10 h-10 bg-stone-800 hover:bg-stone-900 text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 border border-stone-900 cursor-pointer"
            >
              <ClipboardCheck className="w-5 h-5" />
            </button>
          </div>

          {/* Action 5: Share */}
          <div className="flex items-center gap-2">
            <span className="bg-white text-stone-900 text-[11px] font-semibold px-2.5 py-1 shadow-2xs border border-stone-300">
              Share Report
            </span>
            <button
              onClick={handleShare}
              className="w-10 h-10 bg-[#FAF8F5] hover:bg-white text-stone-800 flex items-center justify-center shadow-xs transition-transform active:scale-95 border border-stone-300 cursor-pointer"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Floating Action Button (FAB) with straight-line edges in stone/beige */}
      <button
        id="android-fab-main"
        onClick={toggle}
        className={`w-12 h-12 flex items-center justify-center shadow-md transition-all duration-200 active:scale-90 cursor-pointer border ${
          isOpen
            ? 'bg-stone-900 text-white rotate-45 border-stone-900'
            : 'bg-stone-900 hover:bg-stone-800 text-white border-stone-800'
        }`}
        aria-label="Quick Action"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>
    </div>
  );
};
