import React, { useState, useMemo } from 'react';
import { 
  FileText, Search, MoreHorizontal, Eye, Download, Upload, CheckCircle,
  Clock, AlertTriangle, Calendar, Send, Shield, Activity, BarChart3,
  Bell, ChevronRight, RefreshCw, Target, Zap
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface Report {
  id: string;
  reportName: string;
  reportType: string;
  frequency: string;
  dueDate: string;
  status: 'submitted' | 'pending' | 'in_progress' | 'overdue';
  submittedDate: string | null;
  regulator: string;
  completionPct: number;
  priority: 'high' | 'medium' | 'low';
}

const mockReports: Report[] = [
  { id: '1', reportName: 'Annual Statement', reportType: 'Financial', frequency: 'Annual', dueDate: '2024-03-01', status: 'submitted', submittedDate: '2024-02-28', regulator: 'State Insurance Dept', completionPct: 100, priority: 'high' },
  { id: '2', reportName: 'Quarterly Financial Report', reportType: 'Financial', frequency: 'Quarterly', dueDate: '2024-08-15', status: 'in_progress', submittedDate: null, regulator: 'State Insurance Dept', completionPct: 72, priority: 'high' },
  { id: '3', reportName: 'Risk-Based Capital Report', reportType: 'Capital', frequency: 'Annual', dueDate: '2024-03-01', status: 'submitted', submittedDate: '2024-02-25', regulator: 'NAIC', completionPct: 100, priority: 'high' },
  { id: '4', reportName: 'Claims Statistics Report', reportType: 'Statistical', frequency: 'Monthly', dueDate: '2024-07-15', status: 'overdue', submittedDate: null, regulator: 'State Insurance Dept', completionPct: 45, priority: 'high' },
  { id: '5', reportName: 'Actuarial Opinion Summary', reportType: 'Actuarial', frequency: 'Annual', dueDate: '2024-06-30', status: 'submitted', submittedDate: '2024-06-28', regulator: 'NAIC', completionPct: 100, priority: 'medium' },
  { id: '6', reportName: 'Market Conduct Report', reportType: 'Compliance', frequency: 'Annual', dueDate: '2024-09-30', status: 'pending', submittedDate: null, regulator: 'State Insurance Dept', completionPct: 15, priority: 'medium' },
  { id: '7', reportName: 'Investment Portfolio Report', reportType: 'Financial', frequency: 'Quarterly', dueDate: '2024-08-15', status: 'in_progress', submittedDate: null, regulator: 'State Insurance Dept', completionPct: 58, priority: 'medium' },
  { id: '8', reportName: 'Anti-Money Laundering Report', reportType: 'Compliance', frequency: 'Quarterly', dueDate: '2024-09-01', status: 'pending', submittedDate: null, regulator: 'FinCEN', completionPct: 0, priority: 'high' },
];

const complianceTimeline = [
  { month: 'Jul', submitted: 3, due: 4, overdue: 1 },
  { month: 'Aug', submitted: 0, due: 3, overdue: 0 },
  { month: 'Sep', submitted: 0, due: 2, overdue: 0 },
  { month: 'Oct', submitted: 0, due: 1, overdue: 0 },
  { month: 'Nov', submitted: 0, due: 2, overdue: 0 },
  { month: 'Dec', submitted: 0, due: 3, overdue: 0 },
];

export const RegulatoryReports: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      submitted: 'bg-success/10 text-success border-success/20',
      pending: 'bg-warning/10 text-warning border-warning/20',
      in_progress: 'bg-primary/10 text-primary border-primary/20',
      overdue: 'bg-destructive/10 text-destructive border-destructive/20',
    };
    return variants[status] || variants.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted': return <CheckCircle className="w-3.5 h-3.5 text-success" />;
      case 'pending': return <Clock className="w-3.5 h-3.5 text-warning" />;
      case 'in_progress': return <RefreshCw className="w-3.5 h-3.5 text-primary" />;
      case 'overdue': return <AlertTriangle className="w-3.5 h-3.5 text-destructive" />;
      default: return <Clock className="w-3.5 h-3.5 text-muted-foreground" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    const v: Record<string, string> = {
      high: 'bg-destructive/10 text-destructive border-destructive/20',
      medium: 'bg-warning/10 text-warning border-warning/20',
      low: 'bg-muted text-muted-foreground border-border',
    };
    return v[priority] || v.low;
  };

  const filteredReports = useMemo(() => mockReports.filter(report => {
    const matchesSearch = report.reportName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [searchTerm, statusFilter]);

  const stats = {
    total: mockReports.length,
    submitted: mockReports.filter(r => r.status === 'submitted').length,
    inProgress: mockReports.filter(r => r.status === 'in_progress').length,
    overdue: mockReports.filter(r => r.status === 'overdue').length,
    pending: mockReports.filter(r => r.status === 'pending').length,
    complianceRate: Math.round((mockReports.filter(r => r.status === 'submitted').length / mockReports.length) * 100),
  };

  const getDaysUntilDue = (dueDate: string) => {
    const diff = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000);
    if (diff < 0) return { text: `${Math.abs(diff)}d overdue`, color: 'text-destructive' };
    if (diff <= 7) return { text: `${diff}d left`, color: 'text-warning' };
    if (diff <= 30) return { text: `${diff}d left`, color: 'text-muted-foreground' };
    return { text: `${diff}d left`, color: 'text-muted-foreground' };
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Regulatory Reports</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Manage, track, and submit regulatory filings and compliance reports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast({ title: 'Template Downloaded', description: 'Regulatory report template downloaded.' })}>
            <Download className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Template</span>
          </Button>
          <Button size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground" onClick={() => toast({ title: 'Submit Report', description: 'Select a report to submit.' })}>
            <Upload className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Submit Report</span>
          </Button>
        </div>
      </div>

      {/* Overdue Alert */}
      {stats.overdue > 0 && (
        <div className="p-3 rounded-lg border border-destructive/30 bg-destructive/5 flex items-center gap-3 animate-fade-in">
          <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">{stats.overdue} overdue report{stats.overdue > 1 ? 's' : ''} require immediate attention</p>
            <p className="text-xs text-muted-foreground">Failure to submit may result in regulatory penalties.</p>
          </div>
          <Button size="sm" variant="destructive" className="text-xs shrink-0" onClick={() => setStatusFilter('overdue')}>View Overdue</Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 stagger-children">
        {[
          { label: 'Total Reports', value: stats.total, icon: FileText, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Submitted', value: stats.submitted, icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
          { label: 'In Progress', value: stats.inProgress, icon: RefreshCw, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Overdue', value: stats.overdue, icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10' },
          { label: 'Compliance', value: `${stats.complianceRate}%`, icon: Shield, color: 'text-success', bg: 'bg-success/10' },
        ].map(s => (
          <Card key={s.label} className="card-enhanced hover-lift">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1 rounded', s.bg)}><s.icon className={cn('w-3 h-3', s.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{s.label}</span>
              </div>
              <p className="text-lg sm:text-xl font-bold">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="schedule" className="space-y-4">
        <TabsList className="inline-flex w-auto">
          <TabsTrigger value="schedule" className="text-xs sm:text-sm gap-1"><FileText className="w-3.5 h-3.5" />Schedule</TabsTrigger>
          <TabsTrigger value="calendar" className="text-xs sm:text-sm gap-1"><Calendar className="w-3.5 h-3.5" />Calendar</TabsTrigger>
          <TabsTrigger value="compliance" className="text-xs sm:text-sm gap-1"><Shield className="w-3.5 h-3.5" />Compliance</TabsTrigger>
        </TabsList>

        {/* Schedule Tab */}
        <TabsContent value="schedule" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">Report Schedule</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Track regulatory report deadlines and submission status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-2 mb-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input placeholder="Search reports..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="All Statuses" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-xs text-muted-foreground mb-2">{filteredReports.length} reports</div>

                {/* Mobile */}
                <div className="block md:hidden space-y-3">
                  {filteredReports.map(report => {
                    const due = getDaysUntilDue(report.dueDate);
                    return (
                      <Card key={report.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedReport(report)}>
                        <div className="flex justify-between items-start mb-2">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm truncate">{report.reportName}</p>
                            <p className="text-xs text-muted-foreground">{report.regulator}</p>
                          </div>
                          <Badge className={cn(getStatusBadge(report.status), 'text-[10px]')}>
                            <div className="flex items-center space-x-1">{getStatusIcon(report.status)}<span className="capitalize">{report.status.replace('_', ' ')}</span></div>
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          <Badge variant="outline" className="text-[10px]">{report.reportType}</Badge>
                          <Badge variant="outline" className="text-[10px]">{report.frequency}</Badge>
                          <Badge className={cn(getPriorityBadge(report.priority), 'text-[10px]')}>{report.priority}</Badge>
                        </div>
                        {report.status !== 'submitted' && (
                          <div className="mb-2">
                            <div className="flex justify-between text-[10px] mb-1">
                              <span className="text-muted-foreground">Progress</span>
                              <span className="font-medium">{report.completionPct}%</span>
                            </div>
                            <Progress value={report.completionPct} className="h-1.5" />
                          </div>
                        )}
                        <div className="flex justify-between items-center text-xs">
                          <div className="flex items-center space-x-1 text-muted-foreground">
                            <Calendar className="w-3 h-3" /><span>Due: {new Date(report.dueDate).toLocaleDateString()}</span>
                          </div>
                          <span className={cn('text-xs font-medium', due.color)}>{due.text}</span>
                        </div>
                      </Card>
                    );
                  })}
                </div>

                {/* Desktop */}
                <div className="hidden md:block rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Report Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Progress</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[40px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredReports.map(report => {
                        const due = getDaysUntilDue(report.dueDate);
                        return (
                          <TableRow key={report.id} className="cursor-pointer hover:bg-muted/30" onClick={() => setSelectedReport(report)}>
                            <TableCell>
                              <div>
                                <p className="font-medium text-sm">{report.reportName}</p>
                                <p className="text-xs text-muted-foreground">{report.regulator}</p>
                              </div>
                            </TableCell>
                            <TableCell><Badge variant="outline" className="text-xs">{report.reportType}</Badge></TableCell>
                            <TableCell><Badge className={cn(getPriorityBadge(report.priority), 'text-xs capitalize')}>{report.priority}</Badge></TableCell>
                            <TableCell>
                              <div>
                                <p className="text-sm">{new Date(report.dueDate).toLocaleDateString()}</p>
                                <p className={cn('text-xs font-medium', due.color)}>{due.text}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="w-24">
                                <div className="flex justify-between text-[10px] mb-0.5">
                                  <span>{report.completionPct}%</span>
                                </div>
                                <Progress value={report.completionPct} className="h-1.5" />
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={cn(getStatusBadge(report.status), 'text-xs')}>
                                <div className="flex items-center space-x-1">{getStatusIcon(report.status)}<span className="capitalize">{report.status.replace('_', ' ')}</span></div>
                              </Badge>
                            </TableCell>
                            <TableCell onClick={e => e.stopPropagation()}>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => setSelectedReport(report)}><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => toast({ title: 'Downloaded', description: `${report.reportName} downloaded.` })}><Download className="mr-2 h-4 w-4" />Download</DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => toast({ title: 'Submitted', description: `${report.reportName} submitted to ${report.regulator}.` })}><Send className="mr-2 h-4 w-4" />Submit</DropdownMenuItem>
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

            {/* Sidebar */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Compliance Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Compliance Score */}
                <div className="p-4 rounded-lg border text-center">
                  <div className={cn(
                    'w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-2 border-4',
                    stats.complianceRate >= 80 ? 'border-success text-success bg-success/10' :
                    stats.complianceRate >= 60 ? 'border-warning text-warning bg-warning/10' :
                    'border-destructive text-destructive bg-destructive/10'
                  )}>
                    <span className="text-2xl font-bold">{stats.complianceRate}%</span>
                  </div>
                  <p className="text-sm font-medium">Compliance Rate</p>
                  <p className="text-xs text-muted-foreground">{stats.submitted} of {stats.total} reports submitted</p>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-2 text-sm">Upcoming Deadlines</h4>
                  <div className="space-y-2">
                    {mockReports.filter(r => r.status !== 'submitted').sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 4).map(r => {
                      const due = getDaysUntilDue(r.dueDate);
                      return (
                        <div key={r.id} className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => setSelectedReport(r)}>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium truncate">{r.reportName}</p>
                            <p className="text-[10px] text-muted-foreground">{new Date(r.dueDate).toLocaleDateString()}</p>
                          </div>
                          <Badge className={cn('text-[10px] shrink-0', due.color === 'text-destructive' ? 'bg-destructive/10 text-destructive border-destructive/20' : 'bg-warning/10 text-warning border-warning/20')}>
                            {due.text}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Quick Actions</h4>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => toast({ title: 'Calendar View', description: 'Opening regulatory calendar.' })}>
                    <Calendar className="w-3.5 h-3.5 mr-2" />Report Calendar
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => toast({ title: 'Reminders Set', description: 'Deadline reminders configured.' })}>
                    <Bell className="w-3.5 h-3.5 mr-2" />Set Reminders
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => toast({ title: 'Templates', description: 'Downloading regulatory templates.' })}>
                    <Download className="w-3.5 h-3.5 mr-2" />Download Templates
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Calendar Tab */}
        <TabsContent value="calendar" className="space-y-4">
          <Card className="card-enhanced">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" />Reporting Timeline</CardTitle>
              <CardDescription className="text-xs">Upcoming regulatory deadlines by month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {complianceTimeline.map(month => (
                  <div key={month.month} className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-sm font-bold text-primary">{month.month}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-sm font-medium">{month.due} reports due</span>
                        {month.overdue > 0 && <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-[10px]">{month.overdue} overdue</Badge>}
                      </div>
                      <div className="flex gap-2">
                        <div className="flex items-center gap-1 text-xs text-success"><CheckCircle className="w-3 h-3" />{month.submitted} submitted</div>
                        <div className="flex items-center gap-1 text-xs text-warning"><Clock className="w-3 h-3" />{month.due - month.submitted} remaining</div>
                      </div>
                    </div>
                    <Progress value={(month.submitted / Math.max(month.due, 1)) * 100} className="w-20 h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compliance Tab */}
        <TabsContent value="compliance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Shield className="w-4 h-4 text-primary" />Compliance Checklist</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { item: 'Capital Adequacy Requirements', status: 'compliant', detail: 'Solvency ratio: 152%' },
                    { item: 'Reserve Requirements', status: 'compliant', detail: 'All reserves adequate' },
                    { item: 'Annual Statement Filing', status: 'compliant', detail: 'Submitted Feb 28, 2024' },
                    { item: 'RBC Report Filing', status: 'compliant', detail: 'Submitted Feb 25, 2024' },
                    { item: 'Quarterly Financial Report', status: 'in_progress', detail: 'Due Aug 15, 2024 — 72% complete' },
                    { item: 'Claims Statistics Reporting', status: 'overdue', detail: 'Due Jul 15, 2024 — OVERDUE' },
                    { item: 'Market Conduct Report', status: 'pending', detail: 'Due Sep 30, 2024' },
                    { item: 'AML Compliance Report', status: 'pending', detail: 'Due Sep 1, 2024' },
                  ].map((check, i) => (
                    <div key={i} className={cn(
                      'flex items-center justify-between p-3 rounded-lg border transition-colors',
                      check.status === 'overdue' ? 'border-destructive/20 bg-destructive/5' : 'hover:bg-muted/30'
                    )}>
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {check.status === 'compliant' ? <CheckCircle className="w-4 h-4 text-success shrink-0" /> :
                         check.status === 'overdue' ? <AlertTriangle className="w-4 h-4 text-destructive shrink-0" /> :
                         check.status === 'in_progress' ? <RefreshCw className="w-4 h-4 text-primary shrink-0" /> :
                         <Clock className="w-4 h-4 text-warning shrink-0" />}
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{check.item}</p>
                          <p className="text-xs text-muted-foreground">{check.detail}</p>
                        </div>
                      </div>
                      <Badge className={cn('text-[10px] shrink-0 ml-2', getStatusBadge(check.status))}>{check.status.replace('_', ' ')}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Target className="w-4 h-4 text-primary" />Regulatory Contacts & Resources</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { org: 'State Insurance Department', contact: 'regulatory@state.gov', phone: '(555) 123-4567', status: 'Active' },
                  { org: 'NAIC', contact: 'filings@naic.org', phone: '(555) 234-5678', status: 'Active' },
                  { org: 'FinCEN', contact: 'compliance@fincen.gov', phone: '(555) 345-6789', status: 'Active' },
                ].map((contact, i) => (
                  <div key={i} className="p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium">{contact.org}</p>
                      <Badge className="bg-success/10 text-success border-success/20 text-[10px]">{contact.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{contact.contact}</p>
                    <p className="text-xs text-muted-foreground">{contact.phone}</p>
                  </div>
                ))}

                <Separator />

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Audit Trail', description: 'Viewing compliance audit trail.' })}>
                    <Activity className="w-3.5 h-3.5 mr-1" />Audit Trail
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Gap Analysis', description: 'Running compliance gap analysis.' })}>
                    <BarChart3 className="w-3.5 h-3.5 mr-1" />Gap Analysis
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Notifications', description: 'Configuring regulatory notifications.' })}>
                    <Bell className="w-3.5 h-3.5 mr-1" />Notifications
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Auto-Generate', description: 'Auto-generating standard reports.' })}>
                    <Zap className="w-3.5 h-3.5 mr-1" />Auto-Generate
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Report Detail Dialog */}
      <Dialog open={!!selectedReport} onOpenChange={open => { if (!open) setSelectedReport(null); }}>
        <DialogContent className="max-w-lg">
          {selectedReport && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  {selectedReport.reportName}
                  <Badge className={cn(getStatusBadge(selectedReport.status), 'text-xs capitalize')}>{selectedReport.status.replace('_', ' ')}</Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-3">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Regulator', value: selectedReport.regulator },
                    { label: 'Type', value: selectedReport.reportType },
                    { label: 'Frequency', value: selectedReport.frequency },
                    { label: 'Due Date', value: new Date(selectedReport.dueDate).toLocaleDateString() },
                    { label: 'Priority', value: selectedReport.priority },
                    { label: 'Submitted', value: selectedReport.submittedDate ? new Date(selectedReport.submittedDate).toLocaleDateString() : 'Not yet' },
                  ].map(item => (
                    <div key={item.label} className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground">{item.label}</p>
                      <p className="text-sm font-medium capitalize">{item.value}</p>
                    </div>
                  ))}
                </div>

                {selectedReport.status !== 'submitted' && (
                  <div className="p-3 rounded-lg border">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Completion</span>
                      <span className="font-medium">{selectedReport.completionPct}%</span>
                    </div>
                    <Progress value={selectedReport.completionPct} className="h-2" />
                  </div>
                )}

                {/* Workflow steps */}
                <div className="p-3 rounded-lg border">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">WORKFLOW</p>
                  <div className="space-y-2">
                    {['Data Collection', 'Validation', 'Review', 'Approval', 'Submission'].map((step, i) => {
                      const stepDone = (selectedReport.completionPct / 100) * 5 > i;
                      const stepCurrent = Math.floor((selectedReport.completionPct / 100) * 5) === i;
                      return (
                        <div key={step} className="flex items-center gap-2">
                          <div className={cn(
                            'w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border',
                            stepDone ? 'bg-success/20 border-success text-success' :
                            stepCurrent ? 'bg-primary border-primary text-primary-foreground' :
                            'bg-muted border-border text-muted-foreground'
                          )}>
                            {stepDone ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
                          </div>
                          <span className={cn('text-xs', stepCurrent ? 'font-semibold text-primary' : stepDone ? 'text-success' : 'text-muted-foreground')}>{step}</span>
                          {stepCurrent && <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px]">Current</Badge>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {selectedReport.status !== 'submitted' && (
                    <Button size="sm" onClick={() => { toast({ title: 'Submitted', description: `${selectedReport.reportName} submitted to ${selectedReport.regulator}.` }); setSelectedReport(null); }}>
                      <Send className="w-3.5 h-3.5 mr-1" />Submit
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Downloaded', description: `${selectedReport.reportName} downloaded.` })}>
                    <Download className="w-3.5 h-3.5 mr-1" />Download
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Reminder Set', description: `Deadline reminder set for ${selectedReport.reportName}.` })}>
                    <Bell className="w-3.5 h-3.5 mr-1" />Set Reminder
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
