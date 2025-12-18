import { useState, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Play, Settings2, Sliders, Image, X, FileVideo, AlertCircle, Building2, MapPin, ClipboardList, Target, Hash } from 'lucide-react';
import WallLayout from '@/components/layout/WallLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

// Building types
const BUILDING_TYPES = [
  { value: 'apartment', label: '아파트' },
  { value: 'office', label: '오피스' },
  { value: 'commercial', label: '상가' },
  { value: 'other', label: '기타' },
];

// Inspection purposes
const INSPECTION_PURPOSES = [
  { value: 'regular', label: '정기 점검' },
  { value: 'complaint', label: '민원 대응' },
  { value: 'accident', label: '사고·위험 점검' },
];

// Inspection rounds
const INSPECTION_ROUNDS = [
  { value: '1', label: '1차 점검' },
  { value: '2', label: '2차 점검' },
  { value: '3', label: '3차 점검' },
  { value: 're', label: '재점검' },
];

export default function WallAnalyze() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Building info state (required fields)
  const [buildingName, setBuildingName] = useState('');
  const [address, setAddress] = useState('');
  const [buildingType, setBuildingType] = useState('');
  const [inspectionPurpose, setInspectionPurpose] = useState('');
  const [inspectionRound, setInspectionRound] = useState('');
  
  // Video upload state
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // Analysis settings
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const [iouThreshold, setIouThreshold] = useState(0.45);
  const [imageSize, setImageSize] = useState(640);
  
  // Loading state
  const [isStarting, setIsStarting] = useState(false);
  
  // Check if all required fields are filled
  const isFormValid = useMemo(() => {
    return (
      buildingName.trim() !== '' &&
      address.trim() !== '' &&
      buildingType !== '' &&
      inspectionPurpose !== '' &&
      inspectionRound !== '' &&
      videoFile !== null
    );
  }, [buildingName, address, buildingType, inspectionPurpose, inspectionRound, videoFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('video/')) {
        setVideoFile(file);
        setVideoPreviewUrl(URL.createObjectURL(file));
      }
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('video/')) {
        setVideoFile(file);
        setVideoPreviewUrl(URL.createObjectURL(file));
      }
    }
  };

  const handleRemoveVideo = () => {
    setVideoFile(null);
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
      setVideoPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStartAnalysis = async () => {
    if (!isFormValid) return;
    
    setIsStarting(true);
    
    // Simulate creating a new inspection
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate a new inspection ID (in real app, this would come from backend)
    const newInspectionId = `insp-new-${Date.now()}`;
    
    // Store inspection data in sessionStorage for the detail page
    const inspectionData = {
      buildingName,
      address,
      buildingType: BUILDING_TYPES.find(t => t.value === buildingType)?.label || buildingType,
      inspectionPurpose: INSPECTION_PURPOSES.find(p => p.value === inspectionPurpose)?.label || inspectionPurpose,
      inspectionRound: INSPECTION_ROUNDS.find(r => r.value === inspectionRound)?.label || inspectionRound,
      inspectionDate: new Date().toISOString().split('T')[0],
      confidenceThreshold,
      iouThreshold,
      imageSize,
      videoFileName: videoFile?.name,
      videoFileSize: videoFile?.size,
    };
    sessionStorage.setItem(`inspection-${newInspectionId}`, JSON.stringify(inspectionData));
    
    // Navigate to the inspection detail page with processing status
    navigate(`/wall/inspection/${newInspectionId}?status=analyzing`);
  };

  return (
    <WallLayout title="분석" subtitle="점검 대상 정보 입력 및 드론 영상 업로드">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Building Info Section (Required) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          <div className="p-6 border-b border-[#2a2a2a]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#6bcf7f]/10 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-[#6bcf7f]" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#e8e8e8]">점검 대상 정보</h2>
                  <p className="text-xs text-[#8b95a5]">Inspection Target Information</p>
                </div>
              </div>
              <span className="px-2 py-1 bg-[#ff4757]/10 text-[#ff4757] text-[10px] font-medium rounded-full">
                필수 입력
              </span>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Building Name */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-[#e8e8e8]">
                <Building2 className="w-4 h-4 text-[#8b95a5]" />
                건물명 <span className="text-[#ff4757]">*</span>
              </label>
              <Input
                value={buildingName}
                onChange={(e) => setBuildingName(e.target.value)}
                placeholder="예: 강남 타워 A동"
                className="bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8] placeholder:text-[#8b95a5]/50 focus:border-[#1e90ff]"
              />
            </div>

            {/* Address */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-[#e8e8e8]">
                <MapPin className="w-4 h-4 text-[#8b95a5]" />
                주소 <span className="text-[#ff4757]">*</span>
              </label>
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="도로명 주소 입력"
                className="bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8] placeholder:text-[#8b95a5]/50 focus:border-[#1e90ff]"
              />
            </div>

            {/* Building Type & Inspection Purpose */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-[#e8e8e8]">
                  <ClipboardList className="w-4 h-4 text-[#8b95a5]" />
                  건물 유형 <span className="text-[#ff4757]">*</span>
                </label>
                <Select value={buildingType} onValueChange={setBuildingType}>
                  <SelectTrigger className="bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8]">
                    <SelectValue placeholder="선택하세요" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                    {BUILDING_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value} className="text-[#e8e8e8] focus:bg-[#2a2a2a]">
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-[#e8e8e8]">
                  <Target className="w-4 h-4 text-[#8b95a5]" />
                  점검 목적 <span className="text-[#ff4757]">*</span>
                </label>
                <Select value={inspectionPurpose} onValueChange={setInspectionPurpose}>
                  <SelectTrigger className="bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8]">
                    <SelectValue placeholder="선택하세요" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                    {INSPECTION_PURPOSES.map((purpose) => (
                      <SelectItem key={purpose.value} value={purpose.value} className="text-[#e8e8e8] focus:bg-[#2a2a2a]">
                        {purpose.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Inspection Round */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-[#e8e8e8]">
                <Hash className="w-4 h-4 text-[#8b95a5]" />
                촬영 회차 <span className="text-[#ff4757]">*</span>
              </label>
              <Select value={inspectionRound} onValueChange={setInspectionRound}>
                <SelectTrigger className="bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8] w-full md:w-1/2">
                  <SelectValue placeholder="선택하세요" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                  {INSPECTION_ROUNDS.map((round) => (
                    <SelectItem key={round.value} value={round.value} className="text-[#e8e8e8] focus:bg-[#2a2a2a]">
                      {round.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Validation Status */}
            <div className={cn(
              "p-4 rounded-xl border transition-colors",
              buildingName && address && buildingType && inspectionPurpose && inspectionRound
                ? "bg-[#6bcf7f]/5 border-[#6bcf7f]/30"
                : "bg-[#1a1a1a] border-[#2a2a2a]"
            )}>
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center",
                  buildingName && address && buildingType && inspectionPurpose && inspectionRound
                    ? "bg-[#6bcf7f]/20"
                    : "bg-[#2a2a2a]"
                )}>
                  <ClipboardList className={cn(
                    "w-4 h-4",
                    buildingName && address && buildingType && inspectionPurpose && inspectionRound
                      ? "text-[#6bcf7f]"
                      : "text-[#8b95a5]"
                  )} />
                </div>
                <div>
                  <p className={cn(
                    "text-xs font-medium",
                    buildingName && address && buildingType && inspectionPurpose && inspectionRound
                      ? "text-[#6bcf7f]"
                      : "text-[#8b95a5]"
                  )}>
                    {buildingName && address && buildingType && inspectionPurpose && inspectionRound
                      ? "모든 필수 정보가 입력되었습니다"
                      : "모든 필수 항목을 입력해 주세요"}
                  </p>
                  <p className="text-[10px] text-[#8b95a5] mt-0.5">
                    {[
                      !buildingName && "건물명",
                      !address && "주소",
                      !buildingType && "건물 유형",
                      !inspectionPurpose && "점검 목적",
                      !inspectionRound && "촬영 회차",
                    ].filter(Boolean).join(", ") || "점검 케이스 생성 준비 완료"}
                    {[!buildingName, !address, !buildingType, !inspectionPurpose, !inspectionRound].some(Boolean) && " 미입력"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Video Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          <div className="p-6 border-b border-[#2a2a2a]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1e90ff]/10 flex items-center justify-center">
                <Upload className="w-5 h-5 text-[#1e90ff]" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#e8e8e8]">드론 영상 업로드</h2>
                <p className="text-xs text-[#8b95a5]">Drone Video Upload</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {!videoFile ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300",
                  isDragging
                    ? "border-[#1e90ff] bg-[#1e90ff]/5"
                    : "border-[#2a2a2a] hover:border-[#3a3a3a] hover:bg-[#1a1a1a]"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                
                <div className="flex flex-col items-center gap-4">
                  <div className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors",
                    isDragging ? "bg-[#1e90ff]/20" : "bg-[#1a1a1a]"
                  )}>
                    <FileVideo className={cn(
                      "w-8 h-8 transition-colors",
                      isDragging ? "text-[#1e90ff]" : "text-[#8b95a5]"
                    )} />
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-[#e8e8e8] mb-1">
                      드론 영상을 드래그하거나 클릭하여 업로드
                    </p>
                    <p className="text-xs text-[#8b95a5]">
                      MP4, MOV, AVI 형식 지원 (최대 2GB)
                    </p>
                  </div>
                  
                  <Button
                    variant="outline"
                    className="border-[#2a2a2a] text-[#8b95a5] hover:text-white hover:bg-[#1a1a1a]"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    파일 선택
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Video Preview */}
                <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
                  <video
                    src={videoPreviewUrl || undefined}
                    className="w-full h-full object-contain"
                    controls
                  />
                  
                  {/* Remove Button */}
                  <button
                    onClick={handleRemoveVideo}
                    className="absolute top-3 right-3 p-2 bg-black/60 hover:bg-black/80 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
                
                {/* File Info */}
                <div className="flex items-center justify-between p-4 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#1e90ff]/10 flex items-center justify-center">
                      <FileVideo className="w-5 h-5 text-[#1e90ff]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#e8e8e8]">{videoFile.name}</p>
                      <p className="text-xs text-[#8b95a5]">
                        {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveVideo}
                    className="text-[#ff4757] hover:text-[#ff4757] hover:bg-[#ff4757]/10"
                  >
                    삭제
                  </Button>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Advanced Settings Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          <div className="p-6 border-b border-[#2a2a2a]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ffa502]/10 flex items-center justify-center">
                <Settings2 className="w-5 h-5 text-[#ffa502]" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#e8e8e8]">고급 설정</h2>
                <p className="text-xs text-[#8b95a5]">Advanced Settings</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Confidence Threshold */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#8b95a5]" />
                  <span className="text-sm font-medium text-[#e8e8e8]">Confidence Threshold</span>
                </div>
                <span className="text-sm font-mono text-[#1e90ff]">{confidenceThreshold.toFixed(2)}</span>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="0.1"
                  max="0.9"
                  step="0.05"
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                  className="w-full h-2 bg-[#2a2a2a] rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#1e90ff] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
                />
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-[#8b95a5]">0.1 (낮음)</span>
                  <span className="text-[10px] text-[#8b95a5]">0.9 (높음)</span>
                </div>
              </div>
              <p className="text-xs text-[#8b95a5]">
                객체 감지 신뢰도 임계값. 높을수록 정확도가 높지만 감지 수가 줄어듭니다.
              </p>
            </div>

            {/* IoU Threshold */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#8b95a5]" />
                  <span className="text-sm font-medium text-[#e8e8e8]">IoU Threshold</span>
                </div>
                <span className="text-sm font-mono text-[#1e90ff]">{iouThreshold.toFixed(2)}</span>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="0.1"
                  max="0.9"
                  step="0.05"
                  value={iouThreshold}
                  onChange={(e) => setIouThreshold(parseFloat(e.target.value))}
                  className="w-full h-2 bg-[#2a2a2a] rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#1e90ff] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
                />
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-[#8b95a5]">0.1 (낮음)</span>
                  <span className="text-[10px] text-[#8b95a5]">0.9 (높음)</span>
                </div>
              </div>
              <p className="text-xs text-[#8b95a5]">
                Non-Maximum Suppression IoU 임계값. 중복 감지 제거에 사용됩니다.
              </p>
            </div>

            {/* Image Size */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Image className="w-4 h-4 text-[#8b95a5]" />
                  <span className="text-sm font-medium text-[#e8e8e8]">이미지 입력 크기</span>
                </div>
                <span className="text-sm font-mono text-[#1e90ff]">{imageSize}px</span>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="320"
                  max="1280"
                  step="64"
                  value={imageSize}
                  onChange={(e) => setImageSize(parseInt(e.target.value))}
                  className="w-full h-2 bg-[#2a2a2a] rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#1e90ff] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
                />
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-[#8b95a5]">320px (빠름)</span>
                  <span className="text-[10px] text-[#8b95a5]">1280px (정밀)</span>
                </div>
              </div>
              <p className="text-xs text-[#8b95a5]">
                AI 모델 입력 이미지 크기. 클수록 정밀하지만 처리 시간이 증가합니다.
              </p>
            </div>

            {/* Settings Summary */}
            <div className="p-4 bg-[#1a1a1a] rounded-xl border border-[#2a2a2a]">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-[#ffa502] mt-0.5" />
                <div>
                  <p className="text-xs text-[#e8e8e8] font-medium mb-1">현재 설정 요약</p>
                  <p className="text-xs text-[#8b95a5]">
                    Confidence: {confidenceThreshold.toFixed(2)} | IoU: {iouThreshold.toFixed(2)} | Size: {imageSize}px
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Start Analysis Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <Button
            onClick={handleStartAnalysis}
            disabled={!isFormValid || isStarting}
            className={cn(
              "w-full py-6 text-lg font-bold rounded-2xl transition-all",
              isFormValid
                ? "bg-gradient-to-r from-[#1e90ff] to-cyan-500 hover:from-[#1e90ff]/90 hover:to-cyan-500/90 text-white"
                : "bg-[#2a2a2a] text-[#8b95a5] cursor-not-allowed"
            )}
          >
            {isStarting ? (
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>점검 케이스 생성 중...</span>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Play className="w-5 h-5" />
                <span>진단 시작</span>
              </div>
            )}
          </Button>
          
          {!isFormValid && (
            <p className="text-center text-xs text-[#8b95a5] mt-3">
              {!videoFile 
                ? "점검 대상 정보를 입력하고 드론 영상을 업로드하면 진단을 시작할 수 있습니다."
                : "모든 필수 정보를 입력하면 진단을 시작할 수 있습니다."}
            </p>
          )}
        </motion.div>
      </div>
    </WallLayout>
  );
}
