/**
 * CRM Analytics Component
 * Created and Designed by Aahav Labs
 * https://aahavlabs.in | https://insurevisor-crm.aahavlabs.in
 */
import React, { useState } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
import {
  TrendingUp, TrendingDown, Users, DollarSign, Target, BarChart3,
  Calendar, Download, RefreshCw, Activity, Heart, Repeat, AlertTriangle,
  Star, ArrowUpRight, Zap, Clock, UserCheck, UserMinus, Shield
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { exportToCSV, exportToPDF, crmAnalyticsColumns } from '@/lib/exportUtils';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell, LineChart, Line, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const customerGrowthData = [
  { month: 'Jan', customers: 1200, premium: 45000, retention: 92 },
  { month: 'Feb', customers: 1350, premium: 52000, retention: 94 },
  { month: 'Mar', customers: 1480, premium: 58000, retention: 91 },
  { month: 'Apr', customers: 1620, premium: 64000, retention: 93 },
  { month: 'May', customers: 1890, premium: 72000, retention: 95 },
  { month: 'Jun', customers: 2100, premium: 85000, retention: 94 },
];

const segmentData = [
  { name: 'Premium', value: 35, color: 'hsl(var(--primary))' },
  { name: 'Standard', value: 45, color: 'hsl(var(--success))' },
  { name: 'Basic', value: 20, color: 'hsl(var(--muted-foreground))' },
];

const agentPerformanceData = [
  { name: 'Sarah J.', policies: 156, target: 150, commission: 284750 },
  { name: 'Mike C.', policies: 98, target: 120, commission: 156780 },
  { name: 'Lisa R.', policies: 67, target: 80, commission: 98760 },
  { name: 'John D.', policies: 45, target: 60, commission: 67890 },
  { name: 'Emma W.', policies: 89, target: 100, commission: 134560 },
];

const conversionData = [
  { stage: 'Leads', count: 2500, rate: 100 },
  { stage: 'Qualified', count: 1875, rate: 75 },
  { stage: 'Proposals', count: 1125, rate: 45 },
  { stage: 'Negotiation', count: 675, rate: 27 },
  { stage: 'Closed', count: 405, rate: 16.2 },
];

// New data for enhanced analytics
const retentionCohort = [
  { cohort: 'Q1 2023', m1: 100, m3: 92, m6: 85, m9: 78, m12: 72 },
  { cohort: 'Q2 2023', m1: 100, m3: 94, m6: 88, m9: 82, m12: 76 },
  { cohort: 'Q3 2023', m1: 100, m3: 95, m6: 90, m9: 84, m12: null },
  { cohort: 'Q4 2023', m1: 100, m3: 93, m6: 87, m9: null, m12: null },
  { cohort: 'Q1 2024', m1: 100, m3: 96, m6: null, m9: null, m12: null },
];

const clvSegments = [
  { segment: 'Premium', avgCLV: 85000, policies: 2.8, tenure: 5.2, churnRisk: 8 },
  { segment: 'Standard', avgCLV: 42000, policies: 1.5, tenure: 3.8, churnRisk: 15 },
  { segment: 'Basic', avgCLV: 15000, policies: 1.1, tenure: 2.1, churnRisk: 28 },
];

const churnPrediction = [
  { month: 'Jan', predicted: 45, actual: 42, prevented: 12 },
  { month: 'Feb', predicted: 38, actual: 35, prevented: 15 },
  { month: 'Mar', predicted: 52, actual: 48, prevented: 18 },
  { month: 'Apr', predicted: 41, actual: 38, prevented: 14 },
  { month: 'May', predicted: 35, actual: 30, prevented: 20 },
  { month: 'Jun', predicted: 48, actual: 40, prevented: 22 },
];

const npsTrend = [
  { month: 'Jan', promoters: 62, passives: 25, detractors: 13 },
  { month: 'Feb', promoters: 65, passives: 22, detractors: 13 },
  { month: 'Mar', promoters: 60, passives: 28, detractors: 12 },
  { month: 'Apr', promoters: 68, passives: 21, detractors: 11 },
  { month: 'May', promoters: 70, passives: 20, detractors: 10 },
  { month: 'Jun', promoters: 72, passives: 19, detractors: 9 },
];

const segmentRadar = [
  { metric: 'Retention', Premium: 92, Standard: 78, Basic: 62 },
  { metric: 'Cross-sell', Premium: 85, Standard: 55, Basic: 30 },
  { metric: 'NPS', Premium: 88, Standard: 65, Basic: 45 },
  { metric: 'Engagement', Premium: 90, Standard: 70, Basic: 48 },
  { metric: 'CLV Growth', Premium: 82, Standard: 60, Basic: 35 },
];

interface MetricCardProps { title: string; value: string; change: number; icon: React.ReactNode; trend: 'up' | 'down'; }
const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, icon, trend }) => (
  <Card className="card-enhanced hover-lift">
    <CardContent className="p-3 sm:p-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm text-muted-foreground">{title}</p>
          <p className="text-lg sm:text-xl font-bold">{value}</p>
          <div className="flex items-center gap-1">
            {trend === 'up' ? <TrendingUp className="w-3 h-3 text-success" /> : <TrendingDown className="w-3 h-3 text-destructive" />}
            <span className={`text-xs ${trend === 'up' ? 'text-success' : 'text-destructive'}`}>{change}% vs last month</span>
          </div>
        </div>
        <div className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">{icon}</div>
      </div>
    </CardContent>
  </Card>
);

