import React, { useState, useEffect } from 'react';
import { 
  DollarSign, FileText, Shield, Users, TrendingUp, AlertTriangle,
  CheckCircle, Clock, ArrowUpRight, ArrowDownRight, Activity, Target,
  Calendar, BarChart3, PieChart, Zap, Plus, UserPlus, FileCheck,
  Wallet, PhoneCall, ArrowRight, Sparkles, Eye, RefreshCw, Flame,
  Globe, Layers
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MetricCard } from './MetricCard';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useUser } from '@/contexts/UserContext';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, PieChart as RePieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

const revenueData = [
  { month: 'Jan', premium: 1800000, claims: 620000, profit: 1180000 },
  { month: 'Feb', premium: 1950000, claims: 580000, profit: 1370000 },
  { month: 'Mar', premium: 2100000, claims: 710000, profit: 1390000 },
  { month: 'Apr', premium: 2050000, claims: 650000, profit: 1400000 },
  { month: 'May', premium: 2200000, claims: 690000, profit: 1510000 },
  { month: 'Jun', premium: 2300000, claims: 720000, profit: 1580000 },
  { month: 'Jul', premium: 2450000, claims: 680000, profit: 1770000 },
];

const sparklineData = {
  policies: [8, 12, 9, 15, 18, 22, 20, 24, 19, 28, 25, 30],
  revenue: [1.5, 1.6, 1.8, 1.7, 1.9, 2.0, 2.1, 2.0, 2.2, 2.3, 2.1, 2.3],
  claims: [45, 52, 38, 41, 55, 48, 42, 39, 50, 44, 47, 40],
  customers: [5, 7, 4, 8, 6, 9, 11, 7, 10, 8, 12, 9],
};

const policyDistribution = [
  { name: 'Term Life', value: 4850, color: 'hsl(213, 68%, 29%)' },
  { name: 'Whole Life', value: 3200, color: 'hsl(34, 100%, 55%)' },
  { name: 'Universal', value: 2100, color: 'hsl(142, 71%, 45%)' },
  { name: 'Endowment', value: 1500, color: 'hsl(0, 84%, 60%)' },
  { name: 'Other', value: 1197, color: 'hsl(218, 41%, 70%)' },
];

const claimsPipeline = [
  { stage: 'Filed', count: 89, color: 'bg-primary/20 text-primary' },
  { stage: 'Under Review', count: 67, color: 'bg-warning/20 text-warning' },
  { stage: 'Investigation', count: 34, color: 'bg-secondary/20 text-secondary' },
  { stage: 'Approved', count: 45, color: 'bg-success/20 text-success' },
  { stage: 'Settled', count: 12, color: 'bg-muted text-muted-foreground' },
];

const upcomingTasks = [
  { id: 1, title: 'Policy Renewal - Maria Garcia', due: 'Today', priority: 'urgent', type: 'renewal' },
  { id: 2, title: 'Claim Review - CLM-2024-089', due: 'Tomorrow', priority: 'high', type: 'claim' },
  { id: 3, title: 'Underwriting Assessment - App #4521', due: 'Jul 18', priority: 'medium', type: 'underwriting' },
  { id: 4, title: 'Customer Follow-up - Robert Wilson', due: 'Jul 19', priority: 'low', type: 'follow-up' },
  { id: 5, title: 'Premium Collection - Batch 47', due: 'Jul 20', priority: 'medium', type: 'payment' },
];

const topAgents = [
  { name: 'Sarah Johnson', policies: 187, premiumVal: 412000, avatar: 'SJ', growth: 12, streak: 5 },
  { name: 'Mike Chen', policies: 156, premiumVal: 378000, avatar: 'MC', growth: 8, streak: 3 },
  { name: 'Lisa Rodriguez', policies: 143, premiumVal: 345000, avatar: 'LR', growth: 15, streak: 7 },
  { name: 'David Park', policies: 128, premiumVal: 298000, avatar: 'DP', growth: -3, streak: 0 },
];

const monthlyTargets = [
  { label: 'New Policies', current: 342, target: 400, icon: FileText },
  { label: 'Premium Collection', current: 2.3, target: 2.8, unit: '$M', icon: Wallet },
  { label: 'Claims Resolved', current: 156, target: 200, icon: CheckCircle },
  { label: 'New Customers', current: 89, target: 120, icon: UserPlus },
];

