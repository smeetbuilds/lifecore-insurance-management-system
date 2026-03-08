import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  variant?: 'default' | 'success' | 'warning' | 'destructive';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  className,
  variant = 'default'
}) => {
  const variants = {
    default: 'border-border',
    success: 'border-success/20 bg-success/5',
    warning: 'border-warning/20 bg-warning/5', 
    destructive: 'border-destructive/20 bg-destructive/5'
  };

  const iconVariants = {
    default: 'text-primary',
    success: 'text-success',
    warning: 'text-warning',
    destructive: 'text-destructive'
  };

  return (
    <Card className={cn('card-enhanced group', variants[variant], className)}>
      <CardContent className="p-3 sm:p-4 md:p-6">
        <div className="flex items-start justify-between mb-2 sm:mb-4">
          <div className="flex-1 min-w-0">
            <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-0.5 sm:mb-1 truncate">{title}</p>
            <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
              <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-foreground">{value}</p>
              {trend && (
                <span 
                  className={cn(
                    'text-[10px] sm:text-sm font-semibold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full',
                    trend.isPositive 
                      ? 'text-success bg-success/10' 
                      : 'text-destructive bg-destructive/10'
                  )}
                >
                  {trend.isPositive ? '+' : ''}{trend.value}%
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 truncate">{subtitle}</p>
            )}
          </div>
          <div className={cn(
            'p-2 sm:p-3 rounded-lg sm:rounded-xl transition-all duration-200 group-hover:scale-110 flex-shrink-0 hidden sm:flex',
            variant === 'success' ? 'bg-success/10' : 
            variant === 'warning' ? 'bg-warning/10' :
            variant === 'destructive' ? 'bg-destructive/10' : 'bg-primary/10'
          )}>
            <Icon className={cn('w-5 h-5 sm:w-6 sm:h-6', iconVariants[variant])} />
          </div>
        </div>
        
        {trend && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">vs last month</span>
            <div className={cn(
              'w-full h-1 rounded-full ml-2 overflow-hidden',
              trend.isPositive ? 'bg-success/20' : 'bg-destructive/20'
            )}>
              <div 
                className={cn(
                  'h-full rounded-full transition-all duration-1000',
                  trend.isPositive ? 'bg-success' : 'bg-destructive'
                )}
                style={{ width: `${Math.min(Math.abs(trend.value), 100)}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};