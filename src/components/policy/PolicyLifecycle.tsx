import React, { useState, useMemo } from 'react';
import { 
  FileText, Plus, Search, Filter, MoreHorizontal, Eye, Edit,
  AlertCircle, CheckCircle, Clock, RefreshCw, UserPlus, FileEdit,
  RotateCcw, Ban, DollarSign, Calendar, Bell, Calculator, Award,
  Shield, Download, ArrowUpRight, TrendingUp, ArrowRight, Trash2,
  Layers, Activity, AlertTriangle, Mail, Phone, Zap, ChevronRight,
  Settings, ArrowDown, ArrowUp, ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { exportToCSV, exportToPDF, policyColumns } from '@/lib/exportUtils';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox as CheckboxUI } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { NewPolicyIssuance } from './NewPolicyIssuance';
import { PolicyEndorsements } from './PolicyEndorsements';
import { PolicyRenewals } from './PolicyRenewals';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

interface Policy {
  id: string;
  policyNumber: string;
  customerName: string;
  customerEmail: string;
  productType: string;
  status: 'active' | 'pending' | 'lapsed' | 'cancelled' | 'matured';
  premiumAmount: number;
  coverageAmount: number;
  issueDate: string;
  nextDueDate: string;
  agent: string;
  riskScore: number;
  lifecycleStage: number; // 0-4 stages
  paymentMode: string;
  term: number;
}

const lifecycleStages = [
  { label: 'Application', icon: FileText },
  { label: 'Underwriting', icon: Shield },
  { label: 'Issuance', icon: CheckCircle },
  { label: 'In-Force', icon: Activity },
  { label: 'Renewal / Maturity', icon: RefreshCw },
];

const mockPolicies: Policy[] = [
  { id: '1', policyNumber: 'TL-2024-0001', customerName: 'John Smith', customerEmail: 'john@email.com', productType: 'Term Life', status: 'active', premiumAmount: 2847.50, coverageAmount: 500000, issueDate: '2024-01-15', nextDueDate: '2024-08-15', agent: 'Sarah Johnson', riskScore: 82, lifecycleStage: 3, paymentMode: 'Monthly', term: 20 },
  { id: '2', policyNumber: 'WL-2024-0045', customerName: 'Maria Garcia', customerEmail: 'maria@email.com', productType: 'Whole Life', status: 'pending', premiumAmount: 4250.00, coverageAmount: 750000, issueDate: '2024-07-10', nextDueDate: '2024-08-10', agent: 'Mike Chen', riskScore: 68, lifecycleStage: 1, paymentMode: 'Quarterly', term: 30 },
  { id: '3', policyNumber: 'UL-2023-0234', customerName: 'Robert Wilson', customerEmail: 'robert@email.com', productType: 'Universal Life', status: 'lapsed', premiumAmount: 3150.75, coverageAmount: 600000, issueDate: '2023-03-22', nextDueDate: '2024-07-22', agent: 'Lisa Rodriguez', riskScore: 45, lifecycleStage: 3, paymentMode: 'Annual', term: 25 },
  { id: '4', policyNumber: 'EN-2024-0112', customerName: 'Emily Davis', customerEmail: 'emily@email.com', productType: 'Endowment', status: 'active', premiumAmount: 5100.00, coverageAmount: 400000, issueDate: '2024-02-01', nextDueDate: '2024-08-01', agent: 'Sarah Johnson', riskScore: 91, lifecycleStage: 3, paymentMode: 'Monthly', term: 15 },
  { id: '5', policyNumber: 'TL-2024-0089', customerName: 'James Taylor', customerEmail: 'james@email.com', productType: 'Term Life', status: 'active', premiumAmount: 1890.25, coverageAmount: 300000, issueDate: '2024-04-15', nextDueDate: '2024-10-15', agent: 'David Park', riskScore: 76, lifecycleStage: 3, paymentMode: 'Monthly', term: 20 },
  { id: '6', policyNumber: 'WL-2024-0098', customerName: 'Priya Sharma', customerEmail: 'priya@email.com', productType: 'Whole Life', status: 'active', premiumAmount: 6800.00, coverageAmount: 1000000, issueDate: '2024-03-01', nextDueDate: '2024-09-01', agent: 'Mike Chen', riskScore: 88, lifecycleStage: 4, paymentMode: 'Quarterly', term: 30 },
  { id: '7', policyNumber: 'TL-2024-0145', customerName: 'Amit Patel', customerEmail: 'amit@email.com', productType: 'Term Life', status: 'matured', premiumAmount: 2200.00, coverageAmount: 250000, issueDate: '2014-05-10', nextDueDate: '-', agent: 'Lisa Rodriguez', riskScore: 95, lifecycleStage: 4, paymentMode: 'Annual', term: 10 },
];

const trendData = [
  { month: 'Jan', issued: 45, lapsed: 8, renewed: 32 },
  { month: 'Feb', issued: 52, lapsed: 6, renewed: 38 },
  { month: 'Mar', issued: 48, lapsed: 10, renewed: 28 },
  { month: 'Apr', issued: 61, lapsed: 5, renewed: 42 },
  { month: 'May', issued: 55, lapsed: 7, renewed: 35 },
  { month: 'Jun', issued: 67, lapsed: 4, renewed: 50 },
];

const productMix = [
  { name: 'Term Life', value: 38, color: 'hsl(213, 68%, 29%)' },
  { name: 'Whole Life', value: 25, color: 'hsl(34, 100%, 55%)' },
  { name: 'Universal', value: 16, color: 'hsl(142, 71%, 45%)' },
  { name: 'Endowment', value: 12, color: 'hsl(0, 84%, 60%)' },
  { name: 'Other', value: 9, color: 'hsl(218, 41%, 70%)' },
];

const riskDistribution = [
  { range: '90-100', count: 3420, label: 'Low Risk', color: 'bg-success' },
  { range: '70-89', count: 5230, label: 'Moderate', color: 'bg-primary' },
  { range: '50-69', count: 2890, label: 'Medium', color: 'bg-warning' },
  { range: '30-49', count: 980, label: 'High Risk', color: 'bg-destructive' },
  { range: '0-29', count: 327, label: 'Critical', color: 'bg-destructive' },
];

