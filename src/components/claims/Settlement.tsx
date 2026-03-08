import React, { useState } from 'react';
import { 
  DollarSign, 
  Search, 
  MoreHorizontal,
  Eye,
  Edit,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  CreditCard,
  TrendingUp,
  Download,
  Send,
  Plus,
  Trash2
} from 'lucide-react';
import { exportToCSV, exportToPDF, settlementColumns } from '@/lib/exportUtils';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { 
  ViewModal, FormModal, DeleteModal, SettlementDetailView, FormField 
} from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { settlementSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';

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
];

const emptySettlement: Omit<SettlementType, 'id'> = {
  claimNumber: '', claimantName: '', approvedAmount: 0, settlementAmount: 0,
  status: 'pending_approval', paymentMethod: 'Bank Transfer', approvedDate: new Date().toISOString().split('T')[0], paymentDate: null,
};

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
    switch (status) {
      case 'pending_approval': return <Clock className="w-4 h-4 text-warning" />;
      case 'approved': return <CheckCircle className="w-4 h-4 text-primary" />;
      case 'processing': return <Clock className="w-4 h-4 text-secondary" />;
      case 'paid': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'on_hold': return <AlertCircle className="w-4 h-4 text-destructive" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const filteredSettlements = settlements.filter(s => {
    const matchesSearch = s.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         s.claimantName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenAdd = () => {
    setFormData(emptySettlement);
    setFormErrors({});
    openAddModal();
  };

  const handleOpenEdit = (s: SettlementType) => {
    setFormData({
      claimNumber: s.claimNumber, claimantName: s.claimantName,
      approvedAmount: s.approvedAmount, settlementAmount: s.settlementAmount,
      status: s.status, paymentMethod: s.paymentMethod,
      approvedDate: s.approvedDate, paymentDate: s.paymentDate,
    });
    setFormErrors({});
    openEditModal(s);
  };

  const handleSubmit = () => {
    const validation = validateFormData(settlementSchema, formData);
    if (!validation.success && 'errors' in validation) {
      setFormErrors(validation.errors);
      toast({ title: "Validation Error", description: "Please fix the errors in the form.", variant: "destructive" });
      return;
    }
    setFormErrors({});
    if (modalType === 'add') {
      handleAdd({ ...formData, id: '', name: formData.claimNumber } as SettlementType);
    } else if (modalType === 'edit' && selectedItem) {
      handleEdit({ ...selectedItem, ...formData });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Claims Settlement</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Process claim payouts and manage settlement workflows
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Settlements</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredSettlements as unknown as Record<string, unknown>[], settlementColumns, 'settlements')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredSettlements as unknown as Record<string, unknown>[], settlementColumns, 'Settlement Report', 'settlements')}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" variant="outline"
            onClick={() => {
              const pendingCount = settlements.filter(s => s.status === 'approved').length;
              toast({ title: "Batch Processing", description: `Processing ${pendingCount} approved settlements for payment...` });
            }}
          >
            <Send className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Process Batch</span>
          </Button>
          <Button onClick={handleOpenAdd} size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground">
            <Plus className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Settlement</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card><CardContent className="p-3 sm:p-4"><div className="flex items-center justify-between"><div><p className="text-xs sm:text-sm text-muted-foreground">Total Settled</p><p className="text-lg sm:text-2xl font-bold text-success">${(settlements.filter(s => s.status === 'paid').reduce((sum, s) => sum + s.settlementAmount, 0) / 1000).toFixed(0)}K</p></div><DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" /></div></CardContent></Card>
        <Card><CardContent className="p-3 sm:p-4"><div className="flex items-center justify-between"><div><p className="text-xs sm:text-sm text-muted-foreground">Pending</p><p className="text-lg sm:text-2xl font-bold text-warning">{settlements.filter(s => s.status === 'pending_approval').length}</p></div><Clock className="w-6 h-6 sm:w-8 sm:h-8 text-warning hidden sm:block" /></div></CardContent></Card>
        <Card><CardContent className="p-3 sm:p-4"><div className="flex items-center justify-between"><div><p className="text-xs sm:text-sm text-muted-foreground">Processing</p><p className="text-lg sm:text-2xl font-bold text-secondary">{settlements.filter(s => s.status === 'processing').length}</p></div><CreditCard className="w-6 h-6 sm:w-8 sm:h-8 text-secondary hidden sm:block" /></div></CardContent></Card>
        <Card><CardContent className="p-3 sm:p-4"><div className="flex items-center justify-between"><div><p className="text-xs sm:text-sm text-muted-foreground">Avg. Time</p><p className="text-lg sm:text-2xl font-bold">3.5d</p></div><TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" /></div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Settlement Queue</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Track and process claim settlements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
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

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {filteredSettlements.map((settlement) => (
                <Card key={settlement.id} className="p-3 sm:p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-sm">{settlement.claimNumber}</p>
                      <p className="text-xs text-muted-foreground">{settlement.claimantName}</p>
                    </div>
                    <Badge className={`${getStatusBadge(settlement.status)} text-xs`}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(settlement.status)}
                        <span className="capitalize">{settlement.status.replace('_', ' ')}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Approved:</span><p className="font-medium">${settlement.approvedAmount.toLocaleString()}</p></div>
                    <div><span className="text-muted-foreground">Settlement:</span><p className="font-bold">${settlement.settlementAmount.toLocaleString()}</p></div>
                    <div><span className="text-muted-foreground">Method:</span><p className="font-medium flex items-center gap-1"><CreditCard className="w-3 h-3" />{settlement.paymentMethod}</p></div>
                    <div><span className="text-muted-foreground">Date:</span><p className="font-medium">{new Date(settlement.approvedDate).toLocaleDateString()}</p></div>
                  </div>
                  <div className="flex justify-end mt-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><MoreHorizontal className="w-4 h-4 mr-1" />Actions</Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openViewModal(settlement)}><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenEdit(settlement)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => openDeleteModal(settlement)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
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
                  {filteredSettlements.map((settlement) => (
                    <TableRow key={settlement.id}>
                      <TableCell className="font-medium">{settlement.claimNumber}</TableCell>
                      <TableCell>{settlement.claimantName}</TableCell>
                      <TableCell className="hidden xl:table-cell">${settlement.approvedAmount.toLocaleString()}</TableCell>
                      <TableCell className="font-bold">${settlement.settlementAmount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(settlement.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(settlement.status)}
                            <span className="capitalize">{settlement.status.replace('_', ' ')}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <div className="flex items-center space-x-2"><CreditCard className="w-4 h-4 text-muted-foreground" /><span>{settlement.paymentMethod}</span></div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => openViewModal(settlement)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEdit(settlement)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => openDeleteModal(settlement)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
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

        {/* Settlement Analytics */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Settlement Analytics</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Payment performance metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="space-y-2 sm:space-y-3"><div className="flex justify-between text-xs sm:text-sm"><span className="font-medium">On-Time Payment</span><span className="text-muted-foreground">94%</span></div><Progress value={94} className="h-2" /></div>
            <div className="space-y-2 sm:space-y-3"><div className="flex justify-between text-xs sm:text-sm"><span className="font-medium">First-Time Success</span><span className="text-muted-foreground">98%</span></div><Progress value={98} className="h-2" /></div>
            <div className="space-y-2 sm:space-y-3"><div className="flex justify-between text-xs sm:text-sm"><span className="font-medium">Customer Satisfaction</span><span className="text-muted-foreground">92%</span></div><Progress value={92} className="h-2" /></div>
            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Payment Methods</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between"><span className="text-xs sm:text-sm">Bank Transfer</span><span className="text-xs sm:text-sm font-medium">68%</span></div>
                <div className="flex items-center justify-between"><span className="text-xs sm:text-sm">Check</span><span className="text-xs sm:text-sm font-medium">22%</span></div>
                <div className="flex items-center justify-between"><span className="text-xs sm:text-sm">Direct Deposit</span><span className="text-xs sm:text-sm font-medium">10%</span></div>
              </div>
            </div>
            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm"><FileText className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />Settlement Report</Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm"><Download className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />Export Payments</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Modal */}
      <ViewModal open={modalType === 'view'} onOpenChange={closeModal} title="Settlement Details" description="Complete settlement information">
        <SettlementDetailView settlement={selectedItem} />
      </ViewModal>

      {/* Add/Edit Modal */}
      <FormModal
        open={modalType === 'add' || modalType === 'edit'}
        onOpenChange={closeModal}
        title={modalType === 'add' ? 'Add Settlement' : 'Edit Settlement'}
        description={modalType === 'add' ? 'Enter settlement details' : 'Update settlement information'}
        onSubmit={handleSubmit}
        isEditing={modalType === 'edit'}
      >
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

      {/* Delete Modal */}
      <DeleteModal
        open={modalType === 'delete'} onOpenChange={closeModal}
        title="Delete Settlement" description="Are you sure you want to delete this settlement? This action cannot be undone."
        onConfirm={handleDelete} itemName={selectedItem?.claimNumber}
      />
    </div>
  );
};
