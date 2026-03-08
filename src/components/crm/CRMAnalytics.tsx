/**
 * CRM Analytics Component
 * Created and Designed by Aahav Labs
 * https://aahavlabs.in | https://insurevisor-crm.aahavlabs.in
 */
import React, { useState } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Target,
  BarChart3,
  PieChart,
  Calendar,
  Download,
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { exportToCSV, exportToPDF, crmAnalyticsColumns } from '@/lib/exportUtils';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';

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
  { name: 'Standard', value: 45, color: 'hsl(var(--secondary))' },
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

interface MetricCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  trend: 'up' | 'down';
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, change, icon, trend }) => (
  <Card>
    <CardContent className="p-3 sm:p-4 lg:p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm text-muted-foreground">{title}</p>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold">{value}</p>
          <div className="flex items-center gap-1">
            {trend === 'up' ? (
              <TrendingUp className="w-3 h-3 text-success" />
            ) : (
              <TrendingDown className="w-3 h-3 text-destructive" />
            )}
            <span className={`text-xs ${trend === 'up' ? 'text-success' : 'text-destructive'}`}>
              {change}% vs last month
            </span>
          </div>
        </div>
        <div className="hidden sm:flex items-center justify-center w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-primary/10">
          {icon}
        </div>
      </div>
    </CardContent>
  </Card>
);

export const CRMAnalytics: React.FC = () => {
  const [dateRange, setDateRange] = useState('6m');
  const { formatCurrency } = useCurrency();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">CRM Analytics</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm lg:text-base">
            Comprehensive insights into customer relationships and agent performance
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1m">Last Month</SelectItem>
              <SelectItem value="3m">Last 3 Months</SelectItem>
              <SelectItem value="6m">Last 6 Months</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={handleRefresh} disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex-1 sm:flex-none">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Export Data</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => exportToCSV(customerGrowthData as unknown as Record<string, unknown>[], crmAnalyticsColumns.customerGrowth, 'customer-growth')}>
                  Customer Growth (CSV)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportToPDF(customerGrowthData as unknown as Record<string, unknown>[], crmAnalyticsColumns.customerGrowth, 'Customer Growth Report', 'customer-growth')}>
                  Customer Growth (PDF)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => exportToCSV(agentPerformanceData as unknown as Record<string, unknown>[], crmAnalyticsColumns.agentPerformance, 'agent-performance')}>
                  Agent Performance (CSV)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportToPDF(agentPerformanceData as unknown as Record<string, unknown>[], crmAnalyticsColumns.agentPerformance, 'Agent Performance Report', 'agent-performance')}>
                  Agent Performance (PDF)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
        <MetricCard
          title="Total Customers"
          value="6,847"
          change={12.5}
          trend="up"
          icon={<Users className="w-5 h-5 lg:w-6 lg:h-6 text-primary" />}
        />
        <MetricCard
          title="Active Policies"
          value="8,234"
          change={8.2}
          trend="up"
          icon={<Target className="w-5 h-5 lg:w-6 lg:h-6 text-primary" />}
        />
        <MetricCard
          title="Total Premium"
          value={formatCurrency(4200000, true)}
          change={15.8}
          trend="up"
          icon={<DollarSign className="w-5 h-5 lg:w-6 lg:h-6 text-primary" />}
        />
        <MetricCard
          title="Conversion Rate"
          value="16.2%"
          change={-2.1}
          trend="down"
          icon={<BarChart3 className="w-5 h-5 lg:w-6 lg:h-6 text-primary" />}
        />
      </div>

      {/* Charts */}
      <Tabs defaultValue="growth" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 h-auto">
          <TabsTrigger value="growth" className="text-xs sm:text-sm py-2">Customer Growth</TabsTrigger>
          <TabsTrigger value="segments" className="text-xs sm:text-sm py-2">Segments</TabsTrigger>
          <TabsTrigger value="agents" className="text-xs sm:text-sm py-2">Agent Performance</TabsTrigger>
          <TabsTrigger value="funnel" className="text-xs sm:text-sm py-2">Sales Funnel</TabsTrigger>
        </TabsList>

        <TabsContent value="growth">
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Customer Growth & Premium Trend</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Monthly customer acquisition and premium collection
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] sm:h-[260px] md:h-[300px] lg:h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={customerGrowthData}>
                    <defs>
                      <linearGradient id="customerGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="premiumGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="customers"
                      stroke="hsl(var(--primary))"
                      fill="url(#customerGradient)"
                      name="Customers"
                    />
                    <Area
                      type="monotone"
                      dataKey="premium"
                      stroke="hsl(var(--success))"
                      fill="url(#premiumGradient)"
                      name="Premium ($)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Customer Segments</CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Distribution by customer tier
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] sm:h-[260px] md:h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={segmentData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {segmentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Segment Details</CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Revenue and retention by segment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {segmentData.map((segment) => (
                  <div key={segment.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: segment.color }}
                        />
                        <span className="font-medium text-sm">{segment.name}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{segment.value}%</span>
                    </div>
                    <Progress value={segment.value} className="h-2" />
                  </div>
                ))}
                <div className="pt-4 border-t space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg. Premium (Premium)</span>
                    <span className="font-medium">{formatCurrency(12500)}/yr</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg. Premium (Standard)</span>
                    <span className="font-medium">{formatCurrency(5200)}/yr</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg. Premium (Basic)</span>
                    <span className="font-medium">{formatCurrency(1800)}/yr</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="agents">
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Agent Performance Comparison</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Policies sold vs targets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] sm:h-[260px] md:h-[300px] lg:h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agentPerformanceData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis 
                      type="category" 
                      dataKey="name" 
                      width={70}
                      tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="policies" fill="hsl(var(--primary))" name="Policies Sold" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="target" fill="hsl(var(--muted))" name="Target" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funnel">
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Sales Conversion Funnel</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Lead to customer conversion stages
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {conversionData.map((stage, index) => (
                  <div key={stage.stage} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {index + 1}
                        </Badge>
                        <span className="font-medium text-sm">{stage.stage}</span>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-4">
                        <span className="text-sm text-muted-foreground">{stage.count.toLocaleString()}</span>
                        <Badge className={`text-xs ${stage.rate < 30 ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'}`}>
                          {stage.rate}%
                        </Badge>
                      </div>
                    </div>
                    <div className="relative">
                      <Progress value={stage.rate} className="h-3" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t grid grid-cols-2 sm:grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-lg sm:text-xl font-bold text-primary">16.2%</p>
                  <p className="text-xs text-muted-foreground">Overall Conversion</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-success">{formatCurrency(2400000, true)}</p>
                  <p className="text-xs text-muted-foreground">Pipeline Value</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-lg sm:text-xl font-bold">14 days</p>
                  <p className="text-xs text-muted-foreground">Avg. Sales Cycle</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
