// ChartContainer component for responsive charts
import React from 'react';

interface ChartContainerProps {
  title: string;
  children: React.ReactNode;
  height?: number;
  loading?: boolean;
  actions?: React.ReactNode;
}

const ChartContainer: React.FC<ChartContainerProps> = ({
  title,
  children,
  height = 300,
  loading = false,
  actions,
}) => {
  // Responsive height based on viewport
  const responsiveHeight = typeof window !== 'undefined' && window.innerWidth < 768 
    ? Math.min(height, 250) 
    : height;

  if (loading) {
    return (
      <div className="liquid-glass-medium p-4 md:p-5 lg:p-6 xl:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4 xl:mb-6">
          <div className="h-5 md:h-6 xl:h-7 w-32 md:w-40 xl:w-48 bg-muted rounded animate-pulse" />
          {actions && (
            <div className="h-8 w-20 bg-muted rounded animate-pulse" />
          )}
        </div>
        <div
          className="bg-muted/50 rounded-lg animate-pulse relative overflow-hidden"
          style={{ height: `${responsiveHeight}px` }}
        >
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/80 to-transparent" />
          
          {/* Chart skeleton elements */}
          <div className="absolute inset-0 p-4 flex flex-col justify-between">
            {/* Y-axis labels */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-3 bg-muted rounded animate-pulse" />
              <div className="flex-1 h-px bg-muted" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-3 bg-muted rounded animate-pulse" />
              <div className="flex-1 h-px bg-muted" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-3 bg-muted rounded animate-pulse" />
              <div className="flex-1 h-px bg-muted" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-3 bg-muted rounded animate-pulse" />
              <div className="flex-1 h-px bg-muted" />
            </div>
            
            {/* X-axis labels */}
            <div className="flex justify-around mt-2">
              <div className="w-12 h-3 bg-muted rounded animate-pulse" />
              <div className="w-12 h-3 bg-muted rounded animate-pulse" />
              <div className="w-12 h-3 bg-muted rounded animate-pulse" />
              <div className="w-12 h-3 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="liquid-glass-medium p-4 md:p-5 lg:p-6 xl:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-4 xl:mb-6">
        <h3 className="text-base md:text-lg xl:text-xl font-semibold">{title}</h3>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      <div style={{ height: `${responsiveHeight}px` }}>{children}</div>
    </div>
  );
};

export default ChartContainer;