const weeklyTrend = [
  { day: 'Mon', policies: 12, claims: 5, customers: 3 },
  { day: 'Tue', policies: 18, claims: 8, customers: 7 },
  { day: 'Wed', policies: 15, claims: 4, customers: 5 },
  { day: 'Thu', policies: 22, claims: 6, customers: 9 },
  { day: 'Fri', policies: 28, claims: 10, customers: 11 },
  { day: 'Sat', policies: 8, claims: 2, customers: 4 },
  { day: 'Sun', policies: 5, claims: 1, customers: 2 },
];

const liveCounters = [
  { label: 'Active Sessions', value: 847, icon: Globe, color: 'text-success' },
  { label: 'Pending Approvals', value: 23, icon: Clock, color: 'text-warning' },
  { label: 'Transactions Today', value: 1456, icon: Layers, color: 'text-primary' },
];

/** Mini sparkline component */
const Sparkline: React.FC<{ data: number[]; color: string; height?: number }> = ({ data, color, height = 32 }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 80;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${height - ((v - min) / range) * (height - 4)}`).join(' ');
  return (
    <svg width={w} height={height} className="opacity-60 group-hover:opacity-100 transition-opacity">
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const DashboardOverview: React.FC = () => {
  const [chartPeriod, setChartPeriod] = useState('7d');
  const [liveTime, setLiveTime] = useState(new Date());
  const navigate = useNavigate();
  const { user } = useUser();
  const { formatCurrency, currency } = useCurrency();

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setLiveTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const metrics = [
    { title: 'Total Policies Active', value: '12,847', subtitle: 'Across all product lines', icon: FileText, trend: { value: 3.2, isPositive: true }, variant: 'default' as const, spark: sparklineData.policies, sparkColor: 'hsl(213, 68%, 29%)' },
    { title: 'Monthly Premium Income', value: formatCurrency(2300000, true), subtitle: 'Current month collection', icon: DollarSign, trend: { value: 8.1, isPositive: true }, variant: 'success' as const, spark: sparklineData.revenue, sparkColor: 'hsl(142, 71%, 45%)' },
    { title: 'Pending Claims', value: '247', subtitle: 'Requiring attention', icon: Shield, trend: { value: -12.5, isPositive: true }, variant: 'warning' as const, spark: sparklineData.claims, sparkColor: 'hsl(34, 100%, 55%)' },
    { title: 'Active Customers', value: '8,924', subtitle: 'Registered customers', icon: Users, trend: { value: 5.7, isPositive: true }, variant: 'default' as const, spark: sparklineData.customers, sparkColor: 'hsl(213, 68%, 50%)' },
  ];

  const quickActions = [
    { label: 'New Policy', icon: Plus, color: 'bg-primary text-primary-foreground', path: '/policy-admin/new-policy' },
    { label: 'File Claim', icon: FileCheck, color: 'bg-warning text-warning-foreground', path: '/claims/processing' },
    { label: 'Add Customer', icon: UserPlus, color: 'bg-success text-success-foreground', path: '/crm/customers' },
    { label: 'Call Center', icon: PhoneCall, color: 'bg-secondary text-secondary-foreground', path: '/crm/communications' },
  ];

  const recentActivities = [
    { id: 1, type: 'policy', title: 'New Policy Issued', description: `Term Life - John Smith - ${formatCurrency(500000, true)}`, time: '2 hours ago', status: 'success' },
    { id: 2, type: 'claim', title: 'Claim Investigation', description: 'Auto Accident - Policy #TL-2024-0156', time: '4 hours ago', status: 'warning' },
    { id: 3, type: 'payment', title: 'Premium Payment Received', description: `Monthly premium - ${formatCurrency(2847)}`, time: '6 hours ago', status: 'success' },
    { id: 4, type: 'underwriting', title: 'Medical Review Required', description: 'Whole Life Application - Sarah Johnson', time: '8 hours ago', status: 'pending' },
    { id: 5, type: 'renewal', title: 'Policy Renewed', description: 'UL-2023-0234 - Robert Wilson', time: '10 hours ago', status: 'success' },
    { id: 6, type: 'customer', title: 'New Customer Registered', description: 'Emily Rodriguez - Premium Segment', time: '12 hours ago', status: 'success' },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-warning" />;
      case 'pending': return <Clock className="w-4 h-4 text-muted-foreground" />;
      default: return <CheckCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      success: 'bg-success/10 text-success border-success/20',
      warning: 'bg-warning/10 text-warning border-warning/20',
      pending: 'bg-muted text-muted-foreground border-border',
    };
    return variants[status] || variants.pending;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'high': return 'bg-warning/10 text-warning border-warning/20';
      case 'medium': return 'bg-primary/10 text-primary border-primary/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-4 sm:p-6 md:p-8">
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold flex items-center gap-2">
                {getGreeting()}, {user.name.split(' ')[0]}
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-secondary animate-pulse" />
              </h1>
              <p className="text-primary-foreground/80 text-sm sm:text-base mt-1">
                Here's what's happening with your insurance operations today.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Live counters */}
              {liveCounters.map((c) => (
                <Tooltip key={c.label}>
                  <TooltipTrigger asChild>
                    <Badge variant="outline" className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground text-xs cursor-default">
                      <c.icon className="w-3 h-3 mr-1" />
                      {c.value.toLocaleString()}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>{c.label}</TooltipContent>
                </Tooltip>
              ))}
              <Badge variant="outline" className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground animate-pulse">
                <Activity className="w-3 h-3 mr-1" />
                Live
              </Badge>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mt-4 sm:mt-6">
            {quickActions.map((action) => (
              <Button
                key={action.label}
                variant="secondary"
                className="bg-primary-foreground/15 hover:bg-primary-foreground/25 text-primary-foreground border-0 h-auto py-3 flex flex-col items-center gap-1.5 backdrop-blur-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                onClick={() => navigate(action.path)}
              >
                <action.icon className="w-5 h-5" />
                <span className="text-xs font-medium">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-foreground/5 rounded-full -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-1/4 w-32 h-32 bg-primary-foreground/5 rounded-full translate-y-1/2" />
      </div>

      {/* Key Metrics with Sparklines */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
        {metrics.map((metric, index) => (
          <Card key={index} className={cn('card-enhanced group cursor-pointer hover:shadow-floating transition-all duration-300', metric.variant === 'success' ? 'border-success/20' : metric.variant === 'warning' ? 'border-warning/20' : 'border-border')} onClick={() => {
            if (index === 0) navigate('/policy-admin/lifecycle');
            if (index === 1) navigate('/financials/ledger');
            if (index === 2) navigate('/claims/processing');
            if (index === 3) navigate('/crm/customers');
          }}>
            <CardContent className="p-3 sm:p-4 md:p-5">
              <div className="flex items-start justify-between mb-1">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground truncate">{metric.title}</p>
                <metric.icon className={cn('w-4 h-4 flex-shrink-0', metric.variant === 'success' ? 'text-success' : metric.variant === 'warning' ? 'text-warning' : 'text-primary')} />
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-lg sm:text-xl md:text-2xl font-bold text-foreground">{metric.value}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    {metric.trend.isPositive ? <ArrowUpRight className="w-3 h-3 text-success" /> : <ArrowDownRight className="w-3 h-3 text-destructive" />}
                    <span className={cn('text-[10px] sm:text-xs font-semibold', metric.trend.isPositive ? 'text-success' : 'text-destructive')}>
                      {metric.trend.isPositive ? '+' : ''}{metric.trend.value}%
                    </span>
                  </div>
                </div>
                <Sparkline data={metric.spark} color={metric.sparkColor} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monthly Targets */}
      <Card className="card-enhanced">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-secondary/10 rounded-lg">
              <Target className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <span className="text-base sm:text-lg">Monthly Targets</span>
              <p className="text-xs text-muted-foreground font-normal mt-0.5">Track your progress this month</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {monthlyTargets.map((t, i) => {
              const pct = Math.round(((t.unit ? t.current : t.current) / t.target) * 100);
              return (
                <div key={i} className="p-3 rounded-lg bg-muted/30 border space-y-2 hover:bg-muted/50 transition-colors group">
                  <div className="flex items-center gap-2">
                    <t.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="text-xs font-medium text-muted-foreground">{t.label}</span>
                  </div>
                  <div className="text-lg sm:text-xl font-bold">
                    {t.unit ? formatCurrency(t.current * 1000000, true) : t.current}
                    <span className="text-xs font-normal text-muted-foreground ml-1">/ {t.unit ? formatCurrency(t.target * 1000000, true) : t.target}</span>
                  </div>
                  <Progress value={Math.min(pct, 100)} className="h-1.5" />
                  <div className="flex items-center justify-between">
                    <span className={cn('text-xs font-semibold', pct >= 80 ? 'text-success' : pct >= 50 ? 'text-warning' : 'text-destructive')}>
                      {pct}%
                    </span>
                    {pct >= 80 ? <CheckCircle className="w-3.5 h-3.5 text-success" /> : <Clock className="w-3.5 h-3.5 text-muted-foreground" />}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Revenue Chart + Policy Distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
        <Card className="xl:col-span-2 card-enhanced">
          <CardHeader className="pb-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <span className="text-base sm:text-lg">Revenue vs Claims</span>
                  <p className="text-xs text-muted-foreground font-normal mt-0.5">Premium income & claim payouts</p>
                </div>
              </CardTitle>
              <div className="flex gap-1">
                {['7d', '30d', '90d', '1y'].map(period => (
                  <Button key={period} variant={chartPeriod === period ? 'default' : 'ghost'} size="sm" className="text-xs h-7 px-2" onClick={() => setChartPeriod(period)}>
                    {period}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="premiumGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(213, 68%, 29%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(213, 68%, 29%)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="claimsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(213, 20%, 45%)', fontSize: 11 }} />
                  <YAxis className="text-xs" tick={{ fill: 'hsl(213, 20%, 45%)', fontSize: 11 }} tickFormatter={(v) => formatCurrency(v, true)} />
                  <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [formatCurrency(value, true)]} />
                  <Area type="monotone" dataKey="premium" stroke="hsl(213, 68%, 29%)" fill="url(#premiumGrad)" strokeWidth={2} name="Premium" />
                  <Area type="monotone" dataKey="claims" stroke="hsl(0, 84%, 60%)" fill="url(#claimsGrad)" strokeWidth={2} name="Claims" />
                  <Area type="monotone" dataKey="profit" stroke="hsl(142, 71%, 45%)" fill="url(#profitGrad)" strokeWidth={2} name="Profit" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5"><div className="w-3 h-1 rounded-full bg-primary" />Premium</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-1 rounded-full bg-destructive" />Claims</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-1 rounded-full bg-success" />Profit</div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-enhanced">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-secondary/10 rounded-lg"><PieChart className="w-5 h-5 text-secondary" /></div>
              <div>
                <span className="text-base sm:text-lg">Policy Mix</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">By product type</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[160px] sm:h-[180px] md:h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie data={policyDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {policyDistribution.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} className="hover:opacity-80 transition-opacity cursor-pointer" />))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                </RePieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {policyDistribution.map((item) => (
                <div key={item.name} className="flex items-center gap-2 text-xs group cursor-pointer hover:bg-muted/30 rounded-md p-1 transition-colors">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 group-hover:scale-125 transition-transform" style={{ backgroundColor: item.color }} />
                  <span className="text-muted-foreground truncate">{item.name}</span>
                  <span className="font-semibold ml-auto">{item.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Trend + Claims Pipeline + Tasks */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
        {/* Weekly Trend Chart */}
        <Card className="card-enhanced">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-success/10 rounded-lg"><Zap className="w-5 h-5 text-success" /></div>
              <div>
                <span className="text-base sm:text-lg">This Week</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">Daily activity breakdown</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[180px] sm:h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyTrend} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(213, 20%, 45%)' }} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(213, 20%, 45%)' }} />
                  <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '11px' }} />
                  <Bar dataKey="policies" fill="hsl(213, 68%, 29%)" radius={[4, 4, 0, 0]} name="Policies" />
                  <Bar dataKey="claims" fill="hsl(34, 100%, 55%)" radius={[4, 4, 0, 0]} name="Claims" />
                  <Bar dataKey="customers" fill="hsl(142, 71%, 45%)" radius={[4, 4, 0, 0]} name="Customers" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded bg-primary" />Policies</div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded bg-secondary" />Claims</div>
              <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded bg-success" />Customers</div>
            </div>
          </CardContent>
        </Card>

        {/* Claims Pipeline */}
        <Card className="card-enhanced">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-warning/10 rounded-lg"><Shield className="w-5 h-5 text-warning" /></div>
              <div>
                <span className="text-base sm:text-lg">Claims Pipeline</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">Current status breakdown</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {claimsPipeline.map((stage, index) => (
              <div key={stage.stage} className="flex items-center gap-3 group animate-fade-in cursor-pointer hover:bg-muted/30 rounded-lg p-1 -mx-1 transition-colors" style={{ animationDelay: `${index * 80}ms` }} onClick={() => navigate('/claims/processing')}>
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-transform group-hover:scale-110', stage.color)}>
                  {stage.count}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{stage.stage}</span>
                    <span className="text-xs text-muted-foreground">{Math.round((stage.count / 247) * 100)}%</span>
                  </div>
                  <Progress value={(stage.count / 247) * 100} className="h-1.5" />
                </div>
              </div>
            ))}
            <div className="pt-2 border-t flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Claims</span>
              <span className="font-bold">247</span>
            </div>
            <Button variant="ghost" size="sm" className="w-full text-xs text-primary" onClick={() => navigate('/claims/processing')}>
              View All Claims <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardContent>
        </Card>

        {/* Upcoming Tasks */}
        <Card className="card-enhanced">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg"><Calendar className="w-5 h-5 text-primary" /></div>
              <div>
                <span className="text-base sm:text-lg">Upcoming Tasks</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">Action items for your team</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingTasks.map((task, index) => (
              <div key={task.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-all cursor-pointer group animate-fade-in" style={{ animationDelay: `${index * 60}ms` }}>
                <div className={cn('w-1.5 h-8 rounded-full flex-shrink-0 transition-all',
                  task.priority === 'urgent' ? 'bg-destructive' : task.priority === 'high' ? 'bg-warning' : task.priority === 'medium' ? 'bg-primary' : 'bg-muted-foreground/30'
                )} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{task.title}</p>
                  <p className="text-xs text-muted-foreground">Due: {task.due}</p>
                </div>
                <Badge variant="outline" className={cn('text-[10px] flex-shrink-0', getPriorityColor(task.priority))}>
                  {task.priority}
                </Badge>
              </div>
            ))}
            <Button variant="ghost" size="sm" className="w-full mt-2 text-xs text-primary" onClick={() => navigate('/crm/tasks')}>
              View All Tasks <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* System Health Monitor */}
      <Card className="card-enhanced">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-success/10 rounded-lg"><Activity className="w-5 h-5 text-success" /></div>
            <div>
              <span className="text-base sm:text-lg">System Health</span>
              <p className="text-xs text-muted-foreground font-normal mt-0.5">Real-time infrastructure monitoring</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'API Response', value: '45ms', status: 'healthy', icon: Zap },
              { label: 'Database', value: '99.9%', status: 'healthy', icon: Layers },
              { label: 'Queue Depth', value: '12', status: 'warning', icon: Clock },
              { label: 'Error Rate', value: '0.02%', status: 'healthy', icon: AlertTriangle },
            ].map((item, i) => (
              <div key={i} className="p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors group">
                <div className="flex items-center gap-2 mb-2">
                  <item.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">{item.value}</span>
                  <div className={cn('w-2.5 h-2.5 rounded-full animate-pulse', item.status === 'healthy' ? 'bg-success' : 'bg-warning')} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Agents + Performance + Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
        {/* Top Agents */}
        <Card className="card-enhanced">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-success/10 rounded-lg"><Target className="w-5 h-5 text-success" /></div>
              <div>
                <span className="text-base sm:text-lg">Top Agents</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">This month's leaders</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topAgents.map((agent, index) => (
              <div key={agent.name} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors animate-fade-in cursor-pointer" style={{ animationDelay: `${index * 80}ms` }} onClick={() => navigate('/analytics/agent-performance')}>
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{agent.avatar}</div>
                  <div className={cn('absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold', index === 0 ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground')}>
                    {index + 1}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium truncate">{agent.name}</p>
                    {agent.streak > 0 && (
                      <Tooltip>
                        <TooltipTrigger>
                          <span className="flex items-center text-[10px] text-secondary font-bold">
                            <Flame className="w-3 h-3" />{agent.streak}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>{agent.streak}-day streak</TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{agent.policies} policies</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-success">{formatCurrency(agent.premiumVal, true)}</span>
                  <div className={cn('text-[10px] font-medium', agent.growth >= 0 ? 'text-success' : 'text-destructive')}>
                    {agent.growth >= 0 ? '+' : ''}{agent.growth}%
                  </div>
                </div>
              </div>
            ))}
            <Button variant="ghost" size="sm" className="w-full text-xs text-primary" onClick={() => navigate('/crm/agents')}>
              View All Agents <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </CardContent>
        </Card>

        {/* Performance Indicators */}
        <Card className="xl:col-span-1 card-enhanced">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg"><TrendingUp className="w-5 h-5 text-primary" /></div>
              <div>
                <span className="text-base sm:text-lg">Performance</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">Key operational metrics</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: 'Claims Efficiency', value: 87, target: 85, icon: CheckCircle },
              { label: 'Renewal Rate', value: 92, target: 90, icon: RefreshCw },
              { label: 'Customer Satisfaction', value: 94, target: 88, icon: Users },
              { label: 'UW Turnaround', value: 76, target: 80, icon: Clock },
              { label: 'FCR', value: 88, target: 85, icon: Eye },
            ].map((metric, index) => (
              <div key={index} className="space-y-1.5 group hover:bg-muted/20 rounded-lg p-1.5 -mx-1.5 transition-colors">
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm font-medium flex items-center gap-1.5">
                    <metric.icon className="w-3.5 h-3.5 text-muted-foreground" />
                    {metric.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className={cn('font-bold text-xs', metric.value >= metric.target ? 'text-success' : 'text-warning')}>
                      {metric.value}%
                    </span>
                    {metric.value >= metric.target ? <ArrowUpRight className="w-3 h-3 text-success" /> : <ArrowDownRight className="w-3 h-3 text-warning" />}
                  </div>
                </div>
                <div className="relative">
                  <Progress value={metric.value} className="h-1.5" />
                  <div className="absolute top-0 w-0.5 h-1.5 bg-destructive/60" style={{ left: `${metric.target}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card className="card-enhanced">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-secondary/10 rounded-lg"><Clock className="w-5 h-5 text-secondary" /></div>
              <div>
                <span className="text-base sm:text-lg">Recent Activities</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">Latest system activities</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentActivities.map((activity, index) => (
              <div key={activity.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/30 transition-all cursor-pointer group animate-fade-in" style={{ animationDelay: `${index * 80}ms` }}>
                <div className="mt-0.5 p-1.5 rounded-lg bg-card border group-hover:scale-110 transition-transform">
                  {getStatusIcon(activity.status)}
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors truncate">{activity.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-muted-foreground">{activity.time}</p>
                    <Badge variant="outline" className={cn('text-[10px] py-0', getStatusBadge(activity.status))}>{activity.status}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Geo Distribution + Conversion Funnel */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
        <Card className="card-enhanced">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg"><Globe className="w-5 h-5 text-primary" /></div>
              <div>
                <span className="text-base sm:text-lg">Regional Performance</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">Policies by region</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { region: 'North America', policies: 4250, premiumVal: 8200000, growth: 12 },
                { region: 'Europe', policies: 3100, premiumVal: 5800000, growth: 8 },
                { region: 'Asia Pacific', policies: 2800, premiumVal: 4100000, growth: 22 },
                { region: 'Latin America', policies: 1500, premiumVal: 2300000, growth: 15 },
                { region: 'Middle East & Africa', policies: 1197, premiumVal: 1900000, growth: 5 },
              ].map((r, i) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium truncate">{r.region}</span>
                      <span className="text-xs text-muted-foreground">{r.policies.toLocaleString()} policies</span>
                    </div>
                    <Progress value={(r.policies / 4250) * 100} className="h-1.5" />
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-sm font-bold">{formatCurrency(r.premiumVal, true)}</span>
                    <div className="text-[10px] text-success font-medium">+{r.growth}%</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="card-enhanced">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 bg-warning/10 rounded-lg"><TrendingUp className="w-5 h-5 text-warning" /></div>
              <div>
                <span className="text-base sm:text-lg">Conversion Funnel</span>
                <p className="text-xs text-muted-foreground font-normal mt-0.5">Lead to policy journey</p>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { stage: 'Leads Generated', count: 2450, pct: 100 },
                { stage: 'Qualified', count: 1820, pct: 74 },
                { stage: 'Quote Requested', count: 1240, pct: 51 },
                { stage: 'Application Submitted', count: 680, pct: 28 },
                { stage: 'Policy Issued', count: 342, pct: 14 },
              ].map((step, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{step.stage}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">{step.count.toLocaleString()}</span>
                      <Badge variant="outline" className="text-[10px]">{step.pct}%</Badge>
                    </div>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-primary/60 transition-all duration-700"
                      style={{ width: `${step.pct}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Overall Conversion</span>
                <span className="font-bold text-success">14.0%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
