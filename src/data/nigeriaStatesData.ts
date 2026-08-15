export interface NigerianStateInfo {
  name: string;
  capital: string;
  zone: 'South-West' | 'South-South' | 'South-East' | 'North-Central' | 'North-West' | 'North-East';
  lgas: string[];
  planningAuthority: {
    name: string;
    acronym: string;
    ministry: string;
    buildingControlAgency: string;
    environmentalAgency: string;
  };
  geotechProfile: {
    predominantSoil: string;
    waterTableDepthM: number;
    floodSusceptibility: 'VERY_LOW' | 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
    soilErosionRisk: 'LOW' | 'MODERATE' | 'HIGH';
    climateRisk: string;
    recommendedFoundation: string;
  };
  plotConventions: {
    standardPlotSqm: number;
    plotName: string;
    typicalSetbacks: { frontM: number; rearM: number; sideM: number };
    maxPermissibleCoveragePct: number;
    maxPermissibleFAR: number;
  };
  statutoryAgencies: Array<{
    agency: string;
    permitName: string;
    estimatedTimelineWeeks: number;
    estimatedOfficialFeeNgn: number;
  }>;
  coordinates: { lat: number; lng: number };
}

export const NIGERIA_STATES_DATA: Record<string, NigerianStateInfo> = {
  'Abuja (FCT)': {
    name: 'Abuja (FCT)',
    capital: 'Abuja Municipal',
    zone: 'North-Central',
    lgas: [
      'Abuja Municipal (AMAC)',
      'Maitama / Asokoro / Wuse',
      'Gwarinpa / Life Camp',
      'Jabi / Utako / Katampe',
      'Bwari / Kubwa / Dutse',
      'Gwagwalada / Airport Rd',
      'Kuje / Centenary City',
      'Lugbe / Pyakasa / Idu',
      'Kwali',
      'Abaji'
    ],
    planningAuthority: {
      name: 'Department of Development Control, FCDA',
      acronym: 'FCDA-DC',
      ministry: 'Federal Capital Development Authority (FCDA)',
      buildingControlAgency: 'FCT Urban & Regional Planning Tribunal',
      environmentalAgency: 'Abuja Environmental Protection Board (AEPB)'
    },
    geotechProfile: {
      predominantSoil: 'Firm Lateritic Clay with weathered granite subgrade',
      waterTableDepthM: 7.5,
      floodSusceptibility: 'LOW',
      soilErosionRisk: 'LOW',
      climateRisk: 'Harmattan high diurnal temperature swings; UV solar thermal expansion',
      recommendedFoundation: 'Strip footings on laterite or Pad foundations with ground tie beams'
    },
    plotConventions: {
      standardPlotSqm: 1000,
      plotName: 'FCT Cadastral Standard Plot (1,000 m²)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 40.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'FCDA Development Control',
        permitName: 'FCT Building Plan Approval & Setting-out Signoff',
        estimatedTimelineWeeks: 4,
        estimatedOfficialFeeNgn: 3200000
      },
      {
        agency: 'AGIS (Abuja GIS)',
        permitName: 'Title & Cadastral Verification Clearance',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 850000
      },
      {
        agency: 'AEPB (Abuja Env Protection)',
        permitName: 'Environmental Health & EIA Concurrence',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 650000
      },
      {
        agency: 'FCT Fire Service',
        permitName: 'Fire Safety Certificate & Extinguishment Plan',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 400000
      }
    ],
    coordinates: { lat: 9.0765, lng: 7.3986 }
  },

  'Lagos': {
    name: 'Lagos',
    capital: 'Ikeja',
    zone: 'South-West',
    lgas: [
      'Eti-Osa (Ikoyi / Lekki / V.I)',
      'Ikeja (Alausa / GRA / Opebi)',
      'Lagos Island (Marina / Broad St)',
      'Ibeju-Lekki (Free Trade Zone)',
      'Epe (Alaro City / Waterfront)',
      'Surulere / Yaba / Ebute Metta',
      'Alimosho / Egbeda / Ipaja',
      'Kosofe / Magodo / Gbagada',
      'Oshodi-Isolo / Ajao Estate',
      'Badagry / Marina Corridor',
      'Apapa (Port / GRA)',
      'Ikorodu / Agric / Ipakodo'
    ],
    planningAuthority: {
      name: 'Lagos State Physical Planning Permit Authority',
      acronym: 'LASPPPA',
      ministry: 'Ministry of Physical Planning and Urban Development',
      buildingControlAgency: 'Lagos State Building Control Agency (LASBCA)',
      environmentalAgency: 'Lagos State Environmental Protection Agency (LASEPA)'
    },
    geotechProfile: {
      predominantSoil: 'Marine alluvial sand, silty clay, peaty swamp backfill',
      waterTableDepthM: 1.8,
      floodSusceptibility: 'HIGH',
      soilErosionRisk: 'LOW',
      climateRisk: 'High coastal salinity, salt spray corrosion, lagoon tidal surge',
      recommendedFoundation: 'Reinforced concrete Raft slab or Cast-in-situ Driven Piles'
    },
    plotConventions: {
      standardPlotSqm: 648,
      plotName: 'Lagos Standard Plot (648 m² / 60x120ft)',
      typicalSetbacks: { frontM: 9.0, rearM: 4.5, sideM: 4.5 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.5
    },
    statutoryAgencies: [
      {
        agency: 'LASPPPA',
        permitName: 'Planning Permit for Development',
        estimatedTimelineWeeks: 4,
        estimatedOfficialFeeNgn: 4500000
      },
      {
        agency: 'LASBCA',
        permitName: 'Building Control Authorization to Commence',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 1500000
      },
      {
        agency: 'LASEPA / LASWPA',
        permitName: 'Environmental Impact & Drainage Clearance',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 900000
      },
      {
        agency: 'Lagos State Fire Service',
        permitName: 'Fire Safety Certificate',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 450000
      }
    ],
    coordinates: { lat: 6.5244, lng: 3.3792 }
  },

  'Rivers': {
    name: 'Rivers',
    capital: 'Port Harcourt',
    zone: 'South-South',
    lgas: [
      'Port Harcourt City (Old GRA / Amadi)',
      'Obio-Akpor (Rumuokoro / Peter Odili)',
      'Eleme / Onne Port Corridor',
      'Ikwerre / Isiokpo / Airport',
      'Oyigbo / Aba Road',
      'Bonny Island (NLNG Corridor)',
      'Degema / Kalabari',
      'Khana / Bori',
      'Gokana',
      'Ahoada East / West'
    ],
    planningAuthority: {
      name: 'Rivers State Ministry of Physical Planning & Urban Development',
      acronym: 'RSMPPUD',
      ministry: 'Rivers State Ministry of Physical Planning',
      buildingControlAgency: 'Rivers State Urban Development Tribunal',
      environmentalAgency: 'Rivers State Ministry of Environment (RSENV)'
    },
    geotechProfile: {
      predominantSoil: 'Niger Delta alluvial soft clay, silt and fine marine sand',
      waterTableDepthM: 1.5,
      floodSusceptibility: 'HIGH',
      soilErosionRisk: 'MODERATE',
      climateRisk: 'Continuous heavy rainfall (monsoon), petro-chemical acid atmospheric deposits',
      recommendedFoundation: 'Continuous deep raft foundation with waterproofing crystalline admixture'
    },
    plotConventions: {
      standardPlotSqm: 465,
      plotName: 'Rivers / Niger Delta Plot (465 m² / 50x100ft)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 55.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'RSMPPUD',
        permitName: 'Port Harcourt Metropolitan Planning Approval',
        estimatedTimelineWeeks: 4,
        estimatedOfficialFeeNgn: 2800000
      },
      {
        agency: 'RIVGIS',
        permitName: 'Geospatial Cadastral Survey Clearance',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 700000
      },
      {
        agency: 'Rivers State Fire Service',
        permitName: 'Fire & Hydrocarbon Safety Endorsement',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 500000
      }
    ],
    coordinates: { lat: 4.8156, lng: 7.0498 }
  },

  'Oyo': {
    name: 'Oyo',
    capital: 'Ibadan',
    zone: 'South-West',
    lgas: [
      'Ibadan North (Bodija / Agodi GRA)',
      'Ibadan South-West (Ring Road / Oluyole)',
      'Ido (Eleyele / Nihort / Omi Adio)',
      'Egbeda (Alakia / Airport / Iwo Rd)',
      'Ona Ara / Akanran',
      'Oyo East / West / Atiba',
      'Ogbomoso North / South',
      'Ibarapa East / Central',
      'Iseyin / Oke-Ogun',
      'Saki West'
    ],
    planningAuthority: {
      name: 'Oyo State Planning and Development Authority',
      acronym: 'OYOSDA',
      ministry: 'Oyo State Ministry of Lands, Housing & Urban Development',
      buildingControlAgency: 'Oyo State Urban Regional Planning Board',
      environmentalAgency: 'Oyo State Waste Management & Environmental Board'
    },
    geotechProfile: {
      predominantSoil: 'Pre-Cambrian basement complex gneiss, quartz schist, gravelly laterite',
      waterTableDepthM: 5.5,
      floodSusceptibility: 'MODERATE',
      soilErosionRisk: 'MODERATE',
      climateRisk: 'Seasonal torrential flash floods in Ogunpa/Kudeti river valleys',
      recommendedFoundation: 'Reinforced pad footings anchored into competent weathered rock subgrade'
    },
    plotConventions: {
      standardPlotSqm: 600,
      plotName: 'Oyo Standard Plot (600 m²)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'OYOSDA',
        permitName: 'Ibadan Urban Development Approval',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1800000
      },
      {
        agency: 'Oyo Lands Bureau',
        permitName: 'Title & Survey Verification',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 450000
      }
    ],
    coordinates: { lat: 7.3775, lng: 3.947 }
  },

  'Kano': {
    name: 'Kano',
    capital: 'Kano',
    zone: 'North-West',
    lgas: [
      'Kano Municipal (City / Sabon Gari)',
      'Nasarawa (Bompai Industrial / GRA)',
      'Dala (Ancient Wall / Dawanau)',
      'Fagge (Commercial Center / Kantin Kwari)',
      'Tarauni (Gyadi-Gyadi / Maiduguri Rd)',
      'Gwale',
      'Kumbotso / Challawa Industrial',
      'Ungogo',
      'Dawakin Kudu',
      'Wudil / Gaya'
    ],
    planningAuthority: {
      name: 'Kano Urban Planning and Development Authority',
      acronym: 'KNUPDA',
      ministry: 'Kano State Ministry of Land & Physical Planning',
      buildingControlAgency: 'KNUPDA Structural Verification Directorate',
      environmentalAgency: 'Kano State Environmental Pollution Control Agency (KASEPPA)'
    },
    geotechProfile: {
      predominantSoil: 'Aeolian sand over semi-arid crystalline basement with red laterite',
      waterTableDepthM: 9.0,
      floodSusceptibility: 'LOW',
      soilErosionRisk: 'LOW',
      climateRisk: 'Extreme dry heat (up to 42°C), high thermal shock, wind-borne sand abrasion',
      recommendedFoundation: 'Strip and isolated pad footings with heavy thermal expansion joint detailing'
    },
    plotConventions: {
      standardPlotSqm: 450,
      plotName: 'Kano Urban Plot (450 m² / 50x100ft)',
      typicalSetbacks: { frontM: 5.0, rearM: 2.5, sideM: 2.5 },
      maxPermissibleCoveragePct: 60.0,
      maxPermissibleFAR: 3.5
    },
    statutoryAgencies: [
      {
        agency: 'KNUPDA',
        permitName: 'KNUPDA Building Plan & Commercial Permit',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1600000
      },
      {
        agency: 'KANOPLAN',
        permitName: 'Urban Heritage & Zoning Clearance',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 400000
      }
    ],
    coordinates: { lat: 12.0022, lng: 8.592 }
  },

  'Ogun': {
    name: 'Ogun',
    capital: 'Abeokuta',
    zone: 'South-West',
    lgas: [
      'Obafemi Owode (Mowe / Ibafo / Arepo)',
      'Ado-Odo/Ota (Ota Industrial / Agbara)',
      'Abeokuta South / North (GRA / Oke-Mosan)',
      'Sagamu (Interchange / Flowergate)',
      'Ifo / Ojodu Abiodun / Akute',
      'Ijebu Ode / GRA',
      'Ikenne / Remo Corridor',
      'Ewekoro (Lafarge Cement Belt)',
      'Yewa South (Ilaro)',
      'Ogun Waterside'
    ],
    planningAuthority: {
      name: 'Ogun State Urban and Regional Planning Board',
      acronym: 'OGURPB',
      ministry: 'Ogun State Ministry of Urban and Physical Planning',
      buildingControlAgency: 'Ogun State Building Control Unit',
      environmentalAgency: 'Ogun State Environmental Protection Agency (OGEPA)'
    },
    geotechProfile: {
      predominantSoil: 'Dahomey Embayment coastal sedimentary strata, red clay laterite, limestone belt',
      waterTableDepthM: 4.0,
      floodSusceptibility: 'MODERATE',
      soilErosionRisk: 'MODERATE',
      climateRisk: 'Moderate humidity; heavy industrial particulate dispersion along Agbara/Sagamu',
      recommendedFoundation: 'Strip foundation or semi-raft on compacted lateritic fill'
    },
    plotConventions: {
      standardPlotSqm: 648,
      plotName: 'Ogun Standard Plot (648 m² / 60x120ft)',
      typicalSetbacks: { frontM: 7.5, rearM: 3.5, sideM: 3.5 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'OGURPB',
        permitName: 'Ogun State Development Planning Permit',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 2200000
      },
      {
        agency: 'OGEPA',
        permitName: 'Environmental Audit & Effluent Clearance',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 600000
      }
    ],
    coordinates: { lat: 7.1475, lng: 3.3619 }
  },

  'Kaduna': {
    name: 'Kaduna',
    capital: 'Kaduna',
    zone: 'North-West',
    lgas: [
      'Kaduna North (GRA / Malali / Ungwan Rimi)',
      'Kaduna South (Kakuri / Barnawa / Sabon Tasha)',
      'Chikun (Kamazo / Millennium City)',
      'Igabi (Rigasa / Airport Road)',
      'Zaria (PZ / Samaru / ABU)',
      'Sabon Gari (Zaria)',
      'Jema\'a (Kafanchan)',
      'Kudan',
      'Birnin Gwari',
      'Kagarko'
    ],
    planningAuthority: {
      name: 'Kaduna State Urban Planning and Development Authority',
      acronym: 'KASUPDA',
      ministry: 'Kaduna State Ministry of Housing & Urban Development',
      buildingControlAgency: 'KASUPDA Quality Assurance Unit',
      environmentalAgency: 'Kaduna Environmental Protection Agency (KEPA)'
    },
    geotechProfile: {
      predominantSoil: 'Coarse to medium crystalline laterite over granite bedrock',
      waterTableDepthM: 8.0,
      floodSusceptibility: 'LOW',
      soilErosionRisk: 'LOW',
      climateRisk: 'High summer temperatures and severe Harmattan dry winter conditions',
      recommendedFoundation: 'Pad footings on consolidated laterite bed'
    },
    plotConventions: {
      standardPlotSqm: 600,
      plotName: 'Kaduna Standard Plot (600 m²)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'KASUPDA',
        permitName: 'KASUPDA Digital Building Plan Permit',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1750000
      },
      {
        agency: 'KADGIS',
        permitName: 'Kaduna Geographic Information Survey Certificate',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 500000
      }
    ],
    coordinates: { lat: 10.5105, lng: 7.4165 }
  },

  'Edo': {
    name: 'Edo',
    capital: 'Benin City',
    zone: 'South-South',
    lgas: [
      'Oredo (GRA / Airport Rd / Ring Rd)',
      'Ikpoba-Okha (Aduwawa / Sapele Rd)',
      'Egor (Uselu / Ugbowo / UNIBEN)',
      'Uhunmwonde (Eyaen / Ahor)',
      'Ovia North-East (Okada / Iguobazuwa)',
      'Esan West (Ekpoma)',
      'Esan Central (Irrua)',
      'Etsako West (Auchi)',
      'Etsako Central',
      'Akoko-Edo (Igarra)'
    ],
    planningAuthority: {
      name: 'Edo State Ministry of Physical Planning, Housing & Urban Dev.',
      acronym: 'EDOMPPHUD',
      ministry: 'Edo State Ministry of Physical Planning',
      buildingControlAgency: 'EDOGIS Cadastral & Development Unit',
      environmentalAgency: 'Edo State Ministry of Environment & Sustainability'
    },
    geotechProfile: {
      predominantSoil: 'Benin Formation red coastal plain sands, porous clayey sand',
      waterTableDepthM: 6.0,
      floodSusceptibility: 'MODERATE',
      soilErosionRisk: 'HIGH',
      climateRisk: 'Severe gully erosion on unchanneled stormwater gradients',
      recommendedFoundation: 'Strip/pad foundations with heavy perimeter concrete stormwater drainage channels'
    },
    plotConventions: {
      standardPlotSqm: 500,
      plotName: 'Edo Standard Plot (500 m² / 50x100ft)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'EDOMPPHUD',
        permitName: 'Benin City Master Plan Building Approval',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1900000
      },
      {
        agency: 'EDOGIS',
        permitName: 'EDOGIS Electronic C-of-O & Cadastral Mapping',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 650000
      }
    ],
    coordinates: { lat: 6.335, lng: 5.6037 }
  },

  'Anambra': {
    name: 'Anambra',
    capital: 'Awka',
    zone: 'South-East',
    lgas: [
      'Awka South (GRA / Ngozika / Ifite)',
      'Onitsha North / South (Main Market / GRA / Fegge)',
      'Idemili North (Ogidi / Nkpor / Oba)',
      'Nnewi North / South (Industrial Zone / Otolo)',
      'Aguata (Ekwulobia)',
      'Oyi (Nkwelle Ezunaka / Ogbunike)',
      'Ogbaru (Niger Bridgehead Industrial)',
      'Ihiala',
      'Anaocha (Agulu / Nri)',
      'Dunukofia'
    ],
    planningAuthority: {
      name: 'Anambra State Physical Planning Board',
      acronym: 'ANSPPB',
      ministry: 'Anambra State Ministry of Lands and Physical Planning',
      buildingControlAgency: 'ANSPPB Structural Integrity Taskforce',
      environmentalAgency: 'Anambra State Waste Management Agency (ASWAMA)'
    },
    geotechProfile: {
      predominantSoil: 'Nanka Sands, highly friable sandstone prone to catastrophic gully erosion',
      waterTableDepthM: 7.0,
      floodSusceptibility: 'MODERATE',
      soilErosionRisk: 'HIGH',
      climateRisk: 'Active active gully formation; high runoff velocity in Awka/Agulu/Nanka corridors',
      recommendedFoundation: 'Deep reinforced concrete foundation with engineered retaining walls & energy dissipators'
    },
    plotConventions: {
      standardPlotSqm: 465,
      plotName: 'Anambra Standard Plot (465 m² / 50x100ft)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 55.0,
      maxPermissibleFAR: 3.2
    },
    statutoryAgencies: [
      {
        agency: 'ANSPPB',
        permitName: 'Anambra Physical Planning & Structural Permit',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 2100000
      },
      {
        agency: 'Anambra Lands Bureau',
        permitName: 'Cadastral & Title Clearance Certificate',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 550000
      }
    ],
    coordinates: { lat: 6.2209, lng: 7.0722 }
  },

  'Enugu': {
    name: 'Enugu',
    capital: 'Enugu',
    zone: 'South-East',
    lgas: [
      'Enugu North (Independence Layout / GRA / New Haven)',
      'Enugu South (Achara Layout / Gariki / Ugwuaji)',
      'Enugu East (Trans-Ekulu / Abakpa / Emene Industrial)',
      'Nkanu West (Agbani / Centenary City)',
      'Nsukka (UNN / GRA / Opi)',
      'Udi (9th Mile Corner Industrial)',
      'Oji River',
      'Ezeagu',
      'Awgu',
      'Igbo-Eze North'
    ],
    planningAuthority: {
      name: 'Enugu Capital Territory Development Authority',
      acronym: 'ECTDA',
      ministry: 'Enugu State Ministry of Works, Infrastructure & Urban Development',
      buildingControlAgency: 'ECTDA Building Inspection Directorate',
      environmentalAgency: 'Enugu State Waste Management Authority (ESWAMA)'
    },
    geotechProfile: {
      predominantSoil: 'Enugu Shale formation with coal seams, lateritic red subsoil on cuesta ridges',
      waterTableDepthM: 6.5,
      floodSusceptibility: 'LOW',
      soilErosionRisk: 'MODERATE',
      climateRisk: 'Hillside slope slippage and expansive shale volume changes during wet seasons',
      recommendedFoundation: 'Engineered pad footings bearing below top expansive shale horizons'
    },
    plotConventions: {
      standardPlotSqm: 500,
      plotName: 'Enugu Standard Plot (500 m² / 50x100ft)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'ECTDA',
        permitName: 'ECTDA Capital City Planning Authorization',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1950000
      },
      {
        agency: 'Enugu Lands Ministry',
        permitName: 'Cadastral GIS Verification',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 480000
      }
    ],
    coordinates: { lat: 6.4584, lng: 7.5464 }
  },

  'Delta': {
    name: 'Delta',
    capital: 'Asaba',
    zone: 'South-South',
    lgas: [
      'Oshimili South (Asaba / GRA / Okpanam Rd)',
      'Warri South (GRA / Airport Rd / NPA)',
      'Uvwie (Effurun / PTI Corridor)',
      'Udu (DSC Town / Express)',
      'Sapele (Timber & Port City)',
      'Ughelli North / South',
      'Oshimili North (Ibusa / Okpanam)',
      'Ethiope East (Abraka / DELSU)',
      'Aniocha South (Ogwashi-Uku)',
      'Ndowka West (Kwale)'
    ],
    planningAuthority: {
      name: 'Delta State Ministry of Urban Renewal & Physical Planning',
      acronym: 'DSMURPP',
      ministry: 'Delta State Ministry of Urban Renewal',
      buildingControlAgency: 'Asaba Capital Territory Development Agency (ACTDA)',
      environmentalAgency: 'Delta State Environmental Protection Agency (DELSEPA)'
    },
    geotechProfile: {
      predominantSoil: 'River Niger floodplain alluvium (Asaba) / Mangrove swamp & deltaic silt (Warri)',
      waterTableDepthM: 2.2,
      floodSusceptibility: 'HIGH',
      soilErosionRisk: 'MODERATE',
      climateRisk: 'River Niger seasonal flooding (Asaba) / High humidity and marsh waterlogging (Warri)',
      recommendedFoundation: 'Raft foundation with continuous perimeter tanking waterproofing'
    },
    plotConventions: {
      standardPlotSqm: 500,
      plotName: 'Delta Standard Plot (500 m² / 50x100ft)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'ACTDA / DSMURPP',
        permitName: 'Delta Urban Planning Permit',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 2300000
      },
      {
        agency: 'DELSEPA',
        permitName: 'Environmental Impact Certificate',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 550000
      }
    ],
    coordinates: { lat: 6.1984, lng: 6.7329 }
  },

  'Akwa Ibom': {
    name: 'Akwa Ibom',
    capital: 'Uyo',
    zone: 'South-South',
    lgas: [
      'Uyo (Ewet Housing / Shelter Afrique / Osongama)',
      'Ikot Ekpene (Raffia City / GRA)',
      'Eket (Mobil Oil Corridor / Marina)',
      'Ibeno (Atlantic Beach / ExxonMobil Base)',
      'Oron (Maritime Port / Gulf)',
      'Ibiono Ibom',
      'Etinan',
      'Abak',
      'Itu',
      'Mkpat Enin'
    ],
    planningAuthority: {
      name: 'Akwa Ibom State Ministry of Lands and Town Planning',
      acronym: 'AKMLTP',
      ministry: 'Akwa Ibom State Ministry of Lands',
      buildingControlAgency: 'Uyo Capital City Development Authority (UCCDA)',
      environmentalAgency: 'Akwa Ibom State Environmental Protection Agency'
    },
    geotechProfile: {
      predominantSoil: 'Coastal Plain Sands, highly permeable fine quartz sandy soil',
      waterTableDepthM: 3.0,
      floodSusceptibility: 'MODERATE',
      soilErosionRisk: 'MODERATE',
      climateRisk: 'High precipitation rate (2,500mm annually) requiring deep underground storm conduits',
      recommendedFoundation: 'Reinforced strip or semi-raft with surface water catchment systems'
    },
    plotConventions: {
      standardPlotSqm: 600,
      plotName: 'Akwa Ibom Standard Plot (600 m²)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'UCCDA',
        permitName: 'Uyo Capital City Planning Approval',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 2100000
      },
      {
        agency: 'AKMLTP',
        permitName: 'Survey & Town Planning Clearance',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 600000
      }
    ],
    coordinates: { lat: 5.0377, lng: 7.9128 }
  },

  'Plateau': {
    name: 'Plateau',
    capital: 'Jos',
    zone: 'North-Central',
    lgas: [
      'Jos North (Main Market / GRA / Cassa)',
      'Jos South (Bukuru / Rayfield / Lamingo)',
      'Jos East (Angware)',
      'Barkin Ladi',
      'Riyom',
      'Mangu',
      'Pankshin',
      'Bassa',
      'Langtang North / South',
      'Shendam'
    ],
    planningAuthority: {
      name: 'Jos Metropolitan Development Board',
      acronym: 'JMDB',
      ministry: 'Plateau State Ministry of Physical Planning and Urban Development',
      buildingControlAgency: 'JMDB Physical Planning Unit',
      environmentalAgency: 'Plateau Environmental Protection Agency (PEPSA)'
    },
    geotechProfile: {
      predominantSoil: 'Younger granite basement, rocky volcanic basalt outcroppings',
      waterTableDepthM: 10.0,
      floodSusceptibility: 'VERY_LOW',
      soilErosionRisk: 'LOW',
      climateRisk: 'High altitude temperate climate (cool, 12°C-28°C), rocky excavation challenges',
      recommendedFoundation: 'Shallow reinforced concrete pad footings anchored onto sound granite rock'
    },
    plotConventions: {
      standardPlotSqm: 600,
      plotName: 'Jos Plateau Standard Plot (600 m²)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 45.0,
      maxPermissibleFAR: 2.8
    },
    statutoryAgencies: [
      {
        agency: 'JMDB',
        permitName: 'Jos Metropolitan Development Approval',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1400000
      },
      {
        agency: 'PLAGIS',
        permitName: 'Plateau GIS Cadastral Verification',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 400000
      }
    ],
    coordinates: { lat: 9.8965, lng: 8.8583 }
  },

  'Kwara': {
    name: 'Kwara',
    capital: 'Ilorin',
    zone: 'North-Central',
    lgas: [
      'Ilorin South (GRA / Fate / Basin)',
      'Ilorin West (Oja Oba / Adewole / Taiwo)',
      'Ilorin East (Gambari / Sango / Pipeline)',
      'Asa (Airport / Afon)',
      'Offa (Industrial & Educational Hub)',
      'Moro',
      'Ifelodun (Share)',
      'Edu (Lafiaji)',
      'Patigi',
      'Kaiama'
    ],
    planningAuthority: {
      name: 'Kwara State Geographic Information Service / Urban Dev.',
      acronym: 'KWAGIS',
      ministry: 'Kwara State Ministry of Housing and Urban Development',
      buildingControlAgency: 'Kwara State Town Planning Development Authority',
      environmentalAgency: 'Kwara State Environmental Protection Agency (KWEPA)'
    },
    geotechProfile: {
      predominantSoil: 'Migmatite-gneiss complex with red sandy loam laterite',
      waterTableDepthM: 6.5,
      floodSusceptibility: 'LOW',
      soilErosionRisk: 'LOW',
      climateRisk: 'Tropical savannah with moderate dry Harmattan winds',
      recommendedFoundation: 'Strip and pad footings on dense lateritic base'
    },
    plotConventions: {
      standardPlotSqm: 600,
      plotName: 'Kwara Standard Plot (600 m²)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'KWAGIS',
        permitName: 'Kwara Urban Planning Permit',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1350000
      }
    ],
    coordinates: { lat: 8.4966, lng: 4.5421 }
  },

  'Cross River': {
    name: 'Cross River',
    capital: 'Calabar',
    zone: 'South-South',
    lgas: [
      'Calabar Municipality (Federal Housing / State Housing / Diamond Hill)',
      'Calabar South (Marina / Anantigha / Duke Town)',
      'Odukpani (Tinapa / Free Trade Zone)',
      'Akamkpa (Granite Quarry Belt)',
      'Ikom (Cocoa Corridor)',
      'Obudu (Ranch Resort / Utanga)',
      'Ogoja',
      'Boki',
      'Yala',
      'Bekwarra'
    ],
    planningAuthority: {
      name: 'Calabar Urban Development Authority',
      acronym: 'CUDA',
      ministry: 'Cross River State Ministry of Lands and Urban Development',
      buildingControlAgency: 'CUDA Inspection Directorate',
      environmentalAgency: 'Cross River State Environmental Protection Agency'
    },
    geotechProfile: {
      predominantSoil: 'Coastal sand dunes, marine clays and tertiary basalt (Obudu hills)',
      waterTableDepthM: 2.8,
      floodSusceptibility: 'MODERATE',
      soilErosionRisk: 'MODERATE',
      climateRisk: 'Very high coastal rainfall; requires high quality roof overhangs and damp-proof membranes',
      recommendedFoundation: 'Raft foundation or continuous strip footings with subsurface waterproofing'
    },
    plotConventions: {
      standardPlotSqm: 600,
      plotName: 'Calabar Standard Plot (600 m²)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'CUDA',
        permitName: 'Calabar Metropolitan Planning Permit',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1600000
      }
    ],
    coordinates: { lat: 4.9757, lng: 8.3417 }
  },

  'Imo': {
    name: 'Imo',
    capital: 'Owerri',
    zone: 'South-East',
    lgas: [
      'Owerri Municipal (Aladinma / New Owerri / Ikenegbu)',
      'Owerri North (Orji / Toronto / Amakohia)',
      'Owerri West (World Bank / Umuguma / Nekede)',
      'Mbaitoli',
      'Orlu (GRA / Banana Junction)',
      'Okigwe (Express / College)',
      'Oguta (Lake Resort / Oil Belt)',
      'Ngor Okpala (Airport Corridor)',
      'Ikeduru',
      'Aboh Mbaise'
    ],
    planningAuthority: {
      name: 'Owerri Capital Development Authority',
      acronym: 'OCDA',
      ministry: 'Imo State Ministry of Lands, Survey and Physical Planning',
      buildingControlAgency: 'OCDA Building Control Directorate',
      environmentalAgency: 'Imo State Environmental Transformation Commission (ENTRACO)'
    },
    geotechProfile: {
      predominantSoil: 'Coastal plain sands with friable reddish-brown silty clay',
      waterTableDepthM: 4.8,
      floodSusceptibility: 'MODERATE',
      soilErosionRisk: 'HIGH',
      climateRisk: 'Heavy rainfall and localized urban drainage overflows during July-September peak',
      recommendedFoundation: 'Raft or pad foundation with deep stormwater soakaway pits'
    },
    plotConventions: {
      standardPlotSqm: 465,
      plotName: 'Imo Standard Plot (465 m² / 50x100ft)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 55.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'OCDA',
        permitName: 'OCDA Capital Development Approval',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1850000
      }
    ],
    coordinates: { lat: 5.484, lng: 7.0355 }
  },

  'Ondo': {
    name: 'Ondo',
    capital: 'Akure',
    zone: 'South-West',
    lgas: [
      'Akure South (Alagbaka / Ijapo / Oba-Ile)',
      'Akure North (Ita-Ogbolu / FUTA)',
      'Ondo West / East (Ondo City / Yaba)',
      'Owo (GRA / Emure)',
      'Okitipupa (Bitumen Belt)',
      'Ilaje (Igbokoda / Coastal Oil Corridor)',
      'Idanre (Hills & Cocoa)',
      'Ikare-Akoko',
      'Ile-Oluji',
      'Ese Odo'
    ],
    planningAuthority: {
      name: 'Ondo State Ministry of Physical Planning & Urban Development',
      acronym: 'OSMPPUD',
      ministry: 'Ondo State Ministry of Physical Planning',
      buildingControlAgency: 'Akure Capital Development Authority',
      environmentalAgency: 'Ondo State Waste Management Authority'
    },
    geotechProfile: {
      predominantSoil: 'Precambrian igneous rock complex in Akure; coastal tar sand/peat in Ilaje',
      waterTableDepthM: 5.0,
      floodSusceptibility: 'LOW',
      soilErosionRisk: 'LOW',
      climateRisk: 'Tropical rainforest climate with lush vegetation and moderate precipitation',
      recommendedFoundation: 'Pad footings on weathered granite subbase (Inland) / Piles (Coastal)'
    },
    plotConventions: {
      standardPlotSqm: 600,
      plotName: 'Ondo Standard Plot (600 m²)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'OSMPPUD',
        permitName: 'Ondo Physical Planning Permit',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1500000
      }
    ],
    coordinates: { lat: 7.2571, lng: 5.2058 }
  },

  'Osun': {
    name: 'Osun',
    capital: 'Osogbo',
    zone: 'South-West',
    lgas: [
      'Osogbo (GRA / Ogo-Oluwa / Oke-Fia)',
      'Olorunda (Igbona / Ayetoro)',
      'Ife Central / East (Ile-Ife / OAU)',
      'Ilesa East / West (Ilesha / Brewery)',
      'Ede North / South (Federal Poly / Adeleke Univ)',
      'Ila Orangun',
      'Ejigbo',
      'Ikirun',
      'Iwo',
      'Gbongan'
    ],
    planningAuthority: {
      name: 'Osun State Ministry of Lands, Physical Planning & Urban Dev.',
      acronym: 'OSMLPPUD',
      ministry: 'Osun State Ministry of Physical Planning',
      buildingControlAgency: 'Osogbo Capital City Planning Unit',
      environmentalAgency: 'Osun State Environmental Protection Agency'
    },
    geotechProfile: {
      predominantSoil: 'Basement complex granite-gneiss and mica schist',
      waterTableDepthM: 6.0,
      floodSusceptibility: 'LOW',
      soilErosionRisk: 'LOW',
      climateRisk: 'Moderate rainfall, dry Harmattan season',
      recommendedFoundation: 'Strip and pad foundations on consolidated lateritic ground'
    },
    plotConventions: {
      standardPlotSqm: 600,
      plotName: 'Osun Standard Plot (600 m²)',
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: 'OSMLPPUD',
        permitName: 'Osun State Building Approval',
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1300000
      }
    ],
    coordinates: { lat: 7.7827, lng: 4.5418 }
  }
};

