import React from 'react';
import { LucideIcon, Inbox, Search, FileText, Users, Shield, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
  variant?: 'default' | 'search' | 'policy' | 'customer' | 'claim' | 'analytics';
}

const variantIcons: Record<string, LucideIcon> = {
  default: Inbox,
  search: Search,
  policy: FileText,
  customer: Users,
  claim: Shield,
  analytics: BarChart3,
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
  variant = 'default'
}) => {
  const Icon = icon || variantIcons[variant] || Inbox;

  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in', className)}>
      <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mb-6 transition-transform hover:scale-110">
        <Icon className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="gap-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
