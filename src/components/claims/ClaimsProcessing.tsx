import React, { useState } from 'react';
import { 
  Shield, 
  Plus, 
  Search, 
  MoreHorizontal,
  Eye,
  UserCheck,
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText,
  Phone,
  Mail,
  Edit,
  Trash2,
  Download
} from 'lucide-react';
import { exportToCSV, exportToPDF, claimColumns } from '@/lib/exportUtils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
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
  ViewModal, 
  FormModal, 
  DeleteModal,
  ClaimDetailView,
  FormField 
} from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { claimSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';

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

const emptyClaim: Omit<Claim, 'id'> = {
  claimNumber: '',
  policyNumber: '',
  claimantName: '',
  claimType: '',
  status: 'submitted',
  claimAmount: 0,
  dateSubmitted: new Date().toISOString().split('T')[0],
  estimatedSettlement: 0,
  assignedTo: '',
  priority: 'medium'
};

export const ClaimsProcessing: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<Claim, 'id'>>(emptyClaim);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const { formatCurrency } = useCurrency();

  const {
    items: claims,
    modalType,
    selectedItem,
    openViewModal,
    openAddModal,
    openEditModal,
    openDeleteModal,
    closeModal,
    handleAdd,
    handleEdit,
    handleDelete
  } = useEntityModals<Claim>('Claim', initialClaims);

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

  const filteredClaims = claims.filter(claim => {
    const matchesSearch = claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.claimantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.policyNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenAdd = () => {
    const newClaimNumber = `CLM-2024-${String(claims.length + 159).padStart(4, '0')}`;
    setFormData({ ...emptyClaim, claimNumber: newClaimNumber });
    setFormErrors({});
    openAddModal();
  };

  const handleOpenEdit = (claim: Claim) => {
    setFormData({
      claimNumber: claim.claimNumber,
      policyNumber: claim.policyNumber,
      claimantName: claim.claimantName,
      claimType: claim.claimType,
      status: claim.status,
      claimAmount: claim.claimAmount,
      dateSubmitted: claim.dateSubmitted,
      estimatedSettlement: claim.estimatedSettlement,
      assignedTo: claim.assignedTo,
      priority: claim.priority
    });
    setFormErrors({});
    openEditModal(claim);
  };

  const handleSubmit = () => {
    const validation = validateFormData(claimSchema, formData);
    
    if (!validation.success && 'errors' in validation) {
      setFormErrors(validation.errors);
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form.",
        variant: "destructive"
      });
      return;
    }
    
    setFormErrors({});
    if (modalType === 'add') {
      handleAdd({ ...formData, id: '', name: formData.claimNumber } as Claim & { name: string });
    } else if (modalType === 'edit' && selectedItem) {
      handleEdit({ ...selectedItem, ...formData });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Claims Processing</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Manage claim submissions, investigations, and settlements
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Claims</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredClaims as any[], claimColumns, 'claims-report')}>
                <FileText className="w-4 h-4 mr-2" /> Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredClaims as any[], claimColumns, 'Claims Report', 'claims-report')}>
                <FileText className="w-4 h-4 mr-2" /> Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button 
            onClick={handleOpenAdd}
            className="bg-primary hover:bg-primary-hover text-primary-foreground flex-1 sm:flex-none"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Claim
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Total Claims</p>
                <p className="stat-card-value">{claims.length}</p>
              </div>
              <Shield className="stat-card-icon text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Pending Review</p>
                <p className="stat-card-value text-warning">
                  {claims.filter(c => c.status === 'under_review').length}
                </p>
              </div>
              <Clock className="stat-card-icon text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Investigation</p>
                <p className="stat-card-value text-secondary">
                  {claims.filter(c => c.status === 'investigation').length}
                </p>
              </div>
              <AlertTriangle className="stat-card-icon text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Avg Settlement</p>
                <p className="stat-card-value text-success">12.5d</p>
              </div>
              <CheckCircle className="stat-card-icon text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Claims Table */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Active Claims</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Monitor and manage ongoing claim investigations and processing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search claims..."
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

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {filteredClaims.map((claim) => (
                <Card key={claim.id} className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-sm">{claim.claimNumber}</p>
                      <p className="text-xs text-muted-foreground">{claim.claimantName}</p>
                    </div>
                    <Badge className={`${getPriorityBadge(claim.priority)} text-xs`}>
                      {claim.priority.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={`${getStatusBadge(claim.status)} text-xs`}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(claim.status)}
                        <span className="capitalize">{claim.status.replace('_', ' ')}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Type:</span>
                      <p className="font-medium">{claim.claimType}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Amount:</span>
                      <p className="font-medium">${claim.claimAmount.toLocaleString()}</p>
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
                        <DropdownMenuItem onClick={() => openViewModal(claim)}>
                          <Eye className="mr-2 h-4 w-4" />View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenEdit(claim)}>
                          <Edit className="mr-2 h-4 w-4" />Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => openDeleteModal(claim)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />Delete
                        </DropdownMenuItem>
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
                            <DropdownMenuItem onClick={() => openViewModal(claim)}>
                              <Eye className="mr-2 h-4 w-4" />View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEdit(claim)}>
                              <Edit className="mr-2 h-4 w-4" />Edit Claim
                            </DropdownMenuItem>
                            <DropdownMenuItem><UserCheck className="mr-2 h-4 w-4" />Assign Investigator</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem><Phone className="mr-2 h-4 w-4" />Contact Claimant</DropdownMenuItem>
                            <DropdownMenuItem><Mail className="mr-2 h-4 w-4" />Send Documentation</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => openDeleteModal(claim)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />Delete Claim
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

      {/* Claims Analytics + SLA Monitor */}
        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg">Claims Analytics</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Key metrics and performance indicators
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="font-medium">Settlement Efficiency</span>
                  <span className="text-muted-foreground">87%</span>
                </div>
                <Progress value={87} className="h-2" />
              </div>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="font-medium">Fraud Detection Rate</span>
                  <span className="text-muted-foreground">94%</span>
                </div>
                <Progress value={94} className="h-2" />
              </div>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="font-medium">Customer Satisfaction</span>
                  <span className="text-muted-foreground">91%</span>
                </div>
                <Progress value={91} className="h-2" />
              </div>

              <div className="pt-3 sm:pt-4 border-t">
                <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Recent Activity</h4>
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-success flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-medium truncate">Claim Approved</p>
                      <p className="text-xs text-muted-foreground truncate">CLM-2024-0155 - $125K</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <AlertTriangle className="w-3 h-3 sm:w-4 sm:h-4 text-warning flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-medium truncate">Investigation Required</p>
                      <p className="text-xs text-muted-foreground truncate">CLM-2024-0159</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <FileText className="w-3 h-3 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-medium truncate">New Claim Submitted</p>
                      <p className="text-xs text-muted-foreground truncate">CLM-2024-0160</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SLA Monitor */}
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                <Clock className="w-4 h-4 text-warning" />
                SLA Monitor
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Service level agreement compliance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: 'First Response', target: '4h', actual: '2.5h', compliance: 95, status: 'on-track' },
                { label: 'Investigation Start', target: '24h', actual: '18h', compliance: 88, status: 'on-track' },
                { label: 'Settlement Decision', target: '15d', actual: '12.5d', compliance: 82, status: 'warning' },
                { label: 'Payment Release', target: '5d', actual: '3.2d', compliance: 97, status: 'on-track' },
              ].map((sla, i) => (
                <div key={i} className="p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{sla.label}</span>
                    <Badge variant="outline" className={`text-xs ${sla.status === 'on-track' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20'}`}>
                      {sla.compliance}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                    <span>Target: {sla.target}</span>
                    <span>Avg: {sla.actual}</span>
                  </div>
                  <Progress value={sla.compliance} className="h-1.5" />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Bulk Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">Bulk Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm"
                onClick={() => toast({ title: "Bulk Review", description: "Starting bulk review for all pending claims." })}>
                <Eye className="w-4 h-4 mr-2" /> Bulk Review Pending
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm"
                onClick={() => toast({ title: "Auto-Assign", description: "Auto-assigning unassigned claims to available investigators." })}>
                <UserCheck className="w-4 h-4 mr-2" /> Auto-Assign Claims
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm"
                onClick={() => toast({ title: "Escalation Report", description: "Generating escalation report for overdue claims." })}>
                <AlertTriangle className="w-4 h-4 mr-2" /> Escalation Report
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* View Modal */}
      <ViewModal
        open={modalType === 'view'}
        onOpenChange={closeModal}
        title="Claim Details"
        description="Complete claim information and status"
      >
        <ClaimDetailView claim={selectedItem} />
      </ViewModal>

      {/* Add/Edit Modal */}
      <FormModal
        open={modalType === 'add' || modalType === 'edit'}
        onOpenChange={closeModal}
        title={modalType === 'add' ? 'New Claim' : 'Edit Claim'}
        description={modalType === 'add' ? 'Enter claim information' : 'Update claim information'}
        onSubmit={handleSubmit}
        isEditing={modalType === 'edit'}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Claim Number"
            id="claimNumber"
            value={formData.claimNumber}
            onChange={(value) => setFormData(prev => ({ ...prev, claimNumber: value }))}
            placeholder="CLM-2024-0000"
            required
            error={formErrors.claimNumber}
          />
          <FormField
            label="Policy Number"
            id="policyNumber"
            value={formData.policyNumber}
            onChange={(value) => setFormData(prev => ({ ...prev, policyNumber: value }))}
            placeholder="TL-2024-0000"
            required
            error={formErrors.policyNumber}
          />
          <FormField
            label="Claimant Name"
            id="claimantName"
            value={formData.claimantName}
            onChange={(value) => setFormData(prev => ({ ...prev, claimantName: value }))}
            placeholder="Enter claimant name"
            required
            error={formErrors.claimantName}
          />
          <FormField
            label="Claim Type"
            id="claimType"
            value={formData.claimType}
            onChange={(value) => setFormData(prev => ({ ...prev, claimType: value }))}
            placeholder="e.g., Death Benefit"
            required
            error={formErrors.claimType}
          />
          <FormField
            label="Claim Amount"
            id="claimAmount"
            type="number"
            value={formData.claimAmount.toString()}
            onChange={(value) => setFormData(prev => ({ ...prev, claimAmount: parseFloat(value) || 0 }))}
            placeholder="Enter amount"
            required
            error={formErrors.claimAmount}
          />
          <FormField
            label="Estimated Settlement"
            id="estimatedSettlement"
            type="number"
            value={formData.estimatedSettlement.toString()}
            onChange={(value) => setFormData(prev => ({ ...prev, estimatedSettlement: parseFloat(value) || 0 }))}
            placeholder="Enter amount"
            error={formErrors.estimatedSettlement}
          />
          <FormField
            label="Assigned To"
            id="assignedTo"
            value={formData.assignedTo}
            onChange={(value) => setFormData(prev => ({ ...prev, assignedTo: value }))}
            placeholder="Investigator name"
            required
            error={formErrors.assignedTo}
          />
          <FormField
            label="Date Submitted"
            id="dateSubmitted"
            type="date"
            value={formData.dateSubmitted}
            onChange={(value) => setFormData(prev => ({ ...prev, dateSubmitted: value }))}
            required
            error={formErrors.dateSubmitted}
          />
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(value: Claim['status']) => 
                setFormData(prev => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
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
            <Select 
              value={formData.priority} 
              onValueChange={(value: Claim['priority']) => 
                setFormData(prev => ({ ...prev, priority: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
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

      {/* Delete Modal */}
      <DeleteModal
        open={modalType === 'delete'}
        onOpenChange={closeModal}
        title="Delete Claim"
        description="Are you sure you want to delete this claim? This action cannot be undone."
        onConfirm={handleDelete}
        itemName={selectedItem?.claimNumber}
      />
    </div>
  );
};
