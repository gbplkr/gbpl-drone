import { cn } from '@/lib/utils';
import { SeverityLevel } from '@/types/inspection';
import { FireSeverityLevel } from '@/types/fire';

type AllSeverityLevels = SeverityLevel | FireSeverityLevel;

interface SeverityBadgeProps {
  severity: AllSeverityLevels;
  size?: 'sm' | 'md' | 'lg';
}

const severityConfig: Record<AllSeverityLevels, { bg: string; text: string; border: string }> = {
  '심각': { bg: 'bg-[#ff4757]/10', text: 'text-[#ff4757]', border: 'border-[#ff4757]/30' },
  '중간': { bg: 'bg-[#ffa502]/10', text: 'text-[#ffa502]', border: 'border-[#ffa502]/30' },
  '경미': { bg: 'bg-[#ffd93d]/10', text: 'text-[#ffd93d]', border: 'border-[#ffd93d]/30' },
  '정상': { bg: 'bg-[#6bcf7f]/10', text: 'text-[#6bcf7f]', border: 'border-[#6bcf7f]/30' },
};

const sizeConfig = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

export default function SeverityBadge({ severity, size = 'md' }: SeverityBadgeProps) {
  const config = severityConfig[severity] || severityConfig['경미'];
  
  return (
    <span 
      className={cn(
        "inline-flex items-center font-semibold rounded-lg border",
        config.bg,
        config.text,
        config.border,
        sizeConfig[size]
      )}
    >
      <span className={cn(
        "w-1.5 h-1.5 rounded-full mr-1.5",
        severity === '심각' && 'bg-[#ff4757]',
        severity === '중간' && 'bg-[#ffa502]',
        severity === '경미' && 'bg-[#ffd93d]',
        severity === '정상' && 'bg-[#6bcf7f]',
      )} />
      {severity}
    </span>
  );
}
