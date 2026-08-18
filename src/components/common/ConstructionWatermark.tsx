import React from 'react';

export type ConstructionToolWatermarkType =
  | 'overview'
  | 'pow'
  | 'tasks'
  | 'finance'
  | 'inventory'
  | 'sidap'
  | 'marketplace'
  | 'defects'
  | 'sitelog'
  | 'documents'
  | 'login';

interface ConstructionWatermarkProps {
  type?: ConstructionToolWatermarkType;
  opacity?: number;
}

export const ConstructionWatermark: React.FC<ConstructionWatermarkProps> = ({
  type = 'overview',
  opacity = 0.05, // Subtle, soft construction equipment watermark in warm beige/grey
}) => {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none z-0 flex items-center justify-center"
      aria-hidden="true"
      style={{ opacity }}
    >
      {/* Heavy Machinery & Construction Equipment Watermarks in Beige/Warm Grey */}
      {type === 'overview' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Construction Tower Crane & Excavator Outline */}
          {/* Tower Crane Mast */}
          <line x1="300" y1="120" x2="300" y2="580" strokeWidth="3" />
          <line x1="330" y1="120" x2="330" y2="580" strokeWidth="3" />
          {/* Cross latticework on mast */}
          <line x1="300" y1="140" x2="330" y2="180" />
          <line x1="300" y1="180" x2="330" y2="140" />
          <line x1="300" y1="180" x2="330" y2="220" />
          <line x1="300" y1="220" x2="330" y2="180" />
          <line x1="300" y1="220" x2="330" y2="260" />
          <line x1="300" y1="260" x2="330" y2="220" />
          <line x1="300" y1="260" x2="330" y2="300" />
          <line x1="300" y1="300" x2="330" y2="260" />
          <line x1="300" y1="300" x2="330" y2="340" />
          <line x1="300" y1="340" x2="330" y2="300" />
          <line x1="300" y1="340" x2="330" y2="380" />
          <line x1="300" y1="380" x2="330" y2="340" />
          <line x1="300" y1="380" x2="330" y2="420" />
          <line x1="300" y1="420" x2="330" y2="380" />
          <line x1="300" y1="420" x2="330" y2="460" />
          <line x1="300" y1="460" x2="330" y2="420" />
          <line x1="300" y1="460" x2="330" y2="500" />
          <line x1="300" y1="500" x2="330" y2="460" />
          <line x1="300" y1="500" x2="330" y2="540" />
          <line x1="300" y1="540" x2="330" y2="500" />
          {/* Crane Jib */}
          <line x1="160" y1="120" x2="720" y2="120" strokeWidth="3" />
          <line x1="160" y1="100" x2="315" y2="60" strokeWidth="2" />
          <line x1="315" y1="60" x2="720" y2="120" strokeWidth="2" />
          {/* Crane Cab */}
          <rect x="290" y="125" width="50" height="40" strokeWidth="1.5" />
          {/* Trolley and Hook */}
          <rect x="540" y="120" width="30" height="15" fill="currentColor" fillOpacity="0.1" />
          <line x1="555" y1="135" x2="555" y2="280" strokeDasharray="3 3" />
          <path d="M 555 280 L 555 310 A 15 15 0 0 1 540 325 A 15 15 0 0 1 525 310" strokeWidth="2.5" />
          
          {/* Ground Excavator Silhouette */}
          <rect x="560" y="480" width="180" height="45" strokeWidth="2" />
          {/* Tracks */}
          <line x1="550" y1="545" x2="750" y2="545" strokeWidth="3" />
          <line x1="550" y1="525" x2="750" y2="525" strokeWidth="2" />
          <circle cx="570" cy="535" r="10" />
          <circle cx="610" cy="535" r="10" />
          <circle cx="650" cy="535" r="10" />
          <circle cx="690" cy="535" r="10" />
          <circle cx="730" cy="535" r="10" />
          {/* Excavator Cab & Boom */}
          <rect x="620" y="430" width="100" height="50" strokeWidth="1.5" />
          <line x1="620" y1="450" x2="480" y2="360" strokeWidth="4" />
          <line x1="480" y1="360" x2="420" y2="440" strokeWidth="3.5" />
          {/* Bucket */}
          <polygon points="420,440 370,470 380,510 430,490" strokeWidth="2" fill="currentColor" fillOpacity="0.05" />
          
          {/* Ground Baseline */}
          <line x1="80" y1="580" x2="820" y2="580" strokeWidth="1.5" strokeDasharray="6 6" />
        </svg>
      )}

      {type === 'pow' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Heavy Bulldozer / Crawler Tractor & Leveling Grade */}
          {/* Bulldozer blade */}
          <polygon points="180,360 210,360 210,540 180,540" strokeWidth="3" fill="currentColor" fillOpacity="0.08" />
          <line x1="210" y1="460" x2="340" y2="480" strokeWidth="4" />
          {/* Bulldozer body and cab */}
          <rect x="300" y="380" width="220" height="110" strokeWidth="2" />
          <rect x="360" y="300" width="130" height="80" strokeWidth="2" />
          <polygon points="380,320 470,320 460,370 380,370" strokeWidth="1.2" fill="currentColor" fillOpacity="0.05" />
          {/* Exhaust stack */}
          <line x1="330" y1="380" x2="330" y2="280" strokeWidth="3" />
          {/* Tracks */}
          <polygon points="280,490 540,490 560,540 260,540" strokeWidth="2.5" />
          <circle cx="300" cy="515" r="14" />
          <circle cx="350" cy="515" r="14" />
          <circle cx="400" cy="515" r="14" />
          <circle cx="450" cy="515" r="14" />
          <circle cx="500" cy="515" r="14" />
          
          {/* Theodolite / Total Station Survey Tripod in background */}
          <line x1="720" y1="280" x2="640" y2="540" strokeWidth="2" />
          <line x1="720" y1="280" x2="720" y2="540" strokeWidth="2" />
          <line x1="720" y1="280" x2="800" y2="540" strokeWidth="2" />
          <rect x="690" y="240" width="60" height="40" strokeWidth="2" />
          <circle cx="720" cy="260" r="12" />
        </svg>
      )}

      {type === 'tasks' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Backhoe Loader & Structural Rebar Grid */}
          <rect x="320" y="380" width="200" height="120" strokeWidth="2" />
          {/* Front loader arm */}
          <line x1="480" y1="440" x2="680" y2="400" strokeWidth="4" />
          <line x1="680" y1="400" x2="740" y2="480" strokeWidth="4" />
          {/* Front shovel */}
          <polygon points="740,460 800,460 790,540 730,540" strokeWidth="2.5" fill="currentColor" fillOpacity="0.05" />
          {/* Large back wheel & small front wheel */}
          <circle cx="370" cy="510" r="38" strokeWidth="3" />
          <circle cx="370" cy="510" r="16" />
          <circle cx="580" cy="520" r="26" strokeWidth="2.5" />
          {/* Cab */}
          <polygon points="360,380 480,380 460,280 380,280" strokeWidth="2" />
          {/* Rear Backhoe boom */}
          <line x1="320" y1="440" x2="190" y2="340" strokeWidth="3.5" />
          <line x1="190" y1="340" x2="140" y2="420" strokeWidth="3" />
          <polygon points="140,420 100,450 110,480 150,460" strokeWidth="2" fill="currentColor" fillOpacity="0.05" />
        </svg>
      )}

      {type === 'finance' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Mobile Crane with Telescopic Boom & Heavy Counterweight */}
          {/* Truck chassis */}
          <rect x="220" y="440" width="460" height="60" strokeWidth="2.5" />
          {/* Wheels (3 axles) */}
          <circle cx="280" cy="520" r="22" strokeWidth="2.5" />
          <circle cx="340" cy="520" r="22" strokeWidth="2.5" />
          <circle cx="560" cy="520" r="22" strokeWidth="2.5" />
          <circle cx="620" cy="520" r="22" strokeWidth="2.5" />
          {/* Front cab */}
          <polygon points="610,440 680,440 670,380 610,380" strokeWidth="2" />
          {/* Upper rotating structure & Telescopic Crane Boom */}
          <rect x="260" y="380" width="140" height="60" strokeWidth="2" />
          <polygon points="360,390 740,160 760,190 380,420" strokeWidth="3" fill="currentColor" fillOpacity="0.05" />
          {/* Cable and hook */}
          <line x1="750" y1="175" x2="750" y2="340" strokeDasharray="4 4" strokeWidth="1.5" />
          <circle cx="750" cy="350" r="8" />
          <path d="M 750 358 L 750 380 A 12 12 0 0 1 738 392" strokeWidth="2.5" />
        </svg>
      )}

      {type === 'inventory' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Heavy Duty Forklift & Material Stacks */}
          <rect x="360" y="400" width="180" height="100" strokeWidth="2" />
          {/* Roll cage / Cabin */}
          <line x1="390" y1="400" x2="410" y2="290" strokeWidth="3" />
          <line x1="490" y1="400" x2="480" y2="290" strokeWidth="3" />
          <line x1="400" y1="290" x2="500" y2="290" strokeWidth="3" />
          {/* Counterweight */}
          <polygon points="360,400 320,430 320,490 360,500" strokeWidth="2" fill="currentColor" fillOpacity="0.08" />
          {/* Front Mast & Fork Tines */}
          <line x1="570" y1="260" x2="570" y2="510" strokeWidth="4" />
          <line x1="590" y1="260" x2="590" y2="510" strokeWidth="4" />
          <rect x="560" y="440" width="40" height="30" strokeWidth="2" />
          <line x1="590" y1="470" x2="720" y2="470" strokeWidth="4" />
          {/* Pallet on forks */}
          <rect x="610" y="380" width="120" height="90" strokeWidth="2" fill="currentColor" fillOpacity="0.05" />
          {/* Wheels */}
          <circle cx="390" cy="515" r="22" strokeWidth="2.5" />
          <circle cx="530" cy="515" r="22" strokeWidth="2.5" />
        </svg>
      )}

      {type === 'sidap' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Heavy Drilling Rig / Pile Driver on Site */}
          <rect x="360" y="460" width="220" height="60" strokeWidth="2.5" />
          {/* Crawler Tracks */}
          <polygon points="340,510 600,510 610,550 330,550" strokeWidth="2.5" />
          {/* Vertical Drill Mast Tower */}
          <line x1="600" y1="100" x2="600" y2="500" strokeWidth="4" />
          <line x1="620" y1="100" x2="620" y2="500" strokeWidth="4" />
          {/* Mast horizontal bracing */}
          <line x1="600" y1="160" x2="620" y2="160" strokeWidth="2" />
          <line x1="600" y1="220" x2="620" y2="220" strokeWidth="2" />
          <line x1="600" y1="280" x2="620" y2="280" strokeWidth="2" />
          <line x1="600" y1="340" x2="620" y2="340" strokeWidth="2" />
          <line x1="600" y1="400" x2="620" y2="400" strokeWidth="2" />
          {/* Drill Auger Screw */}
          <line x1="610" y1="180" x2="610" y2="560" strokeWidth="2" />
          <path d="M 600 240 Q 610 260 620 280 Q 610 300 600 320 Q 610 340 620 360 Q 610 380 600 400" strokeWidth="2" />
          {/* Diagonal Mast Support */}
          <line x1="440" y1="460" x2="600" y2="240" strokeWidth="3" />
        </svg>
      )}

      {type === 'marketplace' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Transit Concrete Mixer Truck */}
          <rect x="220" y="440" width="460" height="60" strokeWidth="2.5" />
          {/* Wheels */}
          <circle cx="270" cy="520" r="22" strokeWidth="2.5" />
          <circle cx="330" cy="520" r="22" strokeWidth="2.5" />
          <circle cx="580" cy="520" r="22" strokeWidth="2.5" />
          <circle cx="640" cy="520" r="22" strokeWidth="2.5" />
          {/* Front Cab */}
          <polygon points="590,440 680,440 670,360 590,360" strokeWidth="2" />
          <rect x="605" y="375" width="50" height="35" strokeWidth="1.2" />
          {/* Revolving Mixing Drum */}
          <polygon points="260,420 340,320 540,350 480,440" strokeWidth="3" fill="currentColor" fillOpacity="0.06" />
          <ellipse cx="400" cy="380" rx="90" ry="60" transform="rotate(-15 400 380)" strokeWidth="1.5" strokeDasharray="6 6" />
          {/* Discharge Chute */}
          <polygon points="230,420 270,410 260,460 210,480" strokeWidth="2" />
        </svg>
      )}

      {type === 'defects' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Road Roller / Soil Compactor & Safety Hard Hat */}
          {/* Compactor Large Front Steel Drum */}
          <circle cx="280" cy="480" r="55" strokeWidth="3.5" />
          <circle cx="280" cy="480" r="20" />
          {/* Main frame */}
          <rect x="330" y="430" width="260" height="60" strokeWidth="2.5" />
          <circle cx="530" cy="500" r="35" strokeWidth="3" />
          {/* Operator Cab & ROPS Canopy */}
          <polygon points="400,430 510,430 490,320 420,320" strokeWidth="2" />
          {/* Hard Hat in sky */}
          <path d="M 680 240 Q 680 150 780 150 Q 880 150 880 240 Z" strokeWidth="2" fill="currentColor" fillOpacity="0.05" />
          <rect x="650" y="240" width="260" height="15" strokeWidth="2" />
        </svg>
      )}

      {type === 'sitelog' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Dump Truck / Haul Truck & Surveyor Level */}
          <rect x="220" y="460" width="460" height="50" strokeWidth="2.5" />
          {/* Wheels */}
          <circle cx="290" cy="530" r="26" strokeWidth="3" />
          <circle cx="360" cy="530" r="26" strokeWidth="3" />
          <circle cx="610" cy="530" r="26" strokeWidth="3" />
          {/* Cab */}
          <polygon points="560,460 670,460 660,370 560,370" strokeWidth="2" />
          {/* Tipping Dump Bed Container */}
          <polygon points="200,440 520,440 540,330 180,330" strokeWidth="3" fill="currentColor" fillOpacity="0.05" />
          {/* Hydraulic Ram */}
          <line x1="420" y1="460" x2="380" y2="400" strokeWidth="4" />
        </svg>
      )}

      {type === 'documents' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Boom Lift / Scissor Lift Platform & Structural Columns */}
          {/* Wheeled base */}
          <rect x="360" y="490" width="200" height="40" strokeWidth="2.5" />
          <circle cx="390" cy="540" r="18" strokeWidth="2.5" />
          <circle cx="530" cy="540" r="18" strokeWidth="2.5" />
          {/* Scissor cross mechanisms */}
          <line x1="390" y1="490" x2="530" y2="420" strokeWidth="3" />
          <line x1="530" y1="490" x2="390" y2="420" strokeWidth="3" />
          <line x1="390" y1="420" x2="530" y2="350" strokeWidth="3" />
          <line x1="530" y1="420" x2="390" y2="350" strokeWidth="3" />
          <line x1="390" y1="350" x2="530" y2="280" strokeWidth="3" />
          <line x1="530" y1="350" x2="390" y2="280" strokeWidth="3" />
          {/* Aerial Work Platform / Basket */}
          <rect x="360" y="210" width="200" height="70" strokeWidth="2.5" fill="currentColor" fillOpacity="0.05" />
          <line x1="360" y1="245" x2="560" y2="245" strokeWidth="1.5" />
        </svg>
      )}

      {type === 'login' && (
        <svg className="w-full h-full text-[#9C8E7E]" viewBox="0 0 900 700" fill="none" stroke="currentColor" strokeWidth="1.2">
          {/* Skyline of Tower Cranes, Concrete Mixers & High-rise Framework */}
          <line x1="60" y1="580" x2="840" y2="580" strokeWidth="2" />
          {/* Building frame */}
          <rect x="180" y="240" width="160" height="340" strokeWidth="1.5" />
          <rect x="380" y="160" width="180" height="420" strokeWidth="1.5" />
          <rect x="600" y="300" width="140" height="280" strokeWidth="1.5" />
          {/* Tower crane on center building */}
          <line x1="470" y1="60" x2="470" y2="160" strokeWidth="2.5" />
          <line x1="340" y1="80" x2="620" y2="80" strokeWidth="2.5" />
          <line x1="340" y1="80" x2="470" y2="60" strokeWidth="1.5" />
          <line x1="470" y1="60" x2="580" y2="80" strokeWidth="1.5" />
          <line x1="540" y1="80" x2="540" y2="220" strokeDasharray="3 3" />
          <circle cx="540" cy="225" r="5" />
        </svg>
      )}
    </div>
  );
};