export const CRMAnalytics: React.FC = () => {
  const [dateRange, setDateRange] = useState('6m');
  const { formatCurrency } = useCurrency();
  const [refreshing, setRefreshing] = useState(false);
  const handleRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1500); };

  const currentNPS = npsTrend[npsTrend.length - 1];
  const npsScore = currentNPS.promoters - currentNPS.detractors;

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">CRM Analytics</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm lg:text-base">Customer insights, retention analysis, CLV tracking, and churn prediction</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-full sm:w-[140px]"><Calendar className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="1m">Last Month</SelectItem>
              <SelectItem value="3m">Last 3 Months</SelectItem>
              <SelectItem value="6m">Last 6 Months</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={handleRefresh} disabled={refreshing}><RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /></Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="outline" className="flex-1 sm:flex-none"><Download className="w-4 h-4 mr-2" />Export</Button></DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Export Data</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => exportToCSV(customerGrowthData as unknown as Record<string, unknown>[], crmAnalyticsColumns.customerGrowth, 'customer-growth')}>Customer Growth (CSV)</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportToPDF(customerGrowthData as unknown as Record<string, unknown>[], crmAnalyticsColumns.customerGrowth, 'Customer Growth Report', 'customer-growth')}>Customer Growth (PDF)</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => exportToCSV(agentPerformanceData as unknown as Record<string, unknown>[], crmAnalyticsColumns.agentPerformance, 'agent-performance')}>Agent Performance (CSV)</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        <MetricCard title="Total Customers" value="6,847" change={12.5} trend="up" icon={<Users className="w-5 h-5 text-primary" />} />
        <MetricCard title="Active Policies" value="8,234" change={8.2} trend="up" icon={<Target className="w-5 h-5 text-primary" />} />
        <MetricCard title="Total Premium" value={formatCurrency(4200000, true)} change={15.8} trend="up" icon={<DollarSign className="w-5 h-5 text-primary" />} />
        <MetricCard title="NPS Score" value={`${npsScore}`} change={5.2} trend="up" icon={<Star className="w-5 h-5 text-primary" />} />
      </div>

      <Tabs defaultValue="growth" className="space-y-4">
        <TabsList className="inline-flex w-auto overflow-x-auto">
          <TabsTrigger value="growth" className="text-xs sm:text-sm gap-1"><TrendingUp className="w-3.5 h-3.5" />Growth</TabsTrigger>
          <TabsTrigger value="segments" className="text-xs sm:text-sm gap-1"><Users className="w-3.5 h-3.5" />Segments</TabsTrigger>
          <TabsTrigger value="retention" className="text-xs sm:text-sm gap-1"><Heart className="w-3.5 h-3.5" />Retention</TabsTrigger>
          <TabsTrigger value="clv" className="text-xs sm:text-sm gap-1"><DollarSign className="w-3.5 h-3.5" />CLV</TabsTrigger>
          <TabsTrigger value="funnel" className="text-xs sm:text-sm gap-1"><Target className="w-3.5 h-3.5" />Funnel</TabsTrigger>
          <TabsTrigger value="nps" className="text-xs sm:text-sm gap-1"><Star className="w-3.5 h-3.5" />NPS</TabsTrigger>
        </TabsList>

        {/* Growth Tab */}
        <TabsContent value="growth">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader><CardTitle className="text-base sm:text-lg">Customer Growth & Premium Trend</CardTitle><CardDescription className="text-xs sm:text-sm">Monthly customer acquisition and premium collection</CardDescription></CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={customerGrowthData}>
                      <defs>
                        <linearGradient id="customerGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} /><stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} /></linearGradient>
                        <linearGradient id="premiumGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3} /><stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0} /></linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                      <Legend />
                      <Area type="monotone" dataKey="customers" stroke="hsl(var(--primary))" fill="url(#customerGradient)" name="Customers" strokeWidth={2} />
                      <Area type="monotone" dataKey="premium" stroke="hsl(var(--success))" fill="url(#premiumGradient)" name="Premium ($)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Agent Performance */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader><CardTitle className="text-base sm:text-lg">Agent Performance</CardTitle><CardDescription className="text-xs sm:text-sm">Policies sold vs targets</CardDescription></CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={agentPerformanceData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis type="category" dataKey="name" width={70} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                      <Legend />
                      <Bar dataKey="policies" fill="hsl(var(--primary))" name="Policies Sold" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="target" fill="hsl(var(--muted))" name="Target" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Segments Tab */}
        <TabsContent value="segments">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader><CardTitle className="text-base sm:text-lg">Customer Segments</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie data={segmentData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                        {segmentData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Segment Radar */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Segment Health Radar</CardTitle>
                <CardDescription className="text-xs">Multi-dimensional comparison across tiers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={segmentRadar}>
                      <PolarGrid stroke="hsl(var(--border))" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Radar name="Premium" dataKey="Premium" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} />
                      <Radar name="Standard" dataKey="Standard" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.1} strokeWidth={2} />
                      <Radar name="Basic" dataKey="Basic" stroke="hsl(var(--muted-foreground))" fill="hsl(var(--muted-foreground))" fillOpacity={0.05} strokeWidth={2} />
                      <Legend />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Segment Details */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2"><CardTitle className="text-base">Segment Revenue & Retention</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {segmentData.map(segment => (
                    <div key={segment.name} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                      <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: segment.color }} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1"><span className="font-medium text-sm">{segment.name}</span><span className="text-sm text-muted-foreground">{segment.value}%</span></div>
                        <Progress value={segment.value} className="h-2" />
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-medium">{formatCurrency(segment.name === 'Premium' ? 12500 : segment.name === 'Standard' ? 5200 : 1800)}/yr</p>
                        <p className="text-[10px] text-muted-foreground">avg premium</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Retention Tab */}
        <TabsContent value="retention" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Churn Prediction */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-warning" />Churn Prediction vs Actual</CardTitle>
                <CardDescription className="text-xs">AI-predicted churn vs actual, with prevention success</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={churnPrediction}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="predicted" name="Predicted" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} fillOpacity={0.4} />
                      <Bar dataKey="actual" name="Actual Churned" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="prevented" name="Prevented" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
                      <Legend />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Retention Metrics */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2"><CardTitle className="text-base">Retention Metrics</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Overall Retention', value: 94, target: 90, icon: Heart, color: 'text-success' },
                  { label: 'Renewal Rate', value: 88, target: 85, icon: Repeat, color: 'text-primary' },
                  { label: 'Churn Prevention', value: 72, target: 60, icon: Shield, color: 'text-secondary' },
                  { label: 'Win-back Rate', value: 25, target: 20, icon: UserCheck, color: 'text-warning' },
                ].map(m => (
                  <div key={m.label} className="p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5"><m.icon className={cn('w-3.5 h-3.5', m.color)} /><span className="text-xs font-medium">{m.label}</span></div>
                      <span className={cn('text-sm font-bold', m.color)}>{m.value}%</span>
                    </div>
                    <Progress value={m.value} className="h-1.5" />
                    <p className="text-[10px] text-muted-foreground mt-1">Target: {m.target}% {m.value >= m.target ? '✓' : '⚠'}</p>
                  </div>
                ))}

                <Separator />

                <div className="p-3 rounded-lg bg-success/5 border border-success/20 text-center">
                  <p className="text-xs text-muted-foreground">Customers Saved This Quarter</p>
                  <p className="text-2xl font-bold text-success">101</p>
                  <p className="text-[10px] text-muted-foreground">≈ {formatCurrency(4250000)} in retained revenue</p>
                </div>
              </CardContent>
            </Card>

            {/* Cohort Analysis */}
            <Card className="card-enhanced lg:col-span-3">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Retention Cohort Analysis</CardTitle>
                <CardDescription className="text-xs">Customer retention by signup quarter</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <div className="grid grid-cols-6 gap-1 text-xs min-w-[500px]">
                    <div className="font-medium text-muted-foreground p-2">Cohort</div>
                    <div className="font-medium text-center p-2 text-muted-foreground">Month 1</div>
                    <div className="font-medium text-center p-2 text-muted-foreground">Month 3</div>
                    <div className="font-medium text-center p-2 text-muted-foreground">Month 6</div>
                    <div className="font-medium text-center p-2 text-muted-foreground">Month 9</div>
                    <div className="font-medium text-center p-2 text-muted-foreground">Month 12</div>
                    {retentionCohort.map(row => (
                      <React.Fragment key={row.cohort}>
                        <div className="font-medium text-muted-foreground p-2 truncate">{row.cohort}</div>
                        {[row.m1, row.m3, row.m6, row.m9, row.m12].map((val, j) => (
                          <div key={j} className={cn('flex items-center justify-center p-2 rounded-md text-xs font-medium',
                            val === null ? 'bg-muted/30 text-muted-foreground' :
                            val >= 90 ? 'bg-success/20 text-success' :
                            val >= 80 ? 'bg-primary/15 text-primary' :
                            val >= 70 ? 'bg-warning/15 text-warning' :
                            'bg-destructive/15 text-destructive'
                          )}>
                            {val !== null ? `${val}%` : '—'}
                          </div>
                        ))}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* CLV Tab */}
        <TabsContent value="clv" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {clvSegments.map(seg => (
              <Card key={seg.segment} className="card-enhanced hover-lift">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <div className={cn('w-3 h-3 rounded-full', seg.segment === 'Premium' ? 'bg-primary' : seg.segment === 'Standard' ? 'bg-success' : 'bg-muted-foreground')} />
                    {seg.segment} Segment
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center p-4 rounded-lg bg-muted/30">
                    <p className="text-xs text-muted-foreground">Average CLV</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(seg.avgCLV)}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div><p className="text-sm font-bold">{seg.policies}</p><p className="text-[10px] text-muted-foreground">Avg Policies</p></div>
                    <div><p className="text-sm font-bold">{seg.tenure}yr</p><p className="text-[10px] text-muted-foreground">Avg Tenure</p></div>
                    <div><p className={cn('text-sm font-bold', seg.churnRisk > 20 ? 'text-destructive' : seg.churnRisk > 10 ? 'text-warning' : 'text-success')}>{seg.churnRisk}%</p><p className="text-[10px] text-muted-foreground">Churn Risk</p></div>
                  </div>
                  <Progress value={100 - seg.churnRisk} className="h-2" />
                  <p className="text-[10px] text-muted-foreground text-center">Retention strength: {100 - seg.churnRisk}%</p>
                </CardContent>
              </Card>
            ))}

            <Card className="card-enhanced lg:col-span-3">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Zap className="w-4 h-4 text-primary" />CLV Enhancement Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { title: 'Cross-Sell Health Rider', segment: 'Standard', impact: '+₹8,500 CLV', confidence: 85, icon: Shield },
                    { title: 'Premium Upgrade Campaign', segment: 'Basic', impact: '+₹22,000 CLV', confidence: 72, icon: ArrowUpRight },
                    { title: 'Loyalty Bonus Program', segment: 'Premium', impact: '+₹5,200 CLV', confidence: 90, icon: Star },
                    { title: 'Family Bundle Offer', segment: 'Standard', impact: '+₹15,000 CLV', confidence: 78, icon: Users },
                    { title: 'Auto-Renewal Incentive', segment: 'Basic', impact: '+₹3,800 CLV', confidence: 88, icon: Repeat },
                    { title: 'Anniversary Recognition', segment: 'Premium', impact: '+₹2,100 CLV', confidence: 92, icon: Heart },
                  ].map(rec => (
                    <div key={rec.title} className="p-3 rounded-lg border hover:shadow-md transition-all hover:bg-muted/30">
                      <div className="flex items-center gap-2 mb-2">
                        <rec.icon className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium">{rec.title}</span>
                      </div>
                      <div className="flex items-center justify-between mb-1.5">
                        <Badge variant="outline" className="text-[10px]">{rec.segment}</Badge>
                        <span className="text-xs font-bold text-success">{rec.impact}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span>Confidence</span><span className="font-medium">{rec.confidence}%</span>
                      </div>
                      <Progress value={rec.confidence} className="h-1 mt-1" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Funnel Tab */}
        <TabsContent value="funnel">
          <Card className="card-enhanced">
            <CardHeader><CardTitle className="text-base sm:text-lg">Sales Conversion Funnel</CardTitle><CardDescription className="text-xs sm:text-sm">Lead to customer conversion stages</CardDescription></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {conversionData.map((stage, index) => (
                  <div key={stage.stage} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2"><Badge variant="outline" className="text-xs">{index + 1}</Badge><span className="font-medium text-sm">{stage.stage}</span></div>
                      <div className="flex items-center gap-4"><span className="text-sm text-muted-foreground">{stage.count.toLocaleString()}</span><span className="text-sm font-bold">{stage.rate}%</span></div>
                    </div>
                    <Progress value={stage.rate} className="h-3" />
                    {index < conversionData.length - 1 && (
                      <div className="flex justify-end"><Badge variant="outline" className="text-xs text-warning">↓ {Math.round(((conversionData[index].count - conversionData[index + 1].count) / conversionData[index].count) * 100)}% drop</Badge></div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* NPS Tab */}
        <TabsContent value="nps" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Star className="w-4 h-4 text-primary" />NPS Trend</CardTitle>
                <CardDescription className="text-xs">Net Promoter Score breakdown over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={npsTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} unit="%" />
                      <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="promoters" name="Promoters" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.2} stackId="1" strokeWidth={2} />
                      <Area type="monotone" dataKey="passives" name="Passives" stroke="hsl(var(--muted-foreground))" fill="hsl(var(--muted-foreground))" fillOpacity={0.1} stackId="1" strokeWidth={2} />
                      <Area type="monotone" dataKey="detractors" name="Detractors" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.15} stackId="1" strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2"><CardTitle className="text-base">NPS Summary</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <p className="text-xs text-muted-foreground">Current NPS Score</p>
                  <p className="text-4xl font-bold text-primary">{npsScore}</p>
                  <p className="text-[10px] text-success font-medium">+5 vs last month</p>
                </div>

                {[
                  { label: 'Promoters (9-10)', value: currentNPS.promoters, color: 'text-success', bg: 'bg-success/10' },
                  { label: 'Passives (7-8)', value: currentNPS.passives, color: 'text-muted-foreground', bg: 'bg-muted' },
                  { label: 'Detractors (0-6)', value: currentNPS.detractors, color: 'text-destructive', bg: 'bg-destructive/10' },
                ].map(s => (
                  <div key={s.label} className="space-y-1">
                    <div className="flex justify-between text-xs"><span className="font-medium">{s.label}</span><span className={cn('font-bold', s.color)}>{s.value}%</span></div>
                    <Progress value={s.value} className="h-2" />
                  </div>
                ))}

                <Separator />

                <div className="space-y-2">
                  <h4 className="text-xs font-medium text-muted-foreground">Top Improvement Areas</h4>
                  {['Claim processing speed', 'Mobile app experience', 'Premium flexibility'].map(area => (
                    <div key={area} className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                      <AlertTriangle className="w-3 h-3 text-warning shrink-0" />
                      <span className="text-xs">{area}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
