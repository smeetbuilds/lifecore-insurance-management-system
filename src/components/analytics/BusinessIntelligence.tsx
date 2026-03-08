import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrency } from '@/contexts/CurrencyContext';
import { 
  BarChart3, 
  PieChart as PieChartIcon,
  TrendingUp,
  LineChart as LineChartIcon,
  Download,
  Filter,
  Calendar,
  RefreshCw,
  Layers,
  Database,
  ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

const lossRatioTrend = [
  { month: 'Jan', lossRatio: 68, target: 65 },
  { month: 'Feb', lossRatio: 66, target: 65 },
  { month: 'Mar', lossRatio: 67, target: 65 },
  { month: 'Apr', lossRatio: 64, target: 65 },
  { month: 'May', lossRatio: 63, target: 65 },
  { month: 'Jun', lossRatio: 65, target: 65 },
  { month: 'Jul', lossRatio: 66, target: 65 },
  { month: 'Aug', lossRatio: 64, target: 65 },
  { month: 'Sep', lossRatio: 65.6, target: 65 },
];

const productPerformance = [
  { product: 'Term Life', premium: 12.5, growth: 18 },
  { product: 'Whole Life', premium: 8.2, growth: 5 },
  { product: 'Health', premium: 15.3, growth: 22 },
  { product: 'Auto', premium: 6.8, growth: -3 },
  { product: 'Property', premium: 4.4, growth: 8 },
];

const customerSegments = [
  { segment: 'Enterprise', value: 38, color: 'hsl(var(--primary))' },
  { segment: 'SMB', value: 32, color: 'hsl(var(--success))' },
  { segment: 'Individual', value: 22, color: 'hsl(var(--warning))' },
  { segment: 'Affinity', value: 8, color: 'hsl(var(--secondary))' },
];

const predictiveMetrics = [
  { metric: 'Churn Risk', A: 94, fullMark: 100 },
  { metric: 'Cross-sell', A: 78, fullMark: 100 },
  { metric: 'Fraud', A: 92, fullMark: 100 },
  { metric: 'Pricing', A: 85, fullMark: 100 },
  { metric: 'Claims', A: 88, fullMark: 100 },
  { metric: 'Underwriting', A: 91, fullMark: 100 },
];

const channelTrends = [
  { month: 'Jan', direct: 1200, agents: 2100, digital: 800 },
  { month: 'Feb', direct: 1350, agents: 2200, digital: 950 },
  { month: 'Mar', direct: 1400, agents: 2150, digital: 1100 },
  { month: 'Apr', direct: 1500, agents: 2300, digital: 1250 },
  { month: 'May', direct: 1600, agents: 2400, digital: 1400 },
  { month: 'Jun', direct: 1550, agents: 2350, digital: 1550 },
];

export const BusinessIntelligence: React.FC = () => {
  const [dateRange, setDateRange] = useState('last-30-days');
  const navigate = useNavigate();
  const { formatCurrency } = useCurrency();

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Business Intelligence</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Advanced analytics, data visualization, and predictive insights
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-7-days">Last 7 Days</SelectItem>
              <SelectItem value="last-30-days">Last 30 Days</SelectItem>
              <SelectItem value="last-quarter">Last Quarter</SelectItem>
              <SelectItem value="ytd">Year to Date</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
              <RefreshCw className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button size="sm" className="flex-1 sm:flex-none bg-primary hover:bg-primary-hover text-primary-foreground">
              <Download className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Total Revenue</p>
                <p className="stat-card-value">{formatCurrency(47200000, true)}</p>
                <p className="text-xs text-success">+12.5% vs LY</p>
              </div>
              <TrendingUp className="stat-card-icon text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Loss Ratio</p>
                <p className="stat-card-value">65.6%</p>
                <p className="text-xs text-success">-2.3% vs LY</p>
              </div>
              <PieChartIcon className="stat-card-icon text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Customer LTV</p>
                <p className="stat-card-value">{formatCurrency(125000, true)}</p>
                <p className="text-xs text-success">+8.7% vs LY</p>
              </div>
              <LineChartIcon className="stat-card-icon text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Data Sources</p>
                <p className="stat-card-value">12</p>
                <p className="text-xs text-muted-foreground">All synced</p>
              </div>
              <Database className="stat-card-icon text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Loss Ratio Trend */}
        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <LineChartIcon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Loss Ratio Trend</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Monthly loss ratio vs target</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lossRatioTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <YAxis domain={[60, 72]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [`${value}%`, '']} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="lossRatio" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} name="Loss Ratio" />
                  <Line type="monotone" dataKey="target" stroke="hsl(var(--destructive))" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Target" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Customer Segments */}
        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <PieChartIcon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Customer Segments</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Premium distribution by segment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={customerSegments} cx="50%" cy="50%" innerRadius="35%" outerRadius="65%" paddingAngle={3} dataKey="value" label={({ segment, percent }) => `${segment} ${(percent * 100).toFixed(0)}%`}>
                    {customerSegments.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [`${value}%`, 'Share']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Product Performance */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Product Performance</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Premium and growth by product line</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productPerformance}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="product" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <YAxis yAxisId="left" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={(v) => `$${v}M`} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar yAxisId="left" dataKey="premium" fill="hsl(var(--primary))" name="Premium ($M)" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="right" dataKey="growth" fill="hsl(var(--success))" name="Growth (%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Model Accuracy */}
        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Model Accuracy</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">AI model performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={predictiveMetrics}>
                  <PolarGrid className="stroke-muted" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} />
                  <Radar name="Accuracy" dataKey="A" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.3} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [`${value}%`, 'Accuracy']} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Channel Trends */}
      <Card>
        <CardHeader className="pb-2 sm:pb-4">
          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
            <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <span>Distribution Channel Trends</span>
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">Policy sales by channel over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={channelTrends}>
                <defs>
                  <linearGradient id="colorDirect" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAgents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorDigital" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--warning))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--warning))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="direct" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorDirect)" name="Direct" />
                <Area type="monotone" dataKey="agents" stroke="hsl(var(--success))" fillOpacity={1} fill="url(#colorAgents)" name="Agents" />
                <Area type="monotone" dataKey="digital" stroke="hsl(var(--warning))" fillOpacity={1} fill="url(#colorDigital)" name="Digital" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Data Insights */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Analytics Dashboards</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Pre-built and custom analytics dashboards</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <Card className="border-primary/20 cursor-pointer hover:border-primary/40 transition-colors">
                <CardHeader className="pb-2 sm:pb-3">
                  <CardTitle className="text-sm sm:text-lg flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                    Sales Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">Premium trends, product mix, channel performance</p>
                  <Badge variant="outline" className="text-xs">12 widgets</Badge>
                </CardContent>
              </Card>

              <Card className="border-success/20 cursor-pointer hover:border-success/40 transition-colors">
                <CardHeader className="pb-2 sm:pb-3">
                  <CardTitle className="text-sm sm:text-lg flex items-center gap-2">
                    <PieChartIcon className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
                    Claims Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">Claims trends, settlement analysis, fraud patterns</p>
                  <Badge variant="outline" className="text-xs">8 widgets</Badge>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Data Insights</CardTitle>
            <CardDescription className="text-xs sm:text-sm">AI-generated recommendations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="p-3 sm:p-4 bg-success/5 border border-success/20 rounded-lg">
              <div className="flex items-start space-x-2 sm:space-x-3">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-success mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-success text-sm">Growth Opportunity</h4>
                  <p className="text-xs text-muted-foreground mt-1">Term life showing 23% growth in 25-35 segment.</p>
                </div>
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm">Model Accuracy</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Churn Prediction</span>
                    <span className="font-medium">94%</span>
                  </div>
                  <Progress value={94} className="h-1.5 sm:h-2" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Risk Scoring</span>
                    <span className="font-medium">89%</span>
                  </div>
                  <Progress value={89} className="h-1.5 sm:h-2" />
                </div>
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                <Layers className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                Create Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cross-module Navigation */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2"><ExternalLink className="w-4 h-4" />Quick Navigation</CardTitle>
          <CardDescription className="text-xs">Jump to related modules</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2 flex-wrap">
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/analytics/executive')}><ExternalLink className="w-3 h-3 mr-1" />Executive Dashboard</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/policy-admin/lifecycle')}><ExternalLink className="w-3 h-3 mr-1" />Policy Lifecycle</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/claims/processing')}><ExternalLink className="w-3 h-3 mr-1" />Claims Processing</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/financials/insurance')}><ExternalLink className="w-3 h-3 mr-1" />Insurance Accounting</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/crm/analytics')}><ExternalLink className="w-3 h-3 mr-1" />CRM Analytics</Button>
        </CardContent>
      </Card>
    </div>
  );
};
