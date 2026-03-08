import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  DollarSign, Search, MoreHorizontal, Eye, Edit, CheckCircle, Clock,
  AlertCircle, FileText, CreditCard, TrendingUp, Download, Send, Plus,
  Trash2, BarChart3, ArrowUpRight, Zap, Activity, PieChart as PieChartIcon,
  Banknote, Timer, Users, ArrowDownRight, ExternalLink
} from 'lucide-react';
import { exportToCSV, exportToPDF, settlementColumns } from '@/lib/exportUtils';
import { useCurrency } from '@/contexts/CurrencyContext';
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
import { ViewModal, FormModal, DeleteModal, SettlementDetailView, FormField } from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { settlementSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';

interface SettlementType {
  id: string;
  name?: string;
  claimNumber: string;
  claimantName: string;
  approvedAmount: number;
  settlementAmount: number;
  status: 'pending_approval' | 'approved' | 'processing' | 'paid' | 'on_hold';
  paymentMethod: string;
  approvedDate: string;
  paymentDate: string | null;
}

const initialSettlements: SettlementType[] = [
  { id: '1', claimNumber: 'CLM-2024-0155', claimantName: 'John Smith', approvedAmount: 500000, settlementAmount: 500000, status: 'paid', paymentMethod: 'Bank Transfer', approvedDate: '2024-07-10', paymentDate: '2024-07-15' },
  { id: '2', claimNumber: 'CLM-2024-0156', claimantName: 'Maria Garcia', approvedAmount: 75000, settlementAmount: 65000, status: 'processing', paymentMethod: 'Check', approvedDate: '2024-07-12', paymentDate: null },
  { id: '3', claimNumber: 'CLM-2024-0157', claimantName: 'Robert Wilson', approvedAmount: 250000, settlementAmount: 250000, status: 'pending_approval', paymentMethod: 'Bank Transfer', approvedDate: '2024-07-14', paymentDate: null },
  { id: '4', claimNumber: 'CLM-2024-0158', claimantName: 'Emily Davis', approvedAmount: 150000, settlementAmount: 140000, status: 'approved', paymentMethod: 'Direct Deposit', approvedDate: '2024-07-16', paymentDate: null },
  { id: '5', claimNumber: 'CLM-2024-0159', claimantName: 'James Taylor', approvedAmount: 320000, settlementAmount: 310000, status: 'paid', paymentMethod: 'Bank Transfer', approvedDate: '2024-07-08', paymentDate: '2024-07-12' },
  { id: '6', claimNumber: 'CLM-2024-0160', claimantName: 'Anna Brown', approvedAmount: 45000, settlementAmount: 45000, status: 'on_hold', paymentMethod: 'Check', approvedDate: '2024-07-18', paymentDate: null },
];

const emptySettlement: Omit<SettlementType, 'id'> = {
  claimNumber: '', claimantName: '', approvedAmount: 0, settlementAmount: 0,
  status: 'pending_approval', paymentMethod: 'Bank Transfer', approvedDate: new Date().toISOString().split('T')[0], paymentDate: null,
};

const paymentTrend = [
  { month: 'Jan', paid: 420000, pending: 180000 },
  { month: 'Feb', paid: 550000, pending: 120000 },
  { month: 'Mar', paid: 380000, pending: 200000 },
  { month: 'Apr', paid: 620000, pending: 150000 },
  { month: 'May', paid: 480000, pending: 170000 },
  { month: 'Jun', paid: 710000, pending: 90000 },
  { month: 'Jul', paid: 530000, pending: 250000 },
];

const methodDistribution = [
  { name: 'Bank Transfer', value: 58, color: 'hsl(var(--primary))' },
  { name: 'Check', value: 22, color: 'hsl(var(--warning))' },
  { name: 'Direct Deposit', value: 15, color: 'hsl(var(--success))' },
  { name: 'Wire Transfer', value: 5, color: 'hsl(var(--secondary))' },
];

const paymentPipeline = ['pending_approval', 'approved', 'processing', 'paid'];

export const Settlement: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<SettlementType, 'id'>>(emptySettlement);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const {
    items: settlements, modalType, selectedItem,
    openViewModal, openAddModal, openEditModal, openDeleteModal,
    closeModal, handleAdd, handleEdit, handleDelete
  } = useEntityModals<SettlementType>('Settlement', initialSettlements);

  const navigate = useNavigate();

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending_approval: 'bg-warning/10 text-warning border-warning/20',
      approved: 'bg-primary/10 text-primary border-primary/20',
      processing: 'bg-secondary/10 text-secondary border-secondary/20',
      paid: 'bg-success/10 text-success border-success/20',
      on_hold: 'bg-destructive/10 text-destructive border-destructive/20'
    };
    return variants[status] || variants.pending_approval;
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, React.ReactNode> = {
      pending_approval: <Clock className="w-4 h-4 text-warning" />,
      approved: <CheckCircle className="w-4 h-4 text-primary" />,
      processing: <Timer className="w-4 h-4 text-secondary" />,
      paid: <CheckCircle className="w-4 h-4 text-success" />,
      on_hold: <AlertCircle className="w-4 h-4 text-destructive" />,
    };
    return icons[status] || <Clock className="w-4 h-4 text-muted-foreground" />;
  };

  const filteredSettlements = useMemo(() => settlements.filter(s => {
    const matchesSearch = s.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) || s.claimantName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [settlements, searchTerm, statusFilter]);

  const totalPaid = settlements.filter(s => s.status === 'paid').reduce((sum, s) => sum + s.settlementAmount, 0);
  const totalPending = settlements.filter(s => s.status !== 'paid' && s.status !== 'on_hold').reduce((sum, s) => sum + s.settlementAmount, 0);
  const avgProcessing = 3.5;
  const accuracyRate = settlements.length > 0 ? Math.round((settlements.filter(s => s.approvedAmount === s.settlementAmount).length / settlements.length) * 100) : 0;

  const handleOpenAdd = () => { setFormData(emptySettlement); setFormErrors({}); openAddModal(); };
  const handleOpenEdit = (s: SettlementType) => {
    setFormData({ claimNumber: s.claimNumber, claimantName: s.claimantName, approvedAmount: s.approvedAmount, settlementAmount: s.settlementAmount, status: s.status, paymentMethod: s.paymentMethod, approvedDate: s.approvedDate, paymentDate: s.paymentDate });
    setFormErrors({}); openEditModal(s);
  };
  const handleSubmit = () => {
    const validation = validateFormData(settlementSchema, formData);
    if (!validation.success && 'errors' in validation) { setFormErrors(validation.errors); toast({ title: "Validation Error", description: "Please fix the errors in the form.", variant: "destructive" }); return; }
    setFormErrors({});
    if (modalType === 'add') handleAdd({ ...formData, id: '', name: formData.claimNumber } as SettlementType);
    else if (modalType === 'edit' && selectedItem) handleEdit({ ...selectedItem, ...formData });
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Claims Settlement</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Process claim payouts and manage settlement workflows</p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><Download className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Export</span></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Settlements</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredSettlements as unknown as Record<string, unknown>[], settlementColumns, 'settlements')}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredSettlements as unknown as Record<string, unknown>[], settlementColumns, 'Settlement Report', 'settlements')}>Export as PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" variant="outline" onClick={() => toast({ title: "Batch Processing", description: `Processing ${settlements.filter(s => s.status === 'approved').length} approved settlements for payment...` })}>
            <Send className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Process Batch</span>
          </Button>
          <Button onClick={handleOpenAdd} size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground">
            <Plus className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Add Settlement</span>
          </Button>
        </div>
      </div>

      {/* Payment Pipeline */}
      <Card className="card-enhanced">
        <CardContent className="p-3 sm:p-4">
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-1">
            {paymentPipeline.map((stage, i) => {
              const count = settlements.filter(s => s.status === stage).length;
              const amount = settlements.filter(s => s.status === stage).reduce((s, v) => s + v.settlementAmount, 0);
              return (
                <React.Fragment key={stage}>
                  <button onClick={() => setStatusFilter(statusFilter === stage ? 'all' : stage)}
                    className={cn('flex-1 min-w-[110px] p-2 sm:p-3 rounded-lg text-center transition-all cursor-pointer border',
                      statusFilter === stage ? 'border-primary bg-primary/10 shadow-sm' : 'border-transparent hover:bg-muted/50')}>
                    <div className="flex items-center justify-center gap-1 mb-1">
                      {getStatusIcon(stage)}<span className="text-[10px] sm:text-xs font-medium capitalize">{stage.replace('_', ' ')}</span>
                    </div>
                    <p className="text-lg sm:text-xl font-bold">{count}</p>
                    <p className="text-[10px] text-muted-foreground">{formatCurrency(amount, true)}</p>
                  </button>
                  {i < paymentPipeline.length - 1 && <ArrowUpRight className="w-4 h-4 text-muted-foreground/40 shrink-0 rotate-45" />}
                </React.Fragment>
              );
            })}
            {/* On Hold */}
            <div className="min-w-[100px] p-2 sm:p-3 rounded-lg text-center border border-destructive/20 bg-destructive/5">
              <div className="flex items-center justify-center gap-1 mb-1">
                <AlertCircle className="w-3.5 h-3.5 text-destructive" /><span className="text-[10px] sm:text-xs font-medium text-destructive">On Hold</span>
              </div>
              <p className="text-lg sm:text-xl font-bold text-destructive">{settlements.filter(s => s.status === 'on_hold').length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 sm:gap-3">
        {[
          { label: 'Total Paid', value: formatCurrency(totalPaid, true), icon: Banknote, color: 'text-success', bg: 'bg-success/10' },
          { label: 'Pending Payout', value: formatCurrency(totalPending, true), icon: Clock, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Avg. Processing', value: `${avgProcessing}d`, icon: Timer, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Accuracy Rate', value: `${accuracyRate}%`, icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
          { label: 'On Hold', value: settlements.filter(s => s.status === 'on_hold').length, icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
        ].map(stat => (
          <Card key={stat.label} className="card-enhanced hover-lift">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1.5 rounded-lg', stat.bg)}><stat.icon className={cn('w-3.5 h-3.5', stat.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <p className={cn('text-lg sm:text-xl font-bold', stat.color)}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="queue" className="space-y-4">
        <TabsList className="inline-flex w-auto">
          <TabsTrigger value="queue" className="text-xs sm:text-sm gap-1"><FileText className="w-3.5 h-3.5" />Queue</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm gap-1"><BarChart3 className="w-3.5 h-3.5" />Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="queue">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">Settlement Queue</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Track and process claim settlements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input placeholder="Search settlements..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Filter by status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="pending_approval">Pending Approval</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="on_hold">On Hold</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-xs text-muted-foreground mb-3">{filteredSettlements.length} of {settlements.length} settlements</div>

                {/* Mobile Cards */}
                <div className="block lg:hidden space-y-3">
                  {filteredSettlements.map((s) => (
                    <Card key={s.id} className="p-3 sm:p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div><p className="font-medium text-sm">{s.claimNumber}</p><p className="text-xs text-muted-foreground">{s.claimantName}</p></div>
                        <Badge className={cn(getStatusBadge(s.status), 'text-xs')}><div className="flex items-center gap-1">{getStatusIcon(s.status)}<span className="capitalize">{s.status.replace('_', ' ')}</span></div></Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div><span className="text-muted-foreground">Approved:</span><p className="font-medium">{formatCurrency(s.approvedAmount)}</p></div>
                        <div><span className="text-muted-foreground">Settlement:</span><p className="font-bold text-primary">{formatCurrency(s.settlementAmount)}</p></div>
                        <div><span className="text-muted-foreground">Method:</span><p className="font-medium flex items-center gap-1"><CreditCard className="w-3 h-3" />{s.paymentMethod}</p></div>
                        <div><span className="text-muted-foreground">Date:</span><p className="font-medium">{new Date(s.approvedDate).toLocaleDateString()}</p></div>
                      </div>
                      <div className="flex justify-end mt-3 gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openViewModal(s)}><Eye className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(s)}><Edit className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => openDeleteModal(s)}><Trash2 className="w-3.5 h-3.5" /></Button>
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
                        <TableHead className="hidden xl:table-cell">Approved</TableHead>
                        <TableHead>Settlement</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="hidden xl:table-cell">Method</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSettlements.map((s) => (
                        <TableRow key={s.id} className="hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => openViewModal(s)}>
                          <TableCell className="font-medium">{s.claimNumber}</TableCell>
                          <TableCell>{s.claimantName}</TableCell>
                          <TableCell className="hidden xl:table-cell">{formatCurrency(s.approvedAmount)}</TableCell>
                          <TableCell className="font-bold">{formatCurrency(s.settlementAmount)}</TableCell>
                          <TableCell><Badge className={getStatusBadge(s.status)}><div className="flex items-center gap-1">{getStatusIcon(s.status)}<span className="capitalize">{s.status.replace('_', ' ')}</span></div></Badge></TableCell>
                          <TableCell className="hidden xl:table-cell"><div className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-muted-foreground" />{s.paymentMethod}</div></TableCell>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => openViewModal(s)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleOpenEdit(s)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => openDeleteModal(s)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Sidebar */}
            <div className="space-y-4">
              <Card className="card-enhanced">
                <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Performance Metrics</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { label: 'On-Time Payment', value: 94, color: 'text-success' },
                    { label: 'First-Time Success', value: 98, color: 'text-primary' },
                    { label: 'Customer Satisfaction', value: 92, color: 'text-success' },
                    { label: 'Dispute Resolution', value: 85, color: 'text-warning' },
                  ].map(m => (
                    <div key={m.label} className="space-y-1">
                      <div className="flex justify-between text-xs"><span className="font-medium">{m.label}</span><span className={cn('font-bold', m.color)}>{m.value}%</span></div>
                      <Progress value={m.value} className="h-1.5" />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="card-enhanced">
                <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Zap className="w-4 h-4 text-primary" />Quick Actions</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {[
                    { label: 'Settlement Report', icon: FileText, msg: 'Generating settlement report...' },
                    { label: 'Export Payments', icon: Download, msg: 'Exporting payment records...' },
                    { label: 'Send Reminders', icon: Send, msg: 'Sending payment reminders to pending claimants...' },
                    { label: 'Reconciliation', icon: CheckCircle, msg: 'Starting payment reconciliation process...' },
                  ].map(a => (
                    <Button key={a.label} variant="outline" size="sm" className="w-full justify-start text-xs"
                      onClick={() => toast({ title: a.label, description: a.msg })}>
                      <a.icon className="w-3.5 h-3.5 mr-2" />{a.label}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Payment Trend */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Payment Trend</CardTitle>
                <CardDescription className="text-xs">Monthly paid vs pending amounts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={paymentTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => `$${value.toLocaleString()}`} />
                      <Area type="monotone" dataKey="paid" name="Paid" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.15} strokeWidth={2} />
                      <Area type="monotone" dataKey="pending" name="Pending" stroke="hsl(var(--warning))" fill="hsl(var(--warning))" fillOpacity={0.15} strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Payment Method Distribution */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><PieChartIcon className="w-4 h-4 text-primary" />Payment Methods</CardTitle>
                <CardDescription className="text-xs">Distribution by payment channel</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={methodDistribution} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={3}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {methodDistribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Processing Speed */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Timer className="w-4 h-4 text-primary" />Processing Speed Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Approval → Processing', days: 1.2, target: 2, status: 'on-track' },
                    { label: 'Processing → Payment', days: 2.3, target: 3, status: 'on-track' },
                    { label: 'Total Cycle Time', days: 3.5, target: 5, status: 'on-track' },
                    { label: 'Dispute Resolution', days: 7.8, target: 7, status: 'warning' },
                  ].map(m => (
                    <div key={m.label} className={cn('p-3 rounded-lg border', m.status === 'on-track' ? 'border-success/20 bg-success/5' : 'border-warning/20 bg-warning/5')}>
                      <p className="text-xs text-muted-foreground mb-1">{m.label}</p>
                      <p className={cn('text-xl font-bold', m.status === 'on-track' ? 'text-success' : 'text-warning')}>{m.days}d</p>
                      <p className="text-[10px] text-muted-foreground">Target: {m.target}d</p>
                      <Progress value={(m.target / m.days) * 50} className="h-1 mt-1" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <ViewModal open={modalType === 'view'} onOpenChange={closeModal} title="Settlement Details" description="Complete settlement information">
        <SettlementDetailView settlement={selectedItem} />
        {selectedItem && (
          <div className="mt-4 p-3 rounded-lg border bg-muted/10">
            <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/processing'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Claims Processing
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/fraud'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Fraud Detection
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/policy-admin/lifecycle'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />View Policy
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/financials/ledger'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />General Ledger
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/financials/insurance'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Insurance Accounting
              </Button>
            </div>
          </div>
        )}
      </ViewModal>
      <FormModal open={modalType === 'add' || modalType === 'edit'} onOpenChange={closeModal} title={modalType === 'add' ? 'Add Settlement' : 'Edit Settlement'} description={modalType === 'add' ? 'Enter settlement details' : 'Update settlement information'} onSubmit={handleSubmit} isEditing={modalType === 'edit'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Claim Number" id="claimNumber" value={formData.claimNumber} onChange={(v) => setFormData(p => ({ ...p, claimNumber: v }))} placeholder="CLM-2024-0000" required error={formErrors.claimNumber} />
          <FormField label="Claimant Name" id="claimantName" value={formData.claimantName} onChange={(v) => setFormData(p => ({ ...p, claimantName: v }))} placeholder="Enter name" required error={formErrors.claimantName} />
          <FormField label="Approved Amount" id="approvedAmount" type="number" value={formData.approvedAmount.toString()} onChange={(v) => setFormData(p => ({ ...p, approvedAmount: parseFloat(v) || 0 }))} required error={formErrors.approvedAmount} />
          <FormField label="Settlement Amount" id="settlementAmount" type="number" value={formData.settlementAmount.toString()} onChange={(v) => setFormData(p => ({ ...p, settlementAmount: parseFloat(v) || 0 }))} required error={formErrors.settlementAmount} />
          <FormField label="Approved Date" id="approvedDate" type="date" value={formData.approvedDate} onChange={(v) => setFormData(p => ({ ...p, approvedDate: v }))} required error={formErrors.approvedDate} />
          <div className="space-y-2">
            <Label htmlFor="paymentMethod">Payment Method <span className="text-destructive">*</span></Label>
            <Select value={formData.paymentMethod} onValueChange={(v) => setFormData(p => ({ ...p, paymentMethod: v }))}>
              <SelectTrigger><SelectValue placeholder="Select method" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                <SelectItem value="Check">Check</SelectItem>
                <SelectItem value="Direct Deposit">Direct Deposit</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status <span className="text-destructive">*</span></Label>
            <Select value={formData.status} onValueChange={(v: SettlementType['status']) => setFormData(p => ({ ...p, status: v }))}>
              <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pending_approval">Pending Approval</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="on_hold">On Hold</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </FormModal>
      <DeleteModal open={modalType === 'delete'} onOpenChange={closeModal} title="Delete Settlement" description="Are you sure you want to delete this settlement? This action cannot be undone." onConfirm={handleDelete} itemName={selectedItem?.claimNumber} />
    </div>
  );
};
