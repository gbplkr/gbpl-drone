import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, Maximize,
  Eye, EyeOff, Clock, MapPin, Compass, Plane, FileText,
  ChevronRight, AlertTriangle
} from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { inspections, generateShotsForInspection, generateObjectsForShot } from '@/data/mockData';
import { DamageType } from '@/types/inspection';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function AnalysisDetail() {
  const { shotId } = useParams<{ shotId: string }>();
  
  // Parse shot ID to get inspection and shot info
  const parts = shotId?.split('-') || [];
  const inspectionId = parts.slice(0, 2).join('-');
  const shotNumber = parseInt(parts[parts.length - 1]) || 1;
  
  const inspection = inspections.find(i => i.id === inspectionId) || inspections[0];
  const shots = useMemo(() => generateShotsForInspection(inspection.id, inspection.shotCount), [inspection]);
  const shot = shots.find(s => s.id === shotId) || shots[0];
  const objects = useMemo(() => generateObjectsForShot(shot?.id || '', shot?.objectCount || 10), [shot]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showCracks, setShowCracks] = useState(true);
  const [showRebar, setShowRebar] = useState(true);
  const [showSpalling, setShowSpalling] = useState(true);
  const [selectedObject, setSelectedObject] = useState<string | null>(null);

  const totalDuration = 120; // 2 minutes

  const filteredObjects = useMemo(() => {
    return objects.filter(obj => {
      if (obj.objectClass === 'crack' && !showCracks) return false;
      if (obj.objectClass === 'rebar' && !showRebar) return false;
      if (obj.objectClass === 'spalling' && !showSpalling) return false;
      return true;
    });
  }, [objects, showCracks, showRebar, showSpalling]);

  const objectStats = useMemo(() => {
    const stats = { crack: 0, rebar: 0, spalling: 0 };
    objects.forEach(obj => stats[obj.objectClass]++);
    return stats;
  }, [objects]);

  const sizeDistribution = useMemo(() => {
    const sizes = objects.map(obj => obj.size.width * obj.size.height);
    const avg = sizes.reduce((a, b) => a + b, 0) / sizes.length;
    const min = Math.min(...sizes);
    const max = Math.max(...sizes);
    return { avg: avg.toFixed(1), min: min.toFixed(1), max: max.toFixed(1) };
  }, [objects]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleObjectClick = (objectId: string, frameNumber: number) => {
    setSelectedObject(objectId);
    setCurrentTime((frameNumber / 30) % totalDuration); // Assuming 30fps
  };

  return (
    <MainLayout title="분석 상세" subtitle="Analysis Detail">
      <div className="space-y-6">
        {/* Header Summary */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1e90ff]/20 to-[#1e90ff]/5 border border-[#1e90ff]/20 flex items-center justify-center">
                  <span className="text-lg font-bold text-[#1e90ff] font-mono">#{shot?.shotNumber}</span>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#e8e8e8]">촬영 #{shot?.shotNumber}</h2>
                  <p className="text-xs text-[#8b95a5]">{inspection.buildingName}</p>
                </div>
              </div>
              <SeverityBadge severity={shot?.severity || '정상'} size="lg" />
            </div>

            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <Clock className="w-4 h-4" />
                <span className="font-mono">{shot && new Date(shot.timestamp).toLocaleTimeString('ko-KR')}</span>
              </div>
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <Compass className="w-4 h-4" />
                <span>{shot?.direction}면</span>
              </div>
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <Plane className="w-4 h-4" />
                <span className="font-mono">{shot?.altitude}m</span>
              </div>
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <MapPin className="w-4 h-4" />
                <span className="font-mono text-xs">{shot?.gps.lat.toFixed(4)}, {shot?.gps.lng.toFixed(4)}</span>
              </div>
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-mono font-bold text-[#e8e8e8]">{shot?.objectCount}</span> 객체
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Player */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="lg:col-span-2 bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
          >
            {/* Video Area */}
            <div className="relative aspect-video bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f]">
              {/* Placeholder video frame */}
              <img 
                src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1200&q=80"
                alt="Video frame"
                className="w-full h-full object-cover opacity-70"
              />
              
              {/* Bounding boxes overlay */}
              <div className="absolute inset-0">
                {filteredObjects.slice(0, 5).map((obj, i) => (
                  <motion.div
                    key={obj.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className={cn(
                      "absolute border-2 rounded cursor-pointer transition-all",
                      obj.objectClass === 'crack' && 'border-[#ff6b6b]',
                      obj.objectClass === 'rebar' && 'border-[#ffa502]',
                      obj.objectClass === 'spalling' && 'border-[#a55eea]',
                      selectedObject === obj.id && 'ring-2 ring-white'
                    )}
                    style={{
                      left: `${obj.boundingBox.x * 100}%`,
                      top: `${obj.boundingBox.y * 100}%`,
                      width: `${obj.boundingBox.width * 100}%`,
                      height: `${obj.boundingBox.height * 100}%`,
                    }}
                    onClick={() => setSelectedObject(obj.id)}
                  >
                    <div className={cn(
                      "absolute -top-6 left-0 px-2 py-0.5 rounded text-[10px] font-mono text-white",
                      obj.objectClass === 'crack' && 'bg-[#ff6b6b]',
                      obj.objectClass === 'rebar' && 'bg-[#ffa502]',
                      obj.objectClass === 'spalling' && 'bg-[#a55eea]',
                    )}>
                      {(obj.confidence * 100).toFixed(0)}%
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Play button overlay */}
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 hover:opacity-100 transition-opacity"
              >
                <div className="w-16 h-16 rounded-full bg-[#1e90ff] flex items-center justify-center">
                  {isPlaying ? <Pause className="w-8 h-8 text-white" /> : <Play className="w-8 h-8 text-white ml-1" />}
                </div>
              </button>
            </div>

            {/* Video Controls */}
            <div className="p-4 border-t border-[#2a2a2a] space-y-3">
              {/* Timeline */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-[#8b95a5] w-12">{formatTime(currentTime)}</span>
                <Slider
                  value={[currentTime]}
                  max={totalDuration}
                  step={1}
                  onValueChange={(v) => setCurrentTime(v[0])}
                  className="flex-1"
                />
                <span className="text-xs font-mono text-[#8b95a5] w-12">{formatTime(totalDuration)}</span>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="ghost" className="w-8 h-8 text-[#8b95a5] hover:text-[#e8e8e8]">
                    <SkipBack className="w-4 h-4" />
                  </Button>
                  <Button 
                    size="icon" 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-10 h-10 bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </Button>
                  <Button size="icon" variant="ghost" className="w-8 h-8 text-[#8b95a5] hover:text-[#e8e8e8]">
                    <SkipForward className="w-4 h-4" />
                  </Button>
                  <div className="flex items-center gap-2 ml-4">
                    <Volume2 className="w-4 h-4 text-[#8b95a5]" />
                    <Slider defaultValue={[80]} max={100} className="w-20" />
                  </div>
                </div>

                {/* Class toggles */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch checked={showCracks} onCheckedChange={setShowCracks} />
                    <span className="text-xs text-[#ff6b6b]">크랙</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={showRebar} onCheckedChange={setShowRebar} />
                    <span className="text-xs text-[#ffa502]">철근</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={showSpalling} onCheckedChange={setShowSpalling} />
                    <span className="text-xs text-[#a55eea]">박락</span>
                  </div>
                </div>

                <Button size="icon" variant="ghost" className="w-8 h-8 text-[#8b95a5] hover:text-[#e8e8e8]">
                  <Maximize className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Analysis Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="space-y-6"
          >
            {/* Object Count by Class */}
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">클래스별 객체 개수</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-[#ff6b6b]" />
                    <span className="text-sm text-[#e8e8e8]">크랙</span>
                  </div>
                  <span className="text-lg font-bold text-[#e8e8e8] font-mono">{objectStats.crack}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-[#ffa502]" />
                    <span className="text-sm text-[#e8e8e8]">철근 노출</span>
                  </div>
                  <span className="text-lg font-bold text-[#e8e8e8] font-mono">{objectStats.rebar}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-[#a55eea]" />
                    <span className="text-sm text-[#e8e8e8]">박락</span>
                  </div>
                  <span className="text-lg font-bold text-[#e8e8e8] font-mono">{objectStats.spalling}</span>
                </div>
              </div>
            </div>

            {/* Size Distribution */}
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">객체 크기 분포</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#8b95a5]">평균 크기</span>
                  <span className="text-sm font-mono text-[#e8e8e8]">{sizeDistribution.avg} cm²</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#8b95a5]">최소 크기</span>
                  <span className="text-sm font-mono text-[#e8e8e8]">{sizeDistribution.min} cm²</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#8b95a5]">최대 크기</span>
                  <span className="text-sm font-mono text-[#e8e8e8]">{sizeDistribution.max} cm²</span>
                </div>
                {/* Simple histogram */}
                <div className="h-16 flex items-end gap-1 mt-4">
                  {[30, 45, 70, 85, 60, 40, 25, 15].map((h, i) => (
                    <div 
                      key={i}
                      className="flex-1 bg-gradient-to-t from-[#1e90ff] to-[#1e90ff]/50 rounded-t"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Risk Assessment */}
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">위험도 판단 근거</h3>
              <div className="space-y-2 text-xs text-[#8b95a5]">
                <p>• 철근 노출 {objectStats.rebar}건 감지 - 즉시 보수 필요</p>
                <p>• 크랙 {objectStats.crack}건 중 대형 크랙 포함</p>
                <p>• 박락 진행 구역 {objectStats.spalling}곳 확인</p>
              </div>
            </div>

            {/* Quick Actions */}
            <Link to={`/report/${inspection.id}/${shot?.id}`}>
              <Button className="w-full bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white">
                <FileText className="w-4 h-4 mr-2" />
                리포트 생성
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Event Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <h3 className="text-lg font-bold text-[#e8e8e8] mb-4">이벤트 타임라인</h3>
          <div className="overflow-x-auto scrollbar-thin pb-4">
            <div className="flex items-center gap-2 min-w-max">
              {objects.slice(0, 15).map((obj, i) => (
                <button
                  key={obj.id}
                  onClick={() => handleObjectClick(obj.id, obj.frameNumber)}
                  className={cn(
                    "flex-shrink-0 w-16 h-16 rounded-xl border-2 flex flex-col items-center justify-center transition-all hover:scale-105",
                    obj.objectClass === 'crack' && 'border-[#ff6b6b] bg-[#ff6b6b]/10',
                    obj.objectClass === 'rebar' && 'border-[#ffa502] bg-[#ffa502]/10',
                    obj.objectClass === 'spalling' && 'border-[#a55eea] bg-[#a55eea]/10',
                    selectedObject === obj.id && 'ring-2 ring-white'
                  )}
                >
                  <span className="text-[10px] font-mono text-[#8b95a5]">F{obj.frameNumber}</span>
                  <span className={cn(
                    "text-xs font-bold",
                    obj.objectClass === 'crack' && 'text-[#ff6b6b]',
                    obj.objectClass === 'rebar' && 'text-[#ffa502]',
                    obj.objectClass === 'spalling' && 'text-[#a55eea]',
                  )}>
                    {obj.objectClass === 'crack' ? '크랙' : obj.objectClass === 'rebar' ? '철근' : '박락'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Object List Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          <div className="p-6 border-b border-[#2a2a2a]">
            <h3 className="text-lg font-bold text-[#e8e8e8]">객체 목록</h3>
            <p className="text-xs text-[#8b95a5]">Object List ({filteredObjects.length}건)</p>
          </div>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2a2a2a] bg-[#0a0a0a]">
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">ID</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">클래스</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">크기</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">Confidence</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase">프레임</th>
                  <th className="text-right p-4 text-xs font-medium text-[#8b95a5] uppercase">액션</th>
                </tr>
              </thead>
              <tbody>
                {filteredObjects.map((obj, index) => (
                  <tr 
                    key={obj.id}
                    className={cn(
                      "border-b border-[#1f1f1f] hover:bg-[#1a1a1a] transition-colors cursor-pointer",
                      selectedObject === obj.id && 'bg-[#1e90ff]/10'
                    )}
                    onClick={() => handleObjectClick(obj.id, obj.frameNumber)}
                  >
                    <td className="p-4">
                      <span className="text-sm font-mono text-[#e8e8e8]">{obj.id.split('-').pop()}</span>
                    </td>
                    <td className="p-4">
                      <span className={cn(
                        "px-2 py-1 rounded-lg text-xs font-medium",
                        obj.objectClass === 'crack' && 'bg-[#ff6b6b]/10 text-[#ff6b6b]',
                        obj.objectClass === 'rebar' && 'bg-[#ffa502]/10 text-[#ffa502]',
                        obj.objectClass === 'spalling' && 'bg-[#a55eea]/10 text-[#a55eea]',
                      )}>
                        {obj.objectClass === 'crack' ? '크랙' : obj.objectClass === 'rebar' ? '철근 노출' : '박락'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-sm font-mono text-[#e8e8e8]">
                        {obj.size.width.toFixed(1)} × {obj.size.height.toFixed(1)} cm
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-[#1e90ff] rounded-full"
                            style={{ width: `${obj.confidence * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-mono text-[#e8e8e8]">{(obj.confidence * 100).toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm font-mono text-[#e8e8e8]">#{obj.frameNumber}</span>
                    </td>
                    <td className="p-4 text-right">
                      <Button size="sm" variant="ghost" className="text-[#1e90ff] hover:text-[#1e90ff] hover:bg-[#1e90ff]/10">
                        프레임 이동 <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
