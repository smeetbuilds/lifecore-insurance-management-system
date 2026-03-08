import React, { useState } from 'react';
import { 
  ClipboardCheck, 
  Search, 
  Filter, 
  MoreHorizontal,
  Eye,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  FileText,
  User,
  Activity,
  TrendingUp,
  Download
} from 'lucide-react';
import { exportToCSV, exportToPDF, underwritingColumns } from '@/lib/exportUtils';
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
import { toast } from '@/hooks/use-toast';

interface Application {
  id: string;
  applicationNumber: string;
  applicantName: string;
  productType: string;
  sumAssured: number;
  status: 'pending' | 'in_review' | 'approved' | 'declined' | 'referred';
  riskScore: number;
  submittedDate: string;
  underwriter: string;
}

const mockApplications: Application[] = [
  {
    id: '1',
    applicationNumber: 'APP-2024-0156',
    applicantName: 'John Smith',
    productType: 'Term Life',
    sumAssured: 500000,
    status: 'in_review',
    riskScore: 72,
    submittedDate: '2024-07-15',
    underwriter: 'Sarah Johnson'
  },
  {
    id: '2',
    applicationNumber: 'APP-2024-0157',
    applicantName: 'Maria Garcia',
    productType: 'Whole Life',
    sumAssured: 750000,
    status: 'pending',
    riskScore: 85,
    submittedDate: '2024-07-14',
    underwriter: 'Unassigned'
  },
  {
    id: '3',
    applicationNumber: 'APP-2024-0158',
    applicantName: 'Robert Wilson',
    productType: 'Universal Life',
    sumAssured: 1000000,
    status: 'referred',
    riskScore: 45,
    submittedDate: '2024-07-13',
    underwriter: 'Mike Chen'
  },
  {
    id: '4',
    applicationNumber: 'APP-2024-0159',
    applicantName: 'Emily Davis',
    productType: 'Term Life',
    sumAssured: 250000,
    status: 'approved',
    riskScore: 92,
    submittedDate: '2024-07-12',
    underwriter: 'Lisa Rodriguez'
  }
];

export const Underwriting: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'bg-warning/10 text-warning border-warning/20',
      in_review: 'bg-primary/10 text-primary border-primary/20',
      approved: 'bg-success/10 text-success border-success/20',
      declined: 'bg-destructive/10 text-destructive border-destructive/20',
      referred: 'bg-secondary/10 text-secondary border-secondary/20'
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-warning" />;
      case 'in_review':
        return <Eye className="w-4 h-4 text-primary" />;
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'declined':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'referred':
        return <AlertTriangle className="w-4 h-4 text-secondary" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };

  const filteredApplications = mockApplications.filter(app => {
    const matchesSearch = app.applicationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.applicantName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Underwriting</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Risk assessment, application review, and policy approval workflows
          </p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Applications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredApplications as unknown as Record<string, unknown>[], underwritingColumns, 'underwriting')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredApplications as unknown as Record<string, unknown>[], underwritingColumns, 'Underwriting Report', 'underwriting')}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="sm:size-default bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto"
            onClick={() => {
              const pendingCount = filteredApplications.filter(a => a.status === 'pending').length;
              toast({ title: "Review Queue", description: `${pendingCount} pending applications ready for review. Starting with the oldest submission.` });
            }}
          >
            <ClipboardCheck className="w-4 h-4 mr-2" />
            Start Review
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Pending</p>
                <p className="text-lg sm:text-2xl font-bold">47</p>
              </div>
              <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">In Review</p>
                <p className="text-lg sm:text-2xl font-bold text-primary">23</p>
              </div>
              <Eye className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Approved</p>
                <p className="text-lg sm:text-2xl font-bold text-success">12</p>
              </div>
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Turnaround</p>
                <p className="text-lg sm:text-2xl font-bold">2.5d</p>
              </div>
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Applications Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Underwriting Queue</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Applications pending risk assessment and approval
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search applications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_review">In Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="declined">Declined</SelectItem>
                  <SelectItem value="referred">Referred</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {filteredApplications.map((app) => (
                <Card key={app.id} className="p-3 sm:p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-sm">{app.applicationNumber}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {app.applicantName}
                      </p>
                    </div>
                    <Badge className={`${getStatusBadge(app.status)} text-xs`}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(app.status)}
                        <span className="capitalize">{app.status.replace('_', ' ')}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Product:</span>
                      <p className="font-medium">{app.productType}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Sum Assured:</span>
                      <p className="font-medium">${app.sumAssured.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Risk Score:</span>
                      <p className={`font-bold ${getRiskColor(app.riskScore)}`}>{app.riskScore}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Underwriter:</span>
                      <p className="font-medium">{app.underwriter}</p>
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
                        <DropdownMenuItem><ClipboardCheck className="mr-2 h-4 w-4" />Start Review</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem><CheckCircle className="mr-2 h-4 w-4" />Approve</DropdownMenuItem>
                        <DropdownMenuItem><XCircle className="mr-2 h-4 w-4" />Decline</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </Card>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Application #</TableHead>
                    <TableHead>Applicant</TableHead>
                    <TableHead className="hidden xl:table-cell">Product</TableHead>
                    <TableHead>Sum Assured</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell className="font-medium">{app.applicationNumber}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span>{app.applicantName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">{app.productType}</TableCell>
                      <TableCell>${app.sumAssured.toLocaleString()}</TableCell>
                      <TableCell>
                        <span className={`font-bold ${getRiskColor(app.riskScore)}`}>
                          {app.riskScore}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(app.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(app.status)}
                            <span className="capitalize">{app.status.replace('_', ' ')}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <ClipboardCheck className="mr-2 h-4 w-4" />
                              Start Review
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approve
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <XCircle className="mr-2 h-4 w-4" />
                              Decline
                            </DropdownMenuItem>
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

        {/* Underwriting Metrics */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Underwriting Metrics</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Performance and decision analytics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Approval Rate</span>
                <span className="text-muted-foreground">78%</span>
              </div>
              <Progress value={78} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Auto-Approval</span>
                <span className="text-muted-foreground">45%</span>
              </div>
              <Progress value={45} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Referral Rate</span>
                <span className="text-muted-foreground">12%</span>
              </div>
              <Progress value={12} className="h-2" />
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Decision Summary</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm flex items-center">
                    <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-success mr-2" />
                    Approved
                  </span>
                  <span className="text-xs sm:text-sm font-medium">156</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm flex items-center">
                    <XCircle className="w-3 h-3 sm:w-4 sm:h-4 text-destructive mr-2" />
                    Declined
                  </span>
                  <span className="text-xs sm:text-sm font-medium">23</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm flex items-center">
                    <AlertTriangle className="w-3 h-3 sm:w-4 sm:h-4 text-secondary mr-2" />
                    Referred
                  </span>
                  <span className="text-xs sm:text-sm font-medium">18</span>
                </div>
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <FileText className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  View Guidelines
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Risk Reports
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
