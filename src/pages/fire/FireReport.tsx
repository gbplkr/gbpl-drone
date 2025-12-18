import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Printer, Camera, Plane, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import FireLayout from '@/components/layout/FireLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { fireEvents } from '@/data/fireData';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function FireReport() {
  const { eventId } = useParams();
  const event = fireEvents.find(e => e.id === eventId) || fireEvents[0];

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}분 ${secs}초`;
  };

  // Mock risk trend data
  const riskTrend = [
    { time: '00:00', risk: 15 },
    { time: '00:30', risk: 28 },
    { time: '01:00', risk: 45 },
    { time: '01:30', risk: 62 },
    { time: '02:00', risk: 78 },
    { time: '02:30', risk: event.fsriRisk },
  ];

  const recommendations = [
    { priority: '긴급', text: '즉시 소방서 신고 및 대피 안내 방송 실시', color: '#ff4757' },
    { priority: '높음', text: '해당 구역 스프링클러 시스템 작동 확인', color: '#ffa502' },
    { priority: '중간', text: '인접 구역 CCTV 추가 모니터링 강화', color: '#ffd93d' },
    { priority: '낮음', text: '사후 점검을 위한 영상 데이터 백업', color: '#6bcf7f' },
  ];

  return (
    <FireLayout title="리포트" subtitle="화재 감지 이벤트 보고서">
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <Link to={`/fire/event/${event.id}`}>
            <Button variant="ghost" className="text-[#8b95a5] hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              이벤트로 돌아가기
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="border-[#2a2a2a] text-[#8b95a5] hover:text-white hover:bg-[#1a1a1a]">
              <Printer className="w-4 h-4 mr-2" />
              인쇄
            </Button>
            <Button className="bg-[#ff4757] hover:bg-[#ff4757]/90 text-white">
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
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden print:bg-white print:text-black"
        >
          {/* Report Header */}
          <div className="p-8 border-b border-[#2a2a2a] bg-gradient-to-r from-[#ff4757]/10 to-transparent">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-[#e8e8e8] mb-2">화재 감지 이벤트 보고서</h1>
                <p className="text-sm text-[#8b95a5]">Fire Detection Event Report</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#8b95a5]">보고서 생성일</p>
                <p className="text-sm font-mono text-[#e8e8e8]">{new Date().toLocaleDateString('ko-KR')}</p>
              </div>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">이벤트 ID</p>
                <p className="text-sm font-mono text-[#e8e8e8]">{event.id}</p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">감지 시간</p>
                <p className="text-sm font-mono text-[#e8e8e8]">
                  {new Date(event.detectionTime).toLocaleString('ko-KR')}
                </p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">소스</p>
                <div className="flex items-center gap-2">
                  {event.source === 'CCTV' ? (
                    <Camera className="w-4 h-4 text-[#1e90ff]" />
                  ) : (
                    <Plane className="w-4 h-4 text-[#ffa502]" />
                  )}
                  <span className="text-sm text-[#e8e8e8]">{event.source}</span>
                </div>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">담당자</p>
                <p className="text-sm text-[#e8e8e8]">김안전 (관제센터)</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">주소</p>
                <p className="text-sm text-[#e8e8e8]">{event.address}</p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">GPS 좌표</p>
                <p className="text-sm font-mono text-[#e8e8e8]">
                  {event.gps.lat.toFixed(6)}, {event.gps.lng.toFixed(6)}
                </p>
              </div>
              <div className="p-4 bg-[#1a1a1a] rounded-xl">
                <p className="text-[10px] text-[#8b95a5] mb-1">장비 정보</p>
                <p className="text-sm text-[#e8e8e8]">
                  {event.source === 'CCTV' ? event.cameraName : `Drone ${event.droneId}`}
                </p>
              </div>
            </div>
          </div>

          {/* Executive Summary */}
          <div className="p-8 border-b border-[#2a2a2a]">
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">요약 (Executive Summary)</h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-6 bg-[#1a1a1a] rounded-2xl">
                <p className="text-3xl font-bold text-[#ff4757] mb-2">{event.severity}</p>
                <p className="text-xs text-[#8b95a5]">위험도</p>
              </div>
              <div className="text-center p-6 bg-[#1a1a1a] rounded-2xl">
                <p className={cn(
                  "text-3xl font-bold mb-2",
                  event.fsriRisk >= 70 ? "text-[#ff4757]" :
                  event.fsriRisk >= 40 ? "text-[#ffa502]" : "text-[#ffd93d]"
                )}>
                  {event.fsriRisk}%
                </p>
                <p className="text-xs text-[#8b95a5]">FSRI 위험율</p>
              </div>
              <div className="text-center p-6 bg-[#1a1a1a] rounded-2xl">
                <p className="text-3xl font-bold text-[#e8e8e8] mb-2">{event.eventType}</p>
                <p className="text-xs text-[#8b95a5]">이벤트 타입</p>
              </div>
              <div className="text-center p-6 bg-[#1a1a1a] rounded-2xl">
                <p className="text-3xl font-bold text-[#e8e8e8] mb-2">{formatDuration(event.duration)}</p>
                <p className="text-xs text-[#8b95a5]">총 지속 시간</p>
              </div>
            </div>

            {/* Detection Stats */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="p-4 bg-[#ff4757]/10 rounded-xl border border-[#ff4757]/20">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-[#ff4757]" />
                  <span className="text-sm text-[#e8e8e8]">화염 감지</span>
                </div>
                <p className="text-2xl font-bold text-[#ff4757]">{event.flameCount}회</p>
              </div>
              <div className="p-4 bg-[#8b95a5]/10 rounded-xl border border-[#8b95a5]/20">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-[#8b95a5]" />
                  <span className="text-sm text-[#e8e8e8]">연기 감지</span>
                </div>
                <p className="text-2xl font-bold text-[#8b95a5]">{event.smokeCount}회</p>
              </div>
              <div className="p-4 bg-[#1e90ff]/10 rounded-xl border border-[#1e90ff]/20">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-[#1e90ff]" />
                  <span className="text-sm text-[#e8e8e8]">총 객체</span>
                </div>
                <p className="text-2xl font-bold text-[#1e90ff]">{event.objectCount}개</p>
              </div>
            </div>
          </div>

          {/* Risk Trend */}
          <div className="p-8 border-b border-[#2a2a2a]">
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">위험도 변화 추이</h2>
            
            <div className="h-48 flex items-end gap-4">
              {riskTrend.map((point, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className={cn(
                      "w-full rounded-t-lg transition-all",
                      point.risk >= 70 ? "bg-[#ff4757]" :
                      point.risk >= 40 ? "bg-[#ffa502]" : "bg-[#ffd93d]"
                    )}
                    style={{ height: `${point.risk * 1.5}px` }}
                  />
                  <p className="text-[10px] text-[#8b95a5] mt-2">{point.time}</p>
                  <p className="text-xs font-bold text-[#e8e8e8]">{point.risk}%</p>
                </div>
              ))}
            </div>
          </div>

          {/* Key Snapshots */}
          <div className="p-8 border-b border-[#2a2a2a]">
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">주요 스냅샷</h2>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <div className="aspect-video bg-[#1a1a1a] rounded-xl overflow-hidden">
                  <img 
                    src="https://images.unsplash.com/photo-1525267219888-bb077b8792cc?w=400&q=80"
                    alt="Initial detection"
                    className="w-full h-full object-cover opacity-70"
                  />
                </div>
                <p className="text-xs text-[#8b95a5]">최초 감지 프레임</p>
                <p className="text-[10px] font-mono text-[#e8e8e8]">00:00:12</p>
              </div>
              <div className="space-y-2">
                <div className="aspect-video bg-[#1a1a1a] rounded-xl overflow-hidden relative">
                  <img 
                    src="https://images.unsplash.com/photo-1525267219888-bb077b8792cc?w=400&q=80"
                    alt="Risk increase"
                    className="w-full h-full object-cover opacity-70"
                  />
                  <div className="absolute top-2 right-2 px-2 py-1 bg-[#ffa502] rounded text-[10px] text-white font-bold">
                    위험 증가
                  </div>
                </div>
                <p className="text-xs text-[#8b95a5]">위험 증가 프레임</p>
                <p className="text-[10px] font-mono text-[#e8e8e8]">00:01:45</p>
              </div>
              <div className="space-y-2">
                <div className="aspect-video bg-[#1a1a1a] rounded-xl overflow-hidden relative">
                  <img 
                    src="https://images.unsplash.com/photo-1525267219888-bb077b8792cc?w=400&q=80"
                    alt="Confirmed flame"
                    className="w-full h-full object-cover opacity-70"
                  />
                  <div className="absolute top-2 right-2 px-2 py-1 bg-[#ff4757] rounded text-[10px] text-white font-bold">
                    화염 확정
                  </div>
                </div>
                <p className="text-xs text-[#8b95a5]">확정 화염 프레임</p>
                <p className="text-[10px] font-mono text-[#e8e8e8]">00:02:30</p>
              </div>
            </div>
          </div>

          {/* Analysis */}
          <div className="p-8 border-b border-[#2a2a2a]">
            <h2 className="text-lg font-bold text-[#e8e8e8] mb-6">분석 결과</h2>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 bg-[#1a1a1a] rounded-xl">
                  <p className="text-xs text-[#8b95a5] mb-2">연기/화염 변화 패턴</p>
                  <p className="text-sm text-[#e8e8e8]">
                    초기 연기 감지 후 1분 30초 경과 시점에서 화염으로 전환. 
                    연기 확산 속도 빠름 (초당 약 2.3m²).
                  </p>
                </div>
                <div className="p-4 bg-[#1a1a1a] rounded-xl">
                  <p className="text-xs text-[#8b95a5] mb-2">bbox 변화량</p>
                  <p className="text-sm text-[#e8e8e8]">
                    최초 감지 대비 최종 bbox 면적 +156% 증가.
                    평균 성장률: 분당 52%.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-[#1a1a1a] rounded-xl">
                  <p className="text-xs text-[#8b95a5] mb-2">Confidence 변화</p>
                  <p className="text-sm text-[#e8e8e8]">
                    초기 72% → 최종 {(event.confidence * 100).toFixed(0)}%.
                    지속적인 신뢰도 상승으로 실제 화재 가능성 높음.
                  </p>
                </div>
                <div className="p-4 bg-[#1a1a1a] rounded-xl">
                  <p className="text-xs text-[#8b95a5] mb-2">FSRI 산출 근거</p>
                  <p className="text-sm text-[#e8e8e8]">
                    화염 감지 횟수, 연기 확산 속도, bbox 성장률, 
                    지속 시간을 종합하여 FSRI {event.fsriRisk}% 산출.
                  </p>
                </div>
              </div>
            </div>

            {/* Timeline Summary */}
            <div className="mt-6 p-4 bg-[#1a1a1a] rounded-xl">
              <p className="text-xs text-[#8b95a5] mb-2">이벤트 타임라인 요약</p>
              <div className="flex items-center gap-4 text-sm text-[#e8e8e8]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#8b95a5]" />
                  <span>00:00 연기 최초 감지</span>
                </div>
                <span className="text-[#8b95a5]">→</span>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#ffa502]" />
                  <span>01:30 위험도 상승</span>
                </div>
                <span className="text-[#8b95a5]">→</span>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#ff4757]" />
                  <span>02:30 화염 확정</span>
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
              본 보고서는 AI 기반 화재 감지 시스템에 의해 자동 생성되었습니다.
            </p>
            <p className="text-xs text-[#8b95a5] mt-1">
              Fire Detection Platform © 2024 Safety Intelligence System
            </p>
          </div>
        </motion.div>
      </div>
    </FireLayout>
  );
}
