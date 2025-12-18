import { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpDown, Camera, Plane } from 'lucide-react';
import { Link } from 'react-router-dom';
import FireLayout from '@/components/layout/FireLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fireEvents } from '@/data/fireData';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { FireSeverityLevel, EventType, SourceType } from '@/types/fire';

export default function FireEventList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'24h' | '7d' | '30d' | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<FireSeverityLevel | 'all'>('all');
  const [eventTypeFilter, setEventTypeFilter] = useState<EventType | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceType | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'severity'>('newest');

  const filteredEvents = useMemo(() => {
    let filtered = [...fireEvents];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(e => 
        e.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (e.cameraName && e.cameraName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Date filter
    const now = new Date();
    if (dateFilter !== 'all') {
      const hours = dateFilter === '24h' ? 24 : dateFilter === '7d' ? 168 : 720;
      filtered = filtered.filter(e => {
        const eventDate = new Date(e.detectionTime);
        return (now.getTime() - eventDate.getTime()) / (1000 * 60 * 60) <= hours;
      });
    }

    // Severity filter
    if (severityFilter !== 'all') {
      filtered = filtered.filter(e => e.severity === severityFilter);
    }

    // Event type filter
    if (eventTypeFilter !== 'all') {
      filtered = filtered.filter(e => e.eventType === eventTypeFilter);
    }

    // Source filter
    if (sourceFilter !== 'all') {
      filtered = filtered.filter(e => e.source === sourceFilter);
    }

    // Sort
    if (sortOrder === 'newest') {
      filtered.sort((a, b) => new Date(b.detectionTime).getTime() - new Date(a.detectionTime).getTime());
    } else {
      const severityOrder = { '심각': 0, '중간': 1, '경미': 2 };
      filtered.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
    }

    return filtered;
  }, [searchTerm, dateFilter, severityFilter, eventTypeFilter, sourceFilter, sortOrder]);

  return (
    <FireLayout title="이벤트 목록" subtitle="화재 감지 이벤트 관리">
      <div className="space-y-6">
        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <div className="flex flex-wrap gap-4">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b95a5]" />
              <Input
                placeholder="카메라명, 장소 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8] placeholder:text-[#8b95a5] focus:border-[#ff4757] focus:ring-[#ff4757]/20"
              />
            </div>

            {/* Date Filter */}
            <div className="flex items-center gap-2 p-1 bg-[#1a1a1a] rounded-xl border border-[#2a2a2a]">
              {(['24h', '7d', '30d', 'all'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setDateFilter(period)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                    dateFilter === period ? "bg-[#ff4757] text-white" : "text-[#8b95a5] hover:text-white"
                  )}
                >
                  {period === '24h' ? '24시간' : period === '7d' ? '7일' : period === '30d' ? '30일' : '전체'}
                </button>
              ))}
            </div>

            {/* Severity Filter */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as FireSeverityLevel | 'all')}
              className="px-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-sm text-[#e8e8e8] focus:border-[#ff4757] focus:outline-none"
            >
              <option value="all">모든 위험도</option>
              <option value="심각">심각</option>
              <option value="중간">중간</option>
              <option value="경미">경미</option>
            </select>

            {/* Event Type Filter */}
            <select
              value={eventTypeFilter}
              onChange={(e) => setEventTypeFilter(e.target.value as EventType | 'all')}
              className="px-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-sm text-[#e8e8e8] focus:border-[#ff4757] focus:outline-none"
            >
              <option value="all">모든 타입</option>
              <option value="화염">화염</option>
              <option value="연기">연기</option>
              <option value="온도상승">온도상승</option>
              <option value="폭발의심">폭발의심</option>
            </select>

            {/* Source Filter */}
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as SourceType | 'all')}
              className="px-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-sm text-[#e8e8e8] focus:border-[#ff4757] focus:outline-none"
            >
              <option value="all">모든 소스</option>
              <option value="CCTV">CCTV</option>
              <option value="Drone">Drone</option>
            </select>

            {/* Sort */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'newest' ? 'severity' : 'newest')}
              className="border-[#2a2a2a] text-[#8b95a5] hover:text-white hover:bg-[#1a1a1a]"
            >
              <ArrowUpDown className="w-4 h-4 mr-2" />
              {sortOrder === 'newest' ? '최신순' : '위험도순'}
            </Button>
          </div>
        </motion.div>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-[#8b95a5]">
            총 <span className="text-[#ff4757] font-bold">{filteredEvents.length}</span>건의 이벤트
          </p>
        </div>

        {/* Events Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2a2a2a]">
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">썸네일</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">감지 시간</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">소스</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">위험도</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">FSRI</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">이벤트 타입</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">위치</th>
                  <th className="text-right p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">액션</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event, index) => (
                  <motion.tr
                    key={event.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 + index * 0.03 }}
                    className="border-b border-[#1f1f1f] hover:bg-[#1a1a1a] transition-colors"
                  >
                    <td className="p-4">
                      <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#1a1a1a]">
                        <img 
                          src={event.thumbnailUrl}
                          alt="Event thumbnail"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="text-sm text-[#e8e8e8] font-mono">
                        {new Date(event.detectionTime).toLocaleString('ko-KR')}
                      </p>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {event.source === 'CCTV' ? (
                          <Camera className="w-4 h-4 text-[#1e90ff]" />
                        ) : (
                          <Plane className="w-4 h-4 text-[#ffa502]" />
                        )}
                        <span className={cn(
                          "px-2 py-1 rounded-md text-xs font-medium",
                          event.source === 'CCTV' 
                            ? "bg-[#1e90ff]/10 text-[#1e90ff]" 
                            : "bg-[#ffa502]/10 text-[#ffa502]"
                        )}>
                          {event.source}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <SeverityBadge severity={event.severity} />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full",
                              event.fsriRisk >= 70 ? "bg-[#ff4757]" :
                              event.fsriRisk >= 40 ? "bg-[#ffa502]" : "bg-[#ffd93d]"
                            )}
                            style={{ width: `${event.fsriRisk}%` }}
                          />
                        </div>
                        <span className={cn(
                          "text-xs font-mono font-bold",
                          event.fsriRisk >= 70 ? "text-[#ff4757]" :
                          event.fsriRisk >= 40 ? "text-[#ffa502]" : "text-[#ffd93d]"
                        )}>
                          {event.fsriRisk}%
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-[#e8e8e8]">{event.eventType}</span>
                    </td>
                    <td className="p-4">
                      <p className="text-sm text-[#e8e8e8]">{event.location}</p>
                      <p className="text-xs text-[#8b95a5]">{event.address}</p>
                    </td>
                    <td className="p-4 text-right">
                      <Link to={`/fire/event/${event.id}`}>
                        <Button variant="ghost" size="sm" className="text-[#ff4757] hover:text-[#ff4757] hover:bg-[#ff4757]/10">
                          상세보기
                        </Button>
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </FireLayout>
  );
}
