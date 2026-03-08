import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, Plus, Search, MoreHorizontal, Eye, UserCheck, DollarSign, Clock,
  AlertTriangle, CheckCircle, FileText, Phone, Mail, Edit, Trash2, Download,
  TrendingUp, BarChart3, ArrowUpRight, ArrowDownRight, Filter, Zap,
  Activity, Target, Calendar, Users, PieChart as PieChartIcon, ExternalLink
} from 'lucide-react';
import { exportToCSV, exportToPDF, claimColumns } from '@/lib/exportUtils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ViewModal, FormModal, DeleteModal, ClaimDetailView, FormField } from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { claimSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';

interface Claim {
  id: string;
  claimNumber: string;
  policyNumber: string;
  claimantName: string;
  claimType: string;
  status: 'submitted' | 'under_review' | 'investigation' | 'approved' | 'denied' | 'settled';
  claimAmount: number;
  dateSubmitted: string;
  estimatedSettlement: number;
  assignedTo: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

const initialClaims: Claim[] = [
  { id: '1', claimNumber: 'CLM-2024-0156', policyNumber: 'TL-2024-0001', claimantName: 'John Smith', claimType: 'Death Benefit', status: 'under_review', claimAmount: 500000, dateSubmitted: '2024-07-15', estimatedSettlement: 500000, assignedTo: 'Sarah Johnson', priority: 'high' },
  { id: '2', claimNumber: 'CLM-2024-0157', policyNumber: 'WL-2024-0045', claimantName: 'Maria Garcia', claimType: 'Disability', status: 'investigation', claimAmount: 75000, dateSubmitted: '2024-07-10', estimatedSettlement: 65000, assignedTo: 'Mike Chen', priority: 'medium' },
  { id: '3', claimNumber: 'CLM-2024-0158', policyNumber: 'UL-2023-0234', claimantName: 'Robert Wilson', claimType: 'Maturity Benefit', status: 'approved', claimAmount: 250000, dateSubmitted: '2024-07-05', estimatedSettlement: 250000, assignedTo: 'Lisa Rodriguez', priority: 'low' },
  { id: '4', claimNumber: 'CLM-2024-0159', policyNumber: 'TL-2024-0078', claimantName: 'Emily Davis', claimType: 'Accidental Death', status: 'submitted', claimAmount: 750000, dateSubmitted: '2024-07-18', estimatedSettlement: 750000, assignedTo: 'Unassigned', priority: 'urgent' },
  { id: '5', claimNumber: 'CLM-2024-0160', policyNumber: 'EN-2024-0112', claimantName: 'James Taylor', claimType: 'Critical Illness', status: 'settled', claimAmount: 150000, dateSubmitted: '2024-06-20', estimatedSettlement: 140000, assignedTo: 'Sarah Johnson', priority: 'medium' },
  { id: '6', claimNumber: 'CLM-2024-0161', policyNumber: 'WL-2024-0089', claimantName: 'Anna Brown', claimType: 'Disability', status: 'denied', claimAmount: 90000, dateSubmitted: '2024-07-01', estimatedSettlement: 0, assignedTo: 'Mike Chen', priority: 'low' },
];

const emptyClaim: Omit<Claim, 'id'> = {
  claimNumber: '', policyNumber: '', claimantName: '', claimType: '',
  status: 'submitted', claimAmount: 0, dateSubmitted: new Date().toISOString().split('T')[0],
  estimatedSettlement: 0, assignedTo: '', priority: 'medium'
};

// Chart data
const claimsTrend = [
  { month: 'Jan', submitted: 12, settled: 8, denied: 2 },
  { month: 'Feb', submitted: 15, settled: 10, denied: 3 },
  { month: 'Mar', submitted: 11, settled: 9, denied: 1 },
  { month: 'Apr', submitted: 18, settled: 14, denied: 2 },
  { month: 'May', submitted: 14, settled: 11, denied: 3 },
  { month: 'Jun', submitted: 20, settled: 16, denied: 2 },
  { month: 'Jul', submitted: 16, settled: 12, denied: 1 },
];

const claimTypeData = [
  { name: 'Death Benefit', value: 35, color: 'hsl(var(--primary))' },
  { name: 'Disability', value: 25, color: 'hsl(var(--warning))' },
  { name: 'Maturity', value: 20, color: 'hsl(var(--success))' },
  { name: 'Critical Illness', value: 12, color: 'hsl(var(--secondary))' },
  { name: 'Accidental', value: 8, color: 'hsl(var(--destructive))' },
];

const processingTime = [
  { type: 'Death', avg: 18, target: 15 },
  { type: 'Disability', avg: 12, target: 15 },
  { type: 'Maturity', avg: 8, target: 10 },
  { type: 'Critical', avg: 14, target: 15 },
  { type: 'Accident', avg: 22, target: 20 },
];

const pipelineStages = ['submitted', 'under_review', 'investigation', 'approved', 'settled'];

export const ClaimsProcessing: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<Claim, 'id'>>(emptyClaim);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const { formatCurrency } = useCurrency();

