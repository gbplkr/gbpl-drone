import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Building2, Calendar, User, Plane, MapPin, Clock,
  Download, Printer, AlertTriangle, CheckCircle, XCircle,
  TrendingUp
} from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { inspections, generateShotsForInspection, generateObjectsForShot } from '@/data/mockData';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function Report() {
  const { inspectionId, shotId } = useParams<{ inspectionId: string; shotId: string }>();
  
  const inspection = inspections.find(i => i.id === inspectionId) || inspections[0];
  const shots = useMemo(() => generateShotsForInspection(inspection.id, inspection.shotCount), [inspection]);
  const shot = shots.find(s => s.id === shotId) || shots[0];
  const objects = useMemo(() => generateObjectsForShot(shot?.id || '', shot?.objectCount || 10), [shot]);

  const objectStats = useMemo(() => {
    const stats = { crack: 0, rebar: 0, spalling: 0 };
    objects.forEach(obj => stats[obj.objectClass]++);
    return stats;
  }, [objects]);

  const severityDistribution = useMemo(() => {
    // Simulated distribution based on object types
    return {
      critical: objectStats.rebar + Math.floor(objectStats.crack * 0.3),
      moderate: Math.floor(objectStats.crack * 0.4) + Math.floor(objectStats.spalling * 0.5),
      minor: Math.floor(objectStats.crack * 0.3) + Math.floor(objectStats.spalling * 0.5),
      normal: 0
    };
  }, [objectStats]);

  const totalSeverity = severityDistribution.critical + severityDistribution.moderate + severityDistribution.minor;

  const getRiskGrade = () => {
    if (severityDistribution.critical > 5) return { grade: 'A', label: '즉시 조치 필요', color: 'text-[#ff4757]' };
    if (severityDistribution.critical > 2) return { grade: 'B', label: '조기 조치 권장', color: 'text-[#ffa502]' };
    if (severityDistribution.moderate > 5) return { grade: 'C', label: '모니터링 필요', color: 'text-[#ffd93d]' };
    return { grade: 'D', label: '양호', color: 'text-[#6bcf7f]' };
  };

  const riskGrade = getRiskGrade();

  const recommendations = [
    { priority: '긴급', text: '철근 노출 구역 즉시 보수 필요 - 구조적 안전성 위험', severity: '심각' as const },
    { priority: '높음', text: '대형 크랙 부위 방수 처리 및 보강 권장', severity: '중간' as const },
    { priority: '중간', text: '박락 진행 구역 정기 모니터링 실시', severity: '경미' as const },
    { priority: '낮음', text: '외벽 전체 방수 코팅 재시공 검토', severity: '정상' as const },
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // In a real app, this would generate a PDF
    alert('PDF 다운로드 기능은 실제 구현 시 추가됩니다.');
  };

  return (
    <MainLayout title="점검 리포트" subtitle="Inspection Report">
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Report Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-8"
        >
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-[#e8e8e8] mb-2">외벽 점검 리포트</h1>
              <p className="text-sm text-[#8b95a5]">Exterior Wall Inspection Report</p>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={handleDownload} className="bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white">
                <Download className="w-4 h-4 mr-2" />
                PDF 저장
              </Button>
              <Button onClick={handlePrint} variant="outline" className="border-[#2a2a2a] text-[#e8e8e8] hover:bg-[#2a2a2a]">
                <Printer className="w-4 h-4 mr-2" />
                출력
              </Button>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <Building2 className="w-4 h-4" />
                <span className="text-xs">건물명</span>
              </div>
              <p className="text-sm font-medium text-[#e8e8e8]">{inspection.buildingName}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <Calendar className="w-4 h-4" />
                <span className="text-xs">점검일</span>
              </div>
              <p className="text-sm font-medium text-[#e8e8e8] font-mono">{inspection.inspectionDate}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <User className="w-4 h-4" />
                <span className="text-xs">담당자</span>
              </div>
              <p className="text-sm font-medium text-[#e8e8e8]">김점검</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <Clock className="w-4 h-4" />
                <span className="text-xs">촬영 회차</span>
              </div>
              <p className="text-sm font-medium text-[#e8e8e8] font-mono">#{shot?.shotNumber}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <Plane className="w-4 h-4" />
                <span className="text-xs">드론 모델</span>
              </div>
              <p className="text-sm font-medium text-[#e8e8e8]">DJI Mavic 3</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <TrendingUp className="w-4 h-4" />
                <span className="text-xs">고도 / 거리</span>
              </div>
              <p className="text-sm font-medium text-[#e8e8e8] font-mono">{shot?.altitude}m / {shot?.distance}m</p>
            </div>
            <div className="space-y-1 col-span-2">
              <div className="flex items-center gap-2 text-[#8b95a5]">
                <MapPin className="w-4 h-4" />
                <span className="text-xs">GPS 위치</span>
              </div>
              <p className="text-sm font-medium text-[#e8e8e8] font-mono">
                {shot?.gps.lat.toFixed(6)}, {shot?.gps.lng.toFixed(6)}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Executive Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-8"
        >
          <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">요약 (Executive Summary)</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Risk Grade */}
            <div className="bg-[#1a1a1a] rounded-xl p-6 text-center">
              <p className="text-xs text-[#8b95a5] mb-2">위험도 등급</p>
              <p className={cn("text-6xl font-bold mb-2", riskGrade.color)}>{riskGrade.grade}</p>
              <p className="text-sm text-[#e8e8e8]">{riskGrade.label}</p>
            </div>

            {/* Total Objects */}
            <div className="bg-[#1a1a1a] rounded-xl p-6 text-center">
              <p className="text-xs text-[#8b95a5] mb-2">총 객체 수</p>
              <p className="text-5xl font-bold text-[#e8e8e8] font-mono mb-2">{objects.length}</p>
              <p className="text-sm text-[#8b95a5]">감지된 손상</p>
            </div>

            {/* Total Events */}
            <div className="bg-[#1a1a1a] rounded-xl p-6 text-center">
              <p className="text-xs text-[#8b95a5] mb-2">총 이벤트 수</p>
              <p className="text-5xl font-bold text-[#e8e8e8] font-mono mb-2">{objects.length}</p>
              <p className="text-sm text-[#8b95a5]">분석 이벤트</p>
            </div>
          </div>

          {/* Severity Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pie Chart Placeholder */}
            <div className="bg-[#1a1a1a] rounded-xl p-6">
              <p className="text-sm font-medium text-[#e8e8e8] mb-4">심각도별 분포</p>
              <div className="flex items-center justify-center">
                <div className="relative w-40 h-40">
                  {/* Simple pie chart using conic-gradient */}
                  <div 
                    className="w-full h-full rounded-full"
                    style={{
                      background: `conic-gradient(
                        #ff4757 0deg ${(severityDistribution.critical / totalSeverity) * 360}deg,
                        #ffa502 ${(severityDistribution.critical / totalSeverity) * 360}deg ${((severityDistribution.critical + severityDistribution.moderate) / totalSeverity) * 360}deg,
                        #ffd93d ${((severityDistribution.critical + severityDistribution.moderate) / totalSeverity) * 360}deg 360deg
                      )`
                    }}
                  />
                  <div className="absolute inset-4 bg-[#1a1a1a] rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-[#e8e8e8] font-mono">{totalSeverity}</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ff4757]" />
                  <span className="text-xs text-[#8b95a5]">심각 {severityDistribution.critical}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ffa502]" />
                  <span className="text-xs text-[#8b95a5]">중간 {severityDistribution.moderate}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ffd93d]" />
                  <span className="text-xs text-[#8b95a5]">경미 {severityDistribution.minor}</span>
                </div>
              </div>
            </div>

            {/* Object Statistics */}
            <div className="bg-[#1a1a1a] rounded-xl p-6">
              <p className="text-sm font-medium text-[#e8e8e8] mb-4">객체별 통계</p>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-[#e8e8e8]">크랙 (Crack)</span>
                    <span className="text-sm font-bold text-[#e8e8e8] font-mono">{objectStats.crack}</span>
                  </div>
                  <div className="h-3 bg-[#0f0f0f] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#ff6b6b] rounded-full"
                      style={{ width: `${(objectStats.crack / objects.length) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-[#e8e8e8]">철근 노출 (Rebar)</span>
                    <span className="text-sm font-bold text-[#e8e8e8] font-mono">{objectStats.rebar}</span>
                  </div>
                  <div className="h-3 bg-[#0f0f0f] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#ffa502] rounded-full"
                      style={{ width: `${(objectStats.rebar / objects.length) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-[#e8e8e8]">박락 (Spalling)</span>
                    <span className="text-sm font-bold text-[#e8e8e8] font-mono">{objectStats.spalling}</span>
                  </div>
                  <div className="h-3 bg-[#0f0f0f] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#a55eea] rounded-full"
                      style={{ width: `${(objectStats.spalling / objects.length) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Damage Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-8"
        >
          <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">외벽 손상 맵 (Damage Map)</h2>
          
          <div className="relative h-[400px] bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] rounded-xl overflow-hidden">
            {/* Grid pattern */}
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: `
                linear-gradient(rgba(30, 144, 255, 0.3) 1px, transparent 1px),
                linear-gradient(90deg, rgba(30, 144, 255, 0.3) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px'
            }} />
            
            {/* Building placeholder with damage markers */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                <div className="w-64 h-80 bg-gradient-to-b from-[#2a2a2a] to-[#1a1a1a] rounded-lg border border-[#3a3a3a] shadow-2xl">
                  <div className="grid grid-cols-5 gap-2 p-4">
                    {Array.from({ length: 30 }).map((_, i) => (
                      <div key={i} className="w-6 h-8 bg-[#1a1a1a] rounded-sm border border-[#3a3a3a]" />
                    ))}
                  </div>
                </div>
                
                {/* Damage markers with IDs */}
                {objects.slice(0, 8).map((obj, i) => (
                  <div
                    key={obj.id}
                    className={cn(
                      "absolute w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-[8px] font-bold text-white",
                      obj.objectClass === 'crack' && 'bg-[#ff6b6b]',
                      obj.objectClass === 'rebar' && 'bg-[#ffa502]',
                      obj.objectClass === 'spalling' && 'bg-[#a55eea]',
                    )}
                    style={{
                      top: `${20 + (i % 4) * 60}px`,
                      left: `${10 + Math.floor(i / 4) * 80}px`,
                    }}
                  >
                    #{i + 1}
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="absolute bottom-4 right-4 bg-[#0f0f0f]/90 backdrop-blur-sm rounded-lg p-4 border border-[#2a2a2a]">
              <p className="text-xs text-[#8b95a5] mb-2">범례</p>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#ff6b6b]" />
                  <span className="text-xs text-[#e8e8e8]">크랙</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#ffa502]" />
                  <span className="text-xs text-[#e8e8e8]">철근 노출</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#a55eea]" />
                  <span className="text-xs text-[#e8e8e8]">박락</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Key Snapshots */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-8"
        >
          <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">주요 스냅샷 (Key Snapshots)</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="relative aspect-video bg-[#1a1a1a] rounded-xl overflow-hidden">
                <img 
                  src={[
                    'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80',
                    'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=80',
                    'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&q=80',
                    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&q=80',
                  ][i % 4]}
                  alt={`Snapshot ${i}`}
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute top-2 left-2 bg-[#0f0f0f]/80 backdrop-blur-sm rounded px-2 py-1">
                  <span className="text-[10px] font-mono text-[#e8e8e8]">Frame #{100 + i * 50}</span>
                </div>
                <div className="absolute bottom-2 right-2">
                  <SeverityBadge severity={i === 1 ? '심각' : i === 2 ? '중간' : '경미'} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-8"
        >
          <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">권고사항 (Recommendations)</h2>
          
          <div className="space-y-4">
            {recommendations.map((rec, i) => (
              <div 
                key={i}
                className={cn(
                  "flex items-start gap-4 p-4 rounded-xl border",
                  rec.severity === '심각' && 'bg-[#ff4757]/5 border-[#ff4757]/20',
                  rec.severity === '중간' && 'bg-[#ffa502]/5 border-[#ffa502]/20',
                  rec.severity === '경미' && 'bg-[#ffd93d]/5 border-[#ffd93d]/20',
                  rec.severity === '정상' && 'bg-[#6bcf7f]/5 border-[#6bcf7f]/20',
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                  rec.severity === '심각' && 'bg-[#ff4757]/20',
                  rec.severity === '중간' && 'bg-[#ffa502]/20',
                  rec.severity === '경미' && 'bg-[#ffd93d]/20',
                  rec.severity === '정상' && 'bg-[#6bcf7f]/20',
                )}>
                  {rec.severity === '심각' ? (
                    <XCircle className="w-5 h-5 text-[#ff4757]" />
                  ) : rec.severity === '중간' ? (
                    <AlertTriangle className="w-5 h-5 text-[#ffa502]" />
                  ) : (
                    <CheckCircle className="w-5 h-5 text-[#6bcf7f]" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn(
                      "text-xs font-bold px-2 py-0.5 rounded",
                      rec.severity === '심각' && 'bg-[#ff4757]/20 text-[#ff4757]',
                      rec.severity === '중간' && 'bg-[#ffa502]/20 text-[#ffa502]',
                      rec.severity === '경미' && 'bg-[#ffd93d]/20 text-[#ffd93d]',
                      rec.severity === '정상' && 'bg-[#6bcf7f]/20 text-[#6bcf7f]',
                    )}>
                      우선순위: {rec.priority}
                    </span>
                  </div>
                  <p className="text-sm text-[#e8e8e8]">{rec.text}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Footer Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="flex items-center justify-center gap-4 py-8"
        >
          <Button onClick={handleDownload} size="lg" className="bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white">
            <Download className="w-5 h-5 mr-2" />
            PDF 저장
          </Button>
          <Button onClick={handlePrint} size="lg" variant="outline" className="border-[#2a2a2a] text-[#e8e8e8] hover:bg-[#2a2a2a]">
            <Printer className="w-5 h-5 mr-2" />
            출력
          </Button>
        </motion.div>
      </div>
    </MainLayout>
  );
}
