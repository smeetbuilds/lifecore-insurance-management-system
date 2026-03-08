import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrency } from '@/contexts/CurrencyContext';
import { 
  BarChart3, TrendingUp, DollarSign, Users, Shield, FileText, Calendar, Target,
  ArrowUpRight, ArrowDownRight, Activity, Zap, Globe, AlertTriangle, CheckCircle,
  Clock, PieChart as PieIcon, Layers, ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadialBarChart, RadialBar,
} from 'recharts';

const executiveMetrics = [
  { title: 'Total Revenue', value: 47200000, change: '+12.5%', period: 'vs last quarter', icon: DollarSign, trend: 'positive' },
  { title: 'Active Policies', value: '12,847', change: '+3.2%', period: 'vs last month', icon: FileText, trend: 'positive' },
  { title: 'Claims Ratio', value: '68.2%', change: '-2.1%', period: 'improving', icon: Shield, trend: 'positive' },
  { title: 'New Customers', value: '456', change: '+15.3%', period: 'vs last month', icon: Users, trend: 'positive' },
  { title: 'Persistency Rate', value: '87.4%', change: '+1.8%', period: 'vs last quarter', icon: Activity, trend: 'positive' },
  { title: 'Avg Premium', value: 3672, change: '+5.6%', period: 'per policy', icon: TrendingUp, trend: 'positive' },
];

const kpiTargets = [
  { name: 'Premium Collection', current: 87, target: 90, unit: '%', status: 'on-track' },
  { name: 'Claims Processing Time', current: 12.5, target: 10, unit: 'days', status: 'at-risk' },
  { name: 'Customer Satisfaction', current: 94, target: 95, unit: '%', status: 'on-track' },
  { name: 'Policy Renewal Rate', current: 92, target: 90, unit: '%', status: 'achieved' },
  { name: 'Agent Productivity', current: 78, target: 85, unit: '%', status: 'at-risk' },
  { name: 'Digital Adoption', current: 62, target: 70, unit: '%', status: 'behind' },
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
  { channel: 'Direct', policies: 4200, premium: 12.5, conversion: 18 },
  { channel: 'Agents', policies: 5100, premium: 18.2, conversion: 24 },
  { channel: 'Brokers', policies: 2100, premium: 9.8, conversion: 15 },
  { channel: 'Digital', policies: 1447, premium: 6.7, conversion: 32 },
];

const claimsFunnel = [
  { stage: 'Filed', count: 1234, color: 'hsl(var(--primary))' },
  { stage: 'Under Review', count: 890, color: 'hsl(var(--warning))' },
  { stage: 'Investigation', count: 456, color: 'hsl(var(--secondary))' },
  { stage: 'Approved', count: 380, color: 'hsl(var(--success))' },
  { stage: 'Settled', count: 312, color: 'hsl(142, 71%, 35%)' },
];

const lossRatioTrend = [
  { quarter: 'Q1 23', ratio: 72 },
  { quarter: 'Q2 23', ratio: 70 },
  { quarter: 'Q3 23', ratio: 68 },
  { quarter: 'Q4 23', ratio: 71 },
  { quarter: 'Q1 24', ratio: 66 },
  { quarter: 'Q2 24', ratio: 69 },
  { quarter: 'Q3 24', ratio: 65 },
];

const topPerformers = [
  { name: 'Sarah Johnson', premium: 1850000, policies: 34, rank: 1 },
  { name: 'Mike Chen', premium: 1420000, policies: 28, rank: 2 },
  { name: 'Lisa Rodriguez', premium: 1180000, policies: 22, rank: 3 },
  { name: 'David Park', premium: 980000, policies: 19, rank: 4 },
  { name: 'Priya Sharma', premium: 870000, policies: 16, rank: 5 },
];

const riskAlerts = [
  { id: 1, type: 'High claims in auto segment', severity: 'high', action: 'Review pricing', time: '2h ago' },
  { id: 2, type: 'Lapse rate increasing in Q3', severity: 'medium', action: 'Retention campaign', time: '5h ago' },
  { id: 3, type: 'Fraud pattern detected', severity: 'high', action: 'Investigate CLM-2024-089', time: '1d ago' },
  { id: 4, type: 'Regulatory filing due in 15 days', severity: 'low', action: 'Prepare IRDA report', time: '2d ago' },
];

