import React from 'react';
import { 
  DollarSign, 
  FileText, 
  Shield, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { MetricCard } from './MetricCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const DashboardOverview: React.FC = () => {
  const metrics = [
    {
      title: 'Total Policies Active',
      value: '12,847',
      subtitle: 'Across all product lines',
      icon: FileText,
      trend: { value: 3.2, isPositive: true },
      variant: 'default' as const
    },
    {
      title: 'Monthly Premium Income',
      value: '$2.3M',
      subtitle: 'Current month collection',
      icon: DollarSign,
      trend: { value: 8.1, isPositive: true },
      variant: 'success' as const
    },
    {
      title: 'Pending Claims',
      value: '247',
      subtitle: 'Requiring attention',
      icon: Shield,
      trend: { value: -12.5, isPositive: true },
      variant: 'warning' as const
    },
    {
      title: 'Active Customers',
      value: '8,924',
      subtitle: 'Registered customers',
      icon: Users,
      trend: { value: 5.7, isPositive: true },
      variant: 'default' as const
    }
  ];

  const recentActivities = [
    {
      id: 1,
      type: 'policy',
      title: 'New Policy Issued',
      description: 'Term Life - John Smith - $500K',
      time: '2 hours ago',
      status: 'success'
    },
    {
      id: 2,
      type: 'claim',
      title: 'Claim Investigation',
      description: 'Auto Accident - Policy #TL-2024-0156',
      time: '4 hours ago',
      status: 'warning'
    },
    {
      id: 3,
      type: 'payment',
      title: 'Premium Payment Received',
      description: 'Monthly premium - $2,847.50',
      time: '6 hours ago',
      status: 'success'
    },
    {
      id: 4,
      type: 'underwriting',
      title: 'Medical Review Required',
      description: 'Whole Life Application - Sarah Johnson',
      time: '8 hours ago',
      status: 'pending'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-muted-foreground" />;
      default:
        return <CheckCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      success: 'bg-success/10 text-success border-success/20',
      warning: 'bg-warning/10 text-warning border-warning/20',
      pending: 'bg-muted text-muted-foreground border-border'
    };
    
    return variants[status as keyof typeof variants] || variants.pending;
  };

  return (
    <div className="space-y-responsive animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="space-y-1">
          <h1 className="text-responsive-xl font-bold text-foreground">Dashboard Overview</h1>
          <p className="text-responsive-md text-muted-foreground">
            Monitor your insurance operations and key performance indicators
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge 
            variant="outline" 
            className="bg-card/50 backdrop-blur-sm border-primary/20 text-primary"
          >
            Live Data
          </Badge>
          <Badge variant="secondary" className="text-xs">
            Updated: {new Date().toLocaleTimeString()}
          </Badge>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-responsive animate-slide-up">
        {metrics.map((metric, index) => (
          <MetricCard 
            key={index} 
            {...metric} 
            className="hover:shadow-floating transition-all duration-300"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-responsive">
        {/* Performance Indicators */}
        <Card className="xl:col-span-2 card-enhanced">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div>
                <span className="text-responsive-lg">Performance Indicators</span>
                <p className="text-sm text-muted-foreground font-normal mt-1">
                  Key operational metrics and targets
                </p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {[
              { label: 'Claims Processing Efficiency', value: 87, target: 85, color: 'success' },
              { label: 'Policy Renewal Rate', value: 92, target: 90, color: 'success' },
              { label: 'Customer Satisfaction', value: 94, target: 88, color: 'success' },
              { label: 'Underwriting Turnaround', value: 76, target: 80, color: 'warning' }
            ].map((metric, index) => (
              <div key={index} className="space-y-3 group">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-responsive-md">{metric.label}</span>
                  <div className="text-right">
                    <span className={cn(
                      'font-bold',
                      metric.value >= metric.target ? 'text-success' : 'text-warning'
                    )}>
                      {metric.value}%
                    </span>
                    <span className="text-muted-foreground text-sm ml-2">
                      (Target: {metric.target}%)
                    </span>
                  </div>
                </div>
                <div className="relative">
                  <Progress 
                    value={metric.value} 
                    className="h-2 bg-muted transition-all duration-300 group-hover:h-3" 
                  />
                  <div 
                    className="absolute top-0 w-0.5 h-2 bg-destructive/60 transition-all duration-300 group-hover:h-3"
                    style={{ left: `${metric.target}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card className="card-enhanced">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-secondary/10 rounded-lg">
                <Clock className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <span className="text-responsive-lg">Recent Activities</span>
                <p className="text-sm text-muted-foreground font-normal mt-1">
                  Latest system activities
                </p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div 
                key={activity.id} 
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted/30 transition-all duration-200 cursor-pointer group animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="mt-1 p-2 rounded-lg bg-card border group-hover:scale-110 transition-transform">
                  {getStatusIcon(activity.status)}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {activity.title}
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {activity.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                      {activity.time}
                    </p>
                    <Badge 
                      variant="outline" 
                      className={cn('text-xs', getStatusBadge(activity.status))}
                    >
                      {activity.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};