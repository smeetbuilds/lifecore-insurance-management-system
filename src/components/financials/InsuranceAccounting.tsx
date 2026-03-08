import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrency } from '@/contexts/CurrencyContext';
import { 
  Calculator, TrendingUp, TrendingDown, DollarSign, FileText, PieChart,
  BarChart3, Download, Calendar, Shield, AlertTriangle, CheckCircle,
  Eye, ArrowUpRight, Activity, Target, Layers, CreditCard, Users, Clock,
  Wallet, RefreshCw, Zap, ChevronRight, Filter, ExternalLink, Sheet
} from 'lucide-react';
import { exportToCSV, exportToPDF, exportToExcel, exportChartToPDF, accountingColumns, agentCollectionColumns } from '@/lib/exportUtils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, BarChart, Bar, PieChart as RPieChart, Pie, Cell, LineChart, Line, ComposedChart, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

interface AccountEntry {
  id: string;
  account: string;
  category: string;
  currentBalance: number;
  previousBalance: number;
  change: number;
  status: 'adequate' | 'review' | 'deficient';
}

const mockAccounts: AccountEntry[] = [
  { id: '1', account: 'Unearned Premium Reserve', category: 'Liability', currentBalance: 15678900, previousBalance: 14567800, change: 7.63, status: 'adequate' },
  { id: '2', account: 'Loss Reserve', category: 'Liability', currentBalance: 8945600, previousBalance: 9234500, change: -3.13, status: 'adequate' },
  { id: '3', account: 'IBNR Reserve', category: 'Liability', currentBalance: 4567800, previousBalance: 4123400, change: 10.78, status: 'review' },
  { id: '4', account: 'Commission Payable', category: 'Liability', currentBalance: 2345600, previousBalance: 2456700, change: -4.52, status: 'adequate' },
  { id: '5', account: 'Catastrophe Reserve', category: 'Liability', currentBalance: 3200000, previousBalance: 2800000, change: 14.29, status: 'adequate' },
  { id: '6', account: 'Policyholder Dividends', category: 'Liability', currentBalance: 1890000, previousBalance: 1750000, change: 8.0, status: 'adequate' },
];

const reserveTrend = [
  { quarter: 'Q1 23', loss: 8.2, ibnr: 3.8, upr: 13.5, cat: 2.5 },
  { quarter: 'Q2 23', loss: 8.5, ibnr: 3.9, upr: 14.0, cat: 2.6 },
  { quarter: 'Q3 23', loss: 8.8, ibnr: 4.1, upr: 14.2, cat: 2.7 },
  { quarter: 'Q4 23', loss: 9.2, ibnr: 4.1, upr: 14.6, cat: 2.8 },
  { quarter: 'Q1 24', loss: 9.0, ibnr: 4.3, upr: 15.1, cat: 3.0 },
  { quarter: 'Q2 24', loss: 8.9, ibnr: 4.6, upr: 15.7, cat: 3.2 },
];

const lossRatioTrend = [
  { month: 'Jan', lossRatio: 62, expenseRatio: 27, combined: 89 },
  { month: 'Feb', lossRatio: 65, expenseRatio: 28, combined: 93 },
  { month: 'Mar', lossRatio: 68, expenseRatio: 26, combined: 94 },
  { month: 'Apr', lossRatio: 63, expenseRatio: 29, combined: 92 },
  { month: 'May', lossRatio: 66, expenseRatio: 28, combined: 94 },
  { month: 'Jun', lossRatio: 64, expenseRatio: 27, combined: 91 },
];

const reserveComposition = [
  { name: 'UPR', value: 49, color: 'hsl(213, 68%, 29%)' },
  { name: 'Loss', value: 28, color: 'hsl(0, 84%, 60%)' },
  { name: 'IBNR', value: 14, color: 'hsl(34, 100%, 55%)' },
  { name: 'Cat', value: 9, color: 'hsl(142, 71%, 45%)' },
];

const premiumCollectionTrend = [
  { month: 'Jan', newBusiness: 2800000, renewal: 1400000, endorsement: 200000, total: 4400000, rate: 92.5 },
  { month: 'Feb', newBusiness: 2500000, renewal: 1300000, endorsement: 180000, total: 3980000, rate: 94.1 },
  { month: 'Mar', newBusiness: 3200000, renewal: 1600000, endorsement: 250000, total: 5050000, rate: 93.8 },
  { month: 'Apr', newBusiness: 2900000, renewal: 1500000, endorsement: 220000, total: 4620000, rate: 91.2 },
  { month: 'May', newBusiness: 3400000, renewal: 1700000, endorsement: 280000, total: 5380000, rate: 95.4 },
  { month: 'Jun', newBusiness: 3800000, renewal: 1900000, endorsement: 320000, total: 6020000, rate: 96.1 },
];

