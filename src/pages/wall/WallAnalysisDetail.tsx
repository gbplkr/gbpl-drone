import { useParams, Link } from 'react-router-dom';
import { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, Play, Pause, SkipBack, SkipForward, FileText, Compass, Volume2, VolumeX, Maximize } from 'lucide-react';
import WallLayout from '@/components/layout/WallLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { inspections, generateShotsForInspection, generateObjectsForShot } from '@/data/mockData';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

// Sample video URL for demo
const SAMPLE_VIDEO_URL = 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

export default function WallAnalysisDetail() {
  const { shotId } = useParams();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [showCrack, setShowCrack] = useState(true);
  const [showRebar, setShowRebar] = useState(true);
  const [showSpalling, setShowSpalling] = useState(true);

  // Parse shot ID to get inspection
  const inspectionId = shotId?.split('-').slice(0, 2).join('-') || 'insp-1';
  const inspection = inspections.find(i => i.id === inspectionId) || inspections[0];
  const shots = generateShotsForInspection(inspection.id, inspection.shotCount);
  const shot = shots.find(s => s.id === shotId) || shots[0];
  const objects = generateObjectsForShot(shot.id, shot.objectCount);

  // Generate timeline events based on video duration
  const generateTimelineEvents = useCallback((videoDuration: number) => {
    const eventCount = 10;
    return Array.from({ length: eventCount }, (_, i) => ({
      id: i,
      time: Math.floor((i / eventCount) * videoDuration),
      type: i === 2 ? 'crack' : i === 5 ? 'rebar' : i === 7 ? 'spalling' : null,
    }));
  }, []);

  const timelineEvents = generateTimelineEvents(duration || 180);

  // Video event handlers
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (time: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = time;
    setCurrentTime(time);
  };

  const handleTimelineChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleSeek(Number(e.target.value));
  };

  const skipBackward = () => {
    handleSeek(Math.max(0, currentTime - 10));
  };

  const skipForward = () => {
    handleSeek(Math.min(duration, currentTime + 10));
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      video.requestFullscreen();
    }
  };

  const videoDuration = duration || 180; // fallback to 3 minutes

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <WallLayout title="분석 상세" subtitle="촬영 영상 분석 및 객체 탐지">
      <div className="space-y-6">
        {/* Back Button & Header */}
        <div className="flex items-center justify-between">
          <Link to={`/wall/inspection/${inspection.id}`}>
            <Button variant="ghost" className="text-[#8b95a5] hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              점검 상세로
            </Button>
          </Link>
          <Link to={`/wall/report/${inspection.id}/${shot.id}`}>
            <Button className="bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white">
              <FileText className="w-4 h-4 mr-2" />
              리포트 생성
            </Button>
          </Link>
        </div>

        {/* Shot Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6">
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">촬영 ID</p>
              <p className="text-sm font-mono text-[#e8e8e8]">{shot.id}</p>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">촬영 시간</p>
              <p className="text-sm font-mono text-[#e8e8e8]">
                {new Date(shot.timestamp).toLocaleString('ko-KR')}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">위험도</p>
              <SeverityBadge severity={shot.severity} />
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">총 객체</p>
              <p className="text-sm text-[#e8e8e8]">{shot.objectCount}개</p>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">촬영 면</p>
              <div className="flex items-center gap-1">
                <Compass className="w-4 h-4 text-[#1e90ff]" />
                <span className="text-sm text-[#e8e8e8]">{shot.direction}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">고도</p>
              <p className="text-sm font-mono text-[#e8e8e8]">{shot.altitude}m</p>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">GPS</p>
              <p className="text-sm font-mono text-[#e8e8e8]">
                {shot.gps.lat.toFixed(4)}, {shot.gps.lng.toFixed(4)}
              </p>
            </div>
          </div>

          {/* Drone Metadata */}
          <div className="mt-6 pt-6 border-t border-[#2a2a2a] grid grid-cols-4 gap-4">
            <div className="p-3 bg-[#1a1a1a] rounded-xl">
              <p className="text-[10px] text-[#8b95a5]">촬영 거리</p>
              <p className="text-sm font-mono text-[#e8e8e8]">{shot.distance}m</p>
            </div>
            <div className="p-3 bg-[#1a1a1a] rounded-xl">
              <p className="text-[10px] text-[#8b95a5]">FOV</p>
              <p className="text-sm font-mono text-[#e8e8e8]">84°</p>
            </div>
            <div className="p-3 bg-[#1a1a1a] rounded-xl">
              <p className="text-[10px] text-[#8b95a5]">드론 모델</p>
              <p className="text-sm text-[#e8e8e8]">DJI Mavic 3</p>
            </div>
            <div className="p-3 bg-[#1a1a1a] rounded-xl">
              <p className="text-[10px] text-[#8b95a5]">해상도</p>
              <p className="text-sm font-mono text-[#e8e8e8]">4K 60fps</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Player */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-2 bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
          >
            {/* Video Area */}
            <div className="relative aspect-video bg-black">
              <video
                ref={videoRef}
                src={SAMPLE_VIDEO_URL}
                className="w-full h-full object-contain"
                muted={isMuted}
                playsInline
              />
              
              {/* Bounding Boxes Overlay */}
              <div className="absolute inset-0 pointer-events-none">
                {showCrack && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute top-1/4 left-1/4 w-24 h-16 border-2 border-[#ff6b6b] rounded-md"
                  >
                    <span className="absolute -top-5 left-0 text-[10px] text-[#ff6b6b] font-mono bg-black/60 px-1 rounded">
                      균열 94%
                    </span>
                  </motion.div>
                )}
                {showRebar && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute top-1/3 right-1/3 w-16 h-20 border-2 border-[#ffa502] rounded-md"
                  >
                    <span className="absolute -top-5 left-0 text-[10px] text-[#ffa502] font-mono bg-black/60 px-1 rounded">
                      철근 89%
                    </span>
                  </motion.div>
                )}
                {showSpalling && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute bottom-1/4 left-1/3 w-32 h-24 border-2 border-[#a55eea] rounded-md"
                  >
                    <span className="absolute -top-5 left-0 text-[10px] text-[#a55eea] font-mono bg-black/60 px-1 rounded">
                      박리 91%
                    </span>
                  </motion.div>
                )}
              </div>

              {/* Video Controls Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                {/* Progress Bar */}
                <div className="relative mb-2">
                  <input
                    type="range"
                    min="0"
                    max={videoDuration}
                    value={currentTime}
                    onChange={handleTimelineChange}
                    className="w-full h-1 bg-[#2a2a2a] rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-[#1e90ff] [&::-webkit-slider-thumb]:rounded-full"
                  />
                  {/* Timeline Markers */}
                  <div className="absolute top-0 left-0 right-0 h-1 pointer-events-none">
                    {timelineEvents.filter(e => e.type).map((event) => (
                      <div
                        key={event.id}
                        className={cn(
                          "absolute w-1.5 h-1.5 rounded-full -top-0.5 transform -translate-x-1/2",
                          event.type === 'crack' ? "bg-[#ff6b6b]" :
                          event.type === 'rebar' ? "bg-[#ffa502]" : "bg-[#a55eea]"
                        )}
                        style={{ left: `${(event.time / videoDuration) * 100}%` }}
                      />
                    ))}
                  </div>
                </div>
                
                {/* Timestamp */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-white">
                    {formatTime(Math.floor(currentTime))} / {formatTime(Math.floor(videoDuration))}
                  </span>
                  <div className="flex items-center gap-2">
                    <button onClick={toggleMute} className="p-1 hover:bg-white/10 rounded transition-colors">
                      {isMuted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
                    </button>
                    <button onClick={toggleFullscreen} className="p-1 hover:bg-white/10 rounded transition-colors">
                      <Maximize className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Video Controls */}
            <div className="p-4 border-t border-[#2a2a2a]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={skipBackward}
                    className="p-2 rounded-lg hover:bg-[#1a1a1a] transition-colors"
                  >
                    <SkipBack className="w-5 h-5 text-[#8b95a5]" />
                  </button>
                  <button 
                    onClick={togglePlay}
                    className="p-3 rounded-xl bg-[#1e90ff] hover:bg-[#1e90ff]/90 transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 text-white" />
                    ) : (
                      <Play className="w-5 h-5 text-white" />
                    )}
                  </button>
                  <button 
                    onClick={skipForward}
                    className="p-2 rounded-lg hover:bg-[#1a1a1a] transition-colors"
                  >
                    <SkipForward className="w-5 h-5 text-[#8b95a5]" />
                  </button>
                </div>

                {/* Class Toggles */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowCrack(!showCrack)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                      showCrack ? "bg-[#ff6b6b]/20 text-[#ff6b6b] border border-[#ff6b6b]/30" : "bg-[#1a1a1a] text-[#8b95a5]"
                    )}
                  >
                    균열
                  </button>
                  <button
                    onClick={() => setShowRebar(!showRebar)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                      showRebar ? "bg-[#ffa502]/20 text-[#ffa502] border border-[#ffa502]/30" : "bg-[#1a1a1a] text-[#8b95a5]"
                    )}
                  >
                    철근
                  </button>
                  <button
                    onClick={() => setShowSpalling(!showSpalling)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                      showSpalling ? "bg-[#a55eea]/20 text-[#a55eea] border border-[#a55eea]/30" : "bg-[#1a1a1a] text-[#8b95a5]"
                    )}
                  >
                    박리
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Analysis Sidebar */}
          <div className="space-y-6">
            {/* Object Count */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
            >
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">클래스별 개수</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#ff6b6b]" />
                    <span className="text-sm text-[#e8e8e8]">균열</span>
                  </div>
                  <span className="text-lg font-bold text-[#ff6b6b]">{shot.crackCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#ffa502]" />
                    <span className="text-sm text-[#e8e8e8]">철근</span>
                  </div>
                  <span className="text-lg font-bold text-[#ffa502]">{shot.rebarCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#a55eea]" />
                    <span className="text-sm text-[#e8e8e8]">박리</span>
                  </div>
                  <span className="text-lg font-bold text-[#a55eea]">{shot.spallingCount}</span>
                </div>
              </div>
            </motion.div>

            {/* Size Distribution */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
            >
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">객체 크기 분포</h3>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#8b95a5] w-16">소형</span>
                  <div className="flex-1 h-4 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div className="h-full bg-[#1e90ff] rounded-full" style={{ width: '30%' }} />
                  </div>
                  <span className="text-xs text-[#e8e8e8] w-8">30%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#8b95a5] w-16">중형</span>
                  <div className="flex-1 h-4 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div className="h-full bg-[#ffa502] rounded-full" style={{ width: '50%' }} />
                  </div>
                  <span className="text-xs text-[#e8e8e8] w-8">50%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#8b95a5] w-16">대형</span>
                  <div className="flex-1 h-4 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div className="h-full bg-[#ff4757] rounded-full" style={{ width: '20%' }} />
                  </div>
                  <span className="text-xs text-[#e8e8e8] w-8">20%</span>
                </div>
              </div>
            </motion.div>

            {/* Risk Assessment */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
            >
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">위험도 근거</h3>
              
              <div className="space-y-2 text-xs text-[#8b95a5]">
                <p>• 철근 노출 {shot.rebarCount}건 감지</p>
                <p>• 균열 평균 크기: 45×32cm</p>
                <p>• 박리 면적 비율: 12%</p>
                <p className="pt-2 border-t border-[#2a2a2a] text-[#e8e8e8]">
                  → 위험도 <span className={cn(
                    "font-bold",
                    shot.severity === '심각' ? "text-[#ff4757]" :
                    shot.severity === '중간' ? "text-[#ffa502]" :
                    shot.severity === '경미' ? "text-[#ffd93d]" : "text-[#6bcf7f]"
                  )}>{shot.severity}</span> 판정
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Event Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">이벤트 타임라인</h3>
          
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
            {timelineEvents.map((event) => {
              const isActive = Math.abs(currentTime - event.time) < (videoDuration / 10);
              return (
                <div 
                  key={event.id}
                  className={cn(
                    "flex-shrink-0 w-28 p-3 rounded-xl cursor-pointer transition-all",
                    isActive 
                      ? "bg-[#1e90ff]/20 border border-[#1e90ff]/50" 
                      : "bg-[#1a1a1a] hover:bg-[#252525]"
                  )}
                  onClick={() => handleSeek(event.time)}
                >
                  <div className="w-full h-14 bg-[#2a2a2a] rounded-lg mb-2 overflow-hidden relative">
                    <img 
                      src={shot.thumbnailUrl}
                      alt={`Frame ${event.id + 1}`}
                      className="w-full h-full object-cover opacity-60"
                    />
                    {event.type && (
                      <div className={cn(
                        "absolute top-1 right-1 w-2 h-2 rounded-full",
                        event.type === 'crack' ? "bg-[#ff6b6b]" :
                        event.type === 'rebar' ? "bg-[#ffa502]" : "bg-[#a55eea]"
                      )} />
                    )}
                  </div>
                  <p className={cn(
                    "text-[10px] font-mono",
                    isActive ? "text-[#1e90ff]" : "text-[#8b95a5]"
                  )}>{formatTime(event.time)}</p>
                  {event.type === 'crack' && <span className="text-[10px] text-[#ff6b6b]">균열 감지</span>}
                  {event.type === 'rebar' && <span className="text-[10px] text-[#ffa502]">철근 감지</span>}
                  {event.type === 'spalling' && <span className="text-[10px] text-[#a55eea]">박리 감지</span>}
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Object List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.6 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          <div className="p-6 border-b border-[#2a2a2a]">
            <h3 className="text-sm font-bold text-[#e8e8e8]">감지 객체 목록</h3>
            <p className="text-xs text-[#8b95a5]">Detected Objects</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2a2a2a]">
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">객체 ID</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">클래스</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">크기</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">Confidence</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">프레임</th>
                </tr>
              </thead>
              <tbody>
                {objects.slice(0, 10).map((obj) => (
                  <tr 
                    key={obj.id}
                    className="border-b border-[#1f1f1f] hover:bg-[#1a1a1a] cursor-pointer transition-colors"
                    onClick={() => handleSeek(Math.floor(obj.frameNumber / 30))}
                  >
                    <td className="p-4 text-sm font-mono text-[#e8e8e8]">{obj.id}</td>
                    <td className="p-4">
                      <span className={cn(
                        "px-2 py-1 rounded-md text-xs font-medium",
                        obj.objectClass === 'crack' ? "bg-[#ff6b6b]/10 text-[#ff6b6b]" :
                        obj.objectClass === 'rebar' ? "bg-[#ffa502]/10 text-[#ffa502]" :
                        "bg-[#a55eea]/10 text-[#a55eea]"
                      )}>
                        {obj.objectClass === 'crack' ? '균열' : obj.objectClass === 'rebar' ? '철근' : '박리'}
                      </span>
                    </td>
                    <td className="p-4 text-sm font-mono text-[#8b95a5]">
                      {obj.size.width}×{obj.size.height}cm
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-[#2a2a2a] rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-[#6bcf7f] rounded-full"
                            style={{ width: `${obj.confidence * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-[#e8e8e8]">
                          {(obj.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-sm font-mono text-[#8b95a5]">#{obj.frameNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </WallLayout>
  );
}
