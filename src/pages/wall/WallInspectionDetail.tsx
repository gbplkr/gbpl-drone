import { useParams, Link, useSearchParams } from "react-router-dom";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  ArrowLeft,
  Box,
  Eye,
  FileText,
  Loader2,
  CheckCircle2,
  Clock,
  Play,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Move,
  RefreshCw,
} from "lucide-react";
import WallLayout from "@/components/layout/WallLayout";
import SeverityBadge from "@/components/shared/SeverityBadge";
import { Button } from "@/components/ui/button";
import { inspections, generateShotsForInspection } from "@/data/mockData";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SeverityLevel, DamageType, AnalysisStatus } from "@/types/inspection";

// Building render image
const SAMPLE_RENDER_IMAGE = "/building-render.png";

// Sample detection data structure (1:1 mapping with real data structure)
interface DetectionObject {
  id: string;
  class: "crack" | "spalling" | "efflorescence" | "rebar";
  confidence: number;
  bbox: { x: number; y: number; width: number; height: number }; // percentage values
  size: string;
}

const sampleDetections: DetectionObject[] = [
  {
    id: "det-001",
    class: "crack",
    confidence: 0.94,
    bbox: { x: 15, y: 25, width: 8, height: 5 },
    size: "45×32cm",
  },
  {
    id: "det-002",
    class: "rebar",
    confidence: 0.89,
    bbox: { x: 65, y: 35, width: 6, height: 8 },
    size: "28×40cm",
  },
  {
    id: "det-003",
    class: "spalling",
    confidence: 0.91,
    bbox: { x: 25, y: 60, width: 12, height: 10 },
    size: "62×48cm",
  },
  {
    id: "det-004",
    class: "crack",
    confidence: 0.87,
    bbox: { x: 70, y: 70, width: 7, height: 4 },
    size: "38×24cm",
  },
  {
    id: "det-005",
    class: "efflorescence",
    confidence: 0.82,
    bbox: { x: 45, y: 45, width: 10, height: 8 },
    size: "52×38cm",
  },
];

const sampleSummary = {
  totalFrames: 3600,
  totalDetections: 5,
  byClass: {
    crack: 2,
    rebar: 1,
    spalling: 1,
    efflorescence: 1,
  },
};

const classColors: Record<string, string> = {
  crack: "#ff6b6b",
  rebar: "#ffa502",
  spalling: "#a55eea",
  efflorescence: "#1e90ff",
};

const classNames: Record<string, string> = {
  crack: "균열",
  rebar: "철근 노출",
  spalling: "박리",
  efflorescence: "백화",
};

