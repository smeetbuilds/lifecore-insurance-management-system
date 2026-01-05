import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Eye,
  Edit,
  AlertCircle,
  CheckCircle,
  Clock,
  RefreshCw,
  UserPlus,
  FileEdit,
  RotateCcw,
  Ban,
  DollarSign,
  Calendar,
  Bell,
  Calculator,
  Award,
  Shield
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NewPolicyIssuance } from './NewPolicyIssuance';
import { PolicyEndorsements } from './PolicyEndorsements';
import { PolicyRenewals } from './PolicyRenewals';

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
  {
    id: '1',
    policyNumber: 'TL-2024-0001',
    customerName: 'John Smith',
    productType: 'Term Life',
    status: 'active',
    premiumAmount: 2847.50,
    coverageAmount: 500000,
    issueDate: '2024-01-15',
    nextDueDate: '2024-08-15',
    agent: 'Sarah Johnson'
  },
  {
    id: '2',
    policyNumber: 'WL-2024-0045',
    customerName: 'Maria Garcia',
    productType: 'Whole Life',
    status: 'pending',
    premiumAmount: 4250.00,
    coverageAmount: 750000,
    issueDate: '2024-07-10',
    nextDueDate: '2024-08-10',
    agent: 'Mike Chen'
  },
  {
    id: '3',
    policyNumber: 'UL-2023-0234',
    customerName: 'Robert Wilson',
    productType: 'Universal Life',
    status: 'lapsed',
    premiumAmount: 3150.75,
    coverageAmount: 600000,
    issueDate: '2023-03-22',
    nextDueDate: '2024-07-22',
    agent: 'Lisa Rodriguez'
  }
];

export const PolicyLifecycle: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-warning" />;
      case 'lapsed':
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      case 'cancelled':
        return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
      case 'matured':
        return <CheckCircle className="w-4 h-4 text-primary" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'bg-success/10 text-success border-success/20',
      pending: 'bg-warning/10 text-warning border-warning/20',
      lapsed: 'bg-destructive/10 text-destructive border-destructive/20',
      cancelled: 'bg-muted text-muted-foreground border-border',
      matured: 'bg-primary/10 text-primary border-primary/20'
    };
    
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const filteredPolicies = mockPolicies.filter(policy => {
    const matchesSearch = policy.policyNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         policy.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || policy.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Policy Administration System</h1>
          <p className="text-muted-foreground mt-1">
            Complete policy lifecycle management with automated workflows
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Policies</p>
                <p className="text-2xl font-bold">12,847</p>
              </div>
              <FileText className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-success">11,245</p>
              </div>
              <CheckCircle className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending UW</p>
                <p className="text-2xl font-bold text-warning">234</p>
              </div>
              <Clock className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Due Renewal</p>
                <p className="text-2xl font-bold text-secondary">567</p>
              </div>
              <Bell className="w-8 h-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Grace Period</p>
                <p className="text-2xl font-bold text-destructive">89</p>
              </div>
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Policy Administration Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="issuance" className="flex items-center gap-2">
            <UserPlus className="w-4 h-4" />
            New Policy
          </TabsTrigger>
          <TabsTrigger value="endorsements" className="flex items-center gap-2">
            <FileEdit className="w-4 h-4" />
            Endorsements
          </TabsTrigger>
          <TabsTrigger value="renewals" className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />
            Renewals
          </TabsTrigger>
          <TabsTrigger value="actions" className="flex items-center gap-2">
            <RotateCcw className="w-4 h-4" />
            Actions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Policy Overview Dashboard */}
          <Card>
            <CardHeader>
              <CardTitle>Policy Management Dashboard</CardTitle>
              <CardDescription>
                Search and filter policies by status, product type, or customer information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search by policy number or customer name..."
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
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="lapsed">Lapsed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="matured">Matured</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <Filter className="w-4 h-4 mr-2" />
                  Advanced Filters
                </Button>
              </div>

              {/* Policy Table */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Policy Number</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Product Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Premium</TableHead>
                      <TableHead>Coverage</TableHead>
                      <TableHead>Next Due</TableHead>
                      <TableHead>Agent</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPolicies.map((policy) => (
                      <TableRow key={policy.id}>
                        <TableCell className="font-medium">{policy.policyNumber}</TableCell>
                        <TableCell>{policy.customerName}</TableCell>
                        <TableCell>{policy.productType}</TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(policy.status)}>
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(policy.status)}
                              <span className="capitalize">{policy.status}</span>
                            </div>
                          </Badge>
                        </TableCell>
                        <TableCell>${policy.premiumAmount.toLocaleString()}</TableCell>
                        <TableCell>${policy.coverageAmount.toLocaleString()}</TableCell>
                        <TableCell>{new Date(policy.nextDueDate).toLocaleDateString()}</TableCell>
                        <TableCell>{policy.agent}</TableCell>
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
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Policy
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem>
                                Process Renewal
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                Generate Certificate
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
        </TabsContent>

        <TabsContent value="issuance">
          <NewPolicyIssuance />
        </TabsContent>

        <TabsContent value="endorsements">
          <PolicyEndorsements />
        </TabsContent>

        <TabsContent value="renewals">
          <PolicyRenewals />
        </TabsContent>

        <TabsContent value="actions" className="space-y-6">
          {/* Cancellations and Reinstatements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5" />
                Policy Actions
              </CardTitle>
              <CardDescription>
                Handle policy cancellations, reinstatements, and maturity processing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-destructive/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Ban className="w-5 h-5 text-destructive" />
                      Cancellations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Process policy cancellations with proper documentation
                    </p>
                    <Button variant="outline" className="w-full">
                      Initiate Cancellation
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-warning/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <RotateCcw className="w-5 h-5 text-warning" />
                      Reinstatements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Reinstate lapsed policies within grace period
                    </p>
                    <Button variant="outline" className="w-full">
                      Process Reinstatement
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-primary/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Award className="w-5 h-5 text-primary" />
                      Maturity Processing
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Handle policy maturity events and payouts
                    </p>
                    <Button variant="outline" className="w-full">
                      Process Maturity
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};