const collectionByAgent = [
  { agent: 'Sarah Johnson', collected: 1245000, target: 1300000, pct: 95.8, policies: 156 },
  { agent: 'Michael Chen', collected: 1120000, target: 1200000, pct: 93.3, policies: 142 },
  { agent: 'Emily Davis', collected: 980000, target: 1000000, pct: 98.0, policies: 128 },
  { agent: 'James Wilson', collected: 890000, target: 950000, pct: 93.7, policies: 115 },
  { agent: 'Lisa Anderson', collected: 756000, target: 800000, pct: 94.5, policies: 98 },
];

const agingAnalysis = [
  { bucket: 'Current', amount: 4250000, pct: 68, color: 'hsl(142, 71%, 45%)' },
  { bucket: '1-30 Days', amount: 1200000, pct: 19, color: 'hsl(34, 100%, 55%)' },
  { bucket: '31-60 Days', amount: 520000, pct: 8, color: 'hsl(25, 95%, 53%)' },
  { bucket: '61-90 Days', amount: 210000, pct: 3, color: 'hsl(0, 84%, 60%)' },
  { bucket: '90+ Days', amount: 120000, pct: 2, color: 'hsl(0, 72%, 51%)' },
];

const actuarialMetrics = [
  { metric: 'Ultimate Loss Ratio', current: '65.6%', target: '< 70%', status: 'good' },
  { metric: 'IBNR Adequacy', current: '112%', target: '> 100%', status: 'good' },
  { metric: 'Reserve Development', current: '-2.3%', target: '± 5%', status: 'good' },
  { metric: 'Case Reserve Accuracy', current: '94.2%', target: '> 90%', status: 'good' },
  { metric: 'Claim Frequency', current: '4.8%', target: '< 6%', status: 'good' },
  { metric: 'Severity Index', current: '1.12', target: '< 1.25', status: 'watch' },
];

const reserveAdequacyRadar = [
  { metric: 'Loss Reserve', current: 95, required: 100, fullMark: 120 },
  { metric: 'IBNR', current: 112, required: 100, fullMark: 120 },
  { metric: 'UPR', current: 102, required: 100, fullMark: 120 },
  { metric: 'Cat Reserve', current: 108, required: 100, fullMark: 120 },
  { metric: 'Commission', current: 98, required: 100, fullMark: 120 },
];

// Chart drill-down types
interface ChartDrilldown {
  type: 'collection' | 'aging' | 'agent' | 'reserve';
  label: string;
  data: Record<string, unknown>;
}

// Mock agent transactions
const agentTransactions = [
  { id: '1', policyNumber: 'TL-2024-0145', customer: 'John Smith', premium: 2450, date: '2024-07-14', status: 'paid' },
  { id: '2', policyNumber: 'WL-2024-0089', customer: 'Jane Doe', premium: 4200, date: '2024-07-13', status: 'paid' },
  { id: '3', policyNumber: 'HI-2024-0234', customer: 'Bob Wilson', premium: 1890, date: '2024-07-12', status: 'pending' },
  { id: '4', policyNumber: 'TL-2024-0167', customer: 'Alice Brown', premium: 3100, date: '2024-07-11', status: 'paid' },
  { id: '5', policyNumber: 'AL-2024-0056', customer: 'Charlie Davis', premium: 890, date: '2024-07-10', status: 'overdue' },
];

