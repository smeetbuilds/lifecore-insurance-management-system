import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  DollarSign, 
  Search, 
  MoreHorizontal,
  Eye,
  CreditCard,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  Send,
  Edit,
  Trash2,
  Plus,
  ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCurrency } from '@/contexts/CurrencyContext';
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
  PremiumDetailView,
  FormField 
} from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { premiumSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';

interface Premium {
  id: string;
  policyNumber: string;
  customerName: string;
  premiumAmount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue' | 'grace_period';
  paymentMethod: string;
  lastPayment: string;
}

const initialPremiums: Premium[] = [
  {
    id: '1',
    policyNumber: 'TL-2024-0001',
    customerName: 'John Smith',
    premiumAmount: 2847.50,
    dueDate: '2024-08-15',
    status: 'paid',
    paymentMethod: 'Auto-debit',
    lastPayment: '2024-07-15'
  },
  {
    id: '2',
    policyNumber: 'WL-2024-0045',
    customerName: 'Maria Garcia',
    premiumAmount: 4250.00,
    dueDate: '2024-08-10',
    status: 'pending',
    paymentMethod: 'Bank Transfer',
    lastPayment: '2024-07-10'
  },
  {
    id: '3',
    policyNumber: 'UL-2023-0234',
    customerName: 'Robert Wilson',
    premiumAmount: 3150.75,
    dueDate: '2024-07-22',
    status: 'overdue',
    paymentMethod: 'Credit Card',
    lastPayment: '2024-05-22'
  },
  {
    id: '4',
    policyNumber: 'TL-2024-0089',
    customerName: 'Emily Davis',
    premiumAmount: 1875.00,
    dueDate: '2024-08-01',
    status: 'grace_period',
    paymentMethod: 'Check',
    lastPayment: '2024-06-01'
  }
];

const emptyPremium: Omit<Premium, 'id'> = {
  policyNumber: '',
  customerName: '',
  premiumAmount: 0,
  dueDate: new Date().toISOString().split('T')[0],
  status: 'pending',
  paymentMethod: 'Bank Transfer',
  lastPayment: new Date().toISOString().split('T')[0]
};

export const PremiumManagement: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<Premium, 'id'>>(emptyPremium);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const {
    items: premiums,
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
  } = useEntityModals<Premium>('Premium', initialPremiums);

  const navigate = useNavigate();

  const getStatusBadge = (status: string) => {
    const variants = {
      paid: 'bg-success/10 text-success border-success/20',
      pending: 'bg-warning/10 text-warning border-warning/20',
      overdue: 'bg-destructive/10 text-destructive border-destructive/20',
      grace_period: 'bg-secondary/10 text-secondary border-secondary/20'
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-warning" />;
      case 'overdue':
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      case 'grace_period':
        return <Clock className="w-4 h-4 text-secondary" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const filteredPremiums = premiums.filter(premium => {
    const matchesSearch = premium.policyNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         premium.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || premium.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenAdd = () => {
    setFormData(emptyPremium);
    setFormErrors({});
    openAddModal();
  };

  const handleOpenEdit = (premium: Premium) => {
    setFormData({
      policyNumber: premium.policyNumber,
      customerName: premium.customerName,
      premiumAmount: premium.premiumAmount,
      dueDate: premium.dueDate,
      status: premium.status,
      paymentMethod: premium.paymentMethod,
      lastPayment: premium.lastPayment
    });
    setFormErrors({});
    openEditModal(premium);
  };

  const handleSubmit = () => {
    const validation = validateFormData(premiumSchema, formData);
    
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
      handleAdd({ ...formData, id: '', name: formData.policyNumber } as Premium & { name: string });
    } else if (modalType === 'edit' && selectedItem) {
      handleEdit({ ...selectedItem, ...formData });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Premium Management</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Track premium collections, payment schedules, and billing management
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="sm:size-default">
            <Download className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Button 
            onClick={handleOpenAdd}
            size="sm" 
            className="sm:size-default bg-primary hover:bg-primary-hover text-primary-foreground"
          >
            <Plus className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Premium</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Total Due</p>
                <p className="text-lg sm:text-2xl font-bold">$2.84M</p>
              </div>
              <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Collected</p>
                <p className="text-lg sm:text-2xl font-bold text-success">$2.47M</p>
              </div>
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Pending</p>
                <p className="text-lg sm:text-2xl font-bold text-warning">
                  {premiums.filter(p => p.status === 'pending').length}
                </p>
              </div>
              <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Overdue</p>
                <p className="text-lg sm:text-2xl font-bold text-destructive">
                  {premiums.filter(p => p.status === 'overdue').length}
                </p>
              </div>
              <AlertCircle className="w-6 h-6 sm:w-8 sm:h-8 text-destructive hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Premium Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Premium Schedule</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Monitor payment statuses and manage collection workflows
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search by policy or customer..."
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
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="grace_period">Grace Period</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {filteredPremiums.map((premium) => (
                <Card key={premium.id} className="p-3 sm:p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-sm">{premium.policyNumber}</p>
                      <p className="text-xs text-muted-foreground">{premium.customerName}</p>
                    </div>
                    <Badge className={`${getStatusBadge(premium.status)} text-xs`}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(premium.status)}
                        <span className="capitalize">{premium.status.replace('_', ' ')}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Amount:</span>
                      <p className="font-medium">{formatCurrency(premium.premiumAmount)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Due Date:</span>
                      <p className="font-medium">{new Date(premium.dueDate).toLocaleDateString()}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Payment:</span>
                      <p className="font-medium flex items-center gap-1">
                        <CreditCard className="w-3 h-3" />
                        {premium.paymentMethod}
                      </p>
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
                        <DropdownMenuItem onClick={() => openViewModal(premium)}>
                          <Eye className="mr-2 h-4 w-4" />View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenEdit(premium)}>
                          <Edit className="mr-2 h-4 w-4" />Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem><CreditCard className="mr-2 h-4 w-4" />Record Payment</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => openDeleteModal(premium)}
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
            <div className="hidden lg:block rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Policy #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden xl:table-cell">Payment Method</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPremiums.map((premium) => (
                    <TableRow key={premium.id}>
                      <TableCell className="font-medium">{premium.policyNumber}</TableCell>
                      <TableCell>{premium.customerName}</TableCell>
                      <TableCell>{formatCurrency(premium.premiumAmount)}</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{new Date(premium.dueDate).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(premium.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(premium.status)}
                            <span className="capitalize">{premium.status.replace('_', ' ')}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <div className="flex items-center space-x-2">
                          <CreditCard className="w-4 h-4 text-muted-foreground" />
                          <span>{premium.paymentMethod}</span>
                        </div>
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
                            <DropdownMenuItem onClick={() => openViewModal(premium)}>
                              <Eye className="mr-2 h-4 w-4" />View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEdit(premium)}>
                              <Edit className="mr-2 h-4 w-4" />Edit Premium
                            </DropdownMenuItem>
                            <DropdownMenuItem><CreditCard className="mr-2 h-4 w-4" />Record Payment</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem><Send className="mr-2 h-4 w-4" />Send Reminder</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => openDeleteModal(premium)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />Delete Premium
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

        {/* Collection Analytics */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Collection Analytics</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Premium collection performance metrics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Collection Rate</span>
                <span className="text-muted-foreground">87%</span>
              </div>
              <Progress value={87} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">On-Time Payments</span>
                <span className="text-muted-foreground">92%</span>
              </div>
              <Progress value={92} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Auto-Debit Enrollment</span>
                <span className="text-muted-foreground">68%</span>
              </div>
              <Progress value={68} className="h-2" />
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Payment Trends</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">This Month</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-success" />
                    <span className="text-xs sm:text-sm font-medium text-success">+8.5%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Quarter to Date</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-success" />
                    <span className="text-xs sm:text-sm font-medium text-success">+12.3%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Year to Date</span>
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-success" />
                    <span className="text-xs sm:text-sm font-medium text-success">+15.7%</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Modal */}
      <ViewModal
        open={modalType === 'view'}
        onOpenChange={closeModal}
        title="Premium Details"
        description="Complete premium payment information"
      >
        <PremiumDetailView premium={selectedItem} />
        {selectedItem && (
          <div className="mt-4 p-3 rounded-lg border bg-muted/10">
            <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/policy-admin/lifecycle'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Policy Lifecycle
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/policy-admin/renewal-tracker'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Renewal Tracker
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/financials/ledger'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />General Ledger
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/crm/customers'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Customer Profile
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/financials/insurance'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Insurance Accounting
              </Button>
            </div>
          </div>
        )}
      </ViewModal>

      {/* Add/Edit Modal */}
      <FormModal
        open={modalType === 'add' || modalType === 'edit'}
        onOpenChange={closeModal}
        title={modalType === 'add' ? 'Add New Premium' : 'Edit Premium'}
        description={modalType === 'add' ? 'Enter premium information' : 'Update premium information'}
        onSubmit={handleSubmit}
        isEditing={modalType === 'edit'}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Policy Number"
            id="policyNumber"
            value={formData.policyNumber}
            onChange={(value) => setFormData(prev => ({ ...prev, policyNumber: value }))}
            placeholder="TL-2024-0000"
            required
          />
          <FormField
            label="Customer Name"
            id="customerName"
            value={formData.customerName}
            onChange={(value) => setFormData(prev => ({ ...prev, customerName: value }))}
            placeholder="Enter customer name"
            required
          />
          <FormField
            label="Premium Amount"
            id="premiumAmount"
            type="number"
            value={formData.premiumAmount.toString()}
            onChange={(value) => setFormData(prev => ({ ...prev, premiumAmount: parseFloat(value) || 0 }))}
            placeholder="Enter amount"
            required
          />
          <FormField
            label="Due Date"
            id="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={(value) => setFormData(prev => ({ ...prev, dueDate: value }))}
            required
          />
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(value: Premium['status']) => 
                setFormData(prev => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="grace_period">Grace Period</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="paymentMethod">Payment Method</Label>
            <Select 
              value={formData.paymentMethod} 
              onValueChange={(value) => 
                setFormData(prev => ({ ...prev, paymentMethod: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Auto-debit">Auto-debit</SelectItem>
                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                <SelectItem value="Credit Card">Credit Card</SelectItem>
                <SelectItem value="Check">Check</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <FormField
            label="Last Payment"
            id="lastPayment"
            type="date"
            value={formData.lastPayment}
            onChange={(value) => setFormData(prev => ({ ...prev, lastPayment: value }))}
          />
        </div>
      </FormModal>

      {/* Delete Modal */}
      <DeleteModal
        open={modalType === 'delete'}
        onOpenChange={closeModal}
        title="Delete Premium"
        description="Are you sure you want to delete this premium record? This action cannot be undone."
        onConfirm={handleDelete}
        itemName={selectedItem?.policyNumber}
      />
    </div>
  );
};
