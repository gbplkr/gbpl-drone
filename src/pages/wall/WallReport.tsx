import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Printer, Compass, MapPin } from 'lucide-react';
import WallLayout from '@/components/layout/WallLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { inspections, generateShotsForInspection } from '@/data/mockData';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function WallReport() {
  const { inspectionId, shotId } = useParams();
  
  const inspection = inspections.find(i => i.id === inspectionId) || inspections[0];
  const shots = generateShotsForInspection(inspection.id, inspection.shotCount);
  const shot = shots.find(s => s.id === shotId) || shots[0];

  const recommendations = [
    { priority: '긴급', text: '철근 노출 부위 즉시 보수 필요 - 구조 안전성 위험', color: '#ff4757' },
    { priority: '높음', text: '균열 부위 방수 처리 및 모니터링 강화', color: '#ffa502' },
    { priority: '중간', text: '박리 부위 표면 보수 및 재도장 권장', color: '#ffd93d' },
    { priority: '낮음', text: '정기 점검 주기 단축 (6개월 → 3개월)', color: '#6bcf7f' },
  ];

  return (
    <WallLayout title="리포트" subtitle="외벽 점검 보고서">
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <Link to={`/wall/inspection/${inspection.id}`}>
            <Button variant="ghost" className="text-[#8b95a5] hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              점검 상세로 돌아가기
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="border-[#2a2a2a] text-[#8b95a5] hover:text-white hover:bg-[#1a1a1a]">
              <Printer className="w-4 h-4 mr-2" />
              인쇄
            </Button>
            <Button className="bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white">
              <Download className="w-4 h-4 mr-2" />
              PDF 저장
            </Button>
          </div>
        </div>

        {/* Report Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          {/* Report Header */}
          <div className="p-8 border-b border-[#2a2a2a] bg-gradient-to-r from-[#1e90ff]/10 to-transparent">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-[#e8e8e8] mb-2">외벽 점검 보고서</h1>
                <p className="text-sm text-[#8b95a5]">Exterior Wall Inspection Report</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#8b95a5]">보고서 생성일</p>
                <p className="text-sm font-mono text-[#e8e8e8]">{new Date().toLocaleDateString('ko-KR')}</p>
              </div>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">건물명</p>
                <p className="text-sm font-medium text-[#e8e8e8]">{inspection.buildingName}</p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">점검일</p>
                <p className="text-sm font-mono text-[#e8e8e8]">{inspection.inspectionDate}</p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">촬영 회차</p>
                <p className="text-sm text-[#e8e8e8]">{shot.shotNumber}회차</p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">담당자</p>
                <p className="text-sm text-[#e8e8e8]">김점검 (시설관리팀)</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">드론 모델</p>
                <p className="text-sm text-[#e8e8e8]">DJI Mavic 3</p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">고도</p>
                <p className="text-sm font-mono text-[#e8e8e8]">{shot.altitude}m</p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">GPS 좌표</p>
                <p className="text-sm font-mono text-[#e8e8e8]">
                  {shot.gps.lat.toFixed(4)}, {shot.gps.lng.toFixed(4)}
                </p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">주소</p>
                <p className="text-sm text-[#e8e8e8]">{inspection.address}</p>
              </div>
            </div>
          </div>

          {/* Executive Summary */}
          <div className="p-8 border-b border-[#2a2a2a]">
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">요약 (Executive Summary)</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-6 bg-[#1a1a1a] rounded-2xl">
                <p className="text-3xl font-bold text-[#e8e8e8] mb-2">{inspection.totalObjects}</p>
                <p className="text-xs text-[#8b95a5]">총 객체수</p>
              </div>
              <div className="text-center p-6 bg-[#1a1a1a] rounded-2xl">
                <p className="text-3xl font-bold text-[#e8e8e8] mb-2">{inspection.shotCount}</p>
                <p className="text-xs text-[#8b95a5]">총 이벤트</p>
              </div>
              <div className="text-center p-6 bg-[#1a1a1a] rounded-2xl">
                <SeverityBadge severity={inspection.severity} size="lg" />
                <p className="text-xs text-[#8b95a5] mt-2">위험도 등급</p>
              </div>
              <div className="text-center p-6 bg-[#1a1a1a] rounded-2xl">
                <p className={cn(
                  "text-3xl font-bold mb-2",
                  inspection.severity === '심각' ? "text-[#ff4757]" :
                  inspection.severity === '중간' ? "text-[#ffa502]" :
                  inspection.severity === '경미' ? "text-[#ffd93d]" : "text-[#6bcf7f]"
                )}>
                  {inspection.severity === '심각' ? 'D' :
                   inspection.severity === '중간' ? 'C' :
                   inspection.severity === '경미' ? 'B' : 'A'}
                </p>
                <p className="text-xs text-[#8b95a5]">위험 등급</p>
              </div>
            </div>

            {/* Object Statistics */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="p-4 bg-[#ff6b6b]/10 rounded-xl border border-[#ff6b6b]/20">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-[#ff6b6b]" />
                  <span className="text-sm text-[#e8e8e8]">균열 (Crack)</span>
                </div>
                <p className="text-2xl font-bold text-[#ff6b6b]">{inspection.crackCount}개</p>
              </div>
              <div className="p-4 bg-[#ffa502]/10 rounded-xl border border-[#ffa502]/20">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-[#ffa502]" />
                  <span className="text-sm text-[#e8e8e8]">철근 노출 (Rebar)</span>
                </div>
                <p className="text-2xl font-bold text-[#ffa502]">{inspection.rebarCount}개</p>
              </div>
              <div className="p-4 bg-[#a55eea]/10 rounded-xl border border-[#a55eea]/20">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-[#a55eea]" />
                  <span className="text-sm text-[#e8e8e8]">박리 (Spalling)</span>
                </div>
                <p className="text-2xl font-bold text-[#a55eea]">{inspection.spallingCount}개</p>
              </div>
            </div>
          </div>

          {/* Damage Map */}
          <div className="p-8 border-b border-[#2a2a2a]">
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">손상 맵 (Damage Map)</h2>
            
            <div className="relative aspect-[16/9] bg-gradient-radial from-[#1a1a1a] to-[#0f0f0f] rounded-xl overflow-hidden">
              {/* Building Wireframe */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-80 h-96 border-2 border-[#2a2a2a] rounded-lg">
                  {/* Damage markers */}
                  <div className="absolute top-8 left-6 w-14 h-10 border-2 border-[#ff6b6b] rounded bg-[#ff6b6b]/10">
                    <span className="absolute -top-4 left-0 text-[8px] text-[#ff6b6b] font-mono">C-001</span>
                  </div>
                  <div className="absolute top-24 right-8 w-10 h-14 border-2 border-[#ffa502] rounded bg-[#ffa502]/10">
                    <span className="absolute -top-4 left-0 text-[8px] text-[#ffa502] font-mono">R-001</span>
                  </div>
                  <div className="absolute bottom-20 left-10 w-20 h-14 border-2 border-[#a55eea] rounded bg-[#a55eea]/10">
                    <span className="absolute -top-4 left-0 text-[8px] text-[#a55eea] font-mono">S-001</span>
                  </div>
                  <div className="absolute bottom-10 right-6 w-12 h-8 border-2 border-[#ff6b6b] rounded bg-[#ff6b6b]/10">
                    <span className="absolute -top-4 left-0 text-[8px] text-[#ff6b6b] font-mono">C-002</span>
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

              {/* Direction */}
              <div className="absolute top-4 right-4 flex items-center gap-2 p-2 bg-[#0f0f0f]/80 rounded-lg">
                <Compass className="w-4 h-4 text-[#1e90ff]" />
                <span className="text-xs text-[#8b95a5]">{shot.direction}면</span>
              </div>
            </div>
          </div>

          {/* Key Snapshots */}
          <div className="p-8 border-b border-[#2a2a2a]">
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">주요 스냅샷</h2>
            
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="aspect-video bg-[#1a1a1a] rounded-xl overflow-hidden">
                    <img 
                      src={shot.thumbnailUrl}
                      alt={`Snapshot ${i}`}
                      className="w-full h-full object-cover opacity-70"
                    />
                  </div>
                  <p className="text-xs text-[#8b95a5]">
                    {i === 1 ? '균열 감지 영역' : i === 2 ? '철근 노출 영역' : '박리 감지 영역'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Quantitative Analysis */}
          <div className="p-8 border-b border-[#2a2a2a]">
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">정량 분석</h2>
            
            <div className="grid grid-cols-2 gap-6">
              {/* Size Distribution */}
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <h3 className="text-sm font-medium text-[#e8e8e8] mb-4">크기 분포</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#8b95a5] w-20">소형 (&lt;30cm)</span>
                    <div className="flex-1 h-4 bg-[#2a2a2a] rounded-full overflow-hidden">
                      <div className="h-full bg-[#6bcf7f] rounded-full" style={{ width: '35%' }} />
                    </div>
                    <span className="text-xs text-[#e8e8e8] w-10">35%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#8b95a5] w-20">중형 (30-60cm)</span>
                    <div className="flex-1 h-4 bg-[#2a2a2a] rounded-full overflow-hidden">
                      <div className="h-full bg-[#ffa502] rounded-full" style={{ width: '45%' }} />
                    </div>
                    <span className="text-xs text-[#e8e8e8] w-10">45%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#8b95a5] w-20">대형 (&gt;60cm)</span>
                    <div className="flex-1 h-4 bg-[#2a2a2a] rounded-full overflow-hidden">
                      <div className="h-full bg-[#ff4757] rounded-full" style={{ width: '20%' }} />
                    </div>
                    <span className="text-xs text-[#e8e8e8] w-10">20%</span>
                  </div>
                </div>
              </div>

              {/* Drone Trajectory */}
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <h3 className="text-sm font-medium text-[#e8e8e8] mb-4">촬영 정보</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#8b95a5]">촬영 방향</span>
                    <span className="text-[#e8e8e8]">{shot.direction}면</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8b95a5]">촬영 거리</span>
                    <span className="text-[#e8e8e8]">{shot.distance}m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8b95a5]">촬영 고도</span>
                    <span className="text-[#e8e8e8]">{shot.altitude}m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8b95a5]">커버리지</span>
                    <span className="text-[#e8e8e8]">약 85%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="p-8">
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">권장 조치사항</h2>
            
            <div className="space-y-3">
              {recommendations.map((rec, index) => (
                <div 
                  key={index}
                  className="flex items-start gap-4 p-4 bg-[#1a1a1a] rounded-xl border-l-4"
                  style={{ borderLeftColor: rec.color }}
                >
                  <span 
                    className="px-2 py-1 rounded text-xs font-bold text-white"
                    style={{ backgroundColor: rec.color }}
                  >
                    {rec.priority}
                  </span>
                  <p className="text-sm text-[#e8e8e8]">{rec.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 bg-[#1a1a1a] border-t border-[#2a2a2a] text-center">
            <p className="text-xs text-[#8b95a5]">
              본 보고서는 AI 기반 외벽 점검 시스템에 의해 자동 생성되었습니다.
            </p>
            <p className="text-xs text-[#8b95a5] mt-1">
              Exterior Wall Inspection Platform © 2024 Safety Intelligence System
            </p>
          </div>
        </motion.div>
      </div>
    </WallLayout>
  );
}
