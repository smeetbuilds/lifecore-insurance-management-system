import React from 'react';
import { 
  Clock, 
  FileText, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  User,
  Calendar,
  ArrowRight,
  Filter
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface PendingItem {
  id: string;
  type: 'policy' | 'claim' | 'underwriting' | 'document';
  title: string;
  description: string;
  assignee: string;
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  daysOverdue?: number;
  progress: number;
}

const Pending: React.FC = () => {
  const pendingItems: PendingItem[] = [
    {
      id: 'PND-001',
      type: 'claim',
      title: 'Auto Claim Review',
      description: 'Vehicle damage assessment pending - Policy #AUTO-2024-0892',
      assignee: 'Sarah Johnson',
      priority: 'high',
      dueDate: '2024-01-15',
      daysOverdue: 2,
      progress: 65
    },
    {
      id: 'PND-002',
      type: 'underwriting',
      title: 'Medical Underwriting',
      description: 'Additional medical records required - Life policy application',
      assignee: 'Michael Chen',
      priority: 'high',
      dueDate: '2024-01-16',
      daysOverdue: 1,
      progress: 40
    },
    {
      id: 'PND-003',
      type: 'policy',
      title: 'Policy Renewal Approval',
      description: 'Commercial property renewal - Premium adjustment review',
      assignee: 'Emily Davis',
      priority: 'medium',
      dueDate: '2024-01-18',
      progress: 80
    },
    {
      id: 'PND-004',
      type: 'document',
      title: 'Document Verification',
      description: 'Identity documents pending verification - New customer onboarding',
      assignee: 'James Wilson',
      priority: 'medium',
      dueDate: '2024-01-19',
      progress: 25
    },
    {
      id: 'PND-005',
      type: 'claim',
      title: 'Settlement Approval',
      description: 'Final settlement amount approval required - Claim #CLM-2024-0445',
      assignee: 'Amanda Brown',
      priority: 'low',
      dueDate: '2024-01-20',
      progress: 90
    },
    {
      id: 'PND-006',
      type: 'underwriting',
      title: 'Risk Assessment Review',
      description: 'Commercial liability risk evaluation - Large enterprise client',
      assignee: 'Robert Taylor',
      priority: 'high',
      dueDate: '2024-01-14',
      daysOverdue: 3,
      progress: 55
    }
  ];

  const stats = [
    { label: 'Total Pending', value: pendingItems.length, icon: Clock, color: 'primary' },
    { label: 'High Priority', value: pendingItems.filter(i => i.priority === 'high').length, icon: AlertTriangle, color: 'destructive' },
    { label: 'Overdue', value: pendingItems.filter(i => i.daysOverdue).length, icon: Calendar, color: 'warning' },
    { label: 'Near Complete', value: pendingItems.filter(i => i.progress >= 75).length, icon: CheckCircle, color: 'success' }
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'policy':
        return <FileText className="w-4 h-4" />;
      case 'claim':
        return <Shield className="w-4 h-4" />;
      case 'underwriting':
        return <AlertTriangle className="w-4 h-4" />;
      case 'document':
        return <FileText className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getTypeBadgeStyle = (type: string) => {
    const styles = {
      policy: 'bg-primary/10 text-primary border-primary/20',
      claim: 'bg-warning/10 text-warning border-warning/20',
      underwriting: 'bg-secondary/10 text-secondary border-secondary/20',
      document: 'bg-muted text-muted-foreground border-border'
    };
    return styles[type as keyof typeof styles] || styles.document;
  };

  const getPriorityBadge = (priority: string) => {
    const styles = {
      high: 'bg-destructive/10 text-destructive border-destructive/20',
      medium: 'bg-warning/10 text-warning border-warning/20',
      low: 'bg-muted text-muted-foreground border-border'
    };
    return styles[priority as keyof typeof styles] || styles.low;
  };

  const getStatColor = (color: string) => {
    const colors = {
      primary: 'text-primary bg-primary/10',
      destructive: 'text-destructive bg-destructive/10',
      warning: 'text-warning bg-warning/10',
      success: 'text-success bg-success/10'
    };
    return colors[color as keyof typeof colors] || colors.primary;
  };

  return (
    <div className="space-y-responsive animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="space-y-1">
          <h1 className="text-responsive-xl font-bold text-foreground">Pending Items</h1>
          <p className="text-responsive-md text-muted-foreground">
            Track and manage all pending tasks requiring attention
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </Button>
          <Badge 
            variant="outline" 
            className="bg-card/50 backdrop-blur-sm border-primary/20 text-primary"
          >
            {pendingItems.length} Items
          </Badge>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-responsive animate-slide-up">
        {stats.map((stat, index) => (
          <Card key={index} className="card-enhanced hover:shadow-floating transition-all duration-300">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-4">
                <div className={cn('p-3 rounded-xl', getStatColor(stat.color))}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pending Items List */}
      <Card className="card-enhanced">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <span className="text-responsive-lg">Pending Tasks</span>
              <p className="text-sm text-muted-foreground font-normal mt-1">
                Items awaiting action or approval
              </p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {pendingItems.map((item, index) => (
            <div 
              key={item.id} 
              className="p-4 rounded-xl border bg-card/50 hover:bg-muted/30 transition-all duration-200 cursor-pointer group animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Type & Title */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={cn('p-2 rounded-lg border group-hover:scale-110 transition-transform', getTypeBadgeStyle(item.type))}>
                    {getTypeIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {item.title}
                      </h3>
                      <Badge variant="outline" className={cn('text-xs', getTypeBadgeStyle(item.type))}>
                        {item.type}
                      </Badge>
                      <Badge variant="outline" className={cn('text-xs', getPriorityBadge(item.priority))}>
                        {item.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {item.assignee}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Due: {item.dueDate}
                        {item.daysOverdue && (
                          <Badge variant="destructive" className="ml-1 text-xs py-0 px-1.5">
                            {item.daysOverdue}d overdue
                          </Badge>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress & Action */}
                <div className="flex items-center gap-4 lg:min-w-[200px]">
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className={cn(
                        'font-medium',
                        item.progress >= 75 ? 'text-success' : item.progress >= 50 ? 'text-warning' : 'text-muted-foreground'
                      )}>
                        {item.progress}%
                      </span>
                    </div>
                    <Progress value={item.progress} className="h-2" />
                  </div>
                  <Button size="sm" variant="ghost" className="gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    View
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default Pending;
