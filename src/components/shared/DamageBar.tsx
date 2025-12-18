import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface DamageBarProps {
  label: string;
  labelKo: string;
  total: number;
  critical: number;
  moderate: number;
  minor: number;
  maxValue?: number;
  color: string;
  delay?: number;
}

export default function DamageBar({ 
  label, 
  labelKo, 
  total, 
  critical, 
  moderate, 
  minor, 
  maxValue = 300,
  color,
  delay = 0 
}: DamageBarProps) {
  const percentage = (total / maxValue) * 100;
  const criticalWidth = (critical / total) * 100;
  const moderateWidth = (moderate / total) * 100;
  const minorWidth = (minor / total) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.1 }}
      className="space-y-2"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn("w-3 h-3 rounded-full", color)} />
          <span className="text-sm font-medium text-[#e8e8e8]">{labelKo}</span>
          <span className="text-xs text-[#8b95a5]">({label})</span>
        </div>
        <span className="text-lg font-bold text-[#e8e8e8] font-mono">{total}</span>
      </div>
      
      <div className="h-3 bg-[#1a1a1a] rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, delay: delay * 0.1 + 0.2 }}
          className="h-full flex rounded-full overflow-hidden"
        >
          <div 
            className="h-full bg-[#ff4757]" 
            style={{ width: `${criticalWidth}%` }}
            title={`심각: ${critical}`}
          />
          <div 
            className="h-full bg-[#ffa502]" 
            style={{ width: `${moderateWidth}%` }}
            title={`중간: ${moderate}`}
          />
          <div 
            className="h-full bg-[#ffd93d]" 
            style={{ width: `${minorWidth}%` }}
            title={`경미: ${minor}`}
          />
        </motion.div>
      </div>

      <div className="flex items-center gap-4 text-[10px] text-[#8b95a5]">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[#ff4757]" />
          심각 {critical}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[#ffa502]" />
          중간 {moderate}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[#ffd93d]" />
          경미 {minor}
        </span>
      </div>
    </motion.div>
  );
}
