import React, { useState } from 'react';
import { 
  FileText, Plus, Search, Filter, MoreHorizontal, Eye, Edit,
  AlertCircle, CheckCircle, Clock, RefreshCw, UserPlus, FileEdit,
  RotateCcw, Ban, DollarSign, Calendar, Bell, Calculator, Award,
  Shield, Download, ArrowUpRight, TrendingUp, ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { exportToCSV, exportToPDF, policyColumns } from '@/lib/exportUtils';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { NewPolicyIssuance } from './NewPolicyIssuance';
import { PolicyEndorsements } from './PolicyEndorsements';
import { PolicyRenewals } from './PolicyRenewals';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, PieChart, Pie, Cell } from 'recharts';

interface Policy {
  id: string;
  policyNumber: string;
  customerName: string;
  productType: string;
  status: 'active' | 'pending' | 'lapsed' | 'cancelled' | 'matured';
  premiumAmount: number;
  coverageAmount: number;
  issueDate: string;
  nextDueDate: string;
  agent: string;
}

const mockPolicies: Policy[] = [
  { id: '1', policyNumber: 'TL-2024-0001', customerName: 'John Smith', productType: 'Term Life', status: 'active', premiumAmount: 2847.50, coverageAmount: 500000, issueDate: '2024-01-15', nextDueDate: '2024-08-15', agent: 'Sarah Johnson' },
  { id: '2', policyNumber: 'WL-2024-0045', customerName: 'Maria Garcia', productType: 'Whole Life', status: 'pending', premiumAmount: 4250.00, coverageAmount: 750000, issueDate: '2024-07-10', nextDueDate: '2024-08-10', agent: 'Mike Chen' },
  { id: '3', policyNumber: 'UL-2023-0234', customerName: 'Robert Wilson', productType: 'Universal Life', status: 'lapsed', premiumAmount: 3150.75, coverageAmount: 600000, issueDate: '2023-03-22', nextDueDate: '2024-07-22', agent: 'Lisa Rodriguez' },
  { id: '4', policyNumber: 'EN-2024-0112', customerName: 'Emily Davis', productType: 'Endowment', status: 'active', premiumAmount: 5100.00, coverageAmount: 400000, issueDate: '2024-02-01', nextDueDate: '2024-08-01', agent: 'Sarah Johnson' },
  { id: '5', policyNumber: 'TL-2024-0089', customerName: 'James Taylor', productType: 'Term Life', status: 'active', premiumAmount: 1890.25, coverageAmount: 300000, issueDate: '2024-04-15', nextDueDate: '2024-10-15', agent: 'David Park' },
];

const trendData = [
  { month: 'Jan', issued: 45, lapsed: 8 },
  { month: 'Feb', issued: 52, lapsed: 6 },
  { month: 'Mar', issued: 48, lapsed: 10 },
  { month: 'Apr', issued: 61, lapsed: 5 },
  { month: 'May', issued: 55, lapsed: 7 },
  { month: 'Jun', issued: 67, lapsed: 4 },
];

const productMix = [
  { name: 'Term Life', value: 38, color: 'hsl(213, 68%, 29%)' },
  { name: 'Whole Life', value: 25, color: 'hsl(34, 100%, 55%)' },
  { name: 'Universal', value: 16, color: 'hsl(142, 71%, 45%)' },
  { name: 'Endowment', value: 12, color: 'hsl(0, 84%, 60%)' },
  { name: 'Other', value: 9, color: 'hsl(218, 41%, 70%)' },
];