export const InsuranceAccounting: React.FC = () => {
  const [periodFilter, setPeriodFilter] = useState('current-quarter');
  const [selectedAccount, setSelectedAccount] = useState<AccountEntry | null>(null);
  const [chartDrilldown, setChartDrilldown] = useState<ChartDrilldown | null>(null);
  const { formatCurrency } = useCurrency();
  const navigate = useNavigate();

  const totalReserves = mockAccounts.reduce((s, a) => s + a.currentBalance, 0);
  const totalPremiumCollected = premiumCollectionTrend.reduce((s, p) => s + p.total, 0);
  const avgCollectionRate = premiumCollectionTrend.reduce((s, p) => s + p.rate, 0) / premiumCollectionTrend.length;
  const totalOutstanding = agingAnalysis.reduce((s, a) => s + a.amount, 0) - agingAnalysis[0].amount;

  // Chart click handlers
  const handleCollectionClick = (data: any) => {
    if (data?.activePayload?.[0]) {
      const payload = data.activePayload[0].payload;
      setChartDrilldown({ type: 'collection', label: payload.month, data: payload });
    }
  };

  const handleAgingClick = (data: any) => {
    if (data) {
      setChartDrilldown({ type: 'aging', label: data.bucket, data: data });
    }
  };

  const handleAgentClick = (agent: typeof collectionByAgent[0]) => {
    setChartDrilldown({ type: 'agent', label: agent.agent, data: agent });
  };

  const handleReserveClick = (account: AccountEntry) => {
    setSelectedAccount(account);
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Insurance Accounting</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Specialized insurance accounting, reserves, and actuarial reporting</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm"><Download className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Export</span></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Accounting</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(mockAccounts as any[], accountingColumns, 'insurance-accounting')}>CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(mockAccounts as any[], accountingColumns, 'Insurance Accounting Report', 'insurance-accounting')}>PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground"
            onClick={() => exportToPDF(mockAccounts as any[], accountingColumns, 'Insurance Accounting Report', 'accounting-report')}>
            <FileText className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Generate Report</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 stagger-children">
        {[
          { label: 'Total Reserves', value: formatCurrency(totalReserves, true), icon: Calculator, color: 'text-primary', bg: 'bg-primary/10', trend: '+4.8%', up: true },
          { label: 'Premium Collected', value: formatCurrency(totalPremiumCollected, true), icon: CreditCard, color: 'text-success', bg: 'bg-success/10', trend: '+12.3%', up: true },
          { label: 'Collection Rate', value: `${avgCollectionRate.toFixed(1)}%`, icon: Target, color: 'text-primary', bg: 'bg-primary/10', trend: '+2.1%', up: true },
          { label: 'Outstanding', value: formatCurrency(totalOutstanding, true), icon: Clock, color: 'text-warning', bg: 'bg-warning/10', trend: '-5.2%', up: false },
        ].map(stat => (
          <Card key={stat.label} className="card-enhanced hover-lift">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">{stat.label}</p>
                <div className={cn('p-1.5 rounded-lg', stat.bg)}><stat.icon className={cn('w-4 h-4', stat.color)} /></div>
              </div>
              <p className="text-lg sm:text-2xl font-bold">{stat.value}</p>
              <div className="flex items-center gap-1 mt-1">
                {stat.up ? <TrendingUp className="w-3 h-3 text-success" /> : <TrendingDown className="w-3 h-3 text-destructive" />}
                <span className={cn('text-xs font-semibold', stat.up ? 'text-success' : 'text-destructive')}>{stat.trend}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="premiums" className="space-y-4">
        <TabsList className="inline-flex w-auto">
          <TabsTrigger value="premiums" className="text-xs sm:text-sm gap-1"><CreditCard className="w-3.5 h-3.5" />Premium Collection</TabsTrigger>
          <TabsTrigger value="reserves" className="text-xs sm:text-sm gap-1"><Layers className="w-3.5 h-3.5" />Reserves</TabsTrigger>
          <TabsTrigger value="ratios" className="text-xs sm:text-sm gap-1"><BarChart3 className="w-3.5 h-3.5" />Ratios & Trends</TabsTrigger>
          <TabsTrigger value="actuarial" className="text-xs sm:text-sm gap-1"><Shield className="w-3.5 h-3.5" />Actuarial</TabsTrigger>
        </TabsList>

        {/* Premium Collection Tab */}
        <TabsContent value="premiums" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Collection Trend Chart */}
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Premium Collection Trend</CardTitle>
                <CardDescription className="text-xs">Monthly collection by source with collection rate</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-[10px] text-muted-foreground mb-2 flex items-center gap-1"><Eye className="w-3 h-3" />Click on chart bars to drill down</p>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={premiumCollectionTrend} onClick={handleCollectionClick} style={{ cursor: 'pointer' }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} domain={[88, 100]} tickFormatter={(v) => `${v}%`} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar yAxisId="left" dataKey="newBusiness" name="New Business" fill="hsl(213, 68%, 29%)" stackId="a" />
                      <Bar yAxisId="left" dataKey="renewal" name="Renewal" fill="hsl(142, 71%, 45%)" stackId="a" />
                      <Bar yAxisId="left" dataKey="endorsement" name="Endorsement" fill="hsl(34, 100%, 55%)" stackId="a" />
                      <Line yAxisId="right" type="monotone" dataKey="rate" name="Collection Rate" stroke="hsl(280, 65%, 60%)" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(280, 65%, 60%)' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Aging Analysis */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Clock className="w-4 h-4 text-primary" />Aging Analysis</CardTitle>
                <CardDescription className="text-xs">Outstanding premium by age bucket</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[140px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RPieChart>
                      <Pie data={agingAnalysis} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={2} dataKey="pct" onClick={handleAgingClick} style={{ cursor: 'pointer' }}>
                        {agingAnalysis.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </RPieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-2">
                  {agingAnalysis.map(a => (
                    <div key={a.bucket} className="flex items-center justify-between cursor-pointer hover:bg-muted/50 p-1 rounded transition-colors" onClick={() => handleAgingClick(a)}>
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: a.color }} />
                        <span className="text-xs">{a.bucket}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <span className="text-xs font-medium">{formatCurrency(a.amount, true)}</span>
                          <span className="text-[10px] text-muted-foreground ml-1">({a.pct}%)</span>
                        </div>
                        <ChevronRight className="w-3 h-3 text-muted-foreground" />
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-3" />

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Reminders', description: 'Sending payment reminders...' })}>
                    <RefreshCw className="w-3.5 h-3.5 mr-1" />Send Reminders
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Report', description: 'Generating aging report...' })}>
                    <FileText className="w-3.5 h-3.5 mr-1" />Aging Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Agent Performance */}
          <Card className="card-enhanced">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2"><Users className="w-4 h-4 text-primary" />Agent Collection Performance</CardTitle>
                  <CardDescription className="text-xs">Premium collection by agent with targets</CardDescription>
                </div>
                <Button size="sm" variant="outline" onClick={() => toast({ title: 'Export', description: 'Exporting agent performance report...' })}>
                  <Download className="w-3.5 h-3.5 mr-1" />Export
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Agent</TableHead>
                      <TableHead className="text-right">Collected</TableHead>
                      <TableHead className="text-right">Target</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead className="text-right">Policies</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {collectionByAgent.map(agent => (
                      <TableRow key={agent.agent} className="cursor-pointer hover:bg-muted/30" onClick={() => handleAgentClick(agent)}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                              {agent.agent.split(' ').map(n => n[0]).join('')}
                            </div>
                            {agent.agent}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(agent.collected, true)}</TableCell>
                        <TableCell className="text-right text-muted-foreground">{formatCurrency(agent.target, true)}</TableCell>
                        <TableCell>
                          <div className="w-24">
                            <div className="flex justify-between text-[10px] mb-0.5">
                              <span>{agent.pct}%</span>
                            </div>
                            <Progress value={agent.pct} className="h-1.5" />
                          </div>
                        </TableCell>
                        <TableCell className="text-right">{agent.policies}</TableCell>
                        <TableCell>
                          <Badge className={cn('text-[10px]', agent.pct >= 95 ? 'bg-success/10 text-success' : agent.pct >= 90 ? 'bg-warning/10 text-warning' : 'bg-destructive/10 text-destructive')}>
                            {agent.pct >= 95 ? 'Excellent' : agent.pct >= 90 ? 'On Track' : 'Behind'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reserves Tab */}
        <TabsContent value="reserves" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base sm:text-lg">Reserve Accounts</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">Insurance-specific reserve and liability accounts</CardDescription>
                  </div>
                  <Select value={periodFilter} onValueChange={setPeriodFilter}>
                    <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="current-month">Current Month</SelectItem>
                      <SelectItem value="current-quarter">Current Quarter</SelectItem>
                      <SelectItem value="ytd">Year to Date</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {/* Mobile */}
                <div className="block md:hidden space-y-3">
                  {mockAccounts.map(account => (
                    <Card key={account.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedAccount(account)}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm truncate">{account.account}</p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <Badge variant="outline" className="text-xs">{account.category}</Badge>
                            <Badge className={cn('text-[10px]',
                              account.status === 'adequate' ? 'bg-success/10 text-success border-success/20' :
                              account.status === 'review' ? 'bg-warning/10 text-warning border-warning/20' :
                              'bg-destructive/10 text-destructive border-destructive/20'
                            )}>{account.status}</Badge>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1 shrink-0 ml-2">
                          {account.change > 0 ? <TrendingUp className="w-3 h-3 text-success" /> : <TrendingDown className="w-3 h-3 text-destructive" />}
                          <span className={cn('text-xs font-medium', account.change > 0 ? 'text-success' : 'text-destructive')}>
                            {account.change > 0 ? '+' : ''}{account.change}%
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between text-xs mt-2">
                        <div><span className="text-muted-foreground">Current: </span><span className="font-bold">{formatCurrency(account.currentBalance, true)}</span></div>
                        <div><span className="text-muted-foreground">Previous: </span><span>{formatCurrency(account.previousBalance, true)}</span></div>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Desktop */}
                <div className="hidden md:block rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Account</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Current Balance</TableHead>
                        <TableHead className="text-right">Previous</TableHead>
                        <TableHead className="text-right">Change</TableHead>
                        <TableHead className="w-[40px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockAccounts.map(account => (
                        <TableRow key={account.id} className="cursor-pointer hover:bg-muted/30" onClick={() => setSelectedAccount(account)}>
                          <TableCell className="font-medium">{account.account}</TableCell>
                          <TableCell><Badge variant="outline">{account.category}</Badge></TableCell>
                          <TableCell>
                            <Badge className={cn('text-xs',
                              account.status === 'adequate' ? 'bg-success/10 text-success border-success/20' :
                              account.status === 'review' ? 'bg-warning/10 text-warning border-warning/20' :
                              'bg-destructive/10 text-destructive border-destructive/20'
                            )}>
                              {account.status === 'adequate' ? <CheckCircle className="w-3 h-3 mr-1" /> : <AlertTriangle className="w-3 h-3 mr-1" />}
                              {account.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-bold">{formatCurrency(account.currentBalance, true)}</TableCell>
                          <TableCell className="text-right text-muted-foreground">{formatCurrency(account.previousBalance, true)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-1">
                              {account.change > 0 ? <TrendingUp className="w-4 h-4 text-success" /> : <TrendingDown className="w-4 h-4 text-destructive" />}
                              <span className={account.change > 0 ? 'text-success' : 'text-destructive'}>{account.change > 0 ? '+' : ''}{account.change}%</span>
                            </div>
                          </TableCell>
                          <TableCell><Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Reserve Composition */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Reserve Composition</CardTitle>
                <CardDescription className="text-xs">Breakdown of total reserves</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RPieChart>
                      <Pie data={reserveComposition} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                        {reserveComposition.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </RPieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-2">
                  {reserveComposition.map(r => (
                    <div key={r.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: r.color }} /><span className="text-muted-foreground">{r.name}</span></div>
                      <span className="font-medium">{r.value}%</span>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                <h4 className="font-medium mb-2 text-sm">Reserve Adequacy</h4>
                <div className="space-y-2">
                  {mockAccounts.slice(0, 4).map(a => (
                    <div key={a.id} className="flex items-center justify-between">
                      <span className="text-xs truncate flex-1 mr-2">{a.account.replace(' Reserve', '')}</span>
                      <Badge className={cn('text-[10px]',
                        a.status === 'adequate' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20'
                      )}>{a.status === 'adequate' ? 'Adequate' : 'Review'}</Badge>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => toast({ title: 'Reserve Calculation', description: 'Actuarial reserve calculation initiated.' })}>
                    <Calculator className="w-3.5 h-3.5 mr-2" />Reserve Calculation
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => toast({ title: 'Report Generated', description: 'Actuarial report is being generated.' })}>
                    <BarChart3 className="w-3.5 h-3.5 mr-2" />Actuarial Reports
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => toast({ title: 'Quarterly Close', description: 'Quarterly close process started.' })}>
                    <Calendar className="w-3.5 h-3.5 mr-2" />Quarterly Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reserve Trend Chart */}
          <Card className="card-enhanced">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Reserve Trend (in millions)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={reserveTrend}>
                    <defs>
                      <linearGradient id="uprGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(213, 68%, 29%)" stopOpacity={0.3} /><stop offset="95%" stopColor="hsl(213, 68%, 29%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="quarter" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="upr" name="UPR" stroke="hsl(213, 68%, 29%)" fill="url(#uprGrad)" strokeWidth={2} />
                    <Area type="monotone" dataKey="loss" name="Loss" stroke="hsl(0, 84%, 60%)" fill="hsl(0, 84%, 60%)" fillOpacity={0.1} strokeWidth={2} />
                    <Area type="monotone" dataKey="ibnr" name="IBNR" stroke="hsl(34, 100%, 55%)" fill="hsl(34, 100%, 55%)" fillOpacity={0.1} strokeWidth={2} />
                    <Area type="monotone" dataKey="cat" name="Catastrophe" stroke="hsl(142, 71%, 45%)" fill="hsl(142, 71%, 45%)" fillOpacity={0.1} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Ratios & Trends Tab */}
        <TabsContent value="ratios" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" />Loss & Expense Ratios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={lossRatioTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="lossRatio" name="Loss Ratio" fill="hsl(0, 84%, 60%)" radius={[4, 4, 0, 0]} stackId="a" />
                      <Bar dataKey="expenseRatio" name="Expense Ratio" fill="hsl(34, 100%, 55%)" radius={[4, 4, 0, 0]} stackId="a" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Combined Ratio Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lossRatioTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis domain={[85, 100]} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Line type="monotone" dataKey="combined" name="Combined Ratio" stroke="hsl(213, 68%, 29%)" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(213, 68%, 29%)' }} />
                      {/* 100% threshold */}
                      <Line type="monotone" dataKey={() => 100} name="Break-even" stroke="hsl(0, 84%, 60%)" strokeDasharray="5 5" strokeWidth={1.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center justify-center gap-4 mt-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-primary rounded" />Combined Ratio</div>
                  <div className="flex items-center gap-1"><div className="w-3 h-0.5 bg-destructive rounded border-dashed" />Break-even (100%)</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Key Ratios Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Loss Ratio', value: '65.6%', target: '<70%', ok: true },
              { label: 'Expense Ratio', value: '28.4%', target: '<30%', ok: true },
              { label: 'Combined', value: '94.0%', target: '<100%', ok: true },
              { label: 'Investment Yield', value: '4.2%', target: '>3.5%', ok: true },
              { label: 'Solvency', value: '152%', target: '>150%', ok: true },
              { label: 'Premium Growth', value: '12.3%', target: '>10%', ok: true },
            ].map(r => (
              <Card key={r.label} className="card-enhanced">
                <CardContent className="p-3 text-center">
                  <p className="text-[10px] text-muted-foreground mb-1">{r.label}</p>
                  <p className={cn('text-xl font-bold', r.ok ? 'text-foreground' : 'text-destructive')}>{r.value}</p>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    {r.ok ? <CheckCircle className="w-3 h-3 text-success" /> : <AlertTriangle className="w-3 h-3 text-warning" />}
                    <span className="text-[10px] text-muted-foreground">Target: {r.target}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Actuarial Tab */}
        <TabsContent value="actuarial" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Shield className="w-4 h-4 text-primary" />Actuarial Metrics</CardTitle>
                <CardDescription className="text-xs">Key actuarial indicators and targets</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {actuarialMetrics.map(m => (
                    <div key={m.metric} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                      <div>
                        <p className="text-sm font-medium">{m.metric}</p>
                        <p className="text-xs text-muted-foreground">Target: {m.target}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{m.current}</span>
                        {m.status === 'good' ? (
                          <Badge className="bg-success/10 text-success border-success/20 text-[10px]"><CheckCircle className="w-3 h-3 mr-0.5" />On Track</Badge>
                        ) : (
                          <Badge className="bg-warning/10 text-warning border-warning/20 text-[10px]"><AlertTriangle className="w-3 h-3 mr-0.5" />Watch</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Reserve Adequacy Radar */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Target className="w-4 h-4 text-primary" />Reserve Adequacy Analysis</CardTitle>
                <CardDescription className="text-xs">Current vs required reserve levels</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={reserveAdequacyRadar}>
                      <PolarGrid className="stroke-border" />
                      <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                      <PolarRadiusAxis angle={30} domain={[0, 120]} tick={{ fontSize: 9 }} />
                      <Radar name="Current" dataKey="current" stroke="hsl(213, 68%, 29%)" fill="hsl(213, 68%, 29%)" fillOpacity={0.4} strokeWidth={2} />
                      <Radar name="Required" dataKey="required" stroke="hsl(0, 84%, 60%)" fill="hsl(0, 84%, 60%)" fillOpacity={0.1} strokeWidth={1.5} strokeDasharray="5 5" />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center justify-center gap-4 mt-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-primary/40 border border-primary" />Current</div>
                  <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-destructive/10 border border-destructive border-dashed" />Required</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Development Triangle */}
          <Card className="card-enhanced">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Reserve Development Triangle</CardTitle>
              <CardDescription className="text-xs">Loss development factors by accident year</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Year</TableHead>
                      <TableHead className="text-xs text-right">12m</TableHead>
                      <TableHead className="text-xs text-right">24m</TableHead>
                      <TableHead className="text-xs text-right">36m</TableHead>
                      <TableHead className="text-xs text-right">Ultimate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { year: '2021', m12: '1.45', m24: '1.12', m36: '1.03', ult: '1.01' },
                      { year: '2022', m12: '1.48', m24: '1.15', m36: '1.05', ult: '—' },
                      { year: '2023', m12: '1.42', m24: '1.10', m36: '—', ult: '—' },
                      { year: '2024', m12: '1.50', m24: '—', m36: '—', ult: '—' },
                    ].map(row => (
                      <TableRow key={row.year}>
                        <TableCell className="font-medium text-xs">{row.year}</TableCell>
                        <TableCell className="text-right text-xs">{row.m12}</TableCell>
                        <TableCell className="text-right text-xs">{row.m24}</TableCell>
                        <TableCell className="text-right text-xs">{row.m36}</TableCell>
                        <TableCell className="text-right text-xs font-bold">{row.ult}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Separator className="my-4" />

              <h4 className="font-medium text-sm mb-2">Quick Actions</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Triangle Analysis', description: 'Loss development triangle analysis started.' })}>
                  <Calculator className="w-3.5 h-3.5 mr-1" />Run Triangle
                </Button>
                <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'IBNR Report', description: 'IBNR estimation report generated.' })}>
                  <FileText className="w-3.5 h-3.5 mr-1" />IBNR Report
                </Button>
                <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Stress Test', description: 'Reserve stress testing initiated.' })}>
                  <AlertTriangle className="w-3.5 h-3.5 mr-1" />Stress Test
                </Button>
                <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Peer Review', description: 'Actuarial peer review requested.' })}>
                  <Shield className="w-3.5 h-3.5 mr-1" />Peer Review
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Account Detail Dialog */}
      <Dialog open={!!selectedAccount} onOpenChange={open => { if (!open) setSelectedAccount(null); }}>
        <DialogContent className="max-w-md">
          {selectedAccount && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  {selectedAccount.account}
                  <Badge className={cn('text-xs',
                    selectedAccount.status === 'adequate' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20'
                  )}>{selectedAccount.status}</Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-[10px] text-muted-foreground">Current Balance</p>
                    <p className="text-lg font-bold">{formatCurrency(selectedAccount.currentBalance, true)}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-[10px] text-muted-foreground">Previous Period</p>
                    <p className="text-lg font-bold text-muted-foreground">{formatCurrency(selectedAccount.previousBalance, true)}</p>
                  </div>
                </div>
                <div className="p-3 rounded-lg border">
                  <p className="text-xs text-muted-foreground mb-1">Change</p>
                  <div className="flex items-center gap-2">
                    {selectedAccount.change > 0 ? <TrendingUp className="w-5 h-5 text-success" /> : <TrendingDown className="w-5 h-5 text-destructive" />}
                    <span className={cn('text-xl font-bold', selectedAccount.change > 0 ? 'text-success' : 'text-destructive')}>
                      {selectedAccount.change > 0 ? '+' : ''}{selectedAccount.change}%
                    </span>
                    <span className="text-sm text-muted-foreground">
                      ({formatCurrency(Math.abs(selectedAccount.currentBalance - selectedAccount.previousBalance), true)})
                    </span>
                  </div>
                </div>
                {/* Cross-module Navigation */}
                <div className="p-3 rounded-lg border bg-muted/10">
                  <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedAccount(null); navigate('/financials/ledger'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />General Ledger
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedAccount(null); navigate('/financials/regulatory'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />Regulatory Reports
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedAccount(null); navigate('/analytics/executive'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />Executive Dashboard
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" onClick={() => { toast({ title: 'Recalculated', description: `${selectedAccount.account} reserve recalculated.` }); setSelectedAccount(null); }}>
                    <Calculator className="w-3.5 h-3.5 mr-1" />Recalculate
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="sm" variant="outline"><Download className="w-3.5 h-3.5 mr-1" />Export</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => exportToCSV([selectedAccount] as any[], accountingColumns, `account-${selectedAccount.account}`)}>
                        <FileText className="w-3.5 h-3.5 mr-2" />CSV
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => exportToExcel([selectedAccount] as any[], accountingColumns, `account-${selectedAccount.account}`)}>
                        <Sheet className="w-3.5 h-3.5 mr-2" />Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => exportToPDF([selectedAccount] as any[], accountingColumns, `Account — ${selectedAccount.account}`, `account-${selectedAccount.account}`)}>
                        <FileText className="w-3.5 h-3.5 mr-2" />PDF
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Chart Drill-down Dialog */}
      <Dialog open={!!chartDrilldown} onOpenChange={open => { if (!open) setChartDrilldown(null); }}>
        <DialogContent className="max-w-2xl">
          {chartDrilldown && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  <Eye className="w-5 h-5 text-primary" />
                  {chartDrilldown.type === 'collection' && `Collection Details — ${chartDrilldown.label}`}
                  {chartDrilldown.type === 'aging' && `${chartDrilldown.label} Premiums`}
                  {chartDrilldown.type === 'agent' && `Agent: ${chartDrilldown.label}`}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-3">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {chartDrilldown.type === 'collection' && (
                    <>
                      <div className="p-3 rounded-lg bg-primary/10">
                        <p className="text-[10px] text-muted-foreground">New Business</p>
                        <p className="text-lg font-bold">{formatCurrency((chartDrilldown.data as any).newBusiness, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-success/10">
                        <p className="text-[10px] text-muted-foreground">Renewals</p>
                        <p className="text-lg font-bold text-success">{formatCurrency((chartDrilldown.data as any).renewal, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-warning/10">
                        <p className="text-[10px] text-muted-foreground">Endorsements</p>
                        <p className="text-lg font-bold text-warning">{formatCurrency((chartDrilldown.data as any).endorsement, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Collection Rate</p>
                        <p className="text-lg font-bold text-primary">{(chartDrilldown.data as any).rate}%</p>
                      </div>
                    </>
                  )}
                  {chartDrilldown.type === 'aging' && (
                    <>
                      <div className="p-3 rounded-lg" style={{ backgroundColor: `${(chartDrilldown.data as any).color}20` }}>
                        <p className="text-[10px] text-muted-foreground">Amount</p>
                        <p className="text-xl font-bold">{formatCurrency((chartDrilldown.data as any).amount, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Share</p>
                        <p className="text-xl font-bold">{(chartDrilldown.data as any).pct}%</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Est. Policies</p>
                        <p className="text-xl font-bold">{Math.round((chartDrilldown.data as any).amount / 25000)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Risk Level</p>
                        <p className={cn('text-xl font-bold', (chartDrilldown.data as any).bucket === 'Current' ? 'text-success' : (chartDrilldown.data as any).bucket.includes('90') ? 'text-destructive' : 'text-warning')}>
                          {(chartDrilldown.data as any).bucket === 'Current' ? 'Low' : (chartDrilldown.data as any).bucket.includes('90') ? 'High' : 'Medium'}
                        </p>
                      </div>
                    </>
                  )}
                  {chartDrilldown.type === 'agent' && (
                    <>
                      <div className="p-3 rounded-lg bg-success/10">
                        <p className="text-[10px] text-muted-foreground">Collected</p>
                        <p className="text-lg font-bold text-success">{formatCurrency((chartDrilldown.data as any).collected, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Target</p>
                        <p className="text-lg font-bold">{formatCurrency((chartDrilldown.data as any).target, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-primary/10">
                        <p className="text-[10px] text-muted-foreground">Achievement</p>
                        <p className="text-lg font-bold text-primary">{(chartDrilldown.data as any).pct}%</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Policies</p>
                        <p className="text-lg font-bold">{(chartDrilldown.data as any).policies}</p>
                      </div>
                    </>
                  )}
                </div>

                {/* Related Transactions for Agent */}
                {chartDrilldown.type === 'agent' && (
                  <div className="border rounded-lg">
                    <div className="p-3 border-b bg-muted/30">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary" />
                        Recent Collections
                      </h4>
                    </div>
                    <div className="max-h-[200px] overflow-y-auto">
                      {agentTransactions.map(txn => (
                        <div key={txn.id} className="flex items-center justify-between p-3 border-b last:border-0 hover:bg-muted/20 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className={cn('p-1.5 rounded-lg', txn.status === 'paid' ? 'bg-success/10' : txn.status === 'pending' ? 'bg-warning/10' : 'bg-destructive/10')}>
                              {txn.status === 'paid' ? <CheckCircle className="w-4 h-4 text-success" /> : txn.status === 'pending' ? <Clock className="w-4 h-4 text-warning" /> : <AlertTriangle className="w-4 h-4 text-destructive" />}
                            </div>
                            <div>
                              <p className="text-sm font-medium">{txn.policyNumber}</p>
                              <p className="text-xs text-muted-foreground">{txn.customer}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">{formatCurrency(txn.premium)}</p>
                            <p className="text-xs text-muted-foreground">{new Date(txn.date).toLocaleDateString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommended Actions for Aging */}
                {chartDrilldown.type === 'aging' && (chartDrilldown.data as any).bucket !== 'Current' && (
                  <div className="p-3 rounded-lg border border-warning/30 bg-warning/5">
                    <h4 className="text-sm font-semibold text-warning flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4" />
                      Recommended Actions
                    </h4>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      <li>• Send automated payment reminders to affected policyholders</li>
                      <li>• Review policies for potential grace period extensions</li>
                      <li>• Escalate high-value policies to relationship managers</li>
                      {(chartDrilldown.data as any).bucket.includes('90') && <li className="text-destructive">• Initiate lapse prevention workflow</li>}
                    </ul>
                  </div>
                )}

                {/* Cross-module Navigation */}
                <div className="p-3 rounded-lg border bg-muted/10">
                  <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
                  <div className="flex gap-2 flex-wrap">
                    {chartDrilldown.type === 'agent' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/crm/agents'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />Agent Portal
                      </Button>
                    )}
                    {chartDrilldown.type === 'collection' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/policy-admin/premium'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />Premium Management
                      </Button>
                    )}
                    {chartDrilldown.type === 'aging' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/policy-admin/renewal-tracker'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />Renewal Tracker
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/financials/ledger'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />General Ledger
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/crm/commissions'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />Commission Tracker
                    </Button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-wrap">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="sm"><Download className="w-3.5 h-3.5 mr-1" />Export Data</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Export Format</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {chartDrilldown.type === 'agent' && (
                        <>
                          <DropdownMenuItem onClick={() => exportToCSV(collectionByAgent as any[], agentCollectionColumns, `agent-${chartDrilldown.label}`)}>
                            <FileText className="w-3.5 h-3.5 mr-2" />CSV
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => exportToExcel(collectionByAgent as any[], agentCollectionColumns, `agent-${chartDrilldown.label}`)}>
                            <Sheet className="w-3.5 h-3.5 mr-2" />Excel
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => exportToPDF(collectionByAgent as any[], agentCollectionColumns, `Agent Performance — ${chartDrilldown.label}`, `agent-${chartDrilldown.label}`)}>
                            <FileText className="w-3.5 h-3.5 mr-2" />PDF
                          </DropdownMenuItem>
                        </>
                      )}
                      {chartDrilldown.type !== 'agent' && (
                        <>
                          <DropdownMenuItem onClick={() => exportToCSV(mockAccounts as any[], accountingColumns, `accounting-${chartDrilldown.label}`)}>
                            <FileText className="w-3.5 h-3.5 mr-2" />CSV
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => exportToExcel(mockAccounts as any[], accountingColumns, `accounting-${chartDrilldown.label}`)}>
                            <Sheet className="w-3.5 h-3.5 mr-2" />Excel
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => exportToPDF(mockAccounts as any[], accountingColumns, `Accounting — ${chartDrilldown.label}`, `accounting-${chartDrilldown.label}`)}>
                            <FileText className="w-3.5 h-3.5 mr-2" />PDF
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {chartDrilldown.type === 'aging' && (chartDrilldown.data as any).bucket !== 'Current' && (
                    <Button size="sm" variant="outline" onClick={() => toast({ title: 'Reminders Sent', description: 'Payment reminders have been sent.' })}>
                      <RefreshCw className="w-3.5 h-3.5 mr-1" />Send Reminders
                    </Button>
                  )}
                  {chartDrilldown.type === 'agent' && (
                    <Button size="sm" variant="outline" onClick={() => toast({ title: 'Performance Review', description: `Scheduling review for ${chartDrilldown.label}` })}>
                      <Users className="w-3.5 h-3.5 mr-1" />Schedule Review
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
