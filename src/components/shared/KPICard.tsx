import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface KPICardProps {
  title: string;
  value: number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; isPositive: boolean };
  color?: 'blue' | 'red' | 'yellow' | 'green';
  delay?: number;
}

const colorConfig = {
  blue: {
    iconBg: 'bg-[#1e90ff]/10',
    iconColor: 'text-[#1e90ff]',
    gradient: 'from-[#1e90ff]/5 to-transparent',
  },
  red: {
    iconBg: 'bg-[#ff4757]/10',
    iconColor: 'text-[#ff4757]',
    gradient: 'from-[#ff4757]/5 to-transparent',
  },
  yellow: {
    iconBg: 'bg-[#ffa502]/10',
    iconColor: 'text-[#ffa502]',
    gradient: 'from-[#ffa502]/5 to-transparent',
  },
  green: {
    iconBg: 'bg-[#6bcf7f]/10',
    iconColor: 'text-[#6bcf7f]',
    gradient: 'from-[#6bcf7f]/5 to-transparent',
  },
};

export default function KPICard({ title, value, subtitle, icon: Icon, trend, color = 'blue', delay = 0 }: KPICardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const config = colorConfig[color];

  useEffect(() => {
    const duration = 600;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.08 }}
      className="relative overflow-hidden rounded-2xl bg-[#0f0f0f] border border-[#2a2a2a] p-6 hover:border-[#3a3a3a] transition-all duration-300 group card-hover"
    >
      {/* Gradient overlay */}
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50", config.gradient)} />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={cn("p-3 rounded-xl", config.iconBg)}>
            <Icon className={cn("w-6 h-6", config.iconColor)} />
          </div>
          {trend && (
            <span className={cn(
              "text-xs font-medium px-2 py-1 rounded-lg",
              trend.isPositive ? "bg-[#6bcf7f]/10 text-[#6bcf7f]" : "bg-[#ff4757]/10 text-[#ff4757]"
            )}>
              {trend.isPositive ? '+' : ''}{trend.value}%
            </span>
          )}
        </div>

        <div className="space-y-1">
          <p className="text-[#8b95a5] text-sm font-medium">{title}</p>
          <p className="text-4xl font-bold text-[#e8e8e8] font-mono tracking-tight">
            {displayValue.toLocaleString()}
          </p>
          {subtitle && (
            <p className="text-xs text-[#8b95a5]">{subtitle}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
