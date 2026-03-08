import React from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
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
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const executiveMetrics = [
  {
    title: 'Total Revenue',
    value: 47200000,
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

const revenueData = [
  { month: 'Jan', revenue: 3.2, claims: 1.8, profit: 1.4 },
  { month: 'Feb', revenue: 3.5, claims: 2.0, profit: 1.5 },
  { month: 'Mar', revenue: 3.8, claims: 1.9, profit: 1.9 },
  { month: 'Apr', revenue: 4.1, claims: 2.2, profit: 1.9 },
  { month: 'May', revenue: 4.5, claims: 2.1, profit: 2.4 },
  { month: 'Jun', revenue: 4.8, claims: 2.3, profit: 2.5 },
  { month: 'Jul', revenue: 5.2, claims: 2.5, profit: 2.7 },
  { month: 'Aug', revenue: 5.5, claims: 2.4, profit: 3.1 },
  { month: 'Sep', revenue: 5.8, claims: 2.6, profit: 3.2 },
];

const policyDistribution = [
  { name: 'Life', value: 35, color: 'hsl(var(--primary))' },
  { name: 'Health', value: 28, color: 'hsl(var(--success))' },
  { name: 'Auto', value: 22, color: 'hsl(var(--warning))' },
  { name: 'Property', value: 15, color: 'hsl(var(--secondary))' },
];

const channelPerformance = [
  { channel: 'Direct', policies: 4200, premium: 12.5 },
  { channel: 'Agents', policies: 5100, premium: 18.2 },
  { channel: 'Brokers', policies: 2100, premium: 9.8 },
  { channel: 'Digital', policies: 1447, premium: 6.7 },
];

export const ExecutiveDashboard: React.FC = () => {
  const { formatCurrency } = useCurrency();
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Executive Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            High-level business metrics and performance indicators
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-background text-xs sm:text-sm">
            <Calendar className="w-3 h-3 mr-1" />
            Q3 2024
          </Badge>
        </div>
      </div>

      {/* Executive Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        {executiveMetrics.map((metric, index) => (
          <Card key={index} className="relative overflow-hidden">
            <CardContent className="p-3 sm:p-4 lg:p-6">
              <div className="flex items-center justify-between mb-2 sm:mb-4">
                <metric.icon className="w-5 h-5 sm:w-6 lg:w-8 sm:h-6 lg:h-8 text-primary" />
                <Badge 
                  className={`text-xs ${
                    metric.trend === 'positive' 
                      ? 'bg-success/10 text-success border-success/20' 
                      : 'bg-destructive/10 text-destructive border-destructive/20'
                  }`}
                >
                  {metric.change}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground">{typeof metric.value === 'number' ? formatCurrency(metric.value, true) : metric.value}</p>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">{metric.title}</p>
                <p className="text-xs text-muted-foreground hidden sm:block">{metric.period}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Revenue Trend Chart */}
        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Revenue & Claims Trend</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Monthly financial performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={(v) => formatCurrency(v * 1000000, true)} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [formatCurrency(value * 1000000, true), '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRevenue)" name="Revenue" />
                  <Area type="monotone" dataKey="profit" stroke="hsl(var(--success))" fillOpacity={1} fill="url(#colorProfit)" name="Profit" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Policy Distribution */}
        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Policy Distribution</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Active policies by product type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={policyDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius="40%"
                    outerRadius="70%"
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {policyDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [`${value}%`, 'Share']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Channel Performance */}
      <Card>
        <CardHeader className="pb-2 sm:pb-4">
          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
            <Target className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <span>Channel Performance</span>
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">Policy count and premium by distribution channel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] sm:h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                <YAxis dataKey="channel" type="category" width={60} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="policies" fill="hsl(var(--primary))" name="Policies" radius={[0, 4, 4, 0]} />
                <Bar dataKey="premium" fill="hsl(var(--success))" name="Premium ($M)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* KPI Performance */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <Target className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Key Performance Indicators</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Track progress against strategic targets
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            {kpiTargets.map((kpi, index) => (
              <div key={index} className="space-y-2 sm:space-y-3">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                  <span className="font-medium text-sm sm:text-base text-foreground">{kpi.name}</span>
                  <div className="text-right">
                    <span className="text-base sm:text-lg font-bold">{kpi.current}{kpi.unit}</span>
                    <span className="text-xs sm:text-sm text-muted-foreground ml-1 sm:ml-2">/ {kpi.target}{kpi.unit}</span>
                  </div>
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <Progress value={kpi.unit === '%' ? kpi.current : (kpi.current / kpi.target) * 100} className="h-2 sm:h-3" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span className="hidden sm:inline">Current Performance</span>
                    <span>
                      {kpi.current >= kpi.target ? (
                        <Badge className="bg-success/10 text-success border-success/20 text-xs">Target Met</Badge>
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
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Business Insights</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Key insights and recommendations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="p-3 sm:p-4 bg-success/5 border border-success/20 rounded-lg">
              <div className="flex items-start space-x-2 sm:space-x-3">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-success mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-success text-sm sm:text-base">Revenue Growth</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Premium income increased 12.5% this quarter.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3 sm:p-4 bg-warning/5 border border-warning/20 rounded-lg">
              <div className="flex items-start space-x-2 sm:space-x-3">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-warning mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-warning text-sm sm:text-base">Claims Efficiency</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Processing time needs focus to meet target.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Strategic Priorities</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-xs sm:text-sm">Digital transformation</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-secondary rounded-full"></div>
                  <span className="text-xs sm:text-sm">Claims automation</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full"></div>
                  <span className="text-xs sm:text-sm">Customer experience</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};