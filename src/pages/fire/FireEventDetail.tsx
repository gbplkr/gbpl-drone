import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Camera, Plane, MapPin, Clock, AlertTriangle, Play, Pause, SkipBack, SkipForward, FileText } from 'lucide-react';
import FireLayout from '@/components/layout/FireLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { fireEvents, generateFireObjectsForEvent } from '@/data/fireData';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export default function FireEventDetail() {
  const { eventId } = useParams();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showFlame, setShowFlame] = useState(true);
  const [showSmoke, setShowSmoke] = useState(true);

  const event = fireEvents.find(e => e.id === eventId) || fireEvents[0];
  const objects = generateFireObjectsForEvent(event.id, event.objectCount);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <FireLayout title="이벤트 상세" subtitle="화재 감지 이벤트 분석">
      <div className="space-y-6">
        {/* Back Button & Header */}
        <div className="flex items-center justify-between">
          <Link to="/fire/events">
            <Button variant="ghost" className="text-[#8b95a5] hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              목록으로
            </Button>
          </Link>
          <Link to={`/fire/report/${event.id}`}>
            <Button className="bg-[#ff4757] hover:bg-[#ff4757]/90 text-white">
              <FileText className="w-4 h-4 mr-2" />
              리포트 생성
            </Button>
          </Link>
        </div>

        {/* Summary Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6">
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">이벤트 ID</p>
              <p className="text-sm font-mono text-[#e8e8e8]">{event.id}</p>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">소스</p>
              <div className="flex items-center gap-2">
                {event.source === 'CCTV' ? (
                  <Camera className="w-4 h-4 text-[#1e90ff]" />
                ) : (
                  <Plane className="w-4 h-4 text-[#ffa502]" />
                )}
                <span className="text-sm text-[#e8e8e8]">{event.source}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">감지 시간</p>
              <p className="text-sm font-mono text-[#e8e8e8]">
                {new Date(event.detectionTime).toLocaleString('ko-KR')}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">위험도</p>
              <SeverityBadge severity={event.severity} />
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">FSRI 위험율</p>
              <span className={cn(
                "text-lg font-bold",
                event.fsriRisk >= 70 ? "text-[#ff4757]" :
                event.fsriRisk >= 40 ? "text-[#ffa502]" : "text-[#ffd93d]"
              )}>
                {event.fsriRisk}%
              </span>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">이벤트 타입</p>
              <p className="text-sm text-[#e8e8e8]">{event.eventType}</p>
            </div>
            <div>
              <p className="text-xs text-[#8b95a5] mb-1">총 객체</p>
              <p className="text-sm text-[#e8e8e8]">{event.objectCount}개</p>
            </div>
          </div>

          {/* Equipment Info */}
          <div className="mt-6 pt-6 border-t border-[#2a2a2a]">
            <h4 className="text-xs text-[#8b95a5] mb-3">장비 정보</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {event.source === 'CCTV' ? (
                <>
                  <div className="p-3 bg-[#1a1a1a] rounded-xl">
                    <p className="text-[10px] text-[#8b95a5]">카메라 ID</p>
                    <p className="text-sm font-mono text-[#e8e8e8]">{event.cameraName}</p>
                  </div>
                  <div className="p-3 bg-[#1a1a1a] rounded-xl">
                    <p className="text-[10px] text-[#8b95a5]">위치</p>
                    <p className="text-sm text-[#e8e8e8]">{event.location}</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 bg-[#1a1a1a] rounded-xl">
                    <p className="text-[10px] text-[#8b95a5]">고도</p>
                    <p className="text-sm font-mono text-[#e8e8e8]">{event.altitude}m</p>
                  </div>
                  <div className="p-3 bg-[#1a1a1a] rounded-xl">
                    <p className="text-[10px] text-[#8b95a5]">촬영 거리</p>
                    <p className="text-sm font-mono text-[#e8e8e8]">{event.distance}m</p>
                  </div>
                </>
              )}
              <div className="p-3 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5]">GPS</p>
                <p className="text-sm font-mono text-[#e8e8e8]">
                  {event.gps.lat.toFixed(4)}, {event.gps.lng.toFixed(4)}
                </p>
              </div>
              <div className="p-3 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5]">주소</p>
                <p className="text-sm text-[#e8e8e8]">{event.address}</p>
              </div>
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
              <img 
                src="https://images.unsplash.com/photo-1525267219888-bb077b8792cc?w=1200&q=80"
                alt="Event footage"
                className="w-full h-full object-cover opacity-80"
              />
              
              {/* Bounding Boxes */}
              {showFlame && (
                <div className="absolute top-1/4 left-1/3 w-32 h-24 border-2 border-[#ff4757] rounded-md">
                  <span className="absolute -top-5 left-0 text-[10px] text-[#ff4757] font-mono bg-black/60 px-1 rounded">
                    화염 {(event.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              )}
              {showSmoke && (
                <div className="absolute top-1/3 right-1/4 w-40 h-32 border-2 border-[#8b95a5] rounded-md">
                  <span className="absolute -top-5 left-0 text-[10px] text-[#8b95a5] font-mono bg-black/60 px-1 rounded">
                    연기 87%
                  </span>
                </div>
              )}

              {/* FSRI Overlay */}
              <div className="absolute top-4 right-4 px-3 py-2 bg-black/60 rounded-lg">
                <p className="text-[10px] text-[#8b95a5]">FSRI 위험율</p>
                <p className={cn(
                  "text-xl font-bold",
                  event.fsriRisk >= 70 ? "text-[#ff4757]" :
                  event.fsriRisk >= 40 ? "text-[#ffa502]" : "text-[#ffd93d]"
                )}>
                  {event.fsriRisk}%
                </p>
              </div>

              {/* Timestamp */}
              <div className="absolute bottom-16 left-4 px-2 py-1 bg-black/60 rounded text-xs font-mono text-white">
                {formatDuration(currentTime)} / {formatDuration(event.duration)}
              </div>
            </div>

            {/* Video Controls */}
            <div className="p-4 border-t border-[#2a2a2a]">
              {/* Timeline */}
              <div className="mb-4">
                <input
                  type="range"
                  min="0"
                  max={event.duration}
                  value={currentTime}
                  onChange={(e) => setCurrentTime(Number(e.target.value))}
                  className="w-full h-2 bg-[#2a2a2a] rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#ff4757] [&::-webkit-slider-thumb]:rounded-full"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-lg hover:bg-[#1a1a1a] transition-colors">
                    <SkipBack className="w-5 h-5 text-[#8b95a5]" />
                  </button>
                  <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-3 rounded-xl bg-[#ff4757] hover:bg-[#ff4757]/90 transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 text-white" />
                    ) : (
                      <Play className="w-5 h-5 text-white" />
                    )}
                  </button>
                  <button className="p-2 rounded-lg hover:bg-[#1a1a1a] transition-colors">
                    <SkipForward className="w-5 h-5 text-[#8b95a5]" />
                  </button>
                </div>

                {/* Class Toggles */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowFlame(!showFlame)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                      showFlame ? "bg-[#ff4757]/20 text-[#ff4757] border border-[#ff4757]/30" : "bg-[#1a1a1a] text-[#8b95a5]"
                    )}
                  >
                    화염
                  </button>
                  <button
                    onClick={() => setShowSmoke(!showSmoke)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                      showSmoke ? "bg-[#8b95a5]/20 text-[#8b95a5] border border-[#8b95a5]/30" : "bg-[#1a1a1a] text-[#8b95a5]"
                    )}
                  >
                    연기
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Analysis Sidebar */}
          <div className="space-y-6">
            {/* Detection Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
            >
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">감지 통계</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <span className="text-sm text-[#e8e8e8]">화염 감지</span>
                  <span className="text-lg font-bold text-[#ff4757]">{event.flameCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <span className="text-sm text-[#e8e8e8]">연기 감지</span>
                  <span className="text-lg font-bold text-[#8b95a5]">{event.smokeCount}</span>
                </div>
              </div>
            </motion.div>

            {/* Risk Assessment */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
            >
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">위험도 근거</h3>
              
              <div className="space-y-3 text-xs text-[#8b95a5]">
                <p>• 화염 감지 횟수: {event.flameCount}회</p>
                <p>• 연기 확산 속도: 빠름</p>
                <p>• bbox 면적 성장률: +23%</p>
                <p>• 지속 시간: {formatDuration(event.duration)}</p>
                <p className="pt-2 border-t border-[#2a2a2a] text-[#ff4757]">
                  → FSRI 위험율 {event.fsriRisk}% 산출
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Event Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">이벤트 타임라인</h3>
          
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
            {Array.from({ length: 8 }, (_, i) => (
              <div 
                key={i}
                className="flex-shrink-0 w-32 p-3 bg-[#1a1a1a] rounded-xl cursor-pointer hover:bg-[#252525] transition-colors"
                onClick={() => setCurrentTime(i * Math.floor(event.duration / 8))}
              >
                <div className="w-full h-16 bg-[#2a2a2a] rounded-lg mb-2 overflow-hidden">
                  <img 
                    src="https://images.unsplash.com/photo-1525267219888-bb077b8792cc?w=200&q=60"
                    alt={`Frame ${i + 1}`}
                    className="w-full h-full object-cover opacity-60"
                  />
                </div>
                <p className="text-[10px] font-mono text-[#8b95a5]">
                  {formatDuration(i * Math.floor(event.duration / 8))}
                </p>
                {i === 2 && (
                  <span className="text-[10px] text-[#ff4757]">화염 감지</span>
                )}
                {i === 4 && (
                  <span className="text-[10px] text-[#8b95a5]">연기 확산</span>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Object List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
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
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">프레임</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">크기</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {objects.slice(0, 10).map((obj, index) => (
                  <tr 
                    key={obj.id}
                    className="border-b border-[#1f1f1f] hover:bg-[#1a1a1a] cursor-pointer transition-colors"
                    onClick={() => setCurrentTime(Math.floor(obj.frameNumber / 30))}
                  >
                    <td className="p-4 text-sm font-mono text-[#e8e8e8]">{obj.id}</td>
                    <td className="p-4">
                      <span className={cn(
                        "px-2 py-1 rounded-md text-xs font-medium",
                        obj.objectClass === 'flame' ? "bg-[#ff4757]/10 text-[#ff4757]" :
                        obj.objectClass === 'smoke' ? "bg-[#8b95a5]/10 text-[#8b95a5]" :
                        "bg-[#ffa502]/10 text-[#ffa502]"
                      )}>
                        {obj.objectClass === 'flame' ? '화염' : obj.objectClass === 'smoke' ? '연기' : '열'}
                      </span>
                    </td>
                    <td className="p-4 text-sm font-mono text-[#8b95a5]">#{obj.frameNumber}</td>
                    <td className="p-4 text-sm font-mono text-[#8b95a5]">
                      {obj.size.width}×{obj.size.height}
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </FireLayout>
  );
}