export const PolicyLifecycle: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [productFilter, setProductFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const navigate = useNavigate();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'pending': return <Clock className="w-4 h-4 text-warning" />;
      case 'lapsed': return <AlertCircle className="w-4 h-4 text-destructive" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
      case 'matured': return <CheckCircle className="w-4 h-4 text-primary" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      active: 'bg-success/10 text-success border-success/20',
      pending: 'bg-warning/10 text-warning border-warning/20',
      lapsed: 'bg-destructive/10 text-destructive border-destructive/20',
      cancelled: 'bg-muted text-muted-foreground border-border',
      matured: 'bg-primary/10 text-primary border-primary/20'
    };
    return variants[status] || variants.pending;
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    if (score >= 40) return 'text-secondary';
    return 'text-destructive';
  };

  const getRiskBadge = (score: number) => {
    if (score >= 80) return { label: 'Low Risk', color: 'bg-success/10 text-success border-success/20' };
    if (score >= 60) return { label: 'Moderate', color: 'bg-warning/10 text-warning border-warning/20' };
    if (score >= 40) return { label: 'High Risk', color: 'bg-secondary/10 text-secondary border-secondary/20' };
    return { label: 'Critical', color: 'bg-destructive/10 text-destructive border-destructive/20' };
  };

  const filteredPolicies = useMemo(() => mockPolicies.filter(policy => {
    const matchesSearch = policy.policyNumber.toLowerCase().includes(searchTerm.toLowerCase()) || policy.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || policy.status === statusFilter;
    const matchesProduct = productFilter === 'all' || policy.productType === productFilter;
    return matchesSearch && matchesStatus && matchesProduct;
  }), [searchTerm, statusFilter, productFilter]);

  const getDaysUntilDue = (dueDate: string) => {
    if (dueDate === '-') return { text: 'N/A', color: 'text-muted-foreground' };
    const diff = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000);
    if (diff < 0) return { text: `${Math.abs(diff)}d overdue`, color: 'text-destructive' };
    if (diff <= 7) return { text: `${diff}d`, color: 'text-warning' };
    return { text: `${diff}d`, color: 'text-muted-foreground' };
  };

  const totalPremium = mockPolicies.reduce((s, p) => s + p.premiumAmount, 0);
  const totalCoverage = mockPolicies.reduce((s, p) => s + p.coverageAmount, 0);
  const avgRisk = Math.round(mockPolicies.reduce((s, p) => s + p.riskScore, 0) / mockPolicies.length);

  const toggleSelect = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const toggleAll = () => setSelectedIds(prev => prev.length === filteredPolicies.length ? [] : filteredPolicies.map(p => p.id));

  const handleBatchAction = (action: string) => {
    const count = selectedIds.length;
    const actions: Record<string, { title: string; desc: string }> = {
      renew: { title: 'Batch Renewal Initiated', desc: `${count} policies queued for renewal processing.` },
      remind: { title: 'Reminders Sent', desc: `Premium reminders sent for ${count} policies.` },
      export: { title: 'Exported', desc: `${count} policies exported to CSV.` },
      suspend: { title: 'Policies Suspended', desc: `${count} policies marked for review.` },
      assign: { title: 'Agent Reassigned', desc: `${count} policies reassigned to new agent.` },
    };
    toast(actions[action] || { title: 'Action Completed', description: 'Batch operation completed.' });
    if (action === 'export') {
      const selected = mockPolicies.filter(p => selectedIds.includes(p.id));
      exportToCSV(selected as any[], policyColumns, 'selected-policies');
    }
    setSelectedIds([]);
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Policy Administration</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Complete policy lifecycle management with automated workflows</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm"><Download className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Export</span></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Policies</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredPolicies as any[], policyColumns, 'policies-report')}><FileText className="w-4 h-4 mr-2" />CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredPolicies as any[], policyColumns, 'Policy Report', 'policies-report')}><FileText className="w-4 h-4 mr-2" />PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground" onClick={() => navigate('/policy-admin/new-policy')}>
            <Plus className="w-4 h-4 mr-1" />New Policy
          </Button>
        </div>
      </div>

      {/* Lifecycle Workflow Stepper */}
      <Card className="card-enhanced overflow-hidden">
        <CardContent className="p-4 sm:p-6">
          <h3 className="text-sm font-semibold mb-4 text-foreground flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" /> Policy Lifecycle Workflow
          </h3>
          <div className="flex items-center justify-between overflow-x-auto pb-2">
            {lifecycleStages.map((stage, i) => {
              const count = mockPolicies.filter(p => p.lifecycleStage === i).length;
              const StageIcon = stage.icon;
              return (
                <React.Fragment key={stage.label}>
                  <div className="flex flex-col items-center min-w-[100px] group cursor-pointer" onClick={() => toast({ title: stage.label, description: `${count} policies in this stage.` })}>
                    <div className={cn(
                      'w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all border-2',
                      count > 0
                        ? 'bg-primary/10 border-primary text-primary group-hover:bg-primary group-hover:text-primary-foreground'
                        : 'bg-muted border-border text-muted-foreground'
                    )}>
                      <StageIcon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-center">{stage.label}</span>
                    <Badge variant="outline" className="text-[10px] mt-1">{count} policies</Badge>
                  </div>
                  {i < lifecycleStages.length - 1 && (
                    <div className="flex-1 min-w-[20px] max-w-[80px] mx-1">
                      <div className="h-0.5 bg-border relative">
                        <ChevronRight className="w-4 h-4 text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 stagger-children">
        {[
          { label: 'Total Policies', value: '12,847', icon: FileText, color: 'text-primary', bg: 'bg-primary/10', change: '+3.2%' },
          { label: 'Active', value: '11,245', icon: CheckCircle, color: 'text-success', bg: 'bg-success/10', change: '+5.1%' },
          { label: 'Pending UW', value: '234', icon: Clock, color: 'text-warning', bg: 'bg-warning/10', change: '-12%' },
          { label: 'Due Renewal', value: '567', icon: Bell, color: 'text-secondary', bg: 'bg-secondary/10', change: '+8%' },
          { label: 'Avg Risk Score', value: avgRisk.toString(), icon: Shield, color: getRiskColor(avgRisk), bg: 'bg-primary/10', change: '+2.1' },
          { label: 'Premium/Mo', value: formatCurrency(totalPremium, true), icon: DollarSign, color: 'text-primary', bg: 'bg-primary/10', change: '+7.4%' },
        ].map((stat) => (
          <Card key={stat.label} className="card-enhanced hover-lift">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1 rounded', stat.bg)}><stat.icon className={cn('w-3 h-3', stat.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <div className="flex items-end justify-between">
                <p className="text-lg sm:text-xl font-bold">{stat.value}</p>
                <span className={cn('text-[10px] font-semibold', stat.change.startsWith('+') ? 'text-success' : stat.change.startsWith('-') ? 'text-destructive' : 'text-muted-foreground')}>{stat.change}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Policy Administration Tabs */}
      <Tabs defaultValue="overview" className="space-y-4 sm:space-y-6">
        <div className="tabs-responsive">
          <TabsList className="inline-flex w-auto min-w-full sm:grid sm:w-full sm:grid-cols-6">
            <TabsTrigger value="overview" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap"><FileText className="w-3 h-3 sm:w-4 sm:h-4" /><span>Overview</span></TabsTrigger>
            <TabsTrigger value="risk" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap"><Shield className="w-3 h-3 sm:w-4 sm:h-4" /><span>Risk</span></TabsTrigger>
            <TabsTrigger value="issuance" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap"><UserPlus className="w-3 h-3 sm:w-4 sm:h-4" /><span className="hidden sm:inline">New Policy</span><span className="sm:hidden">New</span></TabsTrigger>
            <TabsTrigger value="endorsements" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap"><FileEdit className="w-3 h-3 sm:w-4 sm:h-4" /><span className="hidden sm:inline">Endorsements</span><span className="sm:hidden">Endorse</span></TabsTrigger>
            <TabsTrigger value="renewals" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap"><RefreshCw className="w-3 h-3 sm:w-4 sm:h-4" /><span className="hidden sm:inline">Renewals</span><span className="sm:hidden">Renew</span></TabsTrigger>
            <TabsTrigger value="actions" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap"><RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" /><span>Actions</span></TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="space-y-4 sm:space-y-6">
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Issuance, Lapse & Renewal Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="issuedGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="renewedGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(213, 68%, 29%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(213, 68%, 29%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="issued" name="Issued" stroke="hsl(142, 71%, 45%)" fill="url(#issuedGrad)" strokeWidth={2} />
                      <Area type="monotone" dataKey="renewed" name="Renewed" stroke="hsl(213, 68%, 29%)" fill="url(#renewedGrad)" strokeWidth={2} />
                      <Area type="monotone" dataKey="lapsed" name="Lapsed" stroke="hsl(0, 84%, 60%)" fill="hsl(0, 84%, 60%)" fillOpacity={0.1} strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Product Mix</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[140px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={productMix} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                        {productMix.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1 mt-2">
                  {productMix.map((p) => (
                    <div key={p.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-sm" style={{ backgroundColor: p.color }} /><span className="text-muted-foreground">{p.name}</span></div>
                      <span className="font-medium">{p.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Premium Calculator', icon: Calculator, path: '/policy-admin/calculator', color: 'bg-primary/10 text-primary' },
              { label: 'Doc Generator', icon: FileText, path: '/policy-admin/doc-generator', color: 'bg-secondary/10 text-secondary' },
              { label: 'Renewal Tracker', icon: RefreshCw, path: '/policy-admin/renewal-tracker', color: 'bg-success/10 text-success' },
              { label: 'Underwriting', icon: Shield, path: '/policy-admin/underwriting', color: 'bg-warning/10 text-warning' },
            ].map((link) => (
              <Button key={link.label} variant="outline" className="h-auto py-3 flex flex-col items-center gap-1.5 hover:shadow-md transition-all" onClick={() => navigate(link.path)}>
                <div className={cn('p-2 rounded-lg', link.color)}><link.icon className="w-4 h-4" /></div>
                <span className="text-xs font-medium">{link.label}</span>
              </Button>
            ))}
          </div>

          {/* Policy Table with Batch Operations */}
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg">Policy Dashboard</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Search, filter, and manage policies with batch operations</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input placeholder="Search policies..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="lapsed">Lapsed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                      <SelectItem value="matured">Matured</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={productFilter} onValueChange={setProductFilter}>
                    <SelectTrigger className="w-[130px]"><SelectValue placeholder="Product" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Products</SelectItem>
                      <SelectItem value="Term Life">Term Life</SelectItem>
                      <SelectItem value="Whole Life">Whole Life</SelectItem>
                      <SelectItem value="Universal Life">Universal</SelectItem>
                      <SelectItem value="Endowment">Endowment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Batch Actions Bar */}
              {selectedIds.length > 0 && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20 mb-4 animate-fade-in flex-wrap">
                  <Badge className="bg-primary text-primary-foreground">{selectedIds.length} selected</Badge>
                  <Separator orientation="vertical" className="h-5 hidden sm:block" />
                  <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => handleBatchAction('renew')}>
                    <RefreshCw className="w-3 h-3 mr-1" /> Batch Renew
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => handleBatchAction('remind')}>
                    <Bell className="w-3 h-3 mr-1" /> Send Reminders
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => handleBatchAction('assign')}>
                    <UserPlus className="w-3 h-3 mr-1" /> Reassign Agent
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => handleBatchAction('export')}>
                    <Download className="w-3 h-3 mr-1" /> Export Selected
                  </Button>
                  <Button size="sm" variant="ghost" className="text-xs h-7" onClick={() => setSelectedIds([])}>Clear</Button>
                </div>
              )}

              <div className="text-xs text-muted-foreground mb-2">{filteredPolicies.length} of {mockPolicies.length} policies</div>

              {/* Mobile Card View */}
              <div className="block md:hidden space-y-3">
                {filteredPolicies.map((policy) => {
                  const due = getDaysUntilDue(policy.nextDueDate);
                  const risk = getRiskBadge(policy.riskScore);
                  return (
                    <Card key={policy.id} className={cn('p-4 hover:shadow-md transition-shadow cursor-pointer', selectedIds.includes(policy.id) && 'ring-2 ring-primary/30')}
                      onClick={() => setSelectedPolicy(policy)}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <CheckboxUI
                            checked={selectedIds.includes(policy.id)}
                            onCheckedChange={() => { toggleSelect(policy.id); }}
                            onClick={e => e.stopPropagation()}
                            className="mt-0.5"
                          />
                          <div>
                            <p className="font-medium text-sm">{policy.policyNumber}</p>
                            <p className="text-xs text-muted-foreground">{policy.customerName}</p>
                          </div>
                        </div>
                        <Badge className={cn(getStatusBadge(policy.status), 'text-xs')}>
                          <div className="flex items-center space-x-1">{getStatusIcon(policy.status)}<span className="capitalize">{policy.status}</span></div>
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                        <div><span className="text-muted-foreground">Premium</span><p className="font-medium">{formatCurrency(policy.premiumAmount)}</p></div>
                        <div><span className="text-muted-foreground">Risk</span><p className={cn('font-bold', getRiskColor(policy.riskScore))}>{policy.riskScore}</p></div>
                        <div><span className="text-muted-foreground">Due</span><p className={cn('font-medium', due.color)}>{due.text}</p></div>
                      </div>
                      <Badge variant="outline" className={cn('text-[9px]', risk.color)}>{risk.label}</Badge>
                    </Card>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block table-responsive rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[40px]">
                        <CheckboxUI checked={selectedIds.length === filteredPolicies.length && filteredPolicies.length > 0} onCheckedChange={toggleAll} />
                      </TableHead>
                      <TableHead>Policy Number</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Risk</TableHead>
                      <TableHead>Premium</TableHead>
                      <TableHead className="hidden lg:table-cell">Due</TableHead>
                      <TableHead className="hidden xl:table-cell">Stage</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPolicies.map((policy) => {
                      const due = getDaysUntilDue(policy.nextDueDate);
                      const risk = getRiskBadge(policy.riskScore);
                      return (
                        <TableRow key={policy.id} className={cn('hover:bg-muted/30 transition-colors cursor-pointer', selectedIds.includes(policy.id) && 'bg-primary/5')} onClick={() => setSelectedPolicy(policy)}>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <CheckboxUI checked={selectedIds.includes(policy.id)} onCheckedChange={() => toggleSelect(policy.id)} />
                          </TableCell>
                          <TableCell className="font-medium">{policy.policyNumber}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="w-6 h-6"><AvatarFallback className="text-[9px] bg-primary/10 text-primary">{policy.customerName.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                              {policy.customerName}
                            </div>
                          </TableCell>
                          <TableCell><Badge variant="outline" className="text-xs">{policy.productType}</Badge></TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(policy.status)}>
                              <div className="flex items-center space-x-1">{getStatusIcon(policy.status)}<span className="capitalize">{policy.status}</span></div>
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Tooltip>
                              <TooltipTrigger>
                                <div className="flex items-center gap-1.5">
                                  <span className={cn('font-bold text-sm', getRiskColor(policy.riskScore))}>{policy.riskScore}</span>
                                  <div className={cn('w-2 h-2 rounded-full',
                                    policy.riskScore >= 80 ? 'bg-success' :
                                    policy.riskScore >= 60 ? 'bg-warning' :
                                    policy.riskScore >= 40 ? 'bg-secondary' : 'bg-destructive'
                                  )} />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>{risk.label}</TooltipContent>
                            </Tooltip>
                          </TableCell>
                          <TableCell className="font-medium">{formatCurrency(policy.premiumAmount)}</TableCell>
                          <TableCell className="hidden lg:table-cell">
                            <span className={cn('text-sm font-medium', due.color)}>{due.text}</span>
                          </TableCell>
                          <TableCell className="hidden xl:table-cell">
                            {/* Mini lifecycle stepper */}
                            <div className="flex items-center gap-0.5">
                              {lifecycleStages.map((_, i) => (
                                <div key={i} className={cn('w-3 h-1.5 rounded-full', i <= policy.lifecycleStage ? 'bg-primary' : 'bg-muted')} />
                              ))}
                            </div>
                          </TableCell>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => setSelectedPolicy(policy)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: 'Edit', description: `Editing ${policy.policyNumber}` })}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => toast({ title: 'Renewal Initiated', description: `Processing renewal for ${policy.policyNumber}` })}>
                                  <RefreshCw className="mr-2 h-4 w-4" />Process Renewal
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: 'Certificate Generated', description: `Policy certificate for ${policy.policyNumber}` })}>
                                  <FileText className="mr-2 h-4 w-4" />Generate Certificate
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: 'Reminder Sent', description: `Premium reminder sent to ${policy.customerName}` })}>
                                  <Bell className="mr-2 h-4 w-4" />Send Reminder
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* New Risk Tab */}
        <TabsContent value="risk" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Risk Distribution */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Risk Distribution</CardTitle>
                <CardDescription className="text-xs">Portfolio risk score breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {riskDistribution.map(r => (
                  <div key={r.range} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className={cn('w-3 h-3 rounded', r.color)} />
                        <span>{r.label} ({r.range})</span>
                      </div>
                      <span className="font-medium">{r.count.toLocaleString()}</span>
                    </div>
                    <Progress value={(r.count / 12847) * 100} className="h-2" />
                  </div>
                ))}
                <Separator />
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-2 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Avg Score</p>
                    <p className={cn('text-xl font-bold', getRiskColor(avgRisk))}>{avgRisk}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">High Risk %</p>
                    <p className="text-xl font-bold text-destructive">10.2%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Risk Heatmap by Product */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" /> Risk by Product & Age</CardTitle>
                <CardDescription className="text-xs">Average risk scores across segments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { product: 'Term Life', '18-30': 88, '31-45': 76, '46-60': 62, '60+': 45 },
                    { product: 'Whole Life', '18-30': 92, '31-45': 82, '46-60': 71, '60+': 55 },
                    { product: 'Universal', '18-30': 85, '31-45': 74, '46-60': 58, '60+': 42 },
                    { product: 'Endowment', '18-30': 90, '31-45': 80, '46-60': 68, '60+': 50 },
                  ].map(row => (
                    <div key={row.product} className="flex items-center gap-2">
                      <span className="text-xs w-20 text-muted-foreground truncate">{row.product}</span>
                      {['18-30', '31-45', '46-60', '60+'].map(age => {
                        const score = row[age as keyof typeof row] as number;
                        return (
                          <Tooltip key={age}>
                            <TooltipTrigger>
                              <div className={cn(
                                'flex-1 h-10 rounded flex items-center justify-center text-[10px] font-bold text-white min-w-[50px] transition-all hover:scale-105',
                                score >= 80 ? 'bg-success' : score >= 60 ? 'bg-warning' : score >= 40 ? 'bg-secondary' : 'bg-destructive'
                              )}>
                                {score}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>{row.product} • Age {age} • Score: {score}</TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  ))}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-xs w-20" />
                    {['18-30', '31-45', '46-60', '60+'].map(age => (
                      <span key={age} className="flex-1 text-center text-[10px] text-muted-foreground min-w-[50px]">{age}</span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* At-Risk Policies Alert */}
          <Card className="card-enhanced border-warning/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-warning" /> At-Risk Policies Requiring Attention
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {mockPolicies.filter(p => p.riskScore < 60).map(p => (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border border-warning/20 bg-warning/5 hover:bg-warning/10 transition-all">
                    <div className="flex items-center gap-3">
                      <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold',
                        p.riskScore < 40 ? 'bg-destructive/20 text-destructive' : 'bg-warning/20 text-warning'
                      )}>
                        {p.riskScore}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{p.policyNumber} — {p.customerName}</p>
                        <p className="text-xs text-muted-foreground">{p.productType} • {formatCurrency(p.coverageAmount)} coverage</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => toast({ title: 'Review Initiated', description: `Risk review started for ${p.policyNumber}` })}>
                        Review
                      </Button>
                      <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => toast({ title: 'Alert Sent', description: `Risk alert sent to ${p.agent}` })}>
                        Alert Agent
                      </Button>
                    </div>
                  </div>
                ))}
                {mockPolicies.filter(p => p.riskScore < 60).length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No at-risk policies currently. Portfolio is healthy.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="issuance"><NewPolicyIssuance /></TabsContent>
        <TabsContent value="endorsements"><PolicyEndorsements /></TabsContent>
        <TabsContent value="renewals"><PolicyRenewals /></TabsContent>

        <TabsContent value="actions" className="space-y-4 sm:space-y-6">
          <Card className="card-enhanced">
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg"><RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />Policy Actions</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Handle policy cancellations, reinstatements, and maturity processing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {[
                  { title: 'Cancellations', desc: 'Process policy cancellations with proper documentation and refund calculations', icon: Ban, color: 'text-destructive', border: 'border-destructive/20', btn: 'Initiate Cancellation', count: 12 },
                  { title: 'Reinstatements', desc: 'Reinstate lapsed policies within grace period with back-premium collection', icon: RotateCcw, color: 'text-warning', border: 'border-warning/20', btn: 'Process Reinstatement', count: 89 },
                  { title: 'Maturity Processing', desc: 'Handle policy maturity events, bonus calculations, and settlement payouts', icon: Award, color: 'text-primary', border: 'border-primary/20', btn: 'Process Maturity', count: 34 },
                  { title: 'Free Look Cancellation', desc: 'Process within 15-day free look period with full premium refund', icon: Clock, color: 'text-secondary', border: 'border-secondary/20', btn: 'Process Free Look', count: 5 },
                  { title: 'Paid-Up Conversion', desc: 'Convert active policies to paid-up status with reduced benefits', icon: FileEdit, color: 'text-muted-foreground', border: 'border-border', btn: 'Convert to Paid-Up', count: 18 },
                  { title: 'Surrender Processing', desc: 'Process policy surrenders with surrender value calculation', icon: DollarSign, color: 'text-warning', border: 'border-warning/20', btn: 'Process Surrender', count: 7 },
                ].map((action) => (
                  <Card key={action.title} className={cn(action.border, 'hover:shadow-md transition-shadow hover-lift')}>
                    <CardHeader className="pb-2 sm:pb-3">
                      <CardTitle className="text-sm sm:text-base flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <action.icon className={cn('w-4 h-4 sm:w-5 sm:h-5', action.color)} />{action.title}
                        </div>
                        <Badge variant="outline" className="text-[10px]">{action.count}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">{action.desc}</p>
                      <Button variant="outline" className="w-full text-xs sm:text-sm" onClick={() => toast({ title: action.title, description: `${action.title} workflow initiated.` })}>
                        {action.btn}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Policy Detail Dialog */}
      <Dialog open={!!selectedPolicy} onOpenChange={open => { if (!open) setSelectedPolicy(null); }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          {selectedPolicy && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  {selectedPolicy.policyNumber}
                  <Badge className={getStatusBadge(selectedPolicy.status)}>{selectedPolicy.status}</Badge>
                  <Badge className={getRiskBadge(selectedPolicy.riskScore).color} variant="outline">
                    Risk: {selectedPolicy.riskScore} — {getRiskBadge(selectedPolicy.riskScore).label}
                  </Badge>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 mt-3">
                {/* Lifecycle Progress */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground mb-3">LIFECYCLE STAGE</h4>
                  <div className="flex items-center gap-2">
                    {lifecycleStages.map((stage, i) => {
                      const StageIcon = stage.icon;
                      const isCompleted = i < selectedPolicy.lifecycleStage;
                      const isCurrent = i === selectedPolicy.lifecycleStage;
                      return (
                        <React.Fragment key={stage.label}>
                          <div className="flex flex-col items-center">
                            <div className={cn(
                              'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all',
                              isCompleted ? 'bg-success/20 border-success text-success' :
                              isCurrent ? 'bg-primary text-primary-foreground border-primary ring-4 ring-primary/20' :
                              'bg-muted border-border text-muted-foreground'
                            )}>
                              {isCompleted ? <CheckCircle className="w-4 h-4" /> : <StageIcon className="w-4 h-4" />}
                            </div>
                            <span className={cn('text-[10px] mt-1 text-center', isCurrent ? 'font-semibold text-primary' : 'text-muted-foreground')}>{stage.label}</span>
                          </div>
                          {i < lifecycleStages.length - 1 && (
                            <div className={cn('flex-1 h-0.5 mt-[-14px]', isCompleted ? 'bg-success' : 'bg-border')} />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                <Separator />

                {/* Policy Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Customer', value: selectedPolicy.customerName },
                    { label: 'Product', value: selectedPolicy.productType },
                    { label: 'Premium', value: formatCurrency(selectedPolicy.premiumAmount) },
                    { label: 'Coverage', value: formatCurrency(selectedPolicy.coverageAmount) },
                    { label: 'Issue Date', value: new Date(selectedPolicy.issueDate).toLocaleDateString() },
                    { label: 'Next Due', value: selectedPolicy.nextDueDate === '-' ? 'N/A' : new Date(selectedPolicy.nextDueDate).toLocaleDateString() },
                    { label: 'Payment Mode', value: selectedPolicy.paymentMode },
                    { label: 'Term', value: `${selectedPolicy.term} years` },
                    { label: 'Agent', value: selectedPolicy.agent },
                    { label: 'Email', value: selectedPolicy.customerEmail },
                  ].map(item => (
                    <div key={item.label} className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground">{item.label}</p>
                      <p className="text-sm font-medium truncate">{item.value}</p>
                    </div>
                  ))}
                </div>

                {/* Risk Score Visual */}
                <div className="p-4 rounded-lg border">
                  <h4 className="text-xs font-semibold text-muted-foreground mb-2">RISK ASSESSMENT</h4>
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      'w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold border-4',
                      selectedPolicy.riskScore >= 80 ? 'border-success text-success bg-success/10' :
                      selectedPolicy.riskScore >= 60 ? 'border-warning text-warning bg-warning/10' :
                      selectedPolicy.riskScore >= 40 ? 'border-secondary text-secondary bg-secondary/10' :
                      'border-destructive text-destructive bg-destructive/10'
                    )}>
                      {selectedPolicy.riskScore}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{getRiskBadge(selectedPolicy.riskScore).label}</p>
                      <Progress value={selectedPolicy.riskScore} className="h-2 mt-1" />
                      <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
                        <span>Critical</span>
                        <span>Low Risk</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cross-module Navigation */}
                <div className="p-3 rounded-lg border bg-muted/10">
                  <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedPolicy(null); navigate('/claims/processing'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />Claims
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedPolicy(null); navigate('/policy-admin/premium'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />Premium Management
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedPolicy(null); navigate('/policy-admin/documents'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />Documents
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedPolicy(null); navigate('/financials/ledger'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />General Ledger
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedPolicy(null); navigate('/crm/customer-360'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />Customer 360°
                    </Button>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => { toast({ title: 'Renewal Initiated', description: `Renewal for ${selectedPolicy.policyNumber} started.` }); setSelectedPolicy(null); }}>
                    <RefreshCw className="w-3.5 h-3.5 mr-1" /> Process Renewal
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Certificate Generated', description: 'Policy certificate downloaded.' })}>
                    <FileText className="w-3.5 h-3.5 mr-1" /> Certificate
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Reminder Sent', description: `Premium reminder sent to ${selectedPolicy.customerName}` })}>
                    <Bell className="w-3.5 h-3.5 mr-1" /> Send Reminder
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Email Sent', description: `Email sent to ${selectedPolicy.customerEmail}` })}>
                    <Mail className="w-3.5 h-3.5 mr-1" /> Email Customer
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
