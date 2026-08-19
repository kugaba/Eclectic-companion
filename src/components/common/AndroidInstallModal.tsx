import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Download,
  CheckCircle2,
  Share,
  PlusSquare,
  ShieldCheck,
  Zap,
  WifiOff,
  X,
  Copy,
  Check
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';

interface AndroidInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidInstallModal: React.FC<AndroidInstallModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleDownloadIcon = (size: number) => {
    triggerHaptic('light');
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#0F172A');
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Blueprint grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.lineWidth = size * 0.005;
    const step = size / 10;
    for (let i = step; i < size; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
    }

    // Outer Hexagon Frame
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = size * 0.035;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const r = size * 0.32;
    for (let a = 0; a < 6; a++) {
      const angle = (a * Math.PI) / 3 - Math.PI / 6;
      const x = r * Math.cos(angle);
      const y = r * Math.sin(angle);
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Tower silhouette
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(-size * 0.14, size * 0.18);
    ctx.lineTo(0, -size * 0.22);
    ctx.lineTo(size * 0.14, size * 0.18);
    ctx.lineTo(size * 0.06, size * 0.18);
    ctx.lineTo(0, -size * 0.06);
    ctx.lineTo(-size * 0.06, size * 0.18);
    ctx.closePath();
    ctx.fill();

    // Crown Caliper
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, -size * 0.23, size * 0.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Trigger instant browser download
    const link = document.createElement('a');
    link.download = `icon-${size}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    triggerHaptic('success');
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    }
  };

  const handleCopyLink = () => {
    triggerHaptic('light');
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 text-white shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Icon */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-400/20 shrink-0">
            <Smartphone className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">Eclectic Companion Pro</h3>
              <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Android PWA
              </span>
            </div>
            <p className="text-xs text-slate-400">Install as a Native Android Application</p>
          </div>
        </div>

        {/* Native Android Features */}
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          <div className="p-2.5 bg-slate-800/80 border border-slate-700/60 rounded-xl text-center">
            <Zap className="w-4 h-4 text-amber-400 mx-auto mb-1" />
            <div className="text-[11px] font-semibold text-white">Full Screen</div>
            <div className="text-[9px] text-slate-400">Zero URL bar</div>
          </div>
          <div className="p-2.5 bg-slate-800/80 border border-slate-700/60 rounded-xl text-center">
            <WifiOff className="w-4 h-4 text-sky-400 mx-auto mb-1" />
            <div className="text-[11px] font-semibold text-white">Offline Ready</div>
            <div className="text-[9px] text-slate-400">Site caching</div>
          </div>
          <div className="p-2.5 bg-slate-800/80 border border-slate-700/60 rounded-xl text-center">
            <ShieldCheck className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
            <div className="text-[11px] font-semibold text-white">SHA-256</div>
            <div className="text-[9px] text-slate-400">Local vault</div>
          </div>
        </div>

        {/* Android Installation Steps */}
        <div className="bg-slate-800/50 border border-slate-700/80 rounded-2xl p-4 mb-5 space-y-3">
          <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <span>How to install on Android Chrome</span>
          </div>

          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-700 text-amber-400 font-bold flex items-center justify-center shrink-0 text-[10px]">
                1
              </span>
              <span>
                Tap the <strong>Chrome Menu (⋮)</strong> icon in the top right corner of your browser.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-700 text-amber-400 font-bold flex items-center justify-center shrink-0 text-[10px]">
                2
              </span>
              <span>
                Tap <strong>&ldquo;Install app&rdquo;</strong> or <strong>&ldquo;Add to Home screen&rdquo;</strong>.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-slate-700 text-amber-400 font-bold flex items-center justify-center shrink-0 text-[10px]">
                3
              </span>
              <span>
                Tap <strong>Install</strong>. The app icon will appear directly on your Android home screen and app drawer.
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          {deferredPrompt ? (
            <button
              onClick={handleInstallClick}
              className="flex-1 py-3 px-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95"
            >
              <Download className="w-4 h-4" />
              One-Tap Install Android App
            </button>
          ) : (
            <button
              onClick={handleCopyLink}
              className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 border border-slate-700 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'App Link Copied!' : 'Copy Link for Android'}
            </button>
          )}

          <button
            onClick={() => handleDownloadIcon(512)}
            className="py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow"
          >
            <Download className="w-4 h-4" />
            Download 512x512 Icon (PNG)
          </button>

          <button
            onClick={onClose}
            className="py-3 px-4 bg-slate-800/60 hover:bg-slate-800 text-slate-300 font-semibold text-xs rounded-xl transition-colors border border-slate-700"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
