import React, { useState } from 'react';
import { 
  Search as SearchIcon, 
  MoreHorizontal,
  Eye,
  UserCheck,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText,
  MapPin,
  Camera,
  Phone,
  Calendar,
  Edit,
  Trash2,
  Plus
} from 'lucide-react';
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
  InvestigationDetailView,
  FormField 
} from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { investigationSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';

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
  {
    id: '1',
    caseNumber: 'INV-2024-0089',
    claimNumber: 'CLM-2024-0156',
    claimantName: 'John Smith',
    investigator: 'Mike Chen',
    status: 'in_progress',
    priority: 'high',
    assignedDate: '2024-07-10',
    dueDate: '2024-07-25',
    claimAmount: 500000
  },
  {
    id: '2',
    caseNumber: 'INV-2024-0090',
    claimNumber: 'CLM-2024-0157',
    claimantName: 'Maria Garcia',
    investigator: 'Sarah Johnson',
    status: 'field_visit',
    priority: 'medium',
    assignedDate: '2024-07-12',
    dueDate: '2024-07-27',
    claimAmount: 75000
  },
  {
    id: '3',
    caseNumber: 'INV-2024-0091',
    claimNumber: 'CLM-2024-0158',
    claimantName: 'Robert Wilson',
    investigator: 'Lisa Rodriguez',
    status: 'report_pending',
    priority: 'urgent',
    assignedDate: '2024-07-08',
    dueDate: '2024-07-20',
    claimAmount: 250000
  }
];

const emptyInvestigation: Omit<InvestigationType, 'id'> = {
  caseNumber: '',
  claimNumber: '',
  claimantName: '',
  investigator: '',
  status: 'assigned',
  priority: 'medium',
  assignedDate: new Date().toISOString().split('T')[0],
  dueDate: new Date().toISOString().split('T')[0],
  claimAmount: 0
};