  const {
    items: claims, modalType, selectedItem,
    openViewModal, openAddModal, openEditModal, openDeleteModal,
    closeModal, handleAdd, handleEdit, handleDelete
  } = useEntityModals<Claim>('Claim', initialClaims);

  const navigate = useNavigate();

  const getStatusIcon = (status: string) => {
    const icons: Record<string, React.ReactNode> = {
      submitted: <FileText className="w-4 h-4 text-primary" />,
      under_review: <Eye className="w-4 h-4 text-warning" />,
      investigation: <AlertTriangle className="w-4 h-4 text-secondary" />,
      approved: <CheckCircle className="w-4 h-4 text-success" />,
      denied: <AlertTriangle className="w-4 h-4 text-destructive" />,
      settled: <DollarSign className="w-4 h-4 text-success" />,
    };
    return icons[status] || <Clock className="w-4 h-4 text-muted-foreground" />;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      submitted: 'bg-primary/10 text-primary border-primary/20',
      under_review: 'bg-warning/10 text-warning border-warning/20',
      investigation: 'bg-secondary/10 text-secondary border-secondary/20',
      approved: 'bg-success/10 text-success border-success/20',
      denied: 'bg-destructive/10 text-destructive border-destructive/20',
      settled: 'bg-success/10 text-success border-success/20'
    };
    return variants[status] || 'bg-muted text-muted-foreground border-border';
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, string> = {
      low: 'bg-muted text-muted-foreground border-border',
      medium: 'bg-warning/10 text-warning border-warning/20',
      high: 'bg-secondary/10 text-secondary border-secondary/20',
      urgent: 'bg-destructive/10 text-destructive border-destructive/20'
    };
    return variants[priority] || variants.low;
  };

  const filteredClaims = useMemo(() => claims.filter(claim => {
    const matchesSearch = claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      claim.claimantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      claim.policyNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || claim.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  }), [claims, searchTerm, statusFilter, priorityFilter]);

  // Computed stats
  const totalExposure = claims.reduce((s, c) => s + c.claimAmount, 0);
  const avgSettlement = claims.filter(c => c.status === 'settled').length > 0
    ? claims.filter(c => c.status === 'settled').reduce((s, c) => s + c.estimatedSettlement, 0) / claims.filter(c => c.status === 'settled').length : 0;
  const approvalRate = claims.length > 0 ? Math.round(((claims.filter(c => c.status === 'approved' || c.status === 'settled').length) / claims.length) * 100) : 0;

  // Pipeline counts
  const pipelineCounts = pipelineStages.map(stage => ({
    stage,
    count: claims.filter(c => c.status === stage).length,
    amount: claims.filter(c => c.status === stage).reduce((s, c) => s + c.claimAmount, 0),
  }));

  const handleOpenAdd = () => {
    const newClaimNumber = `CLM-2024-${String(claims.length + 159).padStart(4, '0')}`;
    setFormData({ ...emptyClaim, claimNumber: newClaimNumber });
    setFormErrors({});
    openAddModal();
  };

  const handleOpenEdit = (claim: Claim) => {
    setFormData({
      claimNumber: claim.claimNumber, policyNumber: claim.policyNumber,
      claimantName: claim.claimantName, claimType: claim.claimType,
      status: claim.status, claimAmount: claim.claimAmount,
      dateSubmitted: claim.dateSubmitted, estimatedSettlement: claim.estimatedSettlement,
      assignedTo: claim.assignedTo, priority: claim.priority
    });
    setFormErrors({});
    openEditModal(claim);
  };

  const handleSubmit = () => {
    const validation = validateFormData(claimSchema, formData);
    if (!validation.success && 'errors' in validation) {
      setFormErrors(validation.errors);
      toast({ title: "Validation Error", description: "Please fix the errors in the form.", variant: "destructive" });
      return;
    }
    setFormErrors({});
    if (modalType === 'add') handleAdd({ ...formData, id: '', name: formData.claimNumber } as Claim & { name: string });
    else if (modalType === 'edit' && selectedItem) handleEdit({ ...selectedItem, ...formData });
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Claims Processing</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Manage claim submissions, investigations, and settlements</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm"><Download className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Export</span></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Claims</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredClaims as any[], claimColumns, 'claims-report')}><FileText className="w-4 h-4 mr-2" />Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredClaims as any[], claimColumns, 'Claims Report', 'claims-report')}><FileText className="w-4 h-4 mr-2" />Export as PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={handleOpenAdd} className="bg-primary hover:bg-primary-hover text-primary-foreground flex-1 sm:flex-none">
            <Plus className="w-4 h-4 mr-2" />New Claim
          </Button>
        </div>
      </div>

      {/* Claims Pipeline */}
      <Card className="card-enhanced">
        <CardContent className="p-3 sm:p-4">
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-1">
            {pipelineCounts.map((p, i) => (
              <React.Fragment key={p.stage}>
                <button
                  onClick={() => setStatusFilter(statusFilter === p.stage ? 'all' : p.stage)}
                  className={cn(
                    'flex-1 min-w-[100px] sm:min-w-[130px] p-2 sm:p-3 rounded-lg text-center transition-all cursor-pointer border',
                    statusFilter === p.stage ? 'border-primary bg-primary/10 shadow-sm' : 'border-transparent hover:bg-muted/50'
                  )}
                >
                  <div className="flex items-center justify-center gap-1 mb-1">
                    {getStatusIcon(p.stage)}
                    <span className="text-[10px] sm:text-xs font-medium capitalize">{p.stage.replace('_', ' ')}</span>
                  </div>
                  <p className="text-lg sm:text-xl font-bold">{p.count}</p>
                  <p className="text-[10px] text-muted-foreground">{formatCurrency(p.amount, true)}</p>
                </button>
                {i < pipelineCounts.length - 1 && (
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground/40 shrink-0 rotate-45" />
                )}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-3">
        {[
          { label: 'Total Claims', value: claims.length, icon: Shield, color: 'text-primary', bg: 'bg-primary/10', change: '+3 this week' },
          { label: 'Total Exposure', value: formatCurrency(totalExposure, true), icon: DollarSign, color: 'text-foreground', bg: 'bg-muted', change: '' },
          { label: 'Avg Settlement', value: formatCurrency(avgSettlement, true), icon: TrendingUp, color: 'text-success', bg: 'bg-success/10', change: '-2.1% vs last month' },
          { label: 'Approval Rate', value: `${approvalRate}%`, icon: Target, color: 'text-primary', bg: 'bg-primary/10', change: '+5% improvement' },
          { label: 'Urgent Claims', value: claims.filter(c => c.priority === 'urgent').length, icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10', change: 'Needs attention' },
        ].map(stat => (
          <Card key={stat.label} className="card-enhanced hover-lift">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1.5 rounded-lg', stat.bg)}><stat.icon className={cn('w-3.5 h-3.5', stat.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <p className={cn('text-lg sm:text-xl font-bold', stat.color)}>{stat.value}</p>
              {stat.change && <p className="text-[10px] text-muted-foreground mt-0.5">{stat.change}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="claims" className="space-y-4">
        <TabsList className="inline-flex w-auto">
          <TabsTrigger value="claims" className="text-xs sm:text-sm gap-1"><FileText className="w-3.5 h-3.5" />Claims</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm gap-1"><BarChart3 className="w-3.5 h-3.5" />Analytics</TabsTrigger>
          <TabsTrigger value="performance" className="text-xs sm:text-sm gap-1"><Activity className="w-3.5 h-3.5" />Performance</TabsTrigger>
        </TabsList>

        {/* Claims Tab */}
        <TabsContent value="claims">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
            <Card className="xl:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">Active Claims</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Monitor and manage ongoing claim processing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input placeholder="Search claims..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="under_review">Under Review</SelectItem>
                      <SelectItem value="investigation">Investigation</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="denied">Denied</SelectItem>
                      <SelectItem value="settled">Settled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Priority" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priorities</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-xs text-muted-foreground mb-3">{filteredClaims.length} of {claims.length} claims</div>

                {/* Mobile Card View */}
                <div className="block lg:hidden space-y-3">
                  {filteredClaims.map((claim) => (
                    <Card key={claim.id} className="p-3 sm:p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-sm">{claim.claimNumber}</p>
                          <p className="text-xs text-muted-foreground">{claim.claimantName}</p>
                        </div>
                        <Badge className={cn(getPriorityBadge(claim.priority), 'text-xs')}>{claim.priority.toUpperCase()}</Badge>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={cn(getStatusBadge(claim.status), 'text-xs')}>
                          <div className="flex items-center gap-1">{getStatusIcon(claim.status)}<span className="capitalize">{claim.status.replace('_', ' ')}</span></div>
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">{claim.claimType}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div><span className="text-muted-foreground">Amount:</span><p className="font-bold text-primary">{formatCurrency(claim.claimAmount)}</p></div>
                        <div><span className="text-muted-foreground">Assigned:</span><p className="font-medium truncate">{claim.assignedTo}</p></div>
                      </div>
                      <div className="flex justify-end mt-3 gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openViewModal(claim)}><Eye className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(claim)}><Edit className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => openDeleteModal(claim)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden lg:block rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Claim #</TableHead>
                        <TableHead>Claimant</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead className="hidden xl:table-cell">Assigned</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredClaims.map((claim) => (
                        <TableRow key={claim.id} className="hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => openViewModal(claim)}>
                          <TableCell className="font-medium">{claim.claimNumber}</TableCell>
                          <TableCell>{claim.claimantName}</TableCell>
                          <TableCell><Badge variant="outline" className="text-[10px]">{claim.claimType}</Badge></TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(claim.status)}>
                              <div className="flex items-center gap-1">{getStatusIcon(claim.status)}<span className="capitalize">{claim.status.replace('_', ' ')}</span></div>
                            </Badge>
                          </TableCell>
                          <TableCell className="font-bold">{formatCurrency(claim.claimAmount)}</TableCell>
                          <TableCell><Badge className={getPriorityBadge(claim.priority)}>{claim.priority.toUpperCase()}</Badge></TableCell>
                          <TableCell className="hidden xl:table-cell text-sm text-muted-foreground">{claim.assignedTo}</TableCell>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => openViewModal(claim)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleOpenEdit(claim)}><Edit className="mr-2 h-4 w-4" />Edit Claim</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: "Investigator Assigned", description: `Auto-assigning investigator to ${claim.claimNumber}` })}><UserCheck className="mr-2 h-4 w-4" />Assign Investigator</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => toast({ title: "Contact Initiated", description: `Calling ${claim.claimantName}...` })}><Phone className="mr-2 h-4 w-4" />Contact Claimant</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: "Email Sent", description: `Documentation request sent to ${claim.claimantName}` })}><Mail className="mr-2 h-4 w-4" />Send Documentation</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => openDeleteModal(claim)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete Claim</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {filteredClaims.length === 0 && (
                  <div className="text-center py-8">
                    <Search className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No claims match your filters.</p>
                    <Button variant="link" onClick={() => { setSearchTerm(''); setStatusFilter('all'); setPriorityFilter('all'); }}>Clear filters</Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* SLA Monitor */}
              <Card className="card-enhanced">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2"><Clock className="w-4 h-4 text-warning" />SLA Monitor</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { label: 'First Response', target: '4h', actual: '2.5h', compliance: 95, status: 'on-track' },
                    { label: 'Investigation Start', target: '24h', actual: '18h', compliance: 88, status: 'on-track' },
                    { label: 'Settlement Decision', target: '15d', actual: '12.5d', compliance: 82, status: 'warning' },
                    { label: 'Payment Release', target: '5d', actual: '3.2d', compliance: 97, status: 'on-track' },
                  ].map((sla, i) => (
                    <div key={i} className="p-2.5 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium">{sla.label}</span>
                        <Badge variant="outline" className={cn('text-[10px]', sla.status === 'on-track' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20')}>
                          {sla.compliance}%
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                        <span>Target: {sla.target}</span><span>Avg: {sla.actual}</span>
                      </div>
                      <Progress value={sla.compliance} className="h-1" />
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="card-enhanced">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2"><Zap className="w-4 h-4 text-primary" />Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {[
                    { label: 'Bulk Review Pending', icon: Eye, action: 'Starting bulk review for all pending claims.' },
                    { label: 'Auto-Assign Claims', icon: UserCheck, action: 'Auto-assigning unassigned claims to available investigators.' },
                    { label: 'Escalation Report', icon: AlertTriangle, action: 'Generating escalation report for overdue claims.' },
                    { label: 'Send Reminders', icon: Mail, action: 'Sending follow-up reminders to all pending claimants.' },
                  ].map(item => (
                    <Button key={item.label} variant="outline" size="sm" className="w-full justify-start text-xs"
                      onClick={() => toast({ title: item.label, description: item.action })}>
                      <item.icon className="w-3.5 h-3.5 mr-2" />{item.label}
                    </Button>
                  ))}
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="card-enhanced">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {[
                    { msg: 'Claim CLM-2024-0158 approved', icon: CheckCircle, color: 'text-success', time: '2 min ago' },
                    { msg: 'New claim submitted by Emily Davis', icon: FileText, color: 'text-primary', time: '15 min ago' },
                    { msg: 'Investigation started for CLM-0157', icon: AlertTriangle, color: 'text-warning', time: '1 hr ago' },
                    { msg: 'Settlement paid for CLM-0160', icon: DollarSign, color: 'text-success', time: '3 hrs ago' },
                    { msg: 'Claim CLM-0161 denied', icon: AlertTriangle, color: 'text-destructive', time: '5 hrs ago' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-2 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                      <item.icon className={cn('w-3.5 h-3.5 mt-0.5 shrink-0', item.color)} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{item.msg}</p>
                        <p className="text-[10px] text-muted-foreground">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Claims Trend */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Claims Trend</CardTitle>
                <CardDescription className="text-xs">Monthly submission vs settlement volume</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={claimsTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="submitted" name="Submitted" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} />
                      <Area type="monotone" dataKey="settled" name="Settled" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.15} strokeWidth={2} />
                      <Area type="monotone" dataKey="denied" name="Denied" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.1} strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Claim Type Distribution */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><PieChartIcon className="w-4 h-4 text-primary" />Claim Type Distribution</CardTitle>
                <CardDescription className="text-xs">Breakdown by claim category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px] flex items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={claimTypeData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={3} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {claimTypeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Processing Time */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Clock className="w-4 h-4 text-primary" />Processing Time by Claim Type (Days)</CardTitle>
                <CardDescription className="text-xs">Average vs target processing times</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={processingTime} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis type="category" dataKey="type" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} width={60} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="avg" name="Average" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="target" name="Target" fill="hsl(var(--muted-foreground))" radius={[0, 4, 4, 0]} opacity={0.4} />
                      <Legend />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* KPIs */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Key Performance Indicators</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Settlement Efficiency', value: 87, color: 'text-success' },
                  { label: 'Fraud Detection Rate', value: 94, color: 'text-primary' },
                  { label: 'Customer Satisfaction', value: 91, color: 'text-success' },
                  { label: 'First-Contact Resolution', value: 78, color: 'text-warning' },
                  { label: 'SLA Compliance', value: 92, color: 'text-primary' },
                ].map(kpi => (
                  <div key={kpi.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{kpi.label}</span>
                      <span className={cn('font-bold', kpi.color)}>{kpi.value}%</span>
                    </div>
                    <Progress value={kpi.value} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Adjuster Workload */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Users className="w-4 h-4 text-primary" />Adjuster Workload</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: 'Sarah Johnson', active: 8, completed: 42, avgDays: 11, satisfaction: 94 },
                  { name: 'Mike Chen', active: 6, completed: 38, avgDays: 13, satisfaction: 91 },
                  { name: 'Lisa Rodriguez', active: 5, completed: 35, avgDays: 10, satisfaction: 96 },
                  { name: 'Tom Harris', active: 7, completed: 30, avgDays: 14, satisfaction: 88 },
                ].map(adj => (
                  <div key={adj.name} className="p-2.5 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{adj.name}</span>
                      <Badge variant="outline" className="text-[10px]">{adj.active} active</Badge>
                    </div>
                    <div className="flex gap-3 text-[10px] text-muted-foreground">
                      <span>{adj.completed} completed</span>
                      <span>Avg {adj.avgDays}d</span>
                      <span className="text-success">{adj.satisfaction}% CSAT</span>
                    </div>
                    <Progress value={(adj.completed / 50) * 100} className="h-1 mt-1.5" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Claims by Priority */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Claims Distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">By Priority</h4>
                  {['urgent', 'high', 'medium', 'low'].map(p => {
                    const count = claims.filter(c => c.priority === p).length;
                    const pct = claims.length > 0 ? (count / claims.length) * 100 : 0;
                    return (
                      <div key={p} className="space-y-1 mb-2">
                        <div className="flex justify-between text-xs">
                          <span className="capitalize font-medium">{p}</span>
                          <span className="text-muted-foreground">{count} ({Math.round(pct)}%)</span>
                        </div>
                        <Progress value={pct} className="h-1.5" />
                      </div>
                    );
                  })}
                </div>
                <Separator />
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">By Status</h4>
                  {['submitted', 'under_review', 'investigation', 'approved', 'denied', 'settled'].map(s => {
                    const count = claims.filter(c => c.status === s).length;
                    const pct = claims.length > 0 ? (count / claims.length) * 100 : 0;
                    return (
                      <div key={s} className="flex items-center justify-between py-1">
                        <div className="flex items-center gap-1.5">
                          {getStatusIcon(s)}
                          <span className="text-xs capitalize">{s.replace('_', ' ')}</span>
                        </div>
                        <span className="text-xs font-medium">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <ViewModal open={modalType === 'view'} onOpenChange={closeModal} title="Claim Details" description="Complete claim information and status">
        <ClaimDetailView claim={selectedItem} />
        {selectedItem && (
          <div className="mt-4 p-3 rounded-lg border bg-muted/10">
            <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/settlement'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Settlement
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/fraud'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Fraud Detection
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/investigation'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Investigation
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/policy-admin/lifecycle'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />View Policy
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/financials/ledger'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />General Ledger
              </Button>
            </div>
          </div>
        )}
      </ViewModal>

      <FormModal open={modalType === 'add' || modalType === 'edit'} onOpenChange={closeModal} title={modalType === 'add' ? 'New Claim' : 'Edit Claim'} description={modalType === 'add' ? 'Enter claim information' : 'Update claim information'} onSubmit={handleSubmit} isEditing={modalType === 'edit'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Claim Number" id="claimNumber" value={formData.claimNumber} onChange={(value) => setFormData(prev => ({ ...prev, claimNumber: value }))} placeholder="CLM-2024-0000" required error={formErrors.claimNumber} />
          <FormField label="Policy Number" id="policyNumber" value={formData.policyNumber} onChange={(value) => setFormData(prev => ({ ...prev, policyNumber: value }))} placeholder="TL-2024-0000" required error={formErrors.policyNumber} />
          <FormField label="Claimant Name" id="claimantName" value={formData.claimantName} onChange={(value) => setFormData(prev => ({ ...prev, claimantName: value }))} placeholder="Enter claimant name" required error={formErrors.claimantName} />
          <FormField label="Claim Type" id="claimType" value={formData.claimType} onChange={(value) => setFormData(prev => ({ ...prev, claimType: value }))} placeholder="e.g., Death Benefit" required error={formErrors.claimType} />
          <FormField label="Claim Amount" id="claimAmount" type="number" value={formData.claimAmount.toString()} onChange={(value) => setFormData(prev => ({ ...prev, claimAmount: parseFloat(value) || 0 }))} placeholder="Enter amount" required error={formErrors.claimAmount} />
          <FormField label="Estimated Settlement" id="estimatedSettlement" type="number" value={formData.estimatedSettlement.toString()} onChange={(value) => setFormData(prev => ({ ...prev, estimatedSettlement: parseFloat(value) || 0 }))} placeholder="Enter amount" error={formErrors.estimatedSettlement} />
          <FormField label="Assigned To" id="assignedTo" value={formData.assignedTo} onChange={(value) => setFormData(prev => ({ ...prev, assignedTo: value }))} placeholder="Investigator name" required error={formErrors.assignedTo} />
          <FormField label="Date Submitted" id="dateSubmitted" type="date" value={formData.dateSubmitted} onChange={(value) => setFormData(prev => ({ ...prev, dateSubmitted: value }))} required error={formErrors.dateSubmitted} />
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(value: Claim['status']) => setFormData(prev => ({ ...prev, status: value }))}>
              <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="investigation">Investigation</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="denied">Denied</SelectItem>
                <SelectItem value="settled">Settled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select value={formData.priority} onValueChange={(value: Claim['priority']) => setFormData(prev => ({ ...prev, priority: value }))}>
              <SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </FormModal>

      <DeleteModal open={modalType === 'delete'} onOpenChange={closeModal} title="Delete Claim" description="Are you sure you want to delete this claim? This action cannot be undone." onConfirm={handleDelete} itemName={selectedItem?.claimNumber} />
    </div>
  );
};
