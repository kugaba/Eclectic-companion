import React, { useState, useEffect } from 'react';
import { Wifi, BatteryMedium, Signal } from 'lucide-react';

export const AndroidStatusBar: React.FC = () => {
  const [timeStr, setTimeStr] = useState<string>('09:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-7 bg-slate-950 text-slate-200 text-xs px-4 flex items-center justify-between select-none z-50 shrink-0 font-medium tracking-tight border-b border-slate-800/40">
      {/* Left: Current Time */}
      <div className="flex items-center gap-2">
        <span className="font-semibold text-[11px] tracking-wide text-white">{timeStr}</span>
        <div className="hidden sm:flex items-center gap-1 opacity-70">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
          <span className="text-[9px] uppercase font-bold text-amber-300">Site Mode</span>
        </div>
      </div>

      {/* Right: Network, 5G, Battery */}
      <div className="flex items-center gap-2 text-slate-300">
        <span className="text-[10px] font-bold text-slate-400">5G</span>
        <Signal className="w-3 h-3 text-slate-200" />
        <Wifi className="w-3.5 h-3.5 text-slate-200" />
        <div className="flex items-center gap-1">
          <span className="text-[10px] font-medium text-slate-300">98%</span>
          <BatteryMedium className="w-3.5 h-3.5 text-emerald-400" />
        </div>
      </div>
    </div>
  );
};
