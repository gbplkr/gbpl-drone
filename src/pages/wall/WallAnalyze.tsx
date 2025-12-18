import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Play, Settings2, Sliders, Image, X, FileVideo, AlertCircle } from 'lucide-react';
import WallLayout from '@/components/layout/WallLayout';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function WallAnalyze() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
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
    if (!videoFile) return;
    
    setIsStarting(true);
    
    // Simulate creating a new inspection
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate a new inspection ID (in real app, this would come from backend)
    const newInspectionId = `insp-new-${Date.now()}`;
    
    // Navigate to the inspection detail page
    navigate(`/wall/inspection/${newInspectionId}?status=analyzing`);
  };

  return (
    <WallLayout title="분석" subtitle="드론 영상 업로드 및 진단 시작">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Video Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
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
          transition={{ duration: 0.4, delay: 0.1 }}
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
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Button
            onClick={handleStartAnalysis}
            disabled={!videoFile || isStarting}
            className={cn(
              "w-full py-6 text-lg font-bold rounded-2xl transition-all",
              videoFile
                ? "bg-gradient-to-r from-[#1e90ff] to-cyan-500 hover:from-[#1e90ff]/90 hover:to-cyan-500/90 text-white"
                : "bg-[#2a2a2a] text-[#8b95a5] cursor-not-allowed"
            )}
          >
            {isStarting ? (
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>점검 생성 중...</span>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Play className="w-5 h-5" />
                <span>진단 시작</span>
              </div>
            )}
          </Button>
          
          {!videoFile && (
            <p className="text-center text-xs text-[#8b95a5] mt-3">
              드론 영상을 업로드하면 진단을 시작할 수 있습니다.
            </p>
          )}
        </motion.div>
      </div>
    </WallLayout>
  );
}
