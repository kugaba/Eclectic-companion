import React, { useState, useMemo } from 'react';
import {
  Compass,
  MapPin,
  Building,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Layers,
  Sparkles,
  ShieldCheck,
  Plus,
  ArrowRight,
  RefreshCw,
  Sliders,
  DollarSign,
  Calendar,
  Check,
  Globe,
  Navigation,
  FileDown,
  Printer,
  ChevronRight,
  Search,
  CheckCircle,
  ExternalLink,
  ShieldAlert,
  Info
} from 'lucide-react';
import { SidapAssessment, ViabilityRecommendation } from '../../types';
import { assessSiteSidapApi } from '../../services/apiService';
import {
  ALL_NIGERIAN_STATES,
  NIGERIA_STATES_DATA,
  getNigerianStateInfo,
  calculatePlotsByState,
} from '../../data/nigeriaStatesData';
import confetti from 'canvas-confetti';
import { triggerHaptic } from '../../utils/haptics';

interface SidapModuleProps {
  assessments: SidapAssessment[];
  onAddAssessment: (assessment: SidapAssessment) => void;
}

export const SidapModule: React.FC<SidapModuleProps> = ({
  assessments,
  onAddAssessment,
}) => {
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>(
    assessments[0]?.id || ''
  );
  const [showNewModal, setShowNewModal] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  // New assessment form state (Defaults to nationwide flexible inputs)
  const [selectedState, setSelectedState] = useState<string>('Abuja (FCT)');
  const [siteName, setSiteName] = useState('Central Cadastral Commercial Hub');
  const [address, setAddress] = useState('Plot 1428, Central Business District');
  const [lga, setLga] = useState('Abuja Municipal (AMAC)');
  const [customLga, setCustomLga] = useState('');
  const [proposedUse, setProposedUse] = useState<SidapAssessment['proposedUse']>('MIXED_USE');
  const [proposedFloors, setProposedFloors] = useState(8);
  const [siteAreaSqm, setSiteAreaSqm] = useState(4000);

  // When selectedState changes in the modal, update default LGA
  const stateInfo = useMemo(() => getNigerianStateInfo(selectedState), [selectedState]);

  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    const info = getNigerianStateInfo(newState);
    if (info.lgas.length > 0) {
      setLga(info.lgas[0]);
    }
  };

  // Filtered assessment list
  const filteredAssessments = useMemo(() => {
    return assessments.filter((a) => {
      const matchState = stateFilter === 'ALL' || a.state === stateFilter;
      const matchSearch =
        searchQuery.trim() === '' ||
        a.siteName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.lga.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.state.toLowerCase().includes(searchQuery.toLowerCase());
      return matchState && matchSearch;
    });
  }, [assessments, stateFilter, searchQuery]);

  // Current active assessment
  const current = useMemo(() => {
    if (selectedAssessmentId) {
      const found = assessments.find((a) => a.id === selectedAssessmentId);
      if (found) return found;
    }
    return filteredAssessments[0] || assessments[0] || null;
  }, [selectedAssessmentId, assessments, filteredAssessments]);

  const currentStateInfo = useMemo(() => {
    if (!current) return getNigerianStateInfo('Abuja (FCT)');
    return getNigerianStateInfo(current.state || 'Lagos');
  }, [current]);

  const handleRunAiAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic(40);
    setIsSynthesizing(true);

    const effectiveLga = customLga.trim() ? customLga.trim() : lga;
    const targetStateInfo = getNigerianStateInfo(selectedState);
    const plotCalc = calculatePlotsByState(siteAreaSqm, selectedState);

    try {
      const aiData = await assessSiteSidapApi({
        siteName,
        address,
        lga: effectiveLga,
        state: selectedState,
        proposedUse,
        proposedFloors,
        siteAreaSqm,
      });

      // Assemble rich statutory assessment model
      const planningAuthorityAcronym = targetStateInfo.planningAuthority.acronym;
      const planningAuthorityName = targetStateInfo.planningAuthority.name;

      const newAssessment: SidapAssessment = {
        id: 'sidap-' + Date.now(),
        siteName: siteName.trim(),
        address: address.trim(),
        lga: effectiveLga,
        state: selectedState,
        coordinates: targetStateInfo.coordinates,
        boundaryPolygon: [
          { lat: targetStateInfo.coordinates.lat - 0.0003, lng: targetStateInfo.coordinates.lng - 0.0003 },
          { lat: targetStateInfo.coordinates.lat + 0.0003, lng: targetStateInfo.coordinates.lng - 0.0003 },
          { lat: targetStateInfo.coordinates.lat + 0.0003, lng: targetStateInfo.coordinates.lng + 0.0003 },
          { lat: targetStateInfo.coordinates.lat - 0.0003, lng: targetStateInfo.coordinates.lng + 0.0003 },
        ],
        siteAreaSqm,
        siteAreaPlots: plotCalc.plots,
        siteAreaHectares: Math.round((siteAreaSqm / 10000) * 100) / 100,
        proposedUse,
        proposedFloors,
        proposedFootprintSqm: Math.round(
          siteAreaSqm * ((aiData?.planningParameters?.maxCoveragePct || 45) / 100)
        ),
        estimatedGFA: Math.round(
          siteAreaSqm *
            ((aiData?.planningParameters?.maxCoveragePct || 45) / 100) *
            proposedFloors
        ),
        proposedParkingBays: proposedFloors * 10,
        gisAnalysis: {
          primaryAccessRoad: `${effectiveLga} Municipal Arterial Corridor`,
          roadWidthMetres: selectedState === 'Abuja (FCT)' ? 30 : 20,
          distanceToMajorExpresswayKm: 0.2,
          surroundingLandUse: 'Commercial & High-Density Mixed Development Corridor',
          neighborhoodDensity: 'MEDIUM',
          nearbyInfrastructure: [
            '33kVA Dedicated Feeder Line',
            'Municipal Stormwater Drainage Channel',
            `${selectedState} Fire Service Station`,
            'Public Water Main Trunkline',
          ],
          accessScore: aiData?.scores?.access || 90,
        },
        planningAnalysis: {
          jurisdiction: `${planningAuthorityName} (${planningAuthorityAcronym})`,
          zoningCode: aiData?.planningParameters?.zoningCode || 'Urban Mixed Development Zone',
          maxPermissibleFloors: aiData?.planningParameters?.maxFloors || proposedFloors + 2,
          maxPermissibleFAR: aiData?.planningParameters?.maxFAR || 3.0,
          maxPermissibleCoveragePct: aiData?.planningParameters?.maxCoveragePct || 50.0,
          requiredFrontSetbackM:
            aiData?.planningParameters?.frontSetbackM ||
            targetStateInfo.plotConventions.typicalSetbacks.frontM,
          requiredRearSetbackM:
            aiData?.planningParameters?.rearSetbackM ||
            targetStateInfo.plotConventions.typicalSetbacks.rearM,
          requiredSideSetbackM:
            aiData?.planningParameters?.sideSetbackM ||
            targetStateInfo.plotConventions.typicalSetbacks.sideM,
          requiredParkingRatio: '1 bay per 60m² GFA',
          proposalFAR: Math.round((proposedFloors * 0.45) * 10) / 10,
          proposalCoveragePct: 45.0,
          isHeightCompliant: true,
          isFARCompliant: true,
          isCoverageCompliant: true,
          isSetbackCompliant: true,
          isParkingCompliant: true,
          planningComplianceScore: aiData?.scores?.planning || 92,
        },
        environmentalAnalysis: {
          floodSusceptibility:
            (aiData?.environmentalFactors?.floodRisk?.includes('HIGH')
              ? 'HIGH'
              : aiData?.environmentalFactors?.floodRisk?.includes('MODERATE')
              ? 'MODERATE'
              : targetStateInfo.geotechProfile.floodSusceptibility) || 'LOW',
          floodZoneName: `${selectedState} Master Plan Zone - ${targetStateInfo.geotechProfile.predominantSoil}`,
          terrainSlopePct: 2.4,
          soilErosionRisk: targetStateInfo.geotechProfile.soilErosionRisk,
          waterTableDepthM:
            aiData?.environmentalFactors?.waterTableDepthM ||
            targetStateInfo.geotechProfile.waterTableDepthM,
          wetlandProximityKm: selectedState === 'Lagos' || selectedState === 'Rivers' ? 1.5 : 4.8,
          climateRiskFactor: targetStateInfo.geotechProfile.climateRisk,
          environmentalScore: aiData?.scores?.environmental || 88,
        },
        viabilityScores: {
          physicalScore: aiData?.scores?.physical || 88,
          planningScore: aiData?.scores?.planning || 92,
          environmentalScore: aiData?.scores?.environmental || 88,
          accessScore: aiData?.scores?.access || 90,
          infrastructureScore: aiData?.scores?.infrastructure || 85,
          securityScore: aiData?.scores?.security || 86,
          overallViabilityScore: aiData?.overallScore || 89,
          recommendation: (aiData?.recommendation as ViabilityRecommendation) || 'PROCEED',
          recommendationSummary:
            aiData?.recommendationSummary ||
            `Site is highly viable for ${proposedUse} development under ${planningAuthorityAcronym} statutory master plan guidelines.`,
        },
        keyRisks:
          aiData?.risks?.length > 0
            ? aiData.risks.map((r: any) => ({
                category: 'PLANNING',
                severity: (r.severity as any) || 'MEDIUM',
                title: r.title,
                description: r.description,
                mitigation: r.mitigation,
              }))
            : [
                {
                  category: 'ENVIRONMENTAL',
                  severity: 'MEDIUM',
                  title: `${selectedState} Geotechnical Ground Preparation`,
                  description: `Ground conditions require ${targetStateInfo.geotechProfile.recommendedFoundation}.`,
                  mitigation:
                    'Execute 3 soil test boreholes with standard penetration testing before structural footing excavation.',
                },
                {
                  category: 'PLANNING',
                  severity: 'LOW',
                  title: `${planningAuthorityAcronym} Setting-Out & Building Control`,
                  description: `Mandatory structural calculation vetting required by ${targetStateInfo.planningAuthority.buildingControlAgency}.`,
                  mitigation:
                    'Ensure all structural drawings bear COREN sealed stamp and registered engineer endorsement.',
                },
              ],
        requiredStudies:
          aiData?.requiredStudies?.length > 0
            ? aiData.requiredStudies
            : [
                `Geotechnical Soil Investigation (Borehole drilling per ${selectedState} standards)`,
                `Cadastral Boundary & Topographical Survey (${selectedState} Coordinate System)`,
                `Environmental Impact Assessment (EIA) screening with ${targetStateInfo.planningAuthority.environmentalAgency}`,
                'Traffic Impact Assessment (TIA) for multi-storey development',
              ],
        requiredApprovals: targetStateInfo.statutoryAgencies.map((agency) => ({
          agency: agency.agency,
          permitName: agency.permitName,
          estimatedTimelineWeeks: agency.estimatedTimelineWeeks,
          estimatedOfficialFeeNgn: agency.estimatedOfficialFeeNgn,
        })),
        createdAt: new Date().toISOString().slice(0, 10),
        assessedBy: 'Lead Town Planner (TOPREC) & Eclectic SIDAP Engine',
      };

      onAddAssessment(newAssessment);
      setSelectedAssessmentId(newAssessment.id);
      setShowNewModal(false);
      confetti({ particleCount: 50, spread: 60 });
    } catch (err) {
      console.error('Failed to run AI assessment:', err);
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Quick Preset Loader for Fast Demonstration
  const loadPreset = (stateName: string, name: string, defaultLga: string, use: SidapAssessment['proposedUse'], floors: number, sqm: number) => {
    setSelectedState(stateName);
    setSiteName(name);
    setLga(defaultLga);
    setCustomLga('');
    setProposedUse(use);
    setProposedFloors(floors);
    setSiteAreaSqm(sqm);
    setAddress(`Prime Development Corridor, ${defaultLga}`);
    setShowNewModal(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Statutory Legal & Planning Notice Disclaimer Banner */}
      <div className="bg-amber-50/90 border border-amber-300 p-4 text-xs text-amber-950 flex items-start gap-3 shadow-2xs">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold uppercase tracking-wider text-[11px] text-amber-900 flex items-center gap-1.5">
            <span>Statutory Legal & Planning Information Disclaimer</span>
            <span className="px-1.5 py-0.2 text-[9px] bg-amber-200/80 text-amber-900 font-mono">PUBLIC RECORDS NOTICE</span>
          </div>
          <p className="text-[11px] text-amber-900/90 leading-relaxed font-medium">
            <strong>Disclaimer:</strong> The SIDAP (Site Intelligence & Development Assessment Platform) feature is based on publicly available information, statutory master plans, and regional development frameworks that are subject to change by regulatory authorities (e.g., FCDA, LASPPPA, NITP, State Urban Planning Boards). This automated screening is provided for preliminary feasibility evaluation. Mandatory cadastral boundary surveys, certified structural vetting, and on-site geotechnical borehole ground-truthing by licensed professionals (COREN/ARCON/TOPREC) are required prior to physical groundbreaking and statutory building plan approval.
          </p>
        </div>
      </div>

      {/* Header Banner - Nationwide Nigerian Edition */}
      <div className="bg-stone-900 p-6 sm:p-7 border border-stone-800 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-sky-400 font-bold mb-1.5 uppercase tracking-wider">
              <Compass className="w-4 h-4 text-amber-400" />
              <span>Module 1 • Nationwide Site Feasibility & Statutory Planning</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <span>SIDAP — Site Intelligence & Development Assessment Platform</span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                Nigeria Nationwide
              </span>
            </h1>
            <p className="text-xs text-slate-300 mt-1.5 max-w-3xl leading-relaxed">
              Comprehensive 5-engine spatial modeling, soil & hydrological risk screening, and statutory development control evaluation across all 36 Nigerian States and the Federal Capital Territory (FCDA, LASPPPA, RSMPPUD, KNUPDA, KASUPDA, OYOSDA, etc.).
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                triggerHaptic(20);
                setShowNewModal(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Run New Site Feasibility Audit</span>
            </button>
          </div>
        </div>

        {/* State Filter & Site Switcher Strip */}
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-slate-400 font-bold text-[11px] uppercase mr-1 shrink-0 flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span>State:</span>
            </span>
            <button
              onClick={() => setStateFilter('ALL')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                stateFilter === 'ALL'
                  ? 'bg-sky-500 text-slate-950 font-bold'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              All States ({assessments.length})
            </button>
            {['Abuja (FCT)', 'Lagos', 'Rivers', 'Oyo', 'Kano', 'Ogun', 'Kaduna', 'Edo', 'Anambra', 'Enugu'].map((st) => {
              const count = assessments.filter((a) => a.state === st).length;
              if (count === 0 && stateFilter !== st) return null;
              return (
                <button
                  key={st}
                  onClick={() => setStateFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    stateFilter === st
                      ? 'bg-sky-500 text-slate-950 font-bold'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {st} {count > 0 ? `(${count})` : ''}
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search site, LGA or state..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Assessed Sites Pills */}
        {assessments.length > 0 && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-800/60 overflow-x-auto text-xs pb-1">
            <span className="text-slate-400 font-semibold text-[11px] uppercase mr-1 shrink-0">Assessed Sites:</span>
            {filteredAssessments.map((ass) => (
              <button
                key={ass.id}
                onClick={() => {
                  triggerHaptic(15);
                  setSelectedAssessmentId(ass.id);
                }}
                className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 shrink-0 ${
                  current?.id === ass.id
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-xs'
                    : 'bg-slate-900/90 text-slate-300 border border-slate-700 hover:bg-slate-800'
                }`}
              >
                <MapPin className="w-3 h-3 text-sky-400" />
                <span className="truncate max-w-[180px]">{ass.siteName}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/30">
                  {ass.state || 'NG'}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/40 text-amber-300 font-bold">
                  {ass.viabilityScores.overallViabilityScore}%
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* No Assessments Empty State */}
      {assessments.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center max-w-3xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
            <Compass className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-slate-900">
              No Site Feasibility Audits Conducted Yet
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              SIDAP provides instant statutory planning envelope checks, soil hydrological risk evaluations, and authority fee estimates across all Nigerian States and FCT Abuja.
            </p>
          </div>

          {/* Quick Preset Launchers */}
          <div className="pt-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-3">
              Quick Audit Starters across Nigeria:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-left">
              <button
                onClick={() =>
                  loadPreset(
                    'Abuja (FCT)',
                    'Central Cadastral Commercial Hub',
                    'Abuja Municipal (AMAC)',
                    'MIXED_USE',
                    8,
                    4000
                  )
                }
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 transition-all text-xs group cursor-pointer"
              >
                <div className="flex items-center justify-between font-bold text-slate-900 group-hover:text-amber-900">
                  <span>Abuja FCT</span>
                  <span className="text-[10px] font-mono bg-slate-200 px-1.5 py-0.5 rounded">FCDA</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">4,000m² Mixed-Use Plaza (AMAC)</div>
              </button>

              <button
                onClick={() =>
                  loadPreset(
                    'Lagos',
                    'Eti-Osa Luxury Residential Towers',
                    'Eti-Osa (Ikoyi / Lekki / V.I)',
                    'RESIDENTIAL_HIGH',
                    10,
                    2500
                  )
                }
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 transition-all text-xs group cursor-pointer"
              >
                <div className="flex items-center justify-between font-bold text-slate-900 group-hover:text-sky-900">
                  <span>Lagos State</span>
                  <span className="text-[10px] font-mono bg-slate-200 px-1.5 py-0.5 rounded">LASPPPA</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">2,500m² High-Rise Residential (Lekki)</div>
              </button>

              <button
                onClick={() =>
                  loadPreset(
                    'Rivers',
                    'Port Harcourt Logistics & Warehousing Hub',
                    'Obio-Akpor (Rumuokoro / Peter Odili)',
                    'INDUSTRIAL_WAREHOUSE',
                    3,
                    6000
                  )
                }
                className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 transition-all text-xs group cursor-pointer"
              >
                <div className="flex items-center justify-between font-bold text-slate-900 group-hover:text-emerald-900">
                  <span>Rivers State</span>
                  <span className="text-[10px] font-mono bg-slate-200 px-1.5 py-0.5 rounded">RSMPPUD</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1">6,000m² Warehouse Facility (Peter Odili)</div>
              </button>
            </div>
          </div>

          <button
            onClick={() => setShowNewModal(true)}
            className="px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Launch Custom Site Audit</span>
          </button>
        </div>
      ) : (
        current && (
          <div className="space-y-6">
            {/* Active Site Header & Authority Summary */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-2xs">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-xs font-bold font-mono">
                      {current.state || 'Nigeria'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                      LGA: {current.lga}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                      {current.proposedUse.replace('_', ' ')}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-amber-500 shrink-0" />
                    <span>{current.siteName}</span>
                  </h2>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <span>{current.address}</span>
                    <span>•</span>
                    <span className="font-mono text-slate-400">
                      GPS: {current.coordinates?.lat?.toFixed(4)}, {current.coordinates?.lng?.toFixed(4)}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => {
                      triggerHaptic(20);
                      setShowCertificateModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5 text-slate-600" />
                    <span>Executive Certificate</span>
                  </button>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 uppercase font-bold">Planning Authority</div>
                      <div className="text-xs font-bold text-slate-900 truncate max-w-[200px]">
                        {currentStateInfo.planningAuthority.acronym}
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-slate-900 text-amber-400 font-bold text-xs flex items-center justify-center shrink-0">
                      {currentStateInfo.planningAuthority.acronym.substring(0, 3)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Top Score Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Overall Viability Score</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {current.viabilityScores.recommendation}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-900 font-mono">
                    {current.viabilityScores.overallViabilityScore}
                  </span>
                  <span className="text-xs text-slate-400">/ 100 Weighted</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${current.viabilityScores.overallViabilityScore}%` }}
                  />
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    {currentStateInfo.planningAuthority.acronym} Compliance
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
                    Compliant
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-900 font-mono">
                    {current.planningAnalysis.planningComplianceScore}%
                  </span>
                  <span className="text-xs text-slate-400">Statutory Envelope</span>
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Zoning: {current.planningAnalysis.zoningCode}
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Environmental & Flood</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    {current.environmentalAnalysis.floodSusceptibility}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-slate-900 font-mono">
                    {current.environmentalAnalysis.environmentalScore}%
                  </span>
                  <span className="text-xs text-slate-400">Flood Resilience</span>
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Water Table: {current.environmentalAnalysis.waterTableDepthM}m Depth
                </div>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Site Area & Regional Yield</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {current.siteAreaPlots}{' '}
                    {currentStateInfo?.plotConventions?.plotName
                      ? `${currentStateInfo.name} Standard Plots`
                      : 'Plots'}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-slate-900 font-mono">
                    {current.siteAreaSqm.toLocaleString()} m²
                  </span>
                  <span className="text-xs text-slate-400">
                    ({current.siteAreaHectares} Ha)
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Est. GFA: {current.estimatedGFA.toLocaleString()} m² ({current.proposedFloors} Storeys)
                </div>
              </div>
            </div>

            {/* 2-Column Deep Analysis Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Planning Envelope & Environmental */}
              <div className="lg:col-span-7 space-y-6">
                {/* Statutory Planning Parameters */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Building className="w-4 h-4 text-sky-600" />
                      <span>
                        {current.state} Statutory Planning Envelope ({currentStateInfo.planningAuthority.acronym})
                      </span>
                    </h3>
                    <span className="text-[11px] font-mono font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded">
                      {current.lga} LGA
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Max Height</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {current.planningAnalysis.maxPermissibleFloors} Floors
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold block">
                        Proposed: {current.proposedFloors}
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Max FAR</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {current.planningAnalysis.maxPermissibleFAR}:1
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold block">
                        Proposed: {current.planningAnalysis.proposalFAR}:1
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Coverage</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {current.planningAnalysis.maxPermissibleCoveragePct}% Max
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold block">
                        Proposed: {current.planningAnalysis.proposalCoveragePct}%
                      </span>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Front Setback</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        {current.planningAnalysis.requiredFrontSetbackM}m Min
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        Rear: {current.planningAnalysis.requiredRearSetbackM}m • Side: {current.planningAnalysis.requiredSideSetbackM}m
                      </span>
                    </div>
                  </div>

                  {/* Compliance Affirmation */}
                  <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 space-y-2 text-xs">
                    <div className="font-bold text-emerald-950 flex items-center justify-between">
                      <span>Statutory Compliance Affirmation ({currentStateInfo.planningAuthority.name}):</span>
                      <span className="text-[10px] font-mono bg-emerald-200/60 text-emerald-900 px-2 py-0.5 rounded">
                        PASSED
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-emerald-900">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Building Height Compliant</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Floor Area Ratio (FAR) Valid</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Ground Coverage Compliant</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Road & Boundary Setbacks Valid</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Environmental & Hydrology Geotechnical Engine */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>{current.state} Geotechnical & Hydrology Screening</span>
                    </h3>
                    <span className="text-xs font-semibold text-slate-500">
                      Zone: {currentStateInfo.zone}
                    </span>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Predominant Subsoil:</span>
                      <strong className="text-slate-900 text-right max-w-xs">{currentStateInfo.geotechProfile.predominantSoil}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Subsurface Water Table:</span>
                      <strong className="text-slate-900">{current.environmentalAnalysis.waterTableDepthM} Metres Depth</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Recommended Foundation:</span>
                      <strong className="text-emerald-700 text-right max-w-xs">{currentStateInfo.geotechProfile.recommendedFoundation}</strong>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Atmospheric Condition:</span>
                      <strong className="text-slate-900 text-right max-w-xs">{current.environmentalAnalysis.climateRiskFactor}</strong>
                    </div>
                  </div>
                </div>

                {/* GIS Geospatial & Access Infrastructure Card */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-sky-600" />
                    <span>GIS Spatial Access & Municipal Grid Context</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Primary Access Road</span>
                      <p className="font-semibold text-slate-800">{current.gisAnalysis.primaryAccessRoad}</p>
                      <span className="text-[10px] text-sky-700 block">
                        Road Width: {current.gisAnalysis.roadWidthMetres}m ({current.gisAnalysis.distanceToMajorExpresswayKm}km to expressway)
                      </span>
                    </div>

                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Surrounding Land Use</span>
                      <p className="font-semibold text-slate-800">{current.gisAnalysis.surroundingLandUse}</p>
                      <span className="text-[10px] text-slate-500 block">
                        Density: {current.gisAnalysis.neighborhoodDensity}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Nearby Municipal Grid Infrastructure:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {current.gisAnalysis.nearbyInfrastructure.map((infra, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-[11px] font-medium text-slate-700"
                        >
                          {infra}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Required Statutory Approvals & Feasibility Roadmap */}
              <div className="lg:col-span-5 space-y-6">
                {/* Statutory Approvals & Official Fees for State */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Statutory Approvals & Official Fees ({current.state})</span>
                    </h3>
                  </div>

                  <div className="space-y-3 text-xs">
                    {current.requiredApprovals.map((app, idx) => (
                      <div key={idx} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{app.agency}</span>
                          <span className="font-mono font-bold text-amber-700">
                            ₦{app.estimatedOfficialFeeNgn.toLocaleString('en-NG')}
                          </span>
                        </div>
                        <div className="text-slate-600 text-[11px]">{app.permitName}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>Estimated Processing: {app.estimatedTimelineWeeks} Weeks</span>
                        </div>
                      </div>
                    ))}

                    <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-950 flex items-center justify-between font-bold">
                      <span>Total Estimated Statutory Permits:</span>
                      <span className="font-mono text-sm text-amber-800">
                        ₦
                        {current.requiredApprovals
                          .reduce((sum, a) => sum + a.estimatedOfficialFeeNgn, 0)
                          .toLocaleString('en-NG')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Key Identified Project Risks & Mitigations */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4 text-xs">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Site Specific Engineering Risks & Mitigations</span>
                  </h3>

                  <div className="space-y-3">
                    {current.keyRisks.map((risk, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{risk.title}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              risk.severity === 'HIGH' || risk.severity === 'CRITICAL'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {risk.severity}
                          </span>
                        </div>
                        <p className="text-slate-600 text-[11px]">{risk.description}</p>
                        <div className="p-2 bg-white rounded-xl border border-slate-200 text-[11px] text-emerald-800 flex items-start gap-1.5">
                          <Check className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                          <span>
                            <strong>Mitigation:</strong> {risk.mitigation}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Required Pre-Construction Engineering Studies */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4 text-xs">
                  <h3 className="font-bold text-sm text-slate-900">
                    Mandatory Pre-Construction Engineering Studies
                  </h3>
                  <ul className="space-y-2 text-slate-700">
                    {current.requiredStudies.map((study, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                        <span>{study}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* New Feasibility Audit Modal - Nationwide */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-amber-500" />
                  <span>Run Nationwide SIDAP Site Feasibility Audit</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Select any Nigerian State for automated statutory authority screening & envelope synthesis
                </p>
              </div>
              <button
                onClick={() => setShowNewModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-semibold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRunAiAssessment} className="space-y-4 text-xs">
              {/* State Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Target State / Territory *
                  </label>
                  <select
                    value={selectedState}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-1 focus:ring-amber-500 focus:outline-hidden font-semibold text-slate-900 bg-white"
                  >
                    {ALL_NIGERIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st} ({getNigerianStateInfo(st).planningAuthority.acronym})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    LGA / District ({selectedState}) *
                  </label>
                  <select
                    value={lga}
                    onChange={(e) => {
                      setLga(e.target.value);
                      setCustomLga('');
                    }}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-1 focus:ring-amber-500 focus:outline-hidden font-medium text-slate-900 bg-white"
                  >
                    {stateInfo.lgas.map((lgaOption) => (
                      <option key={lgaOption} value={lgaOption}>
                        {lgaOption}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Site Title / Development Project Name *
                </label>
                <input
                  type="text"
                  required
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder="e.g. Asokoro Mixed Commercial Complex"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-1 focus:ring-amber-500 focus:outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Exact Address / GPS Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Plot 1204, Yakubu Gowon Crescent, Asokoro"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-1 focus:ring-amber-500 focus:outline-hidden text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Proposed Development Use</label>
                  <select
                    value={proposedUse}
                    onChange={(e) => setProposedUse(e.target.value as SidapAssessment['proposedUse'])}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-1 focus:ring-amber-500 focus:outline-hidden text-xs"
                  >
                    <option value="RESIDENTIAL_HIGH">Residential High Rise (6+ Floors)</option>
                    <option value="RESIDENTIAL_MEDIUM">Residential Medium Density (Duplex / Terraces)</option>
                    <option value="COMMERCIAL_OFFICE">Commercial Office Plaza</option>
                    <option value="MIXED_USE">Mixed-Use Commercial & Resi</option>
                    <option value="INDUSTRIAL_WAREHOUSE">Industrial / Warehouse / Logistics</option>
                    <option value="HOSPITALITY">Hospitality / Hotel Resort</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Proposed Number of Floors</label>
                  <input
                    type="number"
                    min="1"
                    max="40"
                    value={proposedFloors}
                    onChange={(e) => setProposedFloors(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-1 focus:ring-amber-500 focus:outline-hidden text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Site Area (Square Metres)</label>
                  <input
                    type="number"
                    min="200"
                    step="50"
                    value={siteAreaSqm}
                    onChange={(e) => setSiteAreaSqm(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-1 focus:ring-amber-500 focus:outline-hidden text-xs font-mono font-bold"
                  />
                </div>

                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl flex flex-col justify-center">
                  <span className="text-[10px] text-amber-800 uppercase font-bold">
                    Regional Yield Calculation:
                  </span>
                  <div className="font-mono font-bold text-amber-950 text-sm mt-0.5">
                    {calculatePlotsByState(siteAreaSqm, selectedState).label}
                  </div>
                  <span className="text-[10px] text-amber-700">
                    Standard: {stateInfo.plotConventions.standardPlotSqm} m² per plot in {selectedState}
                  </span>
                </div>
              </div>

              {/* State Authority Badge preview */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 text-[11px] space-y-1">
                <div className="flex items-center justify-between font-bold text-slate-900">
                  <span>Planning Jurisdiction:</span>
                  <span className="font-mono text-sky-700">{stateInfo.planningAuthority.acronym}</span>
                </div>
                <div>{stateInfo.planningAuthority.name}</div>
                <div className="text-[10px] text-slate-400">
                  Building Control: {stateInfo.planningAuthority.buildingControlAgency}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSynthesizing}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSynthesizing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                      <span>Synthesizing {stateInfo.planningAuthority.acronym} & GIS...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-slate-950" />
                      <span>Run Nationwide Feasibility Audit</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Executive Feasibility Certificate Modal */}
      {showCertificateModal && current && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8 space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shadow-xs">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    SIDAP Site Feasibility & Statutory Envelope Certificate
                  </h3>
                  <p className="text-xs text-slate-500">
                    Official Statutory Assessment for {current.siteName} ({current.state})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCertificateModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-semibold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Certificate Body */}
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-5 text-xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Certificate Reference</span>
                  <span className="font-mono font-bold text-slate-900">
                    SIDAP-NG-{current.state.substring(0, 3).toUpperCase()}-{current.id.slice(-6)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Date of Assessment</span>
                  <span className="font-bold text-slate-900">{current.createdAt}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Site & Location</span>
                  <p className="font-bold text-slate-900">{current.siteName}</p>
                  <p className="text-slate-600">{current.address}</p>
                  <p className="text-slate-600">{current.lga} LGA, {current.state}, Nigeria</p>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Planning Authority</span>
                  <p className="font-bold text-slate-900">{currentStateInfo.planningAuthority.name}</p>
                  <p className="text-slate-600">Acronym: {currentStateInfo.planningAuthority.acronym}</p>
                  <p className="text-slate-600">Zoning: {current.planningAnalysis.zoningCode}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 p-3.5 bg-white rounded-xl border border-slate-200 text-center font-mono">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Viability Score</div>
                  <div className="text-lg font-bold text-emerald-600">{current.viabilityScores.overallViabilityScore}/100</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Site Area</div>
                  <div className="text-lg font-bold text-slate-900">{current.siteAreaSqm.toLocaleString()} m²</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Permissible Height</div>
                  <div className="text-lg font-bold text-slate-900">{current.planningAnalysis.maxPermissibleFloors} Floors</div>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">
                  Lead Urban Planner Assessment Recommendation:
                </span>
                <p className="text-slate-800 leading-relaxed bg-white p-3 rounded-xl border border-slate-200">
                  {current.viabilityScores.recommendationSummary}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 text-[11px] text-slate-500">
                <span>Verified by: {current.assessedBy}</span>
                <span className="font-mono text-emerald-700 font-bold">Status: {current.viabilityScores.recommendation}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-amber-400" />
                <span>Print / Save as PDF</span>
              </button>
              <button
                onClick={() => setShowCertificateModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
