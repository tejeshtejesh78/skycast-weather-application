// StatCard component for dashboard metrics
import React from 'react';
import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    direction: 'up' | 'down';
  };
  loading?: boolean;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  loading = false,
  onClick,
}) => {
  if (loading) {
    return (
      <div className="liquid-glass-medium p-4 md:p-5 lg:p-6 xl:p-8">
        <div className="flex items-center justify-between gap-3 xl:gap-4">
          <div className="flex-1 min-w-0 space-y-2 md:space-y-2.5 xl:space-y-3">
            <div className="h-3.5 md:h-4 xl:h-5 w-20 md:w-24 xl:w-28 bg-muted rounded animate-pulse" />
            <div className="h-7 md:h-9 xl:h-11 w-24 md:w-32 xl:w-40 bg-muted rounded animate-pulse" />
            <div className="h-3 md:h-3.5 xl:h-4 w-14 md:w-16 xl:w-20 bg-muted rounded animate-pulse" />
          </div>
          <div className="rounded-full bg-muted p-2.5 md:p-3 xl:p-4 flex-shrink-0 animate-pulse">
            <div className="h-5 w-5 md:h-6 md:w-6 xl:h-8 xl:w-8" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'liquid-glass-medium p-4 md:p-5 lg:p-6 xl:p-8 transition-all',
        onClick && 'cursor-pointer hover:shadow-lg hover:liquid-glass-strong'
      )}
    >
      <div className="flex items-center justify-between gap-3 xl:gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs md:text-sm xl:text-base font-medium text-muted-foreground truncate">{title}</p>
          <p className="mt-1.5 md:mt-2 xl:mt-3 text-2xl md:text-3xl xl:text-4xl font-bold">{value}</p>
          {trend && (
            <div className="mt-1.5 md:mt-2 xl:mt-3 flex items-center gap-1 text-xs md:text-sm xl:text-base">
              {trend.direction === 'up' ? (
                <TrendingUp className="h-3.5 w-3.5 md:h-4 md:w-4 xl:h-5 xl:w-5 text-green-500 flex-shrink-0" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 md:h-4 md:w-4 xl:h-5 xl:w-5 text-red-500 flex-shrink-0" />
              )}
              <span
                className={cn(
                  'font-medium',
                  trend.direction === 'up' ? 'text-green-500' : 'text-red-500'
                )}
              >
                {trend.value}%
              </span>
            </div>
          )}
        </div>
        <div className="rounded-full bg-primary/10 p-2.5 md:p-3 xl:p-4 flex-shrink-0">
          <Icon className="h-5 w-5 md:h-6 md:w-6 xl:h-8 xl:w-8 text-primary" />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
