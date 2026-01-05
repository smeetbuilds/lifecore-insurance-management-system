import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign,
  Users,
  Shield,
  FileText,
  Calendar,
  Target
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

const executiveMetrics = [
  {
    title: 'Total Revenue',
    value: '$47.2M',
    change: '+12.5%',
    period: 'vs last quarter',
    icon: DollarSign,
    trend: 'positive'
  },
  {
    title: 'Active Policies',
    value: '12,847',
    change: '+3.2%',
    period: 'vs last month',
    icon: FileText,
    trend: 'positive'
  },
  {
    title: 'Claims Settled',
    value: '1,234',
    change: '-8.1%',
    period: 'vs last month',
    icon: Shield,
    trend: 'negative'
  },
  {
    title: 'New Customers',
    value: '456',
    change: '+15.3%',
    period: 'vs last month',
    icon: Users,
    trend: 'positive'
  }
];

const kpiTargets = [
  { name: 'Premium Collection', current: 87, target: 90, unit: '%' },
  { name: 'Claims Processing Time', current: 12.5, target: 10, unit: 'days' },
  { name: 'Customer Satisfaction', current: 94, target: 95, unit: '%' },
  { name: 'Policy Renewal Rate', current: 92, target: 90, unit: '%' }
];

export const ExecutiveDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Executive Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            High-level business metrics and performance indicators for executive decision making
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-background">
            <Calendar className="w-3 h-3 mr-1" />
            Q3 2024
          </Badge>
        </div>
      </div>

      {/* Executive Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {executiveMetrics.map((metric, index) => (
          <Card key={index} className="relative overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <metric.icon className="w-8 h-8 text-primary" />
                <Badge 
                  className={`${
                    metric.trend === 'positive' 
                      ? 'bg-success/10 text-success border-success/20' 
                      : 'bg-destructive/10 text-destructive border-destructive/20'
                  }`}
                >
                  {metric.change}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                <p className="text-xs text-muted-foreground">{metric.period}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* KPI Performance */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-primary" />
              <span>Key Performance Indicators</span>
            </CardTitle>
            <CardDescription>
              Track progress against strategic targets and operational goals
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {kpiTargets.map((kpi, index) => (
              <div key={index} className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-foreground">{kpi.name}</span>
                  <div className="text-right">
                    <span className="text-lg font-bold">
                      {kpi.current}{kpi.unit}
                    </span>
                    <span className="text-sm text-muted-foreground ml-2">
                      / {kpi.target}{kpi.unit}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Progress 
                    value={kpi.unit === '%' ? kpi.current : (kpi.current / kpi.target) * 100} 
                    className="h-3"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Current Performance</span>
                    <span>
                      {kpi.current >= kpi.target ? (
                        <Badge className="bg-success/10 text-success border-success/20 text-xs">
                          Target Met
                        </Badge>
                      ) : (
                        <Badge className="bg-warning/10 text-warning border-warning/20 text-xs">
                          {((kpi.target - kpi.current) / kpi.target * 100).toFixed(1)}% to target
                        </Badge>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Business Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              <span>Business Insights</span>
            </CardTitle>
            <CardDescription>
              Key insights and recommendations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-success/5 border border-success/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <TrendingUp className="w-5 h-5 text-success mt-0.5" />
                <div>
                  <h4 className="font-medium text-success">Revenue Growth</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Premium income increased 12.5% this quarter, driven by new product launches and market expansion.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-warning/5 border border-warning/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-warning mt-0.5" />
                <div>
                  <h4 className="font-medium text-warning">Claims Efficiency</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Claims processing time has improved but still needs focus to meet 10-day target.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <Users className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-medium text-primary">Customer Growth</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Strong customer acquisition with 15.3% increase in new customers this month.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Strategic Priorities</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-sm">Digital transformation initiatives</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-secondary rounded-full"></div>
                  <span className="text-sm">Claims automation enhancement</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span className="text-sm">Customer experience optimization</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};