export const Investigation: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<InvestigationType, 'id'>>(emptyInvestigation);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const {
    items: investigations,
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
  } = useEntityModals<InvestigationType>('Investigation', initialInvestigations);

  const getStatusBadge = (status: string) => {
    const variants = {
      assigned: 'bg-muted text-muted-foreground border-border',
      in_progress: 'bg-primary/10 text-primary border-primary/20',
      field_visit: 'bg-secondary/10 text-secondary border-secondary/20',
      report_pending: 'bg-warning/10 text-warning border-warning/20',
      completed: 'bg-success/10 text-success border-success/20'
    };
    return variants[status as keyof typeof variants] || variants.assigned;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'assigned':
        return <UserCheck className="w-4 h-4 text-muted-foreground" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-primary" />;
      case 'field_visit':
        return <MapPin className="w-4 h-4 text-secondary" />;
      case 'report_pending':
        return <FileText className="w-4 h-4 text-warning" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-success" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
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

  const filteredInvestigations = investigations.filter(inv => {
    const matchesSearch = inv.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inv.claimantName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenAdd = () => {
    const newCaseNumber = `INV-2024-${String(investigations.length + 92).padStart(4, '0')}`;
    setFormData({ ...emptyInvestigation, caseNumber: newCaseNumber });
    setFormErrors({});
    openAddModal();
  };

  const handleOpenEdit = (inv: InvestigationType) => {
    setFormData({
      caseNumber: inv.caseNumber,
      claimNumber: inv.claimNumber,
      claimantName: inv.claimantName,
      investigator: inv.investigator,
      status: inv.status,
      priority: inv.priority,
      assignedDate: inv.assignedDate,
      dueDate: inv.dueDate,
      claimAmount: inv.claimAmount
    });
    setFormErrors({});
    openEditModal(inv);
  };

  const handleSubmit = () => {
    const validation = validateFormData(investigationSchema, formData);
    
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
      handleAdd({ ...formData, id: '', name: formData.caseNumber } as InvestigationType);
    } else if (modalType === 'edit' && selectedItem) {
      handleEdit({ ...selectedItem, ...formData });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Claims Investigation</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Manage claim investigations, field visits, and evidence collection
          </p>
        </div>
        <Button onClick={handleOpenAdd} size="sm" className="sm:size-default bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          New Investigation
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Active Cases</p>
                <p className="text-lg sm:text-2xl font-bold">{investigations.length}</p>
              </div>
              <SearchIcon className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Field Visits</p>
                <p className="text-lg sm:text-2xl font-bold text-secondary">
                  {investigations.filter(i => i.status === 'field_visit').length}
                </p>
              </div>
              <MapPin className="w-6 h-6 sm:w-8 sm:h-8 text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Reports Due</p>
                <p className="text-lg sm:text-2xl font-bold text-warning">
                  {investigations.filter(i => i.status === 'report_pending').length}
                </p>
              </div>
              <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Urgent</p>
                <p className="text-lg sm:text-2xl font-bold text-destructive">
                  {investigations.filter(i => i.priority === 'urgent').length}
                </p>
              </div>
              <AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-destructive hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Investigation Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Investigation Cases</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Track investigation progress and manage case assignments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search cases..."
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
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="field_visit">Field Visit</SelectItem>
                  <SelectItem value="report_pending">Report Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {filteredInvestigations.map((inv) => (
                <Card key={inv.id} className="p-3 sm:p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-sm">{inv.caseNumber}</p>
                      <p className="text-xs text-muted-foreground">{inv.claimantName}</p>
                    </div>
                    <Badge className={`${getPriorityBadge(inv.priority)} text-xs`}>
                      {inv.priority.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className={`${getStatusBadge(inv.status)} text-xs`}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(inv.status)}
                        <span className="capitalize">{inv.status.replace('_', ' ')}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Investigator:</span>
                      <p className="font-medium truncate">{inv.investigator}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Due Date:</span>
                      <p className="font-medium">{new Date(inv.dueDate).toLocaleDateString()}</p>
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
                        <DropdownMenuItem onClick={() => openViewModal(inv)}>
                          <Eye className="mr-2 h-4 w-4" />View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenEdit(inv)}>
                          <Edit className="mr-2 h-4 w-4" />Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem><Camera className="mr-2 h-4 w-4" />Add Evidence</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => openDeleteModal(inv)}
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
                    <TableHead>Case #</TableHead>
                    <TableHead>Claimant</TableHead>
                    <TableHead className="hidden xl:table-cell">Investigator</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="hidden xl:table-cell">Due Date</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvestigations.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium">{inv.caseNumber}</TableCell>
                      <TableCell>{inv.claimantName}</TableCell>
                      <TableCell className="hidden xl:table-cell">{inv.investigator}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(inv.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(inv.status)}
                            <span className="capitalize">{inv.status.replace('_', ' ')}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPriorityBadge(inv.priority)}>
                          {inv.priority.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{new Date(inv.dueDate).toLocaleDateString()}</span>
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
                            <DropdownMenuItem onClick={() => openViewModal(inv)}>
                              <Eye className="mr-2 h-4 w-4" />View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEdit(inv)}>
                              <Edit className="mr-2 h-4 w-4" />Edit Case
                            </DropdownMenuItem>
                            <DropdownMenuItem><Camera className="mr-2 h-4 w-4" />Add Evidence</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem><FileText className="mr-2 h-4 w-4" />Submit Report</DropdownMenuItem>
                            <DropdownMenuItem><Phone className="mr-2 h-4 w-4" />Contact Investigator</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => openDeleteModal(inv)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />Delete Case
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

        {/* Investigation Metrics */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Investigation Metrics</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Performance and completion analytics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Completion Rate</span>
                <span className="text-muted-foreground">82%</span>
              </div>
              <Progress value={82} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">On-Time Delivery</span>
                <span className="text-muted-foreground">91%</span>
              </div>
              <Progress value={91} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Evidence Quality</span>
                <span className="text-muted-foreground">88%</span>
              </div>
              <Progress value={88} className="h-2" />
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Investigator Workload</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Mike Chen</span>
                  <Badge variant="secondary" className="text-xs">8 cases</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Sarah Johnson</span>
                  <Badge variant="secondary" className="text-xs">6 cases</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Lisa Rodriguez</span>
                  <Badge variant="secondary" className="text-xs">5 cases</Badge>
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
        title="Investigation Details"
        description="Complete investigation case information"
      >
        <InvestigationDetailView investigation={selectedItem} />
      </ViewModal>

      {/* Add/Edit Modal */}
      <FormModal
        open={modalType === 'add' || modalType === 'edit'}
        onOpenChange={closeModal}
        title={modalType === 'add' ? 'New Investigation' : 'Edit Investigation'}
        description={modalType === 'add' ? 'Enter investigation details' : 'Update investigation information'}
        onSubmit={handleSubmit}
        isEditing={modalType === 'edit'}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Case Number"
            id="caseNumber"
            value={formData.caseNumber}
            onChange={(value) => setFormData(prev => ({ ...prev, caseNumber: value }))}
            placeholder="INV-2024-0000"
            required
          />
          <FormField
            label="Claim Number"
            id="claimNumber"
            value={formData.claimNumber}
            onChange={(value) => setFormData(prev => ({ ...prev, claimNumber: value }))}
            placeholder="CLM-2024-0000"
            required
          />
          <FormField
            label="Claimant Name"
            id="claimantName"
            value={formData.claimantName}
            onChange={(value) => setFormData(prev => ({ ...prev, claimantName: value }))}
            placeholder="Enter claimant name"
            required
          />
          <FormField
            label="Investigator"
            id="investigator"
            value={formData.investigator}
            onChange={(value) => setFormData(prev => ({ ...prev, investigator: value }))}
            placeholder="Enter investigator name"
            required
          />
          <FormField
            label="Claim Amount"
            id="claimAmount"
            type="number"
            value={formData.claimAmount.toString()}
            onChange={(value) => setFormData(prev => ({ ...prev, claimAmount: parseFloat(value) || 0 }))}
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
              onValueChange={(value: InvestigationType['status']) => 
                setFormData(prev => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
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
            <Select 
              value={formData.priority} 
              onValueChange={(value: InvestigationType['priority']) => 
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
        title="Delete Investigation"
        description="Are you sure you want to delete this investigation case? This action cannot be undone."
        onConfirm={handleDelete}
        itemName={selectedItem?.caseNumber}
      />
    </div>
  );
};
