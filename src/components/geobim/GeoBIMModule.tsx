import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Layers,
  Eye,
  EyeOff,
  Crosshair,
  MapPin,
  Camera,
  RotateCw,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Navigation,
  Box,
  Maximize2,
  Minimize2,
  RefreshCw,
  Upload,
  ShieldAlert,
  ArrowUpRight,
  Sparkles,
  Zap,
  Info,
  Check,
  Cpu,
  Target
} from 'lucide-react';
import * as THREE from 'three';
import { Project, GeoBIMProject, GeoBIMAccuracyMode, SurveyControlPoint, BIMDiscrepancy } from '../../types';

interface GeoBIMModuleProps {
  currentProject: Project;
  onNavigateToTab?: (tab: string) => void;
  onLogDefectFromDiscrepancy?: (discrepancy: BIMDiscrepancy) => void;
}

export const GeoBIMModule: React.FC<GeoBIMModuleProps> = ({
  currentProject,
  onNavigateToTab,
  onLogDefectFromDiscrepancy,
}) => {
  // Active Navigation Mode inside Geo-BIM
  const [activeTab, setActiveTab] = useState<'LOCATE' | 'PLACE_MODEL' | 'VERIFY'>('PLACE_MODEL');

  // Positioning & Accuracy Mode
  const [accuracyMode, setAccuracyMode] = useState<GeoBIMAccuracyMode>('RTK_SURVEY');
  const [isRtkConnected, setIsRtkConnected] = useState<boolean>(true);
  const [rtkAccuracyCm, setRtkAccuracyCm] = useState<number>(2.4);

  // Model & Georeference Parameters
  const [bearingDegrees, setBearingDegrees] = useState<number>(42);
  const [elevationOffsetM, setElevationOffsetM] = useState<number>(0.45);
  const [modelOpacity, setModelOpacity] = useState<number>(85);
  const [anchorLat, setAnchorLat] = useState<number>(6.43582);
  const [anchorLng, setAnchorLng] = useState<number>(3.46825);
  
  // AR & Camera Overlay Mode
  const [isARCameraActive, setIsARCameraActive] = useState<boolean>(false);
  const [cameraStreamAvailable, setCameraStreamAvailable] = useState<boolean>(false);
  
  // Layer Visibility
  const [layerVisibility, setLayerVisibility] = useState({
    grid: true,
    columns: true,
    slabs: true,
    walls: true,
    roof: true,
    boundaries: true,
    setbacks: true,
    mep: false,
    dimensions: true,
  });

  // Discrepancy & Verification State
  const [discrepancies, setDiscrepancies] = useState<BIMDiscrepancy[]>([
    {
      id: 'disc-01',
      elementTag: 'Column Grid B/4',
      type: 'DIMENSIONAL_OFFSET',
      severity: 'MINOR',
      designCoordinate: { x: 12.4, y: 8.5, z: 0.0 },
      measuredCoordinate: { x: 12.485, y: 8.5, z: 0.0 },
      deviationMillimeters: 85,
      deviationDescription: 'Reinforced column starter rebar cage positioned 85mm East of the approved structural grid axis.',
      recommendation: 'Crank starter bars at a maximum slope of 1:6 prior to casting column lift to maintain structural concrete cover.',
      status: 'DETECTED',
      flaggedAt: new Date().toISOString(),
    },
    {
      id: 'disc-02',
      elementTag: 'North Boundary Setback Line',
      type: 'SETBACK_ENCROACHMENT',
      severity: 'CRITICAL_HAZARD',
      designCoordinate: { x: 0.0, y: 3.0, z: 0.0 },
      measuredCoordinate: { x: 0.0, y: 2.68, z: 0.0 },
      deviationMillimeters: 320,
      deviationDescription: 'Statutory Building Line Encroachment: Excavated foundation edge is 320mm closer to the survey boundary than approved 3.0m LASPPPA setback.',
      recommendation: 'Halt perimeter concrete pour immediately. Re-align batter boards with registered surveyor to maintain mandatory 3.0m setback.',
      status: 'DETECTED',
      flaggedAt: new Date().toISOString(),
    },
    {
      id: 'disc-03',
      elementTag: 'Ground Floor Slab Level',
      type: 'LEVEL_DEVIATION',
      severity: 'NEGLIGIBLE',
      designCoordinate: { x: 6.0, y: 4.0, z: 0.45 },
      measuredCoordinate: { x: 6.0, y: 4.0, z: 0.465 },
      deviationMillimeters: 15,
      deviationDescription: 'Top of concrete level is +15mm higher than design benchmark (+0.450m FFL).',
      recommendation: 'Compensate level variance during subsequent 50mm floor screeding phase.',
      status: 'DETECTED',
      flaggedAt: new Date().toISOString(),
    },
  ]);

  // Survey Control Points
  const [controlPoints, setControlPoints] = useState<SurveyControlPoint[]>([
    {
      id: 'cp-01',
      code: 'PB-01',
      name: 'South-West Cadastral Boundary Pillar',
      type: 'BOUNDARY_CORNER',
      latitude: 6.43575,
      longitude: 3.46815,
      elevation: 4.25,
      description: 'SURCON Registered Concrete Beacon Pillar PB-01',
      isCalibrated: true,
      residualErrorMm: 12,
    },
    {
      id: 'cp-02',
      code: 'BM-02',
      name: 'Main Access Road Datum Level',
      type: 'BENCHMARK',
      latitude: 6.43595,
      longitude: 3.46820,
      elevation: 4.60,
      description: 'Municipal Stormwater Culvert Invert Level Datum',
      isCalibrated: true,
      residualErrorMm: 8,
    },
    {
      id: 'cp-03',
      code: 'GRID-A1',
      name: 'Structural Grid Origin Node (Axis A/1)',
      type: 'BUILDING_GRID',
      latitude: 6.43582,
      longitude: 3.46825,
      elevation: 4.70,
      description: 'Permanent Steel Setting Out Nail on Corner Batter Board',
      isCalibrated: true,
      residualErrorMm: 6,
    },
  ]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  // Three.js Canvas & Video Refs
  const mountRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const buildingGroupRef = useRef<THREE.Group | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Camera video stream handler
  useEffect(() => {
    if (isARCameraActive) {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ video: { facingMode: 'environment' } })
          .then((stream) => {
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
              videoRef.current.play();
              setCameraStreamAvailable(true);
            }
          })
          .catch((err) => {
            console.warn('Camera access not granted or unavailable, using high-res site panorama fallback:', err);
            setCameraStreamAvailable(false);
          });
      }
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
        setCameraStreamAvailable(false);
      }
    }
  }, [isARCameraActive]);

  // Initialize Three.js 3D Building Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(24, 18, 28);
    camera.lookAt(0, 3, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    dirLight.position.set(20, 40, 20);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x90b0d0, 0.5);
    fillLight.position.set(-20, 20, -20);
    scene.add(fillLight);

    // Ground Grid & Cadastral Boundary Plane
    const groundSize = 40;
    const gridHelper = new THREE.GridHelper(groundSize, 40, 0xf59e0b, 0x475569);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    // Cadastral Boundary Box (Site Polygon)
    const boundaryPoints = [
      new THREE.Vector3(-14, 0.05, -12),
      new THREE.Vector3(14, 0.05, -12),
      new THREE.Vector3(14, 0.05, 12),
      new THREE.Vector3(-14, 0.05, 12),
      new THREE.Vector3(-14, 0.05, -12),
    ];
    const boundaryGeom = new THREE.BufferGeometry().setFromPoints(boundaryPoints);
    const boundaryMat = new THREE.LineBasicMaterial({ color: 0xef4444, linewidth: 2 });
    const boundaryLine = new THREE.Line(boundaryGeom, boundaryMat);
    scene.add(boundaryLine);

    // Statutory Setback Line (Yellow Dashed)
    const setbackPoints = [
      new THREE.Vector3(-11, 0.06, -9),
      new THREE.Vector3(11, 0.06, -9),
      new THREE.Vector3(11, 0.06, 9),
      new THREE.Vector3(-11, 0.06, 9),
      new THREE.Vector3(-11, 0.06, -9),
    ];
    const setbackGeom = new THREE.BufferGeometry().setFromPoints(setbackPoints);
    const setbackMat = new THREE.LineDashedMaterial({ color: 0xeab308, dashSize: 1, gapSize: 0.5 });
    const setbackLine = new THREE.Line(setbackGeom, setbackMat);
    setbackLine.computeLineDistances();
    scene.add(setbackLine);

    // -------------------------------------------------------------
    // Procedural BIM Structural Building Model
    // -------------------------------------------------------------
    const buildingGroup = new THREE.Group();
    buildingGroupRef.current = buildingGroup;

    // 1. Foundation Raft Slab
    const raftGeom = new THREE.BoxGeometry(16, 0.6, 12);
    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.7,
      metalness: 0.1,
      transparent: true,
      opacity: modelOpacity / 100,
    });
    const raft = new THREE.Mesh(raftGeom, concreteMat);
    raft.position.set(0, 0.3, 0);
    raft.name = 'slab';
    buildingGroup.add(raft);

    // 2. Structural Columns (Grid 4x3)
    const colGeom = new THREE.BoxGeometry(0.5, 4.0, 0.5);
    const colMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7, // Structural Blue
      roughness: 0.5,
      metalness: 0.2,
      transparent: true,
      opacity: modelOpacity / 100,
    });

    for (let x = -6; x <= 6; x += 4) {
      for (let z = -4.5; z <= 4.5; z += 4.5) {
        const col = new THREE.Mesh(colGeom, colMat);
        col.position.set(x, 2.6, z);
        col.name = 'column';
        buildingGroup.add(col);
      }
    }

    // 3. First Floor Suspended Slab
    const slab1Geom = new THREE.BoxGeometry(16.4, 0.35, 12.4);
    const slab1 = new THREE.Mesh(slab1Geom, concreteMat);
    slab1.position.set(0, 4.6, 0);
    slab1.name = 'slab';
    buildingGroup.add(slab1);

    // 4. Upper Floor Columns
    for (let x = -6; x <= 6; x += 4) {
      for (let z = -4.5; z <= 4.5; z += 4.5) {
        const colUpper = new THREE.Mesh(colGeom, colMat);
        colUpper.position.set(x, 6.7, z);
        colUpper.name = 'column';
        buildingGroup.add(colUpper);
      }
    }

    // 5. Sandcrete Masonry Envelope Walls
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, // Brick / Sandcrete Amber
      roughness: 0.8,
      transparent: true,
      opacity: (modelOpacity / 100) * 0.7,
    });
    const wallGeom = new THREE.BoxGeometry(15.8, 3.2, 0.25);
    
    // North & South External Walls
    const wallNorth = new THREE.Mesh(wallGeom, wallMat);
    wallNorth.position.set(0, 2.2, -4.4);
    wallNorth.name = 'wall';
    buildingGroup.add(wallNorth);

    const wallSouth = new THREE.Mesh(wallGeom, wallMat);
    wallSouth.position.set(0, 2.2, 4.4);
    wallSouth.name = 'wall';
    buildingGroup.add(wallSouth);

    // 6. Roof Truss Structure
    const roofGeom = new THREE.ConeGeometry(11, 3.2, 4);
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x475569, // Slate Roof
      roughness: 0.4,
      wireframe: false,
      transparent: true,
      opacity: (modelOpacity / 100) * 0.85,
    });
    const roof = new THREE.Mesh(roofGeom, roofMat);
    roof.position.set(0, 10.3, 0);
    roof.rotation.y = Math.PI / 4;
    roof.name = 'roof';
    buildingGroup.add(roof);

    // Discrepancy 3D Highlight Markers (Red pulsing rings on Column B/4 and North Setback)
    const markerGeom = new THREE.SphereGeometry(0.35, 16, 16);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    
    const discMarker1 = new THREE.Mesh(markerGeom, markerMat);
    discMarker1.position.set(2.085, 2.6, 4.5);
    discMarker1.name = 'marker-disc-01';
    buildingGroup.add(discMarker1);

    const discMarker2 = new THREE.Mesh(markerGeom, markerMat);
    discMarker2.position.set(0, 0.3, -9.32);
    discMarker2.name = 'marker-disc-02';
    buildingGroup.add(discMarker2);

    scene.add(buildingGroup);

    // Interactive mouse rotation
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;

      // Rotate scene around Y and X axis
      scene.rotation.y += deltaX * 0.008;
      camera.position.y = Math.max(2, Math.min(40, camera.position.y - deltaY * 0.05));
      camera.lookAt(0, 3, 0);

      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = e.deltaY * 0.02;
      camera.position.z = Math.max(10, Math.min(60, camera.position.z + zoomFactor));
      camera.position.x = Math.max(10, Math.min(60, camera.position.x + zoomFactor * 0.8));
      camera.lookAt(0, 3, 0);
    };

    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    // Render loop
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      
      // Pulse discrepancy markers
      const time = Date.now() * 0.005;
      const scale = 1 + 0.3 * Math.sin(time);
      discMarker1.scale.set(scale, scale, scale);
      discMarker2.scale.set(scale, scale, scale);

      renderer.render(scene, camera);
    };
    animate();

    // Handle Resize
    const handleResize = () => {
      if (!container || !rendererRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('mousedown', onMouseDown);
        renderer.domElement.removeEventListener('wheel', onWheel);
      }
    };
  }, []);

  // Update 3D Model Rotation & Opacity when controls change
  useEffect(() => {
    if (buildingGroupRef.current) {
      // Rotate building group according to True North Bearing
      buildingGroupRef.current.rotation.y = ((bearingDegrees - 42) * Math.PI) / 180;
      buildingGroupRef.current.position.y = elevationOffsetM;

      // Update materials opacity
      buildingGroupRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mat = child.material as THREE.MeshStandardMaterial;
          if (mat.opacity !== undefined) {
            mat.opacity = (modelOpacity / 100) * (child.name === 'wall' ? 0.7 : 0.9);
          }
        }
      });
    }
  }, [bearingDegrees, elevationOffsetM, modelOpacity]);

  const handleRunSpatialVerification = async () => {
    setIsVerifying(true);
    try {
      const res = await fetch('/api/geobim-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: currentProject.name,
          siteZone: 'Grid Axis A-D / 1-4 & North Setback',
          toleranceMm: 50,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setToastMessage(`Spatial verification complete: ${data.data.discrepancies.length} issues identified.`);
        setTimeout(() => setToastMessage(null), 4000);
      }
    } catch (err) {
      console.error('Failed to verify GeoBIM:', err);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleAssignCorrection = (disc: BIMDiscrepancy) => {
    if (onLogDefectFromDiscrepancy) {
      onLogDefectFromDiscrepancy(disc);
    }
    setToastMessage(`Logged "${disc.elementTag}" into Defect Detection & Corrective Task Schedule.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div id="geobim-module-container" className="space-y-6 pb-12">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-stone-900 text-white border border-amber-500 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 border border-stone-200 rounded-2xl shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-xs">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              Geo-BIM AR Site Intelligence & Verification Engine
            </h1>
            <p className="text-xs text-stone-500">
              Synchronize approved BIM 3D models with survey boundary coordinates and real-world construction site in augmented reality.
            </p>
          </div>
        </div>

        {/* RTK GNSS & Positioning Mode Badge */}
        <div className="flex items-center gap-2 bg-stone-100 p-1.5 rounded-xl border border-stone-200">
          <button
            onClick={() => setAccuracyMode('GPS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              accuracyMode === 'GPS'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            GPS (±3m)
          </button>
          <button
            onClick={() => setAccuracyMode('VISUAL_AR')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              accuracyMode === 'VISUAL_AR'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            AR Visual (±45cm)
          </button>
          <button
            onClick={() => setAccuracyMode('RTK_SURVEY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              accuracyMode === 'RTK_SURVEY'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-emerald-700 hover:text-emerald-800'
            }`}
          >
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            RTK GNSS (±{rtkAccuracyCm}cm)
          </button>
        </div>
      </div>

      {/* Main Mode Navigation Tabs (Locate Site vs Place Model vs Verify Construction) */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
        <button
          onClick={() => setActiveTab('LOCATE')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'LOCATE'
              ? 'bg-stone-900 text-white'
              : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
          }`}
        >
          <MapPin className="w-4 h-4 text-amber-400" />
          <span>1. Locate Site & Cadastral Boundary</span>
        </button>

        <button
          onClick={() => setActiveTab('PLACE_MODEL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'PLACE_MODEL'
              ? 'bg-stone-900 text-white'
              : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
          }`}
        >
          <Box className="w-4 h-4 text-sky-400" />
          <span>2. Place Building & AR Georeference</span>
        </button>

        <button
          onClick={() => setActiveTab('VERIFY')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'VERIFY'
              ? 'bg-stone-900 text-white'
              : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
          }`}
        >
          <Crosshair className="w-4 h-4 text-red-400" />
          <span>3. Site Alignment & As-Built Verification</span>
          {discrepancies.length > 0 && (
            <span className="px-1.5 py-0.2 text-[10px] bg-red-500 text-white font-bold rounded-full">
              {discrepancies.length}
            </span>
          )}
        </button>
      </div>

      {/* Main 3D AR Viewport and Georeferencing Control Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left / Center Viewport (8 Columns) */}
        <div className="lg:col-span-8 bg-stone-950 rounded-2xl border border-stone-800 overflow-hidden relative shadow-lg min-h-[540px] flex flex-col">
          {/* Overlay Status Bar */}
          <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2 bg-stone-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-700/80 text-white text-xs font-mono pointer-events-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-bold text-amber-400">LAT:</span> {anchorLat.toFixed(5)}°N
              <span className="text-stone-500">|</span>
              <span className="font-bold text-amber-400">LNG:</span> {anchorLng.toFixed(5)}°E
              <span className="text-stone-500">|</span>
              <span className="font-bold text-sky-400">BRG:</span> {bearingDegrees}° True North
            </div>

            <div className="flex items-center gap-2 pointer-events-auto">
              {/* AR Live Camera Switch */}
              <button
                onClick={() => setIsARCameraActive(!isARCameraActive)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md cursor-pointer ${
                  isARCameraActive
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-stone-800/90 text-stone-200 hover:bg-stone-700 border border-stone-700'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>{isARCameraActive ? 'Live AR Feed ON' : 'Switch to AR Camera'}</span>
              </button>
            </div>
          </div>

          {/* AR Video Element in Background if active */}
          {isARCameraActive && (
            <div className="absolute inset-0 z-0 overflow-hidden bg-stone-900">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover opacity-60"
              />
              {/* Simulated fallback background if physical webcam is blocked in iframe */}
              {!cameraStreamAvailable && (
                <div
                  className="w-full h-full bg-cover bg-center opacity-40"
                  style={{
                    backgroundImage:
                      'url(https://images.unsplash.com/photo-1541888946425-d0fbb18f15f6?auto=format&fit=crop&w=1600&q=80)',
                  }}
                />
              )}
            </div>
          )}

          {/* Three.js 3D Canvas Mount */}
          <div ref={mountRef} className="w-full h-full flex-1 relative z-10 cursor-grab active:cursor-grabbing" />

          {/* Viewport Floating HUD Controls */}
          <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1.5 bg-stone-900/90 backdrop-blur-md p-1.5 rounded-xl border border-stone-800 pointer-events-auto text-[11px] text-stone-300">
              <button
                onClick={() => setBearingDegrees((prev) => (prev + 15) % 360)}
                className="p-1.5 hover:bg-stone-800 text-white rounded-lg flex items-center gap-1 cursor-pointer"
                title="Rotate 15° clockwise"
              >
                <RotateCw className="w-3.5 h-3.5 text-amber-400" />
                <span>Rotate</span>
              </button>

              <div className="h-4 w-px bg-stone-700 mx-1" />

              <span className="text-stone-400">Opacity:</span>
              <input
                type="range"
                min="20"
                max="100"
                value={modelOpacity}
                onChange={(e) => setModelOpacity(Number(e.target.value))}
                className="w-20 h-1.5 bg-stone-700 rounded appearance-none cursor-pointer accent-sky-400"
              />
              <span className="font-mono text-white text-[10px] w-7">{modelOpacity}%</span>
            </div>

            <div className="bg-stone-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-800 text-[11px] text-stone-300 pointer-events-auto flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" /> Columns/Beams
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" /> Sandcrete Walls
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> Discrepancies
              </span>
            </div>
          </div>
        </div>

        {/* Right Sidebar Control Panel (4 Columns) */}
        <div className="lg:col-span-4 space-y-4">
          {activeTab === 'PLACE_MODEL' && (
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-sky-600" />
                  <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                    Georeferencing & Spatial Anchor
                  </h3>
                </div>
                <span className="text-[10px] font-mono font-bold bg-sky-50 text-sky-700 px-2 py-0.5 rounded">
                  BIM .GLB ACTIVE
                </span>
              </div>

              {/* Bearing / True North Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-700 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-amber-500" />
                    True North Site Bearing
                  </span>
                  <span className="font-mono font-bold text-stone-900 bg-stone-100 px-2 py-0.5 rounded">
                    {bearingDegrees}°
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="359"
                  value={bearingDegrees}
                  onChange={(e) => setBearingDegrees(Number(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>

              {/* Finished Floor Level (FFL) Ground Elevation */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-700">Finished Floor Level (FFL)</span>
                  <span className="font-mono font-bold text-stone-900 bg-stone-100 px-2 py-0.5 rounded">
                    +{elevationOffsetM.toFixed(2)} m
                  </span>
                </div>
                <input
                  type="range"
                  min="-2"
                  max="3"
                  step="0.05"
                  value={elevationOffsetM}
                  onChange={(e) => setElevationOffsetM(Number(e.target.value))}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
                />
              </div>

              {/* BIM Model Layer Toggles */}
              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <span className="text-xs font-bold text-stone-700 block">BIM Multi-Layer Toggles</span>
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'grid', label: 'Column Grid (A-D)', state: layerVisibility.grid },
                    { id: 'columns', label: 'Reinforced Columns', state: layerVisibility.columns },
                    { id: 'slabs', label: 'Concrete Slabs', state: layerVisibility.slabs },
                    { id: 'walls', label: 'Sandcrete Walls', state: layerVisibility.walls },
                    { id: 'roof', label: 'Roof Truss Carcass', state: layerVisibility.roof },
                    { id: 'setbacks', label: 'Statutory Setbacks', state: layerVisibility.setbacks },
                  ].map((layer) => (
                    <button
                      key={layer.id}
                      onClick={() =>
                        setLayerVisibility((prev: any) => ({ ...prev, [layer.id]: !prev[layer.id] }))
                      }
                      className={`p-2 rounded-xl text-left font-medium border flex items-center justify-between transition-colors cursor-pointer ${
                        layer.state
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-stone-50 text-stone-500 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      <span className="truncate">{layer.label}</span>
                      {layer.state ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload custom GLB / IFC model */}
              <div className="pt-2">
                <label className="w-full py-2.5 border-2 border-dashed border-stone-300 hover:border-stone-400 rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer">
                  <Upload className="w-4 h-4 text-stone-500" />
                  <span>Upload .GLB / .GLTF / .IFC Model</span>
                  <input type="file" accept=".glb,.gltf,.obj,.ifc" className="hidden" />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'LOCATE' && (
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-500" />
                  <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                    Site Boundary & Cadastral Pillars
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-700">SURCON VALIDATED</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between font-bold text-stone-800">
                    <span>Parcel Perimeter:</span>
                    <span className="font-mono">112.4 meters</span>
                  </div>
                  <div className="flex items-center justify-between font-bold text-stone-800">
                    <span>Approved Site Area:</span>
                    <span className="font-mono">785.60 m² (1.3 Plots)</span>
                  </div>
                  <div className="flex items-center justify-between text-stone-600">
                    <span>Statutory Front Setback:</span>
                    <span className="font-mono font-bold text-amber-600">6.00 m (Right of Way)</span>
                  </div>
                  <div className="flex items-center justify-between text-stone-600">
                    <span>Side & Rear Setbacks:</span>
                    <span className="font-mono font-bold text-amber-600">3.00 m Mandatory</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="font-bold text-stone-700 block">Registered Survey Beacons</span>
                  {controlPoints.map((cp) => (
                    <div key={cp.id} className="p-2.5 bg-stone-50 border border-stone-200 rounded-xl space-y-1">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-stone-900 font-mono">{cp.code}</span>
                        <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded font-bold">
                          ±{cp.residualErrorMm}mm locked
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600">{cp.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'VERIFY' && (
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                    As-Built vs Design Deviations
                  </h3>
                </div>
                <button
                  onClick={handleRunSpatialVerification}
                  disabled={isVerifying}
                  className="px-2.5 py-1 bg-stone-900 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${isVerifying ? 'animate-spin' : ''}`} />
                  <span>Re-Scan</span>
                </button>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {discrepancies.map((disc) => (
                  <div
                    key={disc.id}
                    className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                      disc.severity === 'CRITICAL_HAZARD'
                        ? 'bg-red-50/70 border-red-300 text-red-950'
                        : 'bg-amber-50/70 border-amber-300 text-amber-950'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold flex items-center gap-1.5">
                        <AlertTriangle
                          className={`w-4 h-4 ${
                            disc.severity === 'CRITICAL_HAZARD' ? 'text-red-600' : 'text-amber-600'
                          }`}
                        />
                        <span>{disc.elementTag}</span>
                      </div>
                      <span className="font-mono font-extrabold text-[11px] px-2 py-0.5 bg-white/80 rounded border border-stone-300">
                        {disc.deviationMillimeters > 0 ? `+${disc.deviationMillimeters}mm` : `${disc.deviationMillimeters}mm`}
                      </span>
                    </div>

                    <p className="text-[11px] text-stone-800 leading-snug">{disc.deviationDescription}</p>

                    <div className="p-2 bg-white/90 rounded-lg border border-stone-200 text-[11px] text-stone-700">
                      <strong>Remedial Step:</strong> {disc.recommendation}
                    </div>

                    <div className="pt-1 flex items-center justify-end">
                      <button
                        onClick={() => handleAssignCorrection(disc)}
                        className="px-2.5 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>Log Defect / Assign Fix Task</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