export default function WallInspectionDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [selectedShot, setSelectedShot] = useState<number>(1);
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | "all">(
    "all",
  );
  const [damageFilter, setDamageFilter] = useState<DamageType | "all">("all");

  // Analysis status state
  const isNewAnalysis = searchParams.get("status") === "analyzing";
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>(
    isNewAnalysis ? "analyzing" : "completed",
  );
  const [analysisProgress, setAnalysisProgress] = useState(
    isNewAnalysis ? 0 : 100,
  );

  // Image viewer state
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [rotationY, setRotationY] = useState(0); // 3D Y-axis rotation
  const [rotationX, setRotationX] = useState(0); // 3D X-axis rotation
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredDetection, setHoveredDetection] = useState<string | null>(null);
  const [showSampleMode, setShowSampleMode] = useState(true); // Toggle between sample and real data

  // Zoom handlers
  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.25, 4));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.25, 0.5));
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setScale((prev) => Math.max(0.5, Math.min(4, prev + delta)));
  }, []);

  // Rotation handler
  const handleRotate = useCallback(() => {
    setRotationY((prev) => prev + 90);
  }, []);

  // Reset view
  const handleReset = useCallback(() => {
    setScale(1);
    setRotationY(0);
    setRotationX(0);
    setPosition({ x: 0, y: 0 });
  }, []);

  // Drag handlers - for 3D rotation
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - dragStart.x;
        const deltaY = e.clientY - dragStart.y;

        // Rotate building based on drag
        setRotationY((prev) => prev + deltaX * 0.5);
        setRotationX((prev) =>
          Math.max(-45, Math.min(45, prev - deltaY * 0.3)),
        );

        setDragStart({ x: e.clientX, y: e.clientY });
      }
    },
    [isDragging, dragStart],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Calculate rotated bounding box position
  const getRotatedBboxStyle = (bbox: DetectionObject["bbox"]) => {
    // For simplicity, we keep bbox positions relative to the image
    // In a real implementation, you'd transform coordinates based on rotation
    return {
      left: `${bbox.x}%`,
      top: `${bbox.y}%`,
      width: `${bbox.width}%`,
      height: `${bbox.height}%`,
    };
  };

  // Simulate analysis progress for new inspections
  useEffect(() => {
    if (isNewAnalysis && analysisStatus === "analyzing") {
      const interval = setInterval(() => {
        setAnalysisProgress((prev) => {
          if (prev >= 100) {
            setAnalysisStatus("completed");
            clearInterval(interval);
            return 100;
          }
          return prev + Math.random() * 5;
        });
      }, 500);
      return () => clearInterval(interval);
    }
  }, [isNewAnalysis, analysisStatus]);

  // Try to get inspection data from sessionStorage (from WallAnalyze page)
  const storedInspectionData = id ? sessionStorage.getItem(`inspection-${id}`) : null;
  const parsedStoredData = storedInspectionData ? JSON.parse(storedInspectionData) : null;

  const inspection = inspections.find((i) => i.id === id) || {
    ...inspections[0],
    id: id || "new",
    buildingName: parsedStoredData?.buildingName || "신규 점검 건물",
    address: parsedStoredData?.address || "서울시 강남구",
    buildingType: parsedStoredData?.buildingType || "오피스",
    inspectionPurpose: parsedStoredData?.inspectionPurpose || "정기 점검",
    inspectionRound: parsedStoredData?.inspectionRound || "1차 점검",
    inspectionDate: parsedStoredData?.inspectionDate || new Date().toISOString().split("T")[0],
    analysisStatus: analysisStatus,
    analysisProgress: analysisProgress,
    totalFrames: sampleSummary.totalFrames,
    crackCount: sampleSummary.byClass.crack,
    rebarCount: sampleSummary.byClass.rebar,
    spallingCount: sampleSummary.byClass.spalling,
    totalObjects: sampleSummary.totalDetections,
  };
  const shots = generateShotsForInspection(inspection.id, inspection.shotCount);

  const filteredShots = shots.filter((shot) => {
    if (severityFilter !== "all" && shot.severity !== severityFilter)
      return false;
    if (damageFilter !== "all") {
      if (damageFilter === "crack" && shot.crackCount === 0) return false;
      if (damageFilter === "rebar" && shot.rebarCount === 0) return false;
      if (damageFilter === "spalling" && shot.spallingCount === 0) return false;
    }
    return true;
  });

  return (
    <WallLayout title="점검 상세" subtitle="3D 건물 뷰 및 손상 분석">
      <div className="space-y-6">
        {/* Back Button & Header */}
        <div className="flex items-center justify-between">
          <Link to="/wall/inspections">
            <Button variant="ghost" className="text-[#8b95a5] hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              목록으로
            </Button>
          </Link>
          <Link
            to={`/wall/report/${inspection.id}/${shots[selectedShot - 1]?.id}`}
          >
            <Button className="bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white">
              <FileText className="w-4 h-4 mr-2" />
              리포트 생성
            </Button>
          </Link>
        </div>

        {/* Analysis Status Banner */}
        {analysisStatus !== "completed" && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={cn(
              "rounded-2xl border p-6",
              analysisStatus === "analyzing"
                ? "bg-[#1e90ff]/10 border-[#1e90ff]/30"
                : "bg-[#ffa502]/10 border-[#ffa502]/30",
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {analysisStatus === "analyzing" ? (
                  <div className="w-12 h-12 rounded-xl bg-[#1e90ff]/20 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-[#1e90ff] animate-spin" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#ffa502]/20 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-[#ffa502]" />
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-[#e8e8e8]">
                    {analysisStatus === "analyzing"
                      ? "AI 분석 진행 중..."
                      : "분석 대기 중"}
                  </h3>
                  <p className="text-sm text-[#8b95a5]">
                    {analysisStatus === "analyzing"
                      ? "드론 영상을 분석하고 있습니다. 잠시만 기다려주세요."
                      : "분석이 곧 시작됩니다."}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-[#1e90ff]">
                  {Math.round(analysisProgress)}%
                </p>
                <p className="text-xs text-[#8b95a5]">진행률</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#1e90ff] to-cyan-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${analysisProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-[#8b95a5]">
                <span>프레임 분석</span>
                <span>객체 감지</span>
                <span>분류 완료</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Analysis Complete Banner */}
        {analysisStatus === "completed" && isNewAnalysis && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-[#6bcf7f]/10 border border-[#6bcf7f]/30 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#6bcf7f]/20 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-[#6bcf7f]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#e8e8e8]">
                    분석 완료!
                  </h3>
                  <p className="text-sm text-[#8b95a5]">
                    총 {inspection.totalObjects}개의 손상이 감지되었습니다.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center px-4">
                  <p className="text-xl font-bold text-[#e8e8e8]">
                    {sampleSummary.totalFrames.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#8b95a5]">총 프레임</p>
                </div>
                <div className="text-center px-4 border-l border-[#2a2a2a]">
                  <p className="text-xl font-bold text-[#ff6b6b]">
                    {sampleSummary.byClass.crack}
                  </p>
                  <p className="text-xs text-[#8b95a5]">균열</p>
                </div>
                <div className="text-center px-4 border-l border-[#2a2a2a]">
                  <p className="text-xl font-bold text-[#ffa502]">
                    {sampleSummary.byClass.rebar}
                  </p>
                  <p className="text-xs text-[#8b95a5]">철근</p>
                </div>
                <div className="text-center px-4 border-l border-[#2a2a2a]">
                  <p className="text-xl font-bold text-[#a55eea]">
                    {sampleSummary.byClass.spalling}
                  </p>
                  <p className="text-xs text-[#8b95a5]">박리</p>
                </div>
                <div className="text-center px-4 border-l border-[#2a2a2a]">
                  <p className="text-xl font-bold text-[#1e90ff]">
                    {sampleSummary.byClass.efflorescence}
                  </p>
                  <p className="text-xs text-[#8b95a5]">백화</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Header Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-xl font-bold text-[#e8e8e8]">
                  {inspection.buildingName}
                </h2>
                {/* Status Badge */}
                <span
                  className={cn(
                    "px-2 py-1 rounded-lg text-xs font-medium",
                    analysisStatus === "completed"
                      ? "bg-[#6bcf7f]/10 text-[#6bcf7f]"
                      : analysisStatus === "analyzing"
                        ? "bg-[#1e90ff]/10 text-[#1e90ff]"
                        : "bg-[#ffa502]/10 text-[#ffa502]",
                  )}
                >
                  {analysisStatus === "completed"
                    ? "분석 완료"
                    : analysisStatus === "analyzing"
                      ? "분석 중"
                      : "대기 중"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#8b95a5]">
                <span>{inspection.address}</span>
                <span className="text-[#2a2a2a]">|</span>
                <span>{inspection.buildingType || "오피스"}</span>
                <span className="text-[#2a2a2a]">|</span>
                <span>{inspection.inspectionPurpose || "정기 점검"}</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-[#8b95a5]">점검일</p>
                <p className="text-sm font-medium text-[#e8e8e8]">
                  {inspection.inspectionDate}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8b95a5]">촬영 회차</p>
                <p className="text-sm font-medium text-[#e8e8e8]">
                  {inspection.inspectionRound || "1차 점검"}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8b95a5]">위험도</p>
                <SeverityBadge severity={inspection.severity} />
              </div>
              <div>
                <p className="text-xs text-[#8b95a5]">총 객체</p>
                <p className="text-sm font-medium text-[#e8e8e8]">
                  {inspection.totalObjects}개
                </p>
              </div>
              {analysisStatus === "completed" && (
                <div>
                  <p className="text-xs text-[#8b95a5]">샷 선택</p>
                  <select
                    value={selectedShot}
                    onChange={(e) => setSelectedShot(Number(e.target.value))}
                    className="px-3 py-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg text-sm text-[#e8e8e8] focus:border-[#1e90ff] focus:outline-none"
                  >
                    {shots.map((shot) => (
                      <option key={shot.id} value={shot.shotNumber}>
                        {shot.shotNumber}회차
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {analysisStatus === "completed" && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Render Image Viewer */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="lg:col-span-3 bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
            >
              {/* Viewer Header */}
              <div className="p-4 border-b border-[#2a2a2a] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Box className="w-5 h-5 text-[#1e90ff]" />
                  <span className="text-sm font-medium text-[#e8e8e8]">
                    건물 렌더링 뷰
                  </span>
                </div>
                {/* Control Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleZoomIn}
                    className="p-2 rounded-lg bg-[#1a1a1a] text-[#8b95a5] hover:text-white hover:bg-[#252525] transition-colors"
                    title="확대"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleZoomOut}
                    className="p-2 rounded-lg bg-[#1a1a1a] text-[#8b95a5] hover:text-white hover:bg-[#252525] transition-colors"
                    title="축소"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleRotate}
                    className="p-2 rounded-lg bg-[#1a1a1a] text-[#8b95a5] hover:text-white hover:bg-[#252525] transition-colors"
                    title="90° 회전"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleReset}
                    className="p-2 rounded-lg bg-[#1a1a1a] text-[#8b95a5] hover:text-white hover:bg-[#252525] transition-colors"
                    title="초기화"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <div className="w-px h-6 bg-[#2a2a2a] mx-1" />
                  <span className="text-xs text-[#8b95a5] font-mono">
                    {Math.round(scale * 100)}%
                  </span>
                </div>
              </div>

              {/* Image Viewer Area */}
              <div
                ref={containerRef}
                className="relative aspect-[4/3] bg-gradient-radial from-[#1a1a1a] to-[#0f0f0f] overflow-hidden select-none"
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{
                  cursor: isDragging ? "grabbing" : "grab",
                  perspective: "1200px",
                }}
              >
                {/* 3D Render Container */}
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    transform: `scale(${scale})`,
                    transition: isDragging ? "none" : "transform 0.2s ease-out",
                  }}
                >
                  {/* 3D Rotatable Building */}
                  <div
                    className="relative"
                    style={{
                      transform: `rotateY(${rotationY}deg) rotateX(${rotationX}deg)`,
                      transformStyle: "preserve-3d",
                      transition: isDragging
                        ? "none"
                        : "transform 0.3s ease-out",
                      width: "600px",
                      height: "600px",
                    }}
                  >
                    {/* Front Face */}
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{
                        transform: "translateZ(150px)",
                        transformStyle: "preserve-3d",
                      }}
                    >
                      <img
                        src={SAMPLE_RENDER_IMAGE}
                        alt="Building Render - Front"
                        className="w-full h-full object-contain"
                        draggable={false}
                      />

                      {/* Bounding Box Overlays on Front Face */}
                      <div className="absolute inset-0 pointer-events-none">
                        {sampleDetections.map((detection) => (
                          <div
                            key={detection.id}
                            className="absolute pointer-events-auto cursor-pointer transition-all duration-200"
                            style={{
                              ...getRotatedBboxStyle(detection.bbox),
                              border: `2px solid ${classColors[detection.class]}`,
                              backgroundColor:
                                hoveredDetection === detection.id
                                  ? `${classColors[detection.class]}30`
                                  : "transparent",
                              borderRadius: "4px",
                            }}
                            onMouseEnter={() =>
                              setHoveredDetection(detection.id)
                            }
                            onMouseLeave={() => setHoveredDetection(null)}
                          >
                            {/* Label */}
                            <div
                              className="absolute -top-6 left-0 px-2 py-0.5 rounded text-[10px] font-mono whitespace-nowrap z-10"
                              style={{
                                backgroundColor: classColors[detection.class],
                                color: "#fff",
                              }}
                            >
                              {classNames[detection.class]}{" "}
                              {(detection.confidence * 100).toFixed(0)}%
                            </div>

                            {/* Hover Tooltip */}
                            {hoveredDetection === detection.id && (
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="absolute top-full left-0 mt-2 p-2 bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg text-[10px] whitespace-nowrap z-20"
                              >
                                <p className="text-[#e8e8e8] font-medium">
                                  {classNames[detection.class]}
                                </p>
                                <p className="text-[#8b95a5]">
                                  크기: {detection.size}
                                </p>
                                <p className="text-[#8b95a5]">
                                  신뢰도:{" "}
                                  {(detection.confidence * 100).toFixed(1)}%
                                </p>
                                <p className="text-[#8b95a5]">
                                  ID: {detection.id}
                                </p>
                              </motion.div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Back Face */}
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{
                        transform: "translateZ(-150px) rotateY(180deg)",
                        transformStyle: "preserve-3d",
                      }}
                    >
                      <img
                        src={SAMPLE_RENDER_IMAGE}
                        alt="Building Render - Back"
                        className="w-full h-full object-contain"
                        draggable={false}
                      />
                    </div>

                    {/* Left Face */}
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{
                        transform: "translateX(-150px) rotateY(-90deg)",
                        transformStyle: "preserve-3d",
                      }}
                    >
                      <img
                        src={SAMPLE_RENDER_IMAGE}
                        alt="Building Render - Left"
                        className="w-full h-full object-contain opacity-80"
                        draggable={false}
                      />
                    </div>

                    {/* Right Face */}
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      style={{
                        transform: "translateX(150px) rotateY(90deg)",
                        transformStyle: "preserve-3d",
                      }}
                    >
                      <img
                        src={SAMPLE_RENDER_IMAGE}
                        alt="Building Render - Right"
                        className="w-full h-full object-contain opacity-80"
                        draggable={false}
                      />
                    </div>
                  </div>
                </div>

                {/* Legend */}
                <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-3 p-3 bg-[#0f0f0f]/90 backdrop-blur-sm rounded-xl border border-[#2a2a2a]">
                  {Object.entries(classNames).map(([key, name]) => (
                    <div key={key} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded"
                        style={{ border: `2px solid ${classColors[key]}` }}
                      />
                      <span className="text-xs text-[#8b95a5]">{name}</span>
                    </div>
                  ))}
                </div>

                {/* Interaction Hint */}
                <div className="absolute top-4 right-4 px-3 py-2 bg-[#0f0f0f]/90 backdrop-blur-sm rounded-xl border border-[#2a2a2a]">
                  <p className="text-xs text-[#8b95a5]">
                    <Move className="w-3 h-3 inline mr-1" />
                    휠: 확대/축소 | 드래그: 3D 회전
                  </p>
                </div>

                {/* Zoom Level Indicator */}
                {scale !== 1 && (
                  <div className="absolute bottom-4 right-4 px-3 py-2 bg-[#0f0f0f]/90 backdrop-blur-sm rounded-xl border border-[#2a2a2a]">
                    <p className="text-xs font-mono text-[#1e90ff]">
                      {Math.round(scale * 100)}%
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Damage Statistics Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="lg:col-span-2 space-y-6"
            >
              {/* Analysis Summary */}
              <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-[#e8e8e8]">
                    분석 요약
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-[#1a1a1a] rounded-xl">
                    <p className="text-2xl font-bold text-[#e8e8e8]">
                      {sampleSummary.totalFrames.toLocaleString()}
                    </p>
                    <p className="text-xs text-[#8b95a5]">총 프레임</p>
                  </div>
                  <div className="p-3 bg-[#1a1a1a] rounded-xl">
                    <p className="text-2xl font-bold text-[#1e90ff]">
                      {sampleSummary.totalDetections}
                    </p>
                    <p className="text-xs text-[#8b95a5]">총 검출 수</p>
                  </div>
                </div>
              </div>

              {/* Severity Gauge */}
              <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
                <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">
                  위험도 게이지
                </h3>
                <div className="relative h-4 bg-[#2a2a2a] rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      inspection.severity === "심각"
                        ? "bg-[#ff4757] w-[90%]"
                        : inspection.severity === "중간"
                          ? "bg-[#ffa502] w-[60%]"
                          : inspection.severity === "경미"
                            ? "bg-[#ffd93d] w-[30%]"
                            : "bg-[#6bcf7f] w-[10%]",
                    )}
                  />
                </div>
                <div className="flex justify-between mt-2 text-xs text-[#8b95a5]">
                  <span>정상</span>
                  <span>경미</span>
                  <span>중간</span>
                  <span>심각</span>
                </div>
              </div>

              {/* Object Breakdown */}
              <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
                <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">
                  클래스별 검출 개수
                </h3>
                <div className="space-y-3">
                  {Object.entries(sampleSummary.byClass).map(
                    ([classKey, count]) => (
                      <div
                        key={classKey}
                        className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl hover:bg-[#252525] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: classColors[classKey] }}
                          />
                          <span className="text-sm text-[#e8e8e8]">
                            {classNames[classKey]} ({classKey})
                          </span>
                        </div>
                        <span
                          className="text-lg font-bold"
                          style={{ color: classColors[classKey] }}
                        >
                          {count}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Detection List */}
              <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
                <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">
                  검출 목록
                </h3>
                <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
                  {sampleDetections.map((detection) => (
                    <div
                      key={detection.id}
                      className={cn(
                        "flex items-center justify-between p-2 rounded-lg transition-colors cursor-pointer",
                        hoveredDetection === detection.id
                          ? "bg-[#252525]"
                          : "bg-[#1a1a1a] hover:bg-[#1f1f1f]",
                      )}
                      onMouseEnter={() => setHoveredDetection(detection.id)}
                      onMouseLeave={() => setHoveredDetection(null)}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: classColors[detection.class],
                          }}
                        />
                        <span className="text-xs font-mono text-[#8b95a5]">
                          {detection.id}
                        </span>
                        <span className="text-xs text-[#e8e8e8]">
                          {classNames[detection.class]}
                        </span>
                      </div>
                      <span className="text-xs text-[#8b95a5]">
                        {(detection.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Shot Grid */}
        {analysisStatus === "completed" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
          >
            <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#e8e8e8]">촬영 목록</h3>
                <p className="text-xs text-[#8b95a5]">Shot List</p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={severityFilter}
                  onChange={(e) =>
                    setSeverityFilter(e.target.value as SeverityLevel | "all")
                  }
                  className="px-3 py-1.5 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg text-xs text-[#e8e8e8] focus:border-[#1e90ff] focus:outline-none"
                >
                  <option value="all">모든 위험도</option>
                  <option value="심각">심각</option>
                  <option value="중간">중간</option>
                  <option value="경미">경미</option>
                  <option value="정상">정상</option>
                </select>
                <select
                  value={damageFilter}
                  onChange={(e) =>
                    setDamageFilter(e.target.value as DamageType | "all")
                  }
                  className="px-3 py-1.5 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg text-xs text-[#e8e8e8] focus:border-[#1e90ff] focus:outline-none"
                >
                  <option value="all">모든 손상</option>
                  <option value="crack">균열</option>
                  <option value="rebar">철근 노출</option>
                  <option value="spalling">박리</option>
                </select>
              </div>
            </div>

            <div className="p-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredShots.map((shot, index) => (
                <Link
                  key={shot.id}
                  to={`/wall/analysis/${shot.id}`}
                  className="group"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={cn(
                      "bg-[#1a1a1a] rounded-xl overflow-hidden border transition-all",
                      selectedShot === shot.shotNumber
                        ? "border-[#1e90ff]"
                        : "border-[#2a2a2a] hover:border-[#3a3a3a]",
                    )}
                    onClick={() => setSelectedShot(shot.shotNumber)}
                  >
                    {/* Thumbnail */}
                    <div className="aspect-video bg-[#2a2a2a] relative overflow-hidden">
                      <img
                        src={SAMPLE_RENDER_IMAGE}
                        alt={`Shot ${shot.shotNumber}`}
                        className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity"
                      />
                      <div className="absolute top-2 right-2">
                        <SeverityBadge severity={shot.severity} size="sm" />
                      </div>
                      {/* Detection count overlay */}
                      <div className="absolute bottom-2 left-2 px-2 py-1 bg-[#0f0f0f]/90 backdrop-blur-sm rounded text-[10px] text-[#e8e8e8]">
                        {sampleDetections.length}개 검출
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-[#e8e8e8]">
                          #{shot.shotNumber}
                        </span>
                        <span className="text-xs text-[#8b95a5]">
                          {shot.direction}면
                        </span>
                      </div>
                      <p className="text-[10px] text-[#8b95a5] font-mono">
                        {new Date(shot.timestamp).toLocaleTimeString("ko-KR")}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[10px]">
                        <span className="text-[#ff6b6b]">
                          균열 {sampleSummary.byClass.crack}
                        </span>
                        <span className="text-[#ffa502]">
                          철근 {sampleSummary.byClass.rebar}
                        </span>
                        <span className="text-[#a55eea]">
                          박리 {sampleSummary.byClass.spalling}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </WallLayout>
  );
}
