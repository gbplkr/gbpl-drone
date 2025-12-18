import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, Box, Eye, FileText, Loader2, CheckCircle2, Clock, Play } from 'lucide-react';
import WallLayout from '@/components/layout/WallLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { inspections, generateShotsForInspection } from '@/data/mockData';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { SeverityLevel, DamageType, AnalysisStatus } from '@/types/inspection';

export default function WallInspectionDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [selectedShot, setSelectedShot] = useState<number>(1);
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'all'>('all');
  const [damageFilter, setDamageFilter] = useState<DamageType | 'all'>('all');
  
  // Analysis status state
  const isNewAnalysis = searchParams.get('status') === 'analyzing';
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>(isNewAnalysis ? 'analyzing' : 'completed');
  const [analysisProgress, setAnalysisProgress] = useState(isNewAnalysis ? 0 : 100);

  // Simulate analysis progress for new inspections
  useEffect(() => {
    if (isNewAnalysis && analysisStatus === 'analyzing') {
      const interval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 100) {
            setAnalysisStatus('completed');
            clearInterval(interval);
            return 100;
          }
          return prev + Math.random() * 5;
        });
      }, 500);
      return () => clearInterval(interval);
    }
  }, [isNewAnalysis, analysisStatus]);

  const inspection = inspections.find(i => i.id === id) || {
    ...inspections[0],
    id: id || 'new',
    buildingName: '신규 점검 건물',
    address: '서울시 강남구',
    inspectionDate: new Date().toISOString().split('T')[0],
    analysisStatus: analysisStatus,
    analysisProgress: analysisProgress,
    totalFrames: 3600,
  };
  const shots = generateShotsForInspection(inspection.id, inspection.shotCount);

  const filteredShots = shots.filter(shot => {
    if (severityFilter !== 'all' && shot.severity !== severityFilter) return false;
    if (damageFilter !== 'all') {
      if (damageFilter === 'crack' && shot.crackCount === 0) return false;
      if (damageFilter === 'rebar' && shot.rebarCount === 0) return false;
      if (damageFilter === 'spalling' && shot.spallingCount === 0) return false;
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
          <Link to={`/wall/report/${inspection.id}/${shots[selectedShot - 1]?.id}`}>
            <Button className="bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white">
              <FileText className="w-4 h-4 mr-2" />
              리포트 생성
            </Button>
          </Link>
        </div>

        {/* Analysis Status Banner */}
        {analysisStatus !== 'completed' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={cn(
              "rounded-2xl border p-6",
              analysisStatus === 'analyzing' 
                ? "bg-[#1e90ff]/10 border-[#1e90ff]/30" 
                : "bg-[#ffa502]/10 border-[#ffa502]/30"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {analysisStatus === 'analyzing' ? (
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
                    {analysisStatus === 'analyzing' ? 'AI 분석 진행 중...' : '분석 대기 중'}
                  </h3>
                  <p className="text-sm text-[#8b95a5]">
                    {analysisStatus === 'analyzing' 
                      ? '드론 영상을 분석하고 있습니다. 잠시만 기다려주세요.' 
                      : '분석이 곧 시작됩니다.'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-[#1e90ff]">{Math.round(analysisProgress)}%</p>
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
        {analysisStatus === 'completed' && isNewAnalysis && (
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
                  <h3 className="text-lg font-bold text-[#e8e8e8]">분석 완료!</h3>
                  <p className="text-sm text-[#8b95a5]">
                    총 {inspection.totalObjects}개의 손상이 감지되었습니다.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center px-4">
                  <p className="text-xl font-bold text-[#e8e8e8]">{inspection.totalFrames?.toLocaleString()}</p>
                  <p className="text-xs text-[#8b95a5]">총 프레임</p>
                </div>
                <div className="text-center px-4 border-l border-[#2a2a2a]">
                  <p className="text-xl font-bold text-[#ff6b6b]">{inspection.crackCount}</p>
                  <p className="text-xs text-[#8b95a5]">균열</p>
                </div>
                <div className="text-center px-4 border-l border-[#2a2a2a]">
                  <p className="text-xl font-bold text-[#ffa502]">{inspection.rebarCount}</p>
                  <p className="text-xs text-[#8b95a5]">철근</p>
                </div>
                <div className="text-center px-4 border-l border-[#2a2a2a]">
                  <p className="text-xl font-bold text-[#a55eea]">{inspection.spallingCount}</p>
                  <p className="text-xs text-[#8b95a5]">박리</p>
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
                <h2 className="text-xl font-bold text-[#e8e8e8]">{inspection.buildingName}</h2>
                {/* Status Badge */}
                <span className={cn(
                  "px-2 py-1 rounded-lg text-xs font-medium",
                  analysisStatus === 'completed' ? "bg-[#6bcf7f]/10 text-[#6bcf7f]" :
                  analysisStatus === 'analyzing' ? "bg-[#1e90ff]/10 text-[#1e90ff]" :
                  "bg-[#ffa502]/10 text-[#ffa502]"
                )}>
                  {analysisStatus === 'completed' ? '분석 완료' :
                   analysisStatus === 'analyzing' ? '분석 중' : '대기 중'}
                </span>
              </div>
              <p className="text-sm text-[#8b95a5]">{inspection.address}</p>
            </div>
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-[#8b95a5]">점검일</p>
                <p className="text-sm font-medium text-[#e8e8e8]">{inspection.inspectionDate}</p>
              </div>
              <div>
                <p className="text-xs text-[#8b95a5]">위험도</p>
                <SeverityBadge severity={inspection.severity} />
              </div>
              <div>
                <p className="text-xs text-[#8b95a5]">총 객체</p>
                <p className="text-sm font-medium text-[#e8e8e8]">{inspection.totalObjects}개</p>
              </div>
              {analysisStatus === 'completed' && (
                <div>
                  <p className="text-xs text-[#8b95a5]">촬영 회차</p>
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

        {analysisStatus === 'completed' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* 3D Viewport */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-3 bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
          >
            <div className="p-4 border-b border-[#2a2a2a] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Box className="w-5 h-5 text-[#1e90ff]" />
                <span className="text-sm font-medium text-[#e8e8e8]">3D 건물 뷰</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1 rounded-lg bg-[#1a1a1a] text-xs text-[#8b95a5] hover:text-white transition-colors">
                  회전
                </button>
                <button className="px-3 py-1 rounded-lg bg-[#1a1a1a] text-xs text-[#8b95a5] hover:text-white transition-colors">
                  확대
                </button>
                <button className="px-3 py-1 rounded-lg bg-[#1a1a1a] text-xs text-[#8b95a5] hover:text-white transition-colors">
                  초기화
                </button>
              </div>
            </div>
            
            {/* 3D View Placeholder */}
            <div className="relative aspect-[4/3] bg-gradient-radial from-[#1a1a1a] to-[#0f0f0f]">
              {/* Building Wireframe Simulation */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-64 h-80 border-2 border-[#2a2a2a] rounded-lg transform perspective-1000 rotate-y-12">
                  {/* Simulated Bounding Boxes */}
                  <div 
                    className="absolute top-8 left-4 w-12 h-8 border-2 border-[#ff6b6b] rounded cursor-pointer hover:bg-[#ff6b6b]/20 transition-colors group"
                    title="균열 - 크기: 45x32cm, 신뢰도: 94%"
                  >
                    <div className="absolute -top-6 left-0 hidden group-hover:block bg-[#0f0f0f] border border-[#2a2a2a] rounded px-2 py-1 text-[10px] text-[#e8e8e8] whitespace-nowrap z-10">
                      균열 | 45×32cm | 94%
                    </div>
                  </div>
                  <div 
                    className="absolute top-20 right-6 w-8 h-10 border-2 border-[#ffa502] rounded cursor-pointer hover:bg-[#ffa502]/20 transition-colors group"
                    title="철근 노출 - 크기: 28x40cm, 신뢰도: 89%"
                  >
                    <div className="absolute -top-6 left-0 hidden group-hover:block bg-[#0f0f0f] border border-[#2a2a2a] rounded px-2 py-1 text-[10px] text-[#e8e8e8] whitespace-nowrap z-10">
                      철근 | 28×40cm | 89%
                    </div>
                  </div>
                  <div 
                    className="absolute bottom-16 left-8 w-16 h-12 border-2 border-[#a55eea] rounded cursor-pointer hover:bg-[#a55eea]/20 transition-colors group"
                    title="박리 - 크기: 62x48cm, 신뢰도: 91%"
                  >
                    <div className="absolute -top-6 left-0 hidden group-hover:block bg-[#0f0f0f] border border-[#2a2a2a] rounded px-2 py-1 text-[10px] text-[#e8e8e8] whitespace-nowrap z-10">
                      박리 | 62×48cm | 91%
                    </div>
                  </div>
                  <div 
                    className="absolute bottom-8 right-4 w-10 h-6 border-2 border-[#ff6b6b] rounded cursor-pointer hover:bg-[#ff6b6b]/20 transition-colors group"
                  >
                    <div className="absolute -top-6 left-0 hidden group-hover:block bg-[#0f0f0f] border border-[#2a2a2a] rounded px-2 py-1 text-[10px] text-[#e8e8e8] whitespace-nowrap z-10">
                      균열 | 38×24cm | 87%
                    </div>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="absolute bottom-4 left-4 flex items-center gap-4 p-3 bg-[#0f0f0f]/80 rounded-xl">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded border-2 border-[#ff6b6b]" />
                  <span className="text-xs text-[#8b95a5]">균열</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded border-2 border-[#ffa502]" />
                  <span className="text-xs text-[#8b95a5]">철근</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded border-2 border-[#a55eea]" />
                  <span className="text-xs text-[#8b95a5]">박리</span>
                </div>
              </div>

              {/* Click instruction */}
              <div className="absolute top-4 right-4 px-3 py-2 bg-[#0f0f0f]/80 rounded-xl">
                <p className="text-xs text-[#8b95a5]">
                  <Eye className="w-3 h-3 inline mr-1" />
                  손상 영역 클릭 시 분석 상세로 이동
                </p>
              </div>
            </div>
          </motion.div>

          {/* Damage Statistics Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Severity Gauge */}
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">위험도 게이지</h3>
              <div className="relative h-4 bg-[#2a2a2a] rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full rounded-full transition-all",
                    inspection.severity === '심각' ? "bg-[#ff4757] w-[90%]" :
                    inspection.severity === '중간' ? "bg-[#ffa502] w-[60%]" :
                    inspection.severity === '경미' ? "bg-[#ffd93d] w-[30%]" :
                    "bg-[#6bcf7f] w-[10%]"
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
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">객체 분류</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-[#ff6b6b]" />
                    <span className="text-sm text-[#e8e8e8]">균열 (Crack)</span>
                  </div>
                  <span className="text-lg font-bold text-[#ff6b6b]">{inspection.crackCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-[#ffa502]" />
                    <span className="text-sm text-[#e8e8e8]">철근 노출 (Rebar)</span>
                  </div>
                  <span className="text-lg font-bold text-[#ffa502]">{inspection.rebarCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-[#a55eea]" />
                    <span className="text-sm text-[#e8e8e8]">박리 (Spalling)</span>
                  </div>
                  <span className="text-lg font-bold text-[#a55eea]">{inspection.spallingCount}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
        )}

        {/* Shot Grid */}
        {analysisStatus === 'completed' && (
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
                onChange={(e) => setSeverityFilter(e.target.value as SeverityLevel | 'all')}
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
                onChange={(e) => setDamageFilter(e.target.value as DamageType | 'all')}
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
                      : "border-[#2a2a2a] hover:border-[#3a3a3a]"
                  )}
                  onClick={() => setSelectedShot(shot.shotNumber)}
                >
                  {/* Thumbnail */}
                  <div className="aspect-video bg-[#2a2a2a] relative overflow-hidden">
                    <img 
                      src={shot.thumbnailUrl}
                      alt={`Shot ${shot.shotNumber}`}
                      className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute top-2 right-2">
                      <SeverityBadge severity={shot.severity} size="sm" />
                    </div>
                  </div>
                  
                  {/* Info */}
                  <div className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#e8e8e8]">#{shot.shotNumber}</span>
                      <span className="text-xs text-[#8b95a5]">{shot.direction}면</span>
                    </div>
                    <p className="text-[10px] text-[#8b95a5] font-mono">
                      {new Date(shot.timestamp).toLocaleTimeString('ko-KR')}
                    </p>
                    <p className="text-xs text-[#8b95a5] mt-1">
                      객체 {shot.objectCount}개
                    </p>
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
