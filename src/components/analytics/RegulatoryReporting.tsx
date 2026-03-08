import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Search, 
  MoreHorizontal,
  Eye,
  Download,
  CheckCircle,
  Clock,
  AlertTriangle,
  Calendar,
  Send,
  Shield,
  BarChart3,
  TrendingUp,
  ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface RegulatoryReport {
  id: string;
  reportName: string;
  category: string;
  regulator: string;
  frequency: string;
  dueDate: string;
  status: 'compliant' | 'pending' | 'at_risk' | 'overdue';
  lastSubmitted: string | null;
}

const mockReports: RegulatoryReport[] = [
  {
    id: '1',
    reportName: 'Solvency II Reporting',
    category: 'Capital',
    regulator: 'Insurance Regulator',
    frequency: 'Quarterly',
    dueDate: '2024-09-30',
    status: 'compliant',
    lastSubmitted: '2024-06-30'
  },
  {
    id: '2',
    reportName: 'ORSA Report',
    category: 'Risk',
    regulator: 'Insurance Regulator',
    frequency: 'Annual',
    dueDate: '2024-12-31',
    status: 'pending',
    lastSubmitted: '2023-12-31'
  },
  {
    id: '3',
    reportName: 'AML/CFT Report',
    category: 'Compliance',
    regulator: 'Financial Authority',
    frequency: 'Monthly',
    dueDate: '2024-08-15',
    status: 'at_risk',
    lastSubmitted: '2024-07-15'
  }
];

const complianceHistory = [
  { month: 'Apr', score: 89, submissions: 12 },
  { month: 'May', score: 91, submissions: 14 },
  { month: 'Jun', score: 93, submissions: 11 },
  { month: 'Jul', score: 92, submissions: 13 },
  { month: 'Aug', score: 94, submissions: 15 },
  { month: 'Sep', score: 94, submissions: 12 },
];

const reportsByCategory = [
  { name: 'Capital', value: 28, color: 'hsl(var(--primary))' },
  { name: 'Risk', value: 24, color: 'hsl(var(--success))' },
  { name: 'Compliance', value: 32, color: 'hsl(var(--warning))' },
  { name: 'Financial', value: 16, color: 'hsl(var(--secondary))' },
];

const submissionTrend = [
  { month: 'Jan', onTime: 45, late: 2 },
  { month: 'Feb', onTime: 42, late: 3 },
  { month: 'Mar', onTime: 48, late: 1 },
  { month: 'Apr', onTime: 44, late: 2 },
  { month: 'May', onTime: 47, late: 0 },
  { month: 'Jun', onTime: 46, late: 1 },
];