// Complete list of all 36 Nigerian States + FCT Abuja
export const ALL_NIGERIAN_STATES = [
  'Abia',
  'Abuja (FCT)',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara'
];

// Helper to get state details with robust fallback for any Nigerian state
export function getNigerianStateInfo(stateName: string): NigerianStateInfo {
  if (NIGERIA_STATES_DATA[stateName]) {
    return NIGERIA_STATES_DATA[stateName];
  }

  // Sensible default for any other Nigerian state
  return {
    name: stateName,
    capital: `${stateName} Central`,
    zone: 'North-Central',
    lgas: [
      `${stateName} Central / Urban GRA`,
      `${stateName} North`,
      `${stateName} South`,
      `${stateName} East`,
      `${stateName} West`,
      'Metropolitan Commercial District'
    ],
    planningAuthority: {
      name: `${stateName} State Urban Planning and Regional Development Board`,
      acronym: `${stateName.substring(0, 3).toUpperCase()}UPDB`,
      ministry: `${stateName} State Ministry of Lands, Housing & Urban Development`,
      buildingControlAgency: `${stateName} State Building Control Directorate`,
      environmentalAgency: `${stateName} State Environmental Protection Agency`
    },
    geotechProfile: {
      predominantSoil: 'Consolidated savannah laterite and sandy clay subgrade',
      waterTableDepthM: 6.5,
      floodSusceptibility: 'LOW',
      soilErosionRisk: 'LOW',
      climateRisk: 'Seasonal temperature variations and tropical rain showers',
      recommendedFoundation: 'Reinforced concrete strip or pad footings on laterite'
    },
    plotConventions: {
      standardPlotSqm: 600,
      plotName: `${stateName} Standard Plot (600 m²)`,
      typicalSetbacks: { frontM: 6.0, rearM: 3.0, sideM: 3.0 },
      maxPermissibleCoveragePct: 50.0,
      maxPermissibleFAR: 3.0
    },
    statutoryAgencies: [
      {
        agency: `${stateName.substring(0, 3).toUpperCase()}UPDB`,
        permitName: `${stateName} State Development & Building Plan Permit`,
        estimatedTimelineWeeks: 3,
        estimatedOfficialFeeNgn: 1500000
      },
      {
        agency: `${stateName} State Environmental Agency`,
        permitName: 'Environmental Health & EIA Clearance',
        estimatedTimelineWeeks: 2,
        estimatedOfficialFeeNgn: 400000
      }
    ],
    coordinates: { lat: 9.082, lng: 8.6753 }
  };
}

export function calculatePlotsByState(sqm: number, stateName: string): { plots: number; label: string } {
  const info = getNigerianStateInfo(stateName);
  const plotSqm = info.plotConventions.standardPlotSqm;
  const plots = Math.round((sqm / plotSqm) * 10) / 10;
  return {
    plots,
    label: `${plots} ${info.name === 'Abuja (FCT)' ? 'FCT Cadastral Plots' : `${info.name} Plots`}`
  };
}
