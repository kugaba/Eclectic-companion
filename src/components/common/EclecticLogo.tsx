import React from 'react';

interface EclecticLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showPillars?: boolean;
  className?: string;
  variant?: 'dark' | 'light' | 'monochrome';
}

export const EclecticLogo: React.FC<EclecticLogoProps> = ({
  size = 'md',
  showText = true,
  showPillars = false,
  className = '',
  variant = 'dark',
}) => {
  const dimensions = {
    sm: { icon: 28, text: 'text-xs', sub: 'text-[9px]' },
    md: { icon: 38, text: 'text-sm', sub: 'text-[10px]' },
    lg: { icon: 48, text: 'text-base', sub: 'text-[11px]' },
    xl: { icon: 72, text: 'text-xl', sub: 'text-xs' },
  }[size];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* SVG Icon matching the exact architectural geometric logo */}
      <div
        className="relative flex items-center justify-center shrink-0 rounded-xl overflow-hidden shadow-xs border border-stone-200/80 bg-white"
        style={{ width: dimensions.icon, height: dimensions.icon }}
      >
        <svg
          viewBox="0 0 500 500"
          className="w-full h-full p-0.5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background Crane Outline */}
          <g stroke="#9CA3AF" strokeWidth="3" opacity="0.65" strokeLinecap="round" strokeLinejoin="round">
            {/* Crane Mast */}
            <line x1="115" y1="90" x2="115" y2="240" />
            <line x1="100" y1="90" x2="100" y2="240" />
            <line x1="100" y1="110" x2="115" y2="130" />
            <line x1="115" y1="130" x2="100" y2="150" />
            <line x1="100" y1="150" x2="115" y2="170" />
            <line x1="115" y1="170" x2="100" y2="190" />
            {/* Jib */}
            <line x1="50" y1="130" x2="220" y2="130" strokeWidth="4" />
            <line x1="50" y1="140" x2="200" y2="140" strokeWidth="2.5" />
            {/* Diagonal trusses */}
            <line x1="60" y1="130" x2="75" y2="140" />
            <line x1="75" y1="140" x2="90" y2="130" />
            <line x1="125" y1="130" x2="140" y2="140" />
            <line x1="140" y1="140" x2="155" y2="130" />
            <line x1="155" y1="130" x2="170" y2="140" />
            <line x1="170" y1="140" x2="185" y2="130" />
            {/* Apex & Cables */}
            <polygon points="107,85 100,130 115,130" fill="#9CA3AF" opacity="0.4" />
            <line x1="107" y1="85" x2="50" y2="130" />
            <line x1="107" y1="85" x2="210" y2="130" />
            {/* Hoist & Hook */}
            <line x1="150" y1="140" x2="150" y2="175" strokeWidth="2" />
            <path d="M147 175 C147 182 153 182 153 178 C153 175 150 175 150 172" fill="none" strokeWidth="2.5" />
            {/* Counterweight */}
            <rect x="52" y="132" width="16" height="12" fill="#9CA3AF" />
          </g>

          {/* Left Architectural Building in White & Charcoal */}
          <g filter="drop-shadow(0px 4px 6px rgba(0,0,0,0.12))">
            {/* Building Left Outline */}
            <polygon points="105,230 165,185 165,330 105,330" fill="#2E333D" />
            <polygon points="112,232 160,195 160,326 112,326" fill="#F8FAFC" stroke="#2E333D" strokeWidth="5" />
            {/* Vertical Window Mullions */}
            <rect x="119" y="235" width="6" height="82" fill="#2E333D" />
            <rect x="131" y="226" width="6" height="91" fill="#2E333D" />
            <rect x="143" y="217" width="6" height="100" fill="#2E333D" />
          </g>

          {/* Center Cantilever Sandstone Beige Building Section */}
          <polygon
            points="165,185 230,135 230,305 165,330"
            fill="#D5C5B1"
            stroke="#C0AF99"
            strokeWidth="3"
          />
          {/* Subtle beige window highlights */}
          <rect x="178" y="185" width="22" height="15" fill="#FFFDF8" opacity="0.9" rx="1" />
          <rect x="178" y="210" width="22" height="15" fill="#FFFDF8" opacity="0.9" rx="1" />
          <rect x="178" y="235" width="22" height="15" fill="#FFFDF8" opacity="0.9" rx="1" />
          <rect x="178" y="260" width="22" height="15" fill="#FFFDF8" opacity="0.9" rx="1" />

          {/* Giant Bold Geometric "E" Stroke Structure in Charcoal Slate */}
          <g fill="#2E333D">
            {/* Top Bar of E */}
            <path d="M195 90 L360 90 C395 90 415 110 415 145 L415 165 C415 180 405 190 390 190 L245 190 L245 140 L350 140 C358 140 362 136 362 130 L362 120 C362 114 358 110 350 110 L230 110 L195 90 Z" />
            
            {/* Middle Bar of E */}
            <path d="M245 220 L370 220 C382 220 390 226 390 238 L370 260 L245 260 Z" />

            {/* Bottom Sweep Ramp of E */}
            <path d="M100 330 L420 315 C400 315 385 305 375 285 L260 285 L215 320 L100 330 Z" fill="#CBBBA4" />
            <path d="M85 330 L425 315 C415 322 390 335 340 335 L100 335 Z" fill="#2E333D" />
          </g>
        </svg>
      </div>

      {/* Brand Typography */}
      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span
              className={`font-black tracking-tight font-sans text-stone-900 ${dimensions.text}`}
              style={{ letterSpacing: '0.04em' }}
            >
              ECLECTIC
            </span>
            <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-md bg-[#F4EFE6] text-[#8C765B] border border-[#E2D6C5]">
              PRO
            </span>
          </div>

          <div className="flex items-center gap-1 mt-0.5">
            <span className="h-px w-2.5 bg-[#C5B49D]" />
            <span className={`font-semibold tracking-wider text-stone-500 uppercase ${dimensions.sub}`}>
              Companion
            </span>
            <span className="h-px w-2.5 bg-[#C5B49D]" />
          </div>

          {showPillars && (
            <div className="flex items-center gap-3 mt-1.5 text-[9px] text-stone-400 uppercase tracking-widest font-medium">
              <span>Plan</span>
              <span className="text-stone-300">•</span>
              <span>Build</span>
              <span className="text-stone-300">•</span>
              <span>Track</span>
              <span className="text-stone-300">•</span>
              <span>Deliver</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