export const RegulatoryReporting: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const getStatusBadge = (status: string) => {
    const variants = {
      compliant: 'bg-success/10 text-success border-success/20',
      pending: 'bg-warning/10 text-warning border-warning/20',
      at_risk: 'bg-secondary/10 text-secondary border-secondary/20',
      overdue: 'bg-destructive/10 text-destructive border-destructive/20'
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-warning" />;
      case 'at_risk':
        return <AlertTriangle className="w-4 h-4 text-secondary" />;
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const filteredReports = mockReports.filter(report => {
    const matchesSearch = report.reportName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Regulatory Reporting</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Compliance monitoring, regulatory submissions, and audit management
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
            <Download className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Export All</span>
          </Button>
          <Button size="sm" className="flex-1 sm:flex-none bg-primary hover:bg-primary-hover text-primary-foreground">
            <Send className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Submit Report</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Compliance Score</p>
                <p className="stat-card-value text-success">94%</p>
              </div>
              <Shield className="stat-card-icon text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Reports Due</p>
                <p className="stat-card-value text-warning">8</p>
              </div>
              <Clock className="stat-card-icon text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">At Risk</p>
                <p className="stat-card-value text-secondary">3</p>
              </div>
              <AlertTriangle className="stat-card-icon text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Submitted YTD</p>
                <p className="stat-card-value">47</p>
              </div>
              <TrendingUp className="stat-card-icon text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Compliance Score Trend */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Compliance Score Trend</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Monthly compliance score and submissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] sm:h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={complianceHistory}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <YAxis yAxisId="left" domain={[85, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line yAxisId="left" type="monotone" dataKey="score" stroke="hsl(var(--success))" strokeWidth={2} dot={{ fill: 'hsl(var(--success))' }} name="Score (%)" />
                  <Line yAxisId="right" type="monotone" dataKey="submissions" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} name="Submissions" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Reports by Category */}
        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <span>Reports by Category</span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Distribution of regulatory reports</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] sm:h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={reportsByCategory} cx="50%" cy="50%" innerRadius="35%" outerRadius="65%" paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {reportsByCategory.map((entry, index) => (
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

      {/* Submission Performance */}
      <Card>
        <CardHeader className="pb-2 sm:pb-4">
          <CardTitle className="flex items-center space-x-2 text-base sm:text-lg">
            <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <span>Submission Performance</span>
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">On-time vs late submissions by month</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[180px] sm:h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={submissionTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="onTime" fill="hsl(var(--success))" name="On Time" radius={[4, 4, 0, 0]} />
                <Bar dataKey="late" fill="hsl(var(--destructive))" name="Late" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Reports Table */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Regulatory Requirements</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Track compliance status and submission deadlines</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input placeholder="Search reports..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="compliant">Compliant</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="at_risk">At Risk</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {filteredReports.map((report) => (
                <Card key={report.id} className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-sm">{report.reportName}</p>
                      <p className="text-xs text-muted-foreground">{report.regulator}</p>
                    </div>
                    <Badge className={`${getStatusBadge(report.status)} text-xs`}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(report.status)}
                        <span className="capitalize">{report.status.replace('_', ' ')}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Category:</span>
                      <p className="font-medium">{report.category}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Due Date:</span>
                      <p className="font-medium">{new Date(report.dueDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex justify-end mt-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <MoreHorizontal className="w-4 h-4 mr-1" />
                          Actions
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                        <DropdownMenuItem><Send className="mr-2 h-4 w-4" />Submit</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </Card>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block table-responsive rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{report.reportName}</p>
                          <p className="text-xs text-muted-foreground">{report.regulator}</p>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline">{report.category}</Badge></TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{new Date(report.dueDate).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(report.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(report.status)}
                            <span className="capitalize">{report.status.replace('_', ' ')}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                            <DropdownMenuItem><FileText className="mr-2 h-4 w-4" />Prepare Report</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem><Send className="mr-2 h-4 w-4" />Submit</DropdownMenuItem>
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

        {/* Compliance Overview */}
        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Compliance Overview</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Regulatory compliance health check</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="p-3 sm:p-4 bg-success/5 border border-success/20 rounded-lg">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-success" />
                <div>
                  <h4 className="font-medium text-success text-sm sm:text-base">Good Standing</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground">All critical requirements met</p>
                </div>
              </div>
            </div>

            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Capital Requirements</span>
                <span className="text-muted-foreground">100%</span>
              </div>
              <Progress value={100} className="h-1.5 sm:h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Filing Completeness</span>
                <span className="text-muted-foreground">94%</span>
              </div>
              <Progress value={94} className="h-1.5 sm:h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Data Quality</span>
                <span className="text-muted-foreground">97%</span>
              </div>
              <Progress value={97} className="h-1.5 sm:h-2" />
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm">Regulatory Bodies</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Insurance Regulator</span>
                  <Badge className="bg-success/10 text-success border-success/20 text-xs">Compliant</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Financial Authority</span>
                  <Badge className="bg-success/10 text-success border-success/20 text-xs">Compliant</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Data Protection</span>
                  <Badge className="bg-warning/10 text-warning border-warning/20 text-xs">Review</Badge>
                </div>
              </div>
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
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/financials/regulatory')}><ExternalLink className="w-3 h-3 mr-1" />Regulatory Reports</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/financials/ledger')}><ExternalLink className="w-3 h-3 mr-1" />General Ledger</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/financials/insurance')}><ExternalLink className="w-3 h-3 mr-1" />Insurance Accounting</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/analytics/executive')}><ExternalLink className="w-3 h-3 mr-1" />Executive Dashboard</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/policy-admin/lifecycle')}><ExternalLink className="w-3 h-3 mr-1" />Policy Lifecycle</Button>
        </CardContent>
      </Card>
    </div>
  );
};
