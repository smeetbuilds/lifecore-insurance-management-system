import React, { useState } from 'react';
import { 
  Shield, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Eye,
  UserCheck,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText,
  Phone,
  Mail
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

const mockClaims: Claim[] = [
  {
    id: '1',
    claimNumber: 'CLM-2024-0156',
    policyNumber: 'TL-2024-0001',
    claimantName: 'John Smith',
    claimType: 'Death Benefit',
    status: 'under_review',
    claimAmount: 500000,
    dateSubmitted: '2024-07-15',
    estimatedSettlement: 500000,
    assignedTo: 'Sarah Johnson',
    priority: 'high'
  },
  {
    id: '2',
    claimNumber: 'CLM-2024-0157',
    policyNumber: 'WL-2024-0045',
    claimantName: 'Maria Garcia',
    claimType: 'Disability',
    status: 'investigation',
    claimAmount: 75000,
    dateSubmitted: '2024-07-10',
    estimatedSettlement: 65000,
    assignedTo: 'Mike Chen',
    priority: 'medium'
  },
  {
    id: '3',
    claimNumber: 'CLM-2024-0158',
    policyNumber: 'UL-2023-0234',
    claimantName: 'Robert Wilson',
    claimType: 'Maturity Benefit',
    status: 'approved',
    claimAmount: 250000,
    dateSubmitted: '2024-07-05',
    estimatedSettlement: 250000,
    assignedTo: 'Lisa Rodriguez',
    priority: 'low'
  }
];

export const ClaimsProcessing: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted':
        return <FileText className="w-4 h-4 text-primary" />;
      case 'under_review':
        return <Eye className="w-4 h-4 text-warning" />;
      case 'investigation':
        return <AlertTriangle className="w-4 h-4 text-secondary" />;
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'denied':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'settled':
        return <DollarSign className="w-4 h-4 text-success" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      submitted: 'bg-primary/10 text-primary border-primary/20',
      under_review: 'bg-warning/10 text-warning border-warning/20',
      investigation: 'bg-secondary/10 text-secondary border-secondary/20',
      approved: 'bg-success/10 text-success border-success/20',
      denied: 'bg-destructive/10 text-destructive border-destructive/20',
      settled: 'bg-success/10 text-success border-success/20'
    };
    
    return variants[status as keyof typeof variants] || 'bg-muted text-muted-foreground border-border';
  };

  const getPriorityBadge = (priority: string) => {
    const variants = {
      low: 'bg-muted text-muted-foreground border-border',
      medium: 'bg-warning/10 text-warning border-warning/20',
      high: 'bg-secondary/10 text-secondary border-secondary/20',
      urgent: 'bg-destructive/10 text-destructive border-destructive/20'
    };
    
    return variants[priority as keyof typeof variants] || variants.low;
  };

  const filteredClaims = mockClaims.filter(claim => {
    const matchesSearch = claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.claimantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.policyNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Claims Processing</h1>
          <p className="text-muted-foreground mt-1">
            Manage claim submissions, investigations, and settlements
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" />
          New Claim
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Claims</p>
                <p className="text-2xl font-bold">1,247</p>
              </div>
              <Shield className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold text-warning">89</p>
              </div>
              <Clock className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Under Investigation</p>
                <p className="text-2xl font-bold text-secondary">34</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Settlement Time</p>
                <p className="text-2xl font-bold text-success">12.5 days</p>
              </div>
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Claims Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Active Claims</CardTitle>
            <CardDescription>
              Monitor and manage ongoing claim investigations and processing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search claims by number or claimant..."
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
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="investigation">Investigation</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="denied">Denied</SelectItem>
                  <SelectItem value="settled">Settled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Claim #</TableHead>
                    <TableHead>Claimant</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClaims.map((claim) => (
                    <TableRow key={claim.id}>
                      <TableCell className="font-medium">{claim.claimNumber}</TableCell>
                      <TableCell>{claim.claimantName}</TableCell>
                      <TableCell>{claim.claimType}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(claim.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(claim.status)}
                            <span className="capitalize">{claim.status.replace('_', ' ')}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>${claim.claimAmount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className={getPriorityBadge(claim.priority)}>
                          {claim.priority.toUpperCase()}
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
                              <UserCheck className="mr-2 h-4 w-4" />
                              Assign Investigator
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Phone className="mr-2 h-4 w-4" />
                              Contact Claimant
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Mail className="mr-2 h-4 w-4" />
                              Send Documentation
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

        {/* Claims Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Claims Analytics</CardTitle>
            <CardDescription>
              Key metrics and performance indicators
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Settlement Efficiency</span>
                <span className="text-muted-foreground">87%</span>
              </div>
              <Progress value={87} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Fraud Detection Rate</span>
                <span className="text-muted-foreground">94%</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Customer Satisfaction</span>
                <span className="text-muted-foreground">91%</span>
              </div>
              <Progress value={91} className="h-2" />
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Recent Activity</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-4 h-4 text-success" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Claim Approved</p>
                    <p className="text-xs text-muted-foreground">CLM-2024-0155 - $125,000</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Investigation Required</p>
                    <p className="text-xs text-muted-foreground">CLM-2024-0159 - Suspicious activity</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <FileText className="w-4 h-4 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">New Claim Submitted</p>
                    <p className="text-xs text-muted-foreground">CLM-2024-0160 - Death benefit</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};