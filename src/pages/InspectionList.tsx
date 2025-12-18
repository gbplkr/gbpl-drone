import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ArrowUpDown, Calendar, Building2 } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import SeverityBadge from '@/components/shared/SeverityBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { inspections } from '@/data/mockData';
import { SeverityLevel } from '@/types/inspection';
import { motion } from 'framer-motion';

type DateFilter = '7' | '30' | 'all';
type SortOrder = 'newest' | 'oldest';

export default function InspectionList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const filteredInspections = useMemo(() => {
    let result = [...inspections];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        i => i.buildingName.toLowerCase().includes(term) || 
             i.address.toLowerCase().includes(term)
      );
    }

    // Date filter
    if (dateFilter !== 'all') {
      const days = parseInt(dateFilter);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      result = result.filter(i => new Date(i.inspectionDate) >= cutoff);
    }

    // Severity filter
    if (severityFilter !== 'all') {
      result = result.filter(i => i.severity === severityFilter);
    }

    // Sort
    result.sort((a, b) => {
      const dateA = new Date(a.inspectionDate).getTime();
      const dateB = new Date(b.inspectionDate).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [searchTerm, dateFilter, severityFilter, sortOrder]);

  return (
    <MainLayout title="점검 목록" subtitle="Inspection List">
      <div className="space-y-6">
        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6"
        >
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b95a5]" />
              <Input
                placeholder="건물명 또는 주소 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8] placeholder:text-[#8b95a5] focus:border-[#1e90ff]"
              />
            </div>

            {/* Date Filter */}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#8b95a5]" />
              <Select value={dateFilter} onValueChange={(v) => setDateFilter(v as DateFilter)}>
                <SelectTrigger className="w-[140px] bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8]">
                  <SelectValue placeholder="기간" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                  <SelectItem value="7" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">최근 7일</SelectItem>
                  <SelectItem value="30" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">최근 30일</SelectItem>
                  <SelectItem value="all" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">전체</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Severity Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#8b95a5]" />
              <Select value={severityFilter} onValueChange={(v) => setSeverityFilter(v as SeverityLevel | 'all')}>
                <SelectTrigger className="w-[120px] bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8]">
                  <SelectValue placeholder="위험도" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                  <SelectItem value="all" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">전체</SelectItem>
                  <SelectItem value="심각" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">심각</SelectItem>
                  <SelectItem value="중간" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">중간</SelectItem>
                  <SelectItem value="경미" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">경미</SelectItem>
                  <SelectItem value="정상" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">정상</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-[#8b95a5]" />
              <Select value={sortOrder} onValueChange={(v) => setSortOrder(v as SortOrder)}>
                <SelectTrigger className="w-[120px] bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e8e8]">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                  <SelectItem value="newest" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">최신순</SelectItem>
                  <SelectItem value="oldest" className="text-[#e8e8e8] focus:bg-[#2a2a2a]">오래된순</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Results count */}
          <div className="mt-4 pt-4 border-t border-[#2a2a2a]">
            <p className="text-sm text-[#8b95a5]">
              총 <span className="text-[#1e90ff] font-bold">{filteredInspections.length}</span>건의 점검 기록
            </p>
          </div>
        </motion.div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
        >
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2a2a2a] bg-[#0a0a0a]">
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">건물명</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">점검일</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">위험도</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">총 객체 수</th>
                  <th className="text-left p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">촬영수</th>
                  <th className="text-right p-4 text-xs font-medium text-[#8b95a5] uppercase tracking-wider">액션</th>
                </tr>
              </thead>
              <tbody>
                {filteredInspections.map((inspection, index) => (
                  <motion.tr
                    key={inspection.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.3 + index * 0.03 }}
                    className="border-b border-[#1f1f1f] hover:bg-[#1a1a1a] transition-colors group"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center group-hover:border-[#1e90ff]/30 transition-colors">
                          <Building2 className="w-5 h-5 text-[#8b95a5] group-hover:text-[#1e90ff] transition-colors" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#e8e8e8]">{inspection.buildingName}</p>
                          <p className="text-xs text-[#8b95a5]">{inspection.address}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-[#e8e8e8] font-mono">{inspection.inspectionDate}</span>
                    </td>
                    <td className="p-4">
                      <SeverityBadge severity={inspection.severity} />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-[#e8e8e8] font-mono font-bold">{inspection.totalObjects}</span>
                        <div className="flex items-center gap-1 text-[10px] text-[#8b95a5]">
                          <span className="px-1.5 py-0.5 rounded bg-[#ff6b6b]/10 text-[#ff6b6b]">{inspection.crackCount}</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#ffa502]/10 text-[#ffa502]">{inspection.rebarCount}</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#a55eea]/10 text-[#a55eea]">{inspection.spallingCount}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-[#e8e8e8] font-mono">{inspection.shotCount}</span>
                    </td>
                    <td className="p-4 text-right">
                      <Link to={`/inspection/${inspection.id}`}>
                        <Button size="sm" className="bg-[#1e90ff] hover:bg-[#1e90ff]/90 text-white">
                          상세보기
                        </Button>
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredInspections.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-[#8b95a5]">검색 결과가 없습니다.</p>
            </div>
          )}
        </motion.div>
      </div>
    </MainLayout>
  );
}
