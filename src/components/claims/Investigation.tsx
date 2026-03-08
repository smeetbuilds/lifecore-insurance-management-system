import React, { useState } from 'react';
import { 
  Search as SearchIcon, MoreHorizontal, Eye, UserCheck, Clock,
  AlertTriangle, CheckCircle, FileText, MapPin, Camera, Phone,
  Calendar, Edit, Trash2, Plus, Download, ArrowRight, Timer,
  BarChart3, TrendingUp, Activity
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ViewModal, FormModal, DeleteModal, InvestigationDetailView, FormField } from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { investigationSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { exportToCSV } from '@/lib/exportUtils';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from 'recharts';

interface InvestigationType {
  id: string;
  name?: string;
  caseNumber: string;
  claimNumber: string;
  claimantName: string;
  investigator: string;
  status: 'assigned' | 'in_progress' | 'field_visit' | 'report_pending' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedDate: string;
  dueDate: string;
  claimAmount: number;
}

const initialInvestigations: InvestigationType[] = [
  { id: '1', caseNumber: 'INV-2024-0089', claimNumber: 'CLM-2024-0156', claimantName: 'John Smith', investigator: 'Mike Chen', status: 'in_progress', priority: 'high', assignedDate: '2024-07-10', dueDate: '2024-07-25', claimAmount: 500000 },
  { id: '2', caseNumber: 'INV-2024-0090', claimNumber: 'CLM-2024-0157', claimantName: 'Maria Garcia', investigator: 'Sarah Johnson', status: 'field_visit', priority: 'medium', assignedDate: '2024-07-12', dueDate: '2024-07-27', claimAmount: 75000 },
  { id: '3', caseNumber: 'INV-2024-0091', claimNumber: 'CLM-2024-0158', claimantName: 'Robert Wilson', investigator: 'Lisa Rodriguez', status: 'report_pending', priority: 'urgent', assignedDate: '2024-07-08', dueDate: '2024-07-20', claimAmount: 250000 },
  { id: '4', caseNumber: 'INV-2024-0092', claimNumber: 'CLM-2024-0160', claimantName: 'Emily Davis', investigator: 'Mike Chen', status: 'assigned', priority: 'low', assignedDate: '2024-07-14', dueDate: '2024-07-30', claimAmount: 35000 },
  { id: '5', caseNumber: 'INV-2024-0093', claimNumber: 'CLM-2024-0162', claimantName: 'James Taylor', investigator: 'Sarah Johnson', status: 'completed', priority: 'high', assignedDate: '2024-07-01', dueDate: '2024-07-15', claimAmount: 180000 },
];

const emptyInvestigation: Omit<InvestigationType, 'id'> = {
  caseNumber: '', claimNumber: '', claimantName: '', investigator: '',
  status: 'assigned', priority: 'medium',
  assignedDate: new Date().toISOString().split('T')[0],
  dueDate: new Date().toISOString().split('T')[0], claimAmount: 0
};

const investigatorStats = [
  { name: 'Mike Chen', cases: 8, completed: 5, avgDays: 12 },
  { name: 'Sarah Johnson', cases: 6, completed: 4, avgDays: 10 },
  { name: 'Lisa Rodriguez', cases: 5, completed: 3, avgDays: 14 },
];

const weeklyTrend = [
  { week: 'W1', assigned: 4, completed: 3 },
  { week: 'W2', assigned: 6, completed: 5 },
  { week: 'W3', assigned: 3, completed: 4 },
  { week: 'W4', assigned: 5, completed: 2 },
];

const statusSteps = ['assigned', 'in_progress', 'field_visit', 'report_pending', 'completed'];

export const Investigation: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<InvestigationType, 'id'>>(emptyInvestigation);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [activeView, setActiveView] = useState<'table' | 'kanban'>('table');

  const {
    items: investigations, modalType, selectedItem,
    openViewModal, openAddModal, openEditModal, openDeleteModal,
    closeModal, handleAdd, handleEdit, handleDelete
  } = useEntityModals<InvestigationType>('Investigation', initialInvestigations);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      assigned: 'bg-muted text-muted-foreground border-border',
      in_progress: 'bg-primary/10 text-primary border-primary/20',
      field_visit: 'bg-secondary/10 text-secondary border-secondary/20',
      report_pending: 'bg-warning/10 text-warning border-warning/20',
      completed: 'bg-success/10 text-success border-success/20'
    };
    return variants[status] || variants.assigned;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'assigned': return <UserCheck className="w-4 h-4 text-muted-foreground" />;
      case 'in_progress': return <Clock className="w-4 h-4 text-primary" />;
      case 'field_visit': return <MapPin className="w-4 h-4 text-secondary" />;
      case 'report_pending': return <FileText className="w-4 h-4 text-warning" />;
      case 'completed': return <CheckCircle className="w-4 h-4 text-success" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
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

  const getDaysRemaining = (dueDate: string) => {
    const diff = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000);
    if (diff < 0) return { text: `${Math.abs(diff)}d overdue`, color: 'text-destructive' };
    if (diff <= 3) return { text: `${diff}d left`, color: 'text-warning' };
    return { text: `${diff}d left`, color: 'text-muted-foreground' };
  };

  const filteredInvestigations = investigations.filter(inv => {
    const matchesSearch = inv.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) || inv.claimantName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || inv.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleOpenAdd = () => {
    const newCaseNumber = `INV-2024-${String(investigations.length + 92).padStart(4, '0')}`;
    setFormData({ ...emptyInvestigation, caseNumber: newCaseNumber });
    setFormErrors({});
    openAddModal();
  };

  const handleOpenEdit = (inv: InvestigationType) => {
    setFormData({ caseNumber: inv.caseNumber, claimNumber: inv.claimNumber, claimantName: inv.claimantName, investigator: inv.investigator, status: inv.status, priority: inv.priority, assignedDate: inv.assignedDate, dueDate: inv.dueDate, claimAmount: inv.claimAmount });
    setFormErrors({});
    openEditModal(inv);
  };

  const handleSubmit = () => {
    const validation = validateFormData(investigationSchema, formData);
    if (!validation.success && 'errors' in validation) {
      setFormErrors(validation.errors);
      toast({ title: "Validation Error", description: "Please fix the errors in the form.", variant: "destructive" });
      return;
    }
    setFormErrors({});
    if (modalType === 'add') handleAdd({ ...formData, id: '', name: formData.caseNumber } as InvestigationType);
    else if (modalType === 'edit' && selectedItem) handleEdit({ ...selectedItem, ...formData });
  };

  const totalAmount = investigations.reduce((s, i) => s + i.claimAmount, 0);

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Claims Investigation</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Manage claim investigations, field visits, and evidence collection
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToCSV(investigations as any[], [{ key: 'caseNumber', label: 'Case' }, { key: 'claimantName', label: 'Claimant' }, { key: 'status', label: 'Status' }, { key: 'priority', label: 'Priority' }, { key: 'claimAmount', label: 'Amount' }], 'investigations')}>
            <Download className="w-4 h-4 sm:mr-1" /><span className="hidden sm:inline">Export</span>
          </Button>
          <Button onClick={handleOpenAdd} size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground">
            <Plus className="w-4 h-4 mr-1" /> New Case
          </Button>
        </div>
      </div>

      {/* Quick Stats with visual flair */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Active Cases', value: investigations.filter(i => i.status !== 'completed').length, icon: SearchIcon, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Field Visits', value: investigations.filter(i => i.status === 'field_visit').length, icon: MapPin, color: 'text-secondary', bg: 'bg-secondary/10' },
          { label: 'Reports Due', value: investigations.filter(i => i.status === 'report_pending').length, icon: FileText, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Urgent', value: investigations.filter(i => i.priority === 'urgent').length, icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10' },
          { label: 'Total Exposure', value: `$${(totalAmount / 1000).toFixed(0)}K`, icon: BarChart3, color: 'text-primary', bg: 'bg-primary/10' },
        ].map((stat) => (
          <Card key={stat.label} className="card-enhanced group hover:shadow-floating transition-all">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-2 mb-1">
                <div className={cn('p-1.5 rounded-lg', stat.bg)}>
                  <stat.icon className={cn('w-4 h-4', stat.color)} />
                </div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
              <p className={cn('text-lg sm:text-2xl font-bold', typeof stat.value === 'number' ? '' : '')}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="cases" className="space-y-4">
        <TabsList>
          <TabsTrigger value="cases" className="text-xs sm:text-sm">
            <FileText className="w-3.5 h-3.5 mr-1" />Cases
          </TabsTrigger>
          <TabsTrigger value="timeline" className="text-xs sm:text-sm">
            <Activity className="w-3.5 h-3.5 mr-1" />Timeline
          </TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm">
            <BarChart3 className="w-3.5 h-3.5 mr-1" />Analytics
          </TabsTrigger>
        </TabsList>

        {/* Cases Tab */}
        <TabsContent value="cases">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">Investigation Cases</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Track investigation progress and manage case assignments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <div className="relative flex-1">
                    <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input placeholder="Search cases..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="assigned">Assigned</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="field_visit">Field Visit</SelectItem>
                      <SelectItem value="report_pending">Report Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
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

                {/* Mobile Card View */}
                <div className="block lg:hidden space-y-3">
                  {filteredInvestigations.map((inv) => {
                    const due = getDaysRemaining(inv.dueDate);
                    return (
                      <Card key={inv.id} className="p-3 sm:p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium text-sm">{inv.caseNumber}</p>
                            <p className="text-xs text-muted-foreground">{inv.claimantName}</p>
                          </div>
                          <Badge className={cn(getPriorityBadge(inv.priority), 'text-xs')}>{inv.priority.toUpperCase()}</Badge>
                        </div>
                        {/* Status stepper */}
                        <div className="flex items-center gap-0.5 my-2">
                          {statusSteps.map((step, i) => {
                            const currentIdx = statusSteps.indexOf(inv.status);
                            return (
                              <div key={step} className={cn('h-1 flex-1 rounded-full transition-colors', i <= currentIdx ? 'bg-primary' : 'bg-muted')} />
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between text-xs mb-2">
                          <Badge className={cn(getStatusBadge(inv.status), 'text-xs')}>
                            <div className="flex items-center gap-1">{getStatusIcon(inv.status)}<span className="capitalize">{inv.status.replace('_', ' ')}</span></div>
                          </Badge>
                          <span className={cn('text-xs font-medium flex items-center gap-0.5', due.color)}>
                            <Timer className="w-3 h-3" />{due.text}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div><span className="text-muted-foreground">Investigator:</span><p className="font-medium truncate">{inv.investigator}</p></div>
                          <div><span className="text-muted-foreground">Amount:</span><p className="font-medium">${inv.claimAmount.toLocaleString()}</p></div>
                        </div>
                        <div className="flex justify-end mt-3 gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openViewModal(inv)}><Eye className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(inv)}><Edit className="w-3.5 h-3.5" /></Button>
                          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => openDeleteModal(inv)}><Trash2 className="w-3.5 h-3.5" /></Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>

                {/* Desktop Table View */}
                <div className="hidden lg:block rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Case #</TableHead>
                        <TableHead>Claimant</TableHead>
                        <TableHead className="hidden xl:table-cell">Investigator</TableHead>
                        <TableHead>Progress</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead className="hidden xl:table-cell">Due</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInvestigations.map((inv) => {
                        const due = getDaysRemaining(inv.dueDate);
                        const currentIdx = statusSteps.indexOf(inv.status);
                        const pct = ((currentIdx + 1) / statusSteps.length) * 100;
                        return (
                          <TableRow key={inv.id} className="hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => openViewModal(inv)}>
                            <TableCell className="font-medium">{inv.caseNumber}</TableCell>
                            <TableCell>{inv.claimantName}</TableCell>
                            <TableCell className="hidden xl:table-cell">{inv.investigator}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2 min-w-[140px]">
                                <Progress value={pct} className="h-1.5 flex-1" />
                                <Badge className={cn(getStatusBadge(inv.status), 'text-[10px] whitespace-nowrap')}>
                                  {inv.status.replace('_', ' ')}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={getPriorityBadge(inv.priority)}>{inv.priority.toUpperCase()}</Badge>
                            </TableCell>
                            <TableCell className="font-medium">${inv.claimAmount.toLocaleString()}</TableCell>
                            <TableCell className="hidden xl:table-cell">
                              <span className={cn('text-xs font-medium flex items-center gap-1', due.color)}>
                                <Timer className="w-3 h-3" />{due.text}
                              </span>
                            </TableCell>
                            <TableCell onClick={(e) => e.stopPropagation()}>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => openViewModal(inv)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleOpenEdit(inv)}><Edit className="mr-2 h-4 w-4" />Edit Case</DropdownMenuItem>
                                  <DropdownMenuItem><Camera className="mr-2 h-4 w-4" />Add Evidence</DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => openDeleteModal(inv)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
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

            {/* Investigation Metrics Sidebar */}
            <Card className="card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Completion Rate', value: 82, color: 'text-success' },
                  { label: 'On-Time Delivery', value: 91, color: 'text-primary' },
                  { label: 'Evidence Quality', value: 88, color: 'text-secondary' },
                ].map((m) => (
                  <div key={m.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="font-medium">{m.label}</span>
                      <span className={cn('font-bold', m.color)}>{m.value}%</span>
                    </div>
                    <Progress value={m.value} className="h-2" />
                  </div>
                ))}

                <div className="pt-3 border-t">
                  <h4 className="font-medium mb-3 text-sm">Investigator Workload</h4>
                  <div className="space-y-3">
                    {investigatorStats.map((inv) => (
                      <div key={inv.name} className="p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium">{inv.name}</span>
                          <Badge variant="secondary" className="text-xs">{inv.cases} cases</Badge>
                        </div>
                        <div className="flex gap-3 text-xs text-muted-foreground">
                          <span>{inv.completed} done</span>
                          <span>Avg {inv.avgDays}d</span>
                        </div>
                        <Progress value={(inv.completed / inv.cases) * 100} className="h-1 mt-1.5" />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <Card className="card-enhanced">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Investigation Timeline</CardTitle>
              <CardDescription>Visual progress of active cases</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {investigations.filter(i => i.status !== 'completed').map((inv) => {
                  const currentIdx = statusSteps.indexOf(inv.status);
                  const due = getDaysRemaining(inv.dueDate);
                  return (
                    <div key={inv.id} className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <span className="font-bold text-sm">{inv.caseNumber}</span>
                          <span className="text-muted-foreground text-sm ml-2">— {inv.claimantName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getPriorityBadge(inv.priority)}>{inv.priority}</Badge>
                          <span className={cn('text-xs font-medium', due.color)}>{due.text}</span>
                        </div>
                      </div>
                      {/* Visual stepper */}
                      <div className="flex items-center gap-1 relative">
                        {statusSteps.map((step, i) => (
                          <React.Fragment key={step}>
                            <div className={cn('flex flex-col items-center z-10', i <= currentIdx ? 'text-primary' : 'text-muted-foreground/40')}>
                              <div className={cn('w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all',
                                i < currentIdx ? 'bg-primary border-primary text-primary-foreground' :
                                i === currentIdx ? 'border-primary bg-primary/10' :
                                'border-muted bg-muted/30'
                              )}>
                                {i < currentIdx ? <CheckCircle className="w-4 h-4" /> : getStatusIcon(step)}
                              </div>
                              <span className="text-[9px] mt-1 capitalize whitespace-nowrap">{step.replace('_', ' ')}</span>
                            </div>
                            {i < statusSteps.length - 1 && (
                              <div className={cn('flex-1 h-0.5 rounded-full -mt-3', i < currentIdx ? 'bg-primary' : 'bg-muted')} />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Weekly Case Flow</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="week" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="assigned" name="Assigned" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="completed" name="Completed" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Status Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {statusSteps.map((step) => {
                    const count = investigations.filter(i => i.status === step).length;
                    const pct = (count / investigations.length) * 100;
                    return (
                      <div key={step} className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="capitalize font-medium flex items-center gap-1.5">{getStatusIcon(step)} {step.replace('_', ' ')}</span>
                          <span className="text-muted-foreground">{count} ({Math.round(pct)}%)</span>
                        </div>
                        <Progress value={pct} className="h-2" />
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
      <ViewModal open={modalType === 'view'} onOpenChange={closeModal} title="Investigation Details" description="Complete investigation case information">
        <InvestigationDetailView investigation={selectedItem} />
      </ViewModal>

      <FormModal open={modalType === 'add' || modalType === 'edit'} onOpenChange={closeModal} title={modalType === 'add' ? 'New Investigation' : 'Edit Investigation'} description={modalType === 'add' ? 'Enter investigation details' : 'Update investigation information'} onSubmit={handleSubmit} isEditing={modalType === 'edit'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Case Number" id="caseNumber" value={formData.caseNumber} onChange={(value) => setFormData(prev => ({ ...prev, caseNumber: value }))} placeholder="INV-2024-0000" required />
          <FormField label="Claim Number" id="claimNumber" value={formData.claimNumber} onChange={(value) => setFormData(prev => ({ ...prev, claimNumber: value }))} placeholder="CLM-2024-0000" required />
          <FormField label="Claimant Name" id="claimantName" value={formData.claimantName} onChange={(value) => setFormData(prev => ({ ...prev, claimantName: value }))} placeholder="Enter claimant name" required />
          <FormField label="Investigator" id="investigator" value={formData.investigator} onChange={(value) => setFormData(prev => ({ ...prev, investigator: value }))} placeholder="Enter investigator name" required />
          <FormField label="Claim Amount" id="claimAmount" type="number" value={formData.claimAmount.toString()} onChange={(value) => setFormData(prev => ({ ...prev, claimAmount: parseFloat(value) || 0 }))} placeholder="Enter amount" required />
          <FormField label="Due Date" id="dueDate" type="date" value={formData.dueDate} onChange={(value) => setFormData(prev => ({ ...prev, dueDate: value }))} required />
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(value: InvestigationType['status']) => setFormData(prev => ({ ...prev, status: value }))}>
              <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="field_visit">Field Visit</SelectItem>
                <SelectItem value="report_pending">Report Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select value={formData.priority} onValueChange={(value: InvestigationType['priority']) => setFormData(prev => ({ ...prev, priority: value }))}>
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

      <DeleteModal open={modalType === 'delete'} onOpenChange={closeModal} title="Delete Investigation" description="Are you sure you want to delete this investigation case? This action cannot be undone." onConfirm={handleDelete} itemName={selectedItem?.caseNumber} />
    </div>
  );
};