export const ExecutiveDashboard: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const navigate = useNavigate();
  const [chartPeriod, setChartPeriod] = useState('ytd');

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Executive Dashboard</h1>
          <p className="page-header-description">High-level business metrics, KPIs, and strategic insights</p>
        </div>
        <div className="page-header-actions">
          <Select value={chartPeriod} onValueChange={setChartPeriod}>
            <SelectTrigger className="w-[120px] h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mtd">This Month</SelectItem>
              <SelectItem value="qtd">This Quarter</SelectItem>
              <SelectItem value="ytd">Year to Date</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="outline" className="bg-background text-xs sm:text-sm">
            <Calendar className="w-3 h-3 mr-1" />
            Q3 2024
          </Badge>
        </div>
      </div>

      {/* Executive Metrics - 6 Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 stagger-children">
        {executiveMetrics.map((metric, index) => (
          <Card key={index} className="card-enhanced hover-lift">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between mb-2">
                <div className={cn('p-1.5 rounded-lg', metric.trend === 'positive' ? 'bg-success/10' : 'bg-destructive/10')}>
                  <metric.icon className={cn('w-4 h-4', metric.trend === 'positive' ? 'text-success' : 'text-destructive')} />
                </div>
                <Badge className={cn('text-[10px] border', metric.trend === 'positive' ? 'bg-success/10 text-success border-success/20' : 'bg-destructive/10 text-destructive border-destructive/20')}>
                  {metric.trend === 'positive' ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                  {metric.change}
                </Badge>
              </div>
              <p className="text-lg sm:text-xl font-bold text-foreground">
                {typeof metric.value === 'number' ? formatCurrency(metric.value, true) : metric.value}
              </p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">{metric.title}</p>
              <p className="text-[9px] text-muted-foreground hidden sm:block">{metric.period}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Risk Alerts Banner */}
      <Card className="border-warning/30 bg-warning/5">
        <CardContent className="p-3 sm:p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-warning" />
            <h3 className="text-sm font-semibold">Active Risk Alerts</h3>
            <Badge variant="outline" className="text-[10px] bg-warning/10 text-warning">{riskAlerts.filter(a => a.severity === 'high').length} High</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {riskAlerts.map(alert => (
              <div key={alert.id} className={cn(
                'p-2 rounded-lg border text-xs',
                alert.severity === 'high' ? 'border-destructive/20 bg-destructive/5' :
                alert.severity === 'medium' ? 'border-warning/20 bg-warning/5' :
                'border-border bg-muted/30'
              )}>
                <p className="font-medium text-foreground">{alert.type}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-muted-foreground">{alert.action}</span>
                  <span className="text-[10px] text-muted-foreground">{alert.time}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="w-full grid grid-cols-4">
          <TabsTrigger value="overview" className="text-xs sm:text-sm">Overview</TabsTrigger>
          <TabsTrigger value="performance" className="text-xs sm:text-sm">Performance</TabsTrigger>
          <TabsTrigger value="risk" className="text-xs sm:text-sm">Risk & Claims</TabsTrigger>
          <TabsTrigger value="people" className="text-xs sm:text-sm">People</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Revenue Trend Chart */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="w-4 h-4 text-primary" /> Revenue & Profit Trend
                </CardTitle>
                <CardDescription className="text-xs">Monthly financial performance (₹ in Cr)</CardDescription>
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
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                        formatter={(value: number) => [formatCurrency(value * 1000000, true), '']}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRevenue)" name="Revenue" strokeWidth={2} />
                      <Area type="monotone" dataKey="profit" stroke="hsl(var(--success))" fillOpacity={1} fill="url(#colorProfit)" name="Profit" strokeWidth={2} />
                      <Area type="monotone" dataKey="claims" stroke="hsl(var(--destructive))" fill="none" name="Claims" strokeWidth={1.5} strokeDasharray="4 4" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Policy Distribution */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <PieIcon className="w-4 h-4 text-primary" /> Policy Distribution
                </CardTitle>
                <CardDescription className="text-xs">Active policies by product type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={policyDistribution} cx="50%" cy="50%" innerRadius="40%" outerRadius="70%" paddingAngle={5} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {policyDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                        formatter={(value: number) => [`${value}%`, 'Share']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Channel Performance */}
          <Card className="card-enhanced">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Globe className="w-4 h-4 text-primary" /> Channel Performance
              </CardTitle>
              <CardDescription className="text-xs">Policy count, premium, and conversion rate by channel</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {channelPerformance.map(ch => (
                  <div key={ch.channel} className="p-3 rounded-lg border bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">{ch.channel}</p>
                    <p className="text-lg font-bold">{ch.policies.toLocaleString()}</p>
                    <div className="flex items-center justify-center gap-2 text-xs mt-1">
                      <span className="text-success font-medium">{formatCurrency(ch.premium * 1000000, true)}</span>
                      <Badge variant="outline" className="text-[9px]">{ch.conversion}% conv.</Badge>
                    </div>
                  </div>
                ))}
              </div>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={channelPerformance} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                    <YAxis dataKey="channel" type="category" width={60} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="policies" fill="hsl(var(--primary))" name="Policies" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
            <Card className="card-enhanced xl:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Target className="w-4 h-4 text-primary" /> KPI Performance Matrix
                </CardTitle>
                <CardDescription className="text-xs">Track progress against strategic targets</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {kpiTargets.map((kpi, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{kpi.name}</span>
                        <Badge className={cn('text-[10px]',
                          kpi.status === 'achieved' ? 'bg-success/10 text-success' :
                          kpi.status === 'on-track' ? 'bg-primary/10 text-primary' :
                          kpi.status === 'at-risk' ? 'bg-warning/10 text-warning' :
                          'bg-destructive/10 text-destructive'
                        )}>
                          {kpi.status === 'achieved' ? <CheckCircle className="w-3 h-3 mr-0.5" /> :
                           kpi.status === 'at-risk' ? <AlertTriangle className="w-3 h-3 mr-0.5" /> :
                           kpi.status === 'behind' ? <Clock className="w-3 h-3 mr-0.5" /> : null}
                          {kpi.status.replace('-', ' ')}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <span className="text-base font-bold">{kpi.current}{kpi.unit}</span>
                        <span className="text-xs text-muted-foreground ml-2">/ {kpi.target}{kpi.unit}</span>
                      </div>
                    </div>
                    <Progress value={kpi.unit === '%' ? kpi.current : Math.min((kpi.current / kpi.target) * 100, 100)} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Business Insights */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Zap className="w-4 h-4 text-primary" /> AI Insights
                </CardTitle>
                <CardDescription className="text-xs">Auto-generated recommendations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-success/5 border border-success/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-success text-sm">Revenue Growth</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">Premium income up 12.5% QoQ. Digital channel growing fastest at 32% conversion.</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-warning/5 border border-warning/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Shield className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-warning text-sm">Claims Efficiency</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">Processing time 2.5 days above target. Auto segment needs review.</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Users className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-primary text-sm">Agent Productivity</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">Top 20% agents generate 65% of revenue. Training program recommended.</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-destructive/5 border border-destructive/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-destructive text-sm">Lapse Risk</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">234 policies at high lapse risk. Automated retention workflow suggested.</p>
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t">
                  <h4 className="font-medium mb-2 text-sm">Strategic Priorities</h4>
                  <div className="space-y-2">
                    {['Digital transformation - 62% adoption', 'Claims automation - reduce TAT', 'Customer experience - NPS 94', 'Agent enablement - productivity gap'].map((p, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className={cn('w-2 h-2 rounded-full', ['bg-primary', 'bg-secondary', 'bg-success', 'bg-warning'][i])} />
                        <span className="text-xs text-muted-foreground">{p}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Risk & Claims Tab */}
        <TabsContent value="risk" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Claims Funnel */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" /> Claims Pipeline
                </CardTitle>
                <CardDescription className="text-xs">Current claims funnel breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {claimsFunnel.map((stage, i) => {
                    const maxCount = claimsFunnel[0].count;
                    const widthPercent = (stage.count / maxCount) * 100;
                    return (
                      <div key={stage.stage} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{stage.stage}</span>
                          <span className="font-medium">{stage.count.toLocaleString()}</span>
                        </div>
                        <div className="h-6 bg-muted rounded-md overflow-hidden">
                          <div
                            className="h-full rounded-md flex items-center justify-end pr-2 transition-all"
                            style={{ width: `${widthPercent}%`, backgroundColor: stage.color }}
                          >
                            <span className="text-[10px] text-white font-medium">{Math.round(widthPercent)}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div className="pt-2 text-xs text-muted-foreground flex items-center justify-between">
                    <span>Settlement Rate: <strong className="text-success">25.3%</strong></span>
                    <span>Avg TAT: <strong>12.5 days</strong></span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Loss Ratio Trend */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" /> Loss Ratio Trend
                </CardTitle>
                <CardDescription className="text-xs">Quarterly loss ratio performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lossRatioTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis domain={[60, 75]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => `${v}%`} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                        formatter={(v: number) => [`${v}%`, 'Loss Ratio']} />
                      <Line type="monotone" dataKey="ratio" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ fill: 'hsl(var(--primary))', r: 4 }} />
                      {/* Target line */}
                      <Line type="monotone" dataKey={() => 68} stroke="hsl(var(--destructive))" strokeWidth={1} strokeDasharray="6 4" name="Target" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center gap-4 text-xs mt-2">
                  <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-primary" /> Loss Ratio</div>
                  <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-destructive" style={{ borderTop: '1px dashed' }} /> Target (68%)</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* People Tab */}
        <TabsContent value="people" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Top Performers */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" /> Top Performing Agents
                </CardTitle>
                <CardDescription className="text-xs">By premium collected this quarter</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {topPerformers.map((agent, i) => (
                  <div key={agent.name} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-all">
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold',
                      i === 0 ? 'bg-secondary/20 text-secondary' :
                      i === 1 ? 'bg-muted text-muted-foreground' :
                      i === 2 ? 'bg-warning/20 text-warning' :
                      'bg-muted text-muted-foreground'
                    )}>
                      #{agent.rank}
                    </div>
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">{agent.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{agent.name}</p>
                      <p className="text-xs text-muted-foreground">{agent.policies} policies</p>
                    </div>
                    <p className="text-sm font-bold text-success">{formatCurrency(agent.premium, true)}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Team Metrics */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-primary" /> Team Metrics
                </CardTitle>
                <CardDescription className="text-xs">Overall team performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Total Agents', value: '248', detail: '12 new this month', color: 'text-primary' },
                  { label: 'Active Rate', value: '89%', detail: '221 active agents', color: 'text-success' },
                  { label: 'Avg Policies/Agent', value: '52', detail: 'Target: 60', color: 'text-warning' },
                  { label: 'Training Completion', value: '76%', detail: '188 certified', color: 'text-primary' },
                  { label: 'Customer Satisfaction', value: '4.2/5', detail: 'Based on 1.2k reviews', color: 'text-success' },
                  { label: 'Retention Rate', value: '92%', detail: 'Last 12 months', color: 'text-success' },
                ].map(metric => (
                  <div key={metric.label} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/30 transition-all">
                    <div>
                      <p className="text-sm font-medium">{metric.label}</p>
                      <p className="text-[10px] text-muted-foreground">{metric.detail}</p>
                    </div>
                    <p className={cn('text-lg font-bold', metric.color)}>{metric.value}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Cross-module Navigation */}
      <Card className="card-enhanced">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2"><ExternalLink className="w-4 h-4" />Quick Navigation</CardTitle>
          <CardDescription className="text-xs">Jump to related modules</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2 flex-wrap">
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/policy-admin/lifecycle')}><ExternalLink className="w-3 h-3 mr-1" />Policy Lifecycle</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/claims/processing')}><ExternalLink className="w-3 h-3 mr-1" />Claims Processing</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/financials/ledger')}><ExternalLink className="w-3 h-3 mr-1" />General Ledger</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/crm/customers')}><ExternalLink className="w-3 h-3 mr-1" />Customer Management</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/analytics/agents')}><ExternalLink className="w-3 h-3 mr-1" />Agent Performance</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/analytics/regulatory')}><ExternalLink className="w-3 h-3 mr-1" />Regulatory Reporting</Button>
        </CardContent>
      </Card>
    </div>
  );
};
