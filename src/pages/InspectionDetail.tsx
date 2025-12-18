import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Building2, Calendar, AlertTriangle, Camera, 
  ChevronDown, Filter, Clock, MapPin, FileText,
  RotateCcw, ZoomIn, ZoomOut, Move
} from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { inspections, generateShotsForInspection, damageStatistics } from '@/data/mockData';
import { SeverityLevel, DamageType } from '@/types/inspection';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function InspectionDetail() {
  const { id } = useParams<{ id: string }>();
  const inspection = inspections.find(i => i.id === id) || inspections[0];
  
  const shots = useMemo(() => generateShotsForInspection(inspection.id, inspection.shotCount), [inspection]);
  
  const [selectedShot, setSelectedShot] = useState(shots[0]?.id || '');
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'all'>('all');
  const [classFilter, setClassFilter] = useState<DamageType | 'all'>('all');

  const filteredShots = useMemo(() => {
    let result = [...shots];
    if (severityFilter !== 'all') {
      result = result.filter(s => s.severity === severityFilter);
    }
    if (classFilter !== 'all') {
      result = result.filter(s => {
        if (classFilter === 'crack') return s.crackCount > 0;
        if (classFilter === 'rebar') return s.rebarCount > 0;
        if (classFilter === 'spalling') return s.spallingCount > 0;
        return true;
      });
    }
    return result;
  }, [shots, severityFilter, classFilter]);

  return (
    <MainLayout title="점검 상세" subtitle="Inspection Detail">
      <div className="space-y-6">
        {/* Header Summary Panel */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1e90ff]/20 to-[#1e90ff]/5 border border-[#1e90ff]/20 flex items-center justify-center">
                <Building2 className="w-7 h-7 text-[#1e90ff]" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#e8e8e8]">{inspection.buildingName}</h2>
                <p className="text-sm text-[#8b95a5]">{inspection.address}</p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#8b95a5]" />
                <span className="text-sm text-[#e8e8e8] font-mono">{inspection.inspectionDate}</span>
              </div>
              <SeverityBadge severity={inspection.severity} size="lg" />
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#8b95a5]" />
                <span className="text-sm text-[#e8e8e8]">
                  <span className="font-bold font-mono">{inspection.totalObjects}</span> 객체
                </span>
              </div>
              
              {/* Shot Selection Dropdown */}
              <Select value={selectedShot} onValueChange={setSelectedShot}>
                <SelectTrigger className="w-[180px] bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8]">
                  <Camera className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="촬영 회차 선택" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                  {shots.map((shot) => (
                    <SelectItem key={shot.id} value={shot.id} className="text-[#e8e8e8] focus:bg-[#2a2a2a]">
                      촬영 #{shot.shotNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* 3D Viewport */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="lg:col-span-3 bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
          >
            <div className="p-4 border-b border-[#2a2a2a] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#e8e8e8]">3D 건물 뷰</h3>
                <p className="text-xs text-[#8b95a5]">Interactive 3D Model</p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="icon" variant="ghost" className="w-8 h-8 text-[#8b95a5] hover:text-[#e8e8e8] hover:bg-[#2a2a2a]">
                  <RotateCcw className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="ghost" className="w-8 h-8 text-[#8b95a5] hover:text-[#e8e8e8] hover:bg-[#2a2a2a]">
                  <ZoomIn className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="ghost" className="w-8 h-8 text-[#8b95a5] hover:text-[#e8e8e8] hover:bg-[#2a2a2a]">
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="ghost" className="w-8 h-8 text-[#8b95a5] hover:text-[#e8e8e8] hover:bg-[#2a2a2a]">
                  <Move className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            {/* 3D Viewport Placeholder */}
            <div className="relative h-[500px] bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f]">
              {/* Grid pattern */}
              <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: `
                  linear-gradient(rgba(30, 144, 255, 0.3) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(30, 144, 255, 0.3) 1px, transparent 1px)
                `,
                backgroundSize: '40px 40px'
              }} />
              
              {/* Building placeholder */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  {/* Building shape */}
                  <div className="w-48 h-72 bg-gradient-to-b from-[#2a2a2a] to-[#1a1a1a] rounded-lg border border-[#3a3a3a] shadow-2xl transform perspective-1000 rotate-y-12">
                    {/* Windows */}
                    <div className="grid grid-cols-4 gap-2 p-4">
                      {Array.from({ length: 24 }).map((_, i) => (
                        <div key={i} className="w-6 h-8 bg-[#1a1a1a] rounded-sm border border-[#3a3a3a]" />
                      ))}
                    </div>
                  </div>
                  
                  {/* Damage markers */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5 }}
                    className="absolute top-12 left-8 w-6 h-6 rounded-full bg-[#ff4757] border-2 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform"
                    title="크랙 - 심각"
                  />
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.6 }}
                    className="absolute top-32 right-4 w-5 h-5 rounded-full bg-[#ffa502] border-2 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform"
                    title="철근 노출 - 중간"
                  />
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7 }}
                    className="absolute bottom-24 left-12 w-4 h-4 rounded-full bg-[#a55eea] border-2 border-white shadow-lg cursor-pointer hover:scale-110 transition-transform"
                    title="박락 - 경미"
                  />
                </div>
              </div>

              {/* Tooltip hint */}
              <div className="absolute bottom-4 left-4 bg-[#0f0f0f]/90 backdrop-blur-sm rounded-lg px-3 py-2 border border-[#2a2a2a]">
                <p className="text-xs text-[#8b95a5]">마커를 클릭하여 분석 상세로 이동</p>
              </div>

              {/* Legend */}
              <div className="absolute bottom-4 right-4 bg-[#0f0f0f]/90 backdrop-blur-sm rounded-lg p-3 border border-[#2a2a2a]">
                <p className="text-xs text-[#8b95a5] mb-2">손상 유형</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#ff6b6b]" />
                    <span className="text-xs text-[#e8e8e8]">크랙</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#ffa502]" />
                    <span className="text-xs text-[#e8e8e8]">철근 노출</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#a55eea]" />
                    <span className="text-xs text-[#e8e8e8]">박락</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Damage Statistics Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Severity Gauge */}
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">심각도 지표</h3>
              <div className="relative h-4 bg-[#1a1a1a] rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    inspection.severity === '심각' && 'w-[90%] bg-gradient-to-r from-[#ff4757] to-[#ff6b6b]',
                    inspection.severity === '중간' && 'w-[60%] bg-gradient-to-r from-[#ffa502] to-[#ffb732]',
                    inspection.severity === '경미' && 'w-[35%] bg-gradient-to-r from-[#ffd93d] to-[#ffe066]',
                    inspection.severity === '정상' && 'w-[15%] bg-gradient-to-r from-[#6bcf7f] to-[#8fd99f]',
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

            {/* Object Statistics */}
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">객체 통계</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-[#ff6b6b]" />
                    <span className="text-sm text-[#e8e8e8]">크랙 (Crack)</span>
                  </div>
                  <span className="text-lg font-bold text-[#e8e8e8] font-mono">{inspection.crackCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-[#ffa502]" />
                    <span className="text-sm text-[#e8e8e8]">철근 노출 (Rebar)</span>
                  </div>
                  <span className="text-lg font-bold text-[#e8e8e8] font-mono">{inspection.rebarCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-[#1a1a1a] rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full bg-[#a55eea]" />
                    <span className="text-sm text-[#e8e8e8]">박락 (Spalling)</span>
                  </div>
                  <span className="text-lg font-bold text-[#e8e8e8] font-mono">{inspection.spallingCount}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6">
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-4">빠른 액션</h3>
              <div className="space-y-2">
                <Link to={`/report/${inspection.id}/${selectedShot}`} className="block">
                  <Button className="w-full bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white">
                    <FileText className="w-4 h-4 mr-2" />
                    리포트 생성
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Shot List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#e8e8e8]">촬영 회차 목록</h3>
              <p className="text-xs text-[#8b95a5]">Shot List ({filteredShots.length}건)</p>
            </div>
            <div className="flex items-center gap-3">
              <Select value={severityFilter} onValueChange={(v) => setSeverityFilter(v as SeverityLevel | 'all')}>
                <SelectTrigger className="w-[120px] bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8]">
                  <SelectValue placeholder="위험도" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                  <SelectItem value="all" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">전체</SelectItem>
                  <SelectItem value="심각" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">심각</SelectItem>
                  <SelectItem value="중간" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">중간</SelectItem>
                </SelectContent>
              </Select>
              <Select value={classFilter} onValueChange={(v) => setClassFilter(v as DamageType | 'all')}>
                <SelectTrigger className="w-[120px] bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8]">
                  <SelectValue placeholder="클래스" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                  <SelectItem value="all" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">전체</SelectItem>
                  <SelectItem value="crack" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">크랙</SelectItem>
                  <SelectItem value="rebar" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">철근</SelectItem>
                  <SelectItem value="spalling" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">박락</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredShots.map((shot, index) => (
              <motion.div
                key={shot.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
              >
                <Link to={`/analysis/${shot.id}`}>
                  <div className="bg-[#1a1a1a] rounded-xl border border-[#2a2a2a] overflow-hidden hover:border-[#1e90ff]/50 transition-all group card-hover">
                    {/* Thumbnail */}
                    <div className="relative h-32 bg-gradient-to-br from-[#2a2a2a] to-[#1a1a1a]">
                      <img 
                        src={shot.thumbnailUrl}
                        alt={`Shot ${shot.shotNumber}`}
                        className="w-full h-full object-cover opacity-60"
                      />
                      <div className="absolute top-2 left-2">
                        <SeverityBadge severity={shot.severity} size="sm" />
                      </div>
                      <div className="absolute top-2 right-2 bg-[#0f0f0f]/80 backdrop-blur-sm rounded-lg px-2 py-1">
                        <span className="text-xs font-mono text-[#e8e8e8]">#{shot.shotNumber}</span>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-xs text-[#8b95a5]">
                          <Clock className="w-3 h-3" />
                          {new Date(shot.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-[#8b95a5]">
                          <MapPin className="w-3 h-3" />
                          {shot.direction}면
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#8b95a5]">객체 수</span>
                        <span className="text-sm font-bold text-[#e8e8e8] font-mono">{shot.objectCount}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#ff6b6b]/10 text-[#ff6b6b]">{shot.crackCount}</span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#ffa502]/10 text-[#ffa502]">{shot.rebarCount}</span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#a55eea]/10 text-[#a55eea]">{shot.spallingCount}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
