import React, { useState } from 'react';
import { RefreshCw, Bell, Calendar, CheckCircle, AlertTriangle, Clock, DollarSign, Eye, Edit, Trash2, Plus, MoreHorizontal } from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  ViewModal, 
  FormModal, 
  DeleteModal,
  RenewalDetailView,
  FormField 
} from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { renewalSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';

interface RenewalPolicy {
  id: string;
  name?: string;
  policyNumber: string;
  customerName: string;
  productType: string;
  currentPremium: number;
  renewalPremium: number;
  renewalDate: string;
  status: 'pending' | 'confirmed' | 'declined' | 'overdue';
  autoRenewal: boolean;
  daysUntilRenewal: number;
  riskProfile: 'low' | 'medium' | 'high';
  paymentMethod: string;
}

const initialRenewals: RenewalPolicy[] = [
  {
    id: '1',
    policyNumber: 'TL-2024-0001',
    customerName: 'John Smith',
    productType: 'Term Life',
    currentPremium: 2847.50,
    renewalPremium: 3125.75,
    renewalDate: '2024-08-15',
    status: 'pending',
    autoRenewal: true,
    daysUntilRenewal: 15,
    riskProfile: 'low',
    paymentMethod: 'Auto-Pay'
  },
  {
    id: '2',
    policyNumber: 'TL-2024-0023',
    customerName: 'Sarah Johnson',
    productType: 'Term Life',
    currentPremium: 1890.25,
    renewalPremium: 2156.30,
    renewalDate: '2024-08-10',
    status: 'confirmed',
    autoRenewal: true,
    daysUntilRenewal: 10,
    riskProfile: 'medium',
    paymentMethod: 'Manual'
  },
  {
    id: '3',
    policyNumber: 'TL-2024-0067',
    customerName: 'Michael Chen',
    productType: 'Term Life',
    currentPremium: 4250.00,
    renewalPremium: 5125.50,
    renewalDate: '2024-07-28',
    status: 'overdue',
    autoRenewal: false,
    daysUntilRenewal: -3,
    riskProfile: 'high',
    paymentMethod: 'Check'
  }
];

const emptyRenewal: Omit<RenewalPolicy, 'id'> = {
  policyNumber: '',
  customerName: '',
  productType: 'Term Life',
  currentPremium: 0,
  renewalPremium: 0,
  renewalDate: new Date().toISOString().split('T')[0],
  status: 'pending',
  autoRenewal: false,
  daysUntilRenewal: 30,
  riskProfile: 'low',
  paymentMethod: 'Auto-Pay'
};

export const PolicyRenewals: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<RenewalPolicy, 'id'>>(emptyRenewal);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const {
    items: renewals,
    setItems: setRenewals,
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
  } = useEntityModals<RenewalPolicy>('Renewal', initialRenewals);

  const filteredRenewals = renewals.filter(renewal => 
    statusFilter === 'all' || renewal.status === statusFilter
  );

  const handleAutoRenewalToggle = (id: string, enabled: boolean) => {
    setRenewals(prev => prev.map(renewal => 
      renewal.id === id 
        ? { ...renewal, autoRenewal: enabled }
        : renewal
    ));
  };

  const handleRenewalAction = (id: string, action: 'confirm' | 'decline') => {
    setRenewals(prev => prev.map(renewal => 
      renewal.id === id 
        ? { ...renewal, status: action === 'confirm' ? 'confirmed' : 'declined' }
        : renewal
    ));
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'bg-warning/10 text-warning border-warning/20',
      confirmed: 'bg-success/10 text-success border-success/20',
      declined: 'bg-destructive/10 text-destructive border-destructive/20',
      overdue: 'bg-destructive/20 text-destructive border-destructive/30'
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'declined':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default:
        return <Clock className="w-4 h-4 text-warning" />;
    }
  };

  const getRiskBadge = (risk: string) => {
    const variants = {
      low: 'bg-success/10 text-success border-success/20',
      medium: 'bg-warning/10 text-warning border-warning/20',
      high: 'bg-destructive/10 text-destructive border-destructive/20'
    };
    return variants[risk as keyof typeof variants] || variants.medium;
  };

  const getDaysUntilRenewalBadge = (days: number) => {
    if (days < 0) return 'bg-destructive/20 text-destructive border-destructive/30';
    if (days <= 7) return 'bg-warning/10 text-warning border-warning/20';
    if (days <= 30) return 'bg-primary/10 text-primary border-primary/20';
    return 'bg-muted text-muted-foreground border-border';
  };

  const getPremiumChangeColor = (current: number, renewal: number) => {
    const change = ((renewal - current) / current) * 100;
    if (change > 0) return 'text-destructive';
    if (change < 0) return 'text-success';
    return 'text-muted-foreground';
  };

  const calculatePremiumChange = (current: number, renewal: number) => {
    const change = ((renewal - current) / current) * 100;
    const prefix = change > 0 ? '+' : '';
    return `${prefix}${change.toFixed(1)}%`;
  };

  const handleOpenAdd = () => {
    setFormData(emptyRenewal);
    setFormErrors({});
    openAddModal();
  };

  const handleOpenEdit = (renewal: RenewalPolicy) => {
    setFormData({
      policyNumber: renewal.policyNumber,
      customerName: renewal.customerName,
      productType: renewal.productType,
      currentPremium: renewal.currentPremium,
      renewalPremium: renewal.renewalPremium,
      renewalDate: renewal.renewalDate,
      status: renewal.status,
      autoRenewal: renewal.autoRenewal,
      daysUntilRenewal: renewal.daysUntilRenewal,
      riskProfile: renewal.riskProfile,
      paymentMethod: renewal.paymentMethod
    });
    setFormErrors({});
    openEditModal(renewal);
  };

  const handleSubmit = () => {
    const validation = validateFormData(renewalSchema, formData);
    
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
      handleAdd({ ...formData, id: '', name: formData.policyNumber } as RenewalPolicy);
    } else if (modalType === 'edit' && selectedItem) {
      handleEdit({ ...selectedItem, ...formData });
    }
  };

  const pendingCount = renewals.filter(r => r.status === 'pending').length;
  const overdueCount = renewals.filter(r => r.status === 'overdue').length;
  const autoRenewalCount = renewals.filter(r => r.autoRenewal).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Policy Renewals</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Manage automatic and manual policy renewals
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="w-full sm:w-auto">
            <Bell className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Send Notices</span>
          </Button>
          <Button onClick={handleOpenAdd} className="bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Add Renewal</span>
          </Button>
        </div>
      </div>

      {/* Renewal Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Pending</p>
                <p className="text-lg sm:text-2xl font-bold text-warning">{pendingCount}</p>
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
                <p className="text-lg sm:text-2xl font-bold text-destructive">{overdueCount}</p>
              </div>
              <AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-destructive hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Auto-Renewal</p>
                <p className="text-lg sm:text-2xl font-bold text-success">{autoRenewalCount}</p>
              </div>
              <RefreshCw className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Revenue</p>
                <p className="text-lg sm:text-2xl font-bold text-primary">{formatCurrency(48200, true)}</p>
              </div>
              <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Renewals Management */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <RefreshCw className="w-5 h-5" />
                Renewal Dashboard
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Monitor and process policy renewals
              </CardDescription>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {/* Mobile Card View */}
          <div className="block lg:hidden space-y-3">
            {filteredRenewals.map((renewal) => (
              <Card key={renewal.id} className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-medium text-sm">{renewal.policyNumber}</p>
                    <p className="text-xs text-muted-foreground">{renewal.customerName}</p>
                  </div>
                  <Badge className={`${getStatusBadge(renewal.status)} text-xs`}>
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(renewal.status)}
                      <span className="capitalize">{renewal.status}</span>
                    </div>
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                  <div>
                    <span className="text-muted-foreground">Current:</span>
                    <p className="font-medium">${renewal.currentPremium.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Renewal:</span>
                    <p className="font-medium">${renewal.renewalPremium.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Days Left:</span>
                    <Badge className={`${getDaysUntilRenewalBadge(renewal.daysUntilRenewal)} text-xs`}>
                      {renewal.daysUntilRenewal < 0 ? `${Math.abs(renewal.daysUntilRenewal)}d overdue` : `${renewal.daysUntilRenewal}d`}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Risk:</span>
                    <Badge className={`${getRiskBadge(renewal.riskProfile)} text-xs`}>
                      {renewal.riskProfile.toUpperCase()}
                    </Badge>
                  </div>
                </div>
                <div className="flex justify-end">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <MoreHorizontal className="w-4 h-4 mr-1" />
                        Actions
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openViewModal(renewal)}>
                        <Eye className="mr-2 h-4 w-4" />View
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleOpenEdit(renewal)}>
                        <Edit className="mr-2 h-4 w-4" />Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => openDeleteModal(renewal)}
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
                  <TableHead>Policy</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Current</TableHead>
                  <TableHead>Renewal</TableHead>
                  <TableHead>Change</TableHead>
                  <TableHead>Days Left</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Auto</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRenewals.map((renewal) => (
                  <TableRow key={renewal.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{renewal.policyNumber}</p>
                        <p className="text-sm text-muted-foreground">{renewal.productType}</p>
                      </div>
                    </TableCell>
                    <TableCell>{renewal.customerName}</TableCell>
                    <TableCell>${renewal.currentPremium.toLocaleString()}</TableCell>
                    <TableCell>${renewal.renewalPremium.toLocaleString()}</TableCell>
                    <TableCell>
                      <span className={getPremiumChangeColor(renewal.currentPremium, renewal.renewalPremium)}>
                        {calculatePremiumChange(renewal.currentPremium, renewal.renewalPremium)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={getDaysUntilRenewalBadge(renewal.daysUntilRenewal)}>
                        {renewal.daysUntilRenewal < 0 
                          ? `${Math.abs(renewal.daysUntilRenewal)}d overdue`
                          : `${renewal.daysUntilRenewal}d`
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getRiskBadge(renewal.riskProfile)}>
                        {renewal.riskProfile.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={renewal.autoRenewal}
                          onCheckedChange={(checked) => handleAutoRenewalToggle(renewal.id, checked)}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadge(renewal.status)}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(renewal.status)}
                          <span className="capitalize">{renewal.status}</span>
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
                          <DropdownMenuItem onClick={() => openViewModal(renewal)}>
                            <Eye className="mr-2 h-4 w-4" />View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenEdit(renewal)}>
                            <Edit className="mr-2 h-4 w-4" />Edit Renewal
                          </DropdownMenuItem>
                          {renewal.status === 'pending' && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleRenewalAction(renewal.id, 'confirm')}>
                                <CheckCircle className="mr-2 h-4 w-4" />Confirm
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleRenewalAction(renewal.id, 'decline')}>
                                <AlertTriangle className="mr-2 h-4 w-4" />Decline
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => openDeleteModal(renewal)}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />Delete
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

      {/* View Modal */}
      <ViewModal
        open={modalType === 'view'}
        onOpenChange={closeModal}
        title="Renewal Details"
        description="Complete renewal information"
      >
        <RenewalDetailView renewal={selectedItem} />
      </ViewModal>

      {/* Add/Edit Modal */}
      <FormModal
        open={modalType === 'add' || modalType === 'edit'}
        onOpenChange={closeModal}
        title={modalType === 'add' ? 'Add Renewal' : 'Edit Renewal'}
        description={modalType === 'add' ? 'Enter renewal information' : 'Update renewal information'}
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
            error={formErrors.policyNumber}
          />
          <FormField
            label="Customer Name"
            id="customerName"
            value={formData.customerName}
            onChange={(value) => setFormData(prev => ({ ...prev, customerName: value }))}
            placeholder="Enter customer name"
            required
            error={formErrors.customerName}
          />
          <FormField
            label="Current Premium"
            id="currentPremium"
            type="number"
            value={formData.currentPremium.toString()}
            onChange={(value) => setFormData(prev => ({ ...prev, currentPremium: parseFloat(value) || 0 }))}
            placeholder="Enter amount"
            required
            error={formErrors.currentPremium}
          />
          <FormField
            label="Renewal Premium"
            id="renewalPremium"
            type="number"
            value={formData.renewalPremium.toString()}
            onChange={(value) => setFormData(prev => ({ ...prev, renewalPremium: parseFloat(value) || 0 }))}
            placeholder="Enter amount"
            required
            error={formErrors.renewalPremium}
          />
          <FormField
            label="Renewal Date"
            id="renewalDate"
            type="date"
            value={formData.renewalDate}
            onChange={(value) => setFormData(prev => ({ ...prev, renewalDate: value }))}
            required
          />
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(value: RenewalPolicy['status']) => 
                setFormData(prev => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="riskProfile">Risk Profile</Label>
            <Select 
              value={formData.riskProfile} 
              onValueChange={(value: RenewalPolicy['riskProfile']) => 
                setFormData(prev => ({ ...prev, riskProfile: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select risk" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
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
                <SelectValue placeholder="Select method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Auto-Pay">Auto-Pay</SelectItem>
                <SelectItem value="Manual">Manual</SelectItem>
                <SelectItem value="Check">Check</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </FormModal>

      {/* Delete Modal */}
      <DeleteModal
        open={modalType === 'delete'}
        onOpenChange={closeModal}
        title="Delete Renewal"
        description="Are you sure you want to delete this renewal? This action cannot be undone."
        onConfirm={handleDelete}
        itemName={selectedItem?.policyNumber}
      />
    </div>
  );
};