export const PolicyLifecycle: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [productFilter, setProductFilter] = useState<string>('all');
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

  const filteredPolicies = mockPolicies.filter(policy => {
    const matchesSearch = policy.policyNumber.toLowerCase().includes(searchTerm.toLowerCase()) || policy.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || policy.status === statusFilter;
    const matchesProduct = productFilter === 'all' || policy.productType === productFilter;
    return matchesSearch && matchesStatus && matchesProduct;
  });

  const getDaysUntilDue = (dueDate: string) => {
    const diff = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000);
    if (diff < 0) return { text: 'Overdue', color: 'text-destructive' };
    if (diff <= 7) return { text: `${diff}d`, color: 'text-warning' };
    return { text: `${diff}d`, color: 'text-muted-foreground' };
  };

  const totalPremium = mockPolicies.reduce((s, p) => s + p.premiumAmount, 0);
  const totalCoverage = mockPolicies.reduce((s, p) => s + p.coverageAmount, 0);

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

      {/* Enhanced Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
        {[
          { label: 'Total Policies', value: '12,847', icon: FileText, color: 'text-primary', bg: 'bg-primary/10', change: '+3.2%' },
          { label: 'Active', value: '11,245', icon: CheckCircle, color: 'text-success', bg: 'bg-success/10', change: '+5.1%' },
          { label: 'Pending UW', value: '234', icon: Clock, color: 'text-warning', bg: 'bg-warning/10', change: '-12%' },
          { label: 'Due Renewal', value: '567', icon: Bell, color: 'text-secondary', bg: 'bg-secondary/10', change: '+8%' },
          { label: 'Grace Period', value: '89', icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10', change: '-3%' },
          { label: 'Premium/Mo', value: `$${(totalPremium / 1000).toFixed(0)}K`, icon: DollarSign, color: 'text-primary', bg: 'bg-primary/10', change: '+7.4%' },
        ].map((stat) => (
          <Card key={stat.label} className="card-enhanced group hover:shadow-floating transition-all">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1 rounded', stat.bg)}><stat.icon className={cn('w-3 h-3', stat.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <div className="flex items-end justify-between">
                <p className="text-lg sm:text-xl font-bold">{stat.value}</p>
                <span className={cn('text-[10px] font-semibold', stat.change.startsWith('+') ? 'text-success' : 'text-destructive')}>{stat.change}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Policy Administration Tabs */}
      <Tabs defaultValue="overview" className="space-y-4 sm:space-y-6">
        <div className="tabs-responsive">
          <TabsList className="inline-flex w-auto min-w-full sm:grid sm:w-full sm:grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm whitespace-nowrap"><FileText className="w-3 h-3 sm:w-4 sm:h-4" /><span>Overview</span></TabsTrigger>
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
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Issuance vs Lapse Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="issuedGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(213, 20%, 45%)' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(213, 20%, 45%)' }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="issued" name="Issued" stroke="hsl(142, 71%, 45%)" fill="url(#issuedGrad)" strokeWidth={2} />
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

          {/* Policy Table */}
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">Policy Dashboard</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Search and filter policies</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input placeholder="Search policies..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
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
                    <SelectTrigger className="w-[140px]"><SelectValue placeholder="Product" /></SelectTrigger>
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

              <div className="text-xs text-muted-foreground mb-2">{filteredPolicies.length} of {mockPolicies.length} policies</div>

              {/* Mobile Card View */}
              <div className="block md:hidden space-y-3">
                {filteredPolicies.map((policy) => {
                  const due = getDaysUntilDue(policy.nextDueDate);
                  return (
                    <Card key={policy.id} className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-sm">{policy.policyNumber}</p>
                          <p className="text-xs text-muted-foreground">{policy.customerName}</p>
                        </div>
                        <Badge className={cn(getStatusBadge(policy.status), 'text-xs')}>
                          <div className="flex items-center space-x-1">{getStatusIcon(policy.status)}<span className="capitalize">{policy.status}</span></div>
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div><span className="text-muted-foreground">Product:</span><p className="font-medium">{policy.productType}</p></div>
                        <div><span className="text-muted-foreground">Premium:</span><p className="font-medium">${policy.premiumAmount.toLocaleString()}</p></div>
                        <div><span className="text-muted-foreground">Coverage:</span><p className="font-medium">${policy.coverageAmount.toLocaleString()}</p></div>
                        <div><span className="text-muted-foreground">Due:</span><p className={cn('font-medium', due.color)}>{due.text}</p></div>
                      </div>
                      <div className="flex justify-end mt-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><MoreHorizontal className="w-4 h-4 mr-1" />Actions</Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                            <DropdownMenuItem><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                            <DropdownMenuItem>Process Renewal</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </Card>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block table-responsive rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Policy Number</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Premium</TableHead>
                      <TableHead className="hidden lg:table-cell">Coverage</TableHead>
                      <TableHead className="hidden lg:table-cell">Due</TableHead>
                      <TableHead className="hidden xl:table-cell">Agent</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPolicies.map((policy) => {
                      const due = getDaysUntilDue(policy.nextDueDate);
                      return (
                        <TableRow key={policy.id} className="hover:bg-muted/30 transition-colors">
                          <TableCell className="font-medium">{policy.policyNumber}</TableCell>
                          <TableCell>{policy.customerName}</TableCell>
                          <TableCell><Badge variant="outline" className="text-xs">{policy.productType}</Badge></TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(policy.status)}>
                              <div className="flex items-center space-x-1">{getStatusIcon(policy.status)}<span className="capitalize">{policy.status}</span></div>
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">${policy.premiumAmount.toLocaleString()}</TableCell>
                          <TableCell className="hidden lg:table-cell">${policy.coverageAmount.toLocaleString()}</TableCell>
                          <TableCell className="hidden lg:table-cell">
                            <Tooltip>
                              <TooltipTrigger><span className={cn('text-sm font-medium', due.color)}>{due.text}</span></TooltipTrigger>
                              <TooltipContent>{new Date(policy.nextDueDate).toLocaleDateString()}</TooltipContent>
                            </Tooltip>
                          </TableCell>
                          <TableCell className="hidden xl:table-cell">{policy.agent}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                                <DropdownMenuItem><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>Process Renewal</DropdownMenuItem>
                                <DropdownMenuItem>Generate Certificate</DropdownMenuItem>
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
                  { title: 'Cancellations', desc: 'Process policy cancellations with proper documentation', icon: Ban, color: 'text-destructive', border: 'border-destructive/20', btn: 'Initiate Cancellation' },
                  { title: 'Reinstatements', desc: 'Reinstate lapsed policies within grace period', icon: RotateCcw, color: 'text-warning', border: 'border-warning/20', btn: 'Process Reinstatement' },
                  { title: 'Maturity Processing', desc: 'Handle policy maturity events and payouts', icon: Award, color: 'text-primary', border: 'border-primary/20', btn: 'Process Maturity' },
                ].map((action) => (
                  <Card key={action.title} className={cn(action.border, 'hover:shadow-md transition-shadow')}>
                    <CardHeader className="pb-2 sm:pb-3">
                      <CardTitle className="text-sm sm:text-lg flex items-center gap-2">
                        <action.icon className={cn('w-4 h-4 sm:w-5 sm:h-5', action.color)} />{action.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">{action.desc}</p>
                      <Button variant="outline" className="w-full text-xs sm:text-sm">{action.btn}</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
