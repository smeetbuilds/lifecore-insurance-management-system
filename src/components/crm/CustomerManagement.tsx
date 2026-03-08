import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Eye,
  Edit,
  Phone,
  Mail,
  MapPin,
  TrendingUp,
  FileText,
  Trash2,
  Download
} from 'lucide-react';
import { exportToCSV, exportToPDF, customerExportColumns } from '@/lib/exportUtils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { 
  ViewModal, 
  FormModal, 
  DeleteModal,
  CustomerDetailView,
  FormField 
} from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { useFormValidation } from '@/hooks/useFormValidation';
import { customerSchema, type CustomerFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  location: string;
  segment: 'premium' | 'standard' | 'basic';
  totalPolicies: number;
  totalPremium: number;
  lifetimeValue: number;
  lastContact: string;
  status: 'active' | 'inactive' | 'prospect';
}

const initialCustomers: Customer[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+1 (555) 123-4567',
    dateOfBirth: '1985-03-15',
    location: 'New York, NY',
    segment: 'premium',
    totalPolicies: 3,
    totalPremium: 8547.50,
    lifetimeValue: 156750,
    lastContact: '2024-07-10',
    status: 'active'
  },
  {
    id: '2',
    name: 'Maria Garcia',
    email: 'maria.garcia@email.com',
    phone: '+1 (555) 987-6543',
    dateOfBirth: '1990-08-22',
    location: 'Los Angeles, CA',
    segment: 'standard',
    totalPolicies: 2,
    totalPremium: 4250.00,
    lifetimeValue: 89500,
    lastContact: '2024-07-08',
    status: 'active'
  },
  {
    id: '3',
    name: 'Robert Wilson',
    email: 'robert.wilson@email.com',
    phone: '+1 (555) 456-7890',
    dateOfBirth: '1978-12-05',
    location: 'Chicago, IL',
    segment: 'premium',
    totalPolicies: 1,
    totalPremium: 3150.75,
    lifetimeValue: 67890,
    lastContact: '2024-06-15',
    status: 'inactive'
  }
];

const emptyCustomer: Omit<Customer, 'id'> = {
  name: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  location: '',
  segment: 'standard',
  totalPolicies: 0,
  totalPremium: 0,
  lifetimeValue: 0,
  lastContact: new Date().toISOString().split('T')[0],
  status: 'prospect'
};

export const CustomerManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<Customer, 'id'>>(emptyCustomer);

  const {
    items: customers,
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
  } = useEntityModals<Customer>('Customer', initialCustomers);

  const { errors, validateField, validateForm, clearErrors } = useFormValidation<CustomerFormData>(customerSchema);

  // Clear errors when modal closes
  useEffect(() => {
    if (!modalType) {
      clearErrors();
    }
  }, [modalType, clearErrors]);

  const getSegmentBadge = (segment: string) => {
    const variants = {
      premium: 'bg-primary/10 text-primary border-primary/20',
      standard: 'bg-secondary/10 text-secondary border-secondary/20',
      basic: 'bg-muted text-muted-foreground border-border'
    };
    return variants[segment as keyof typeof variants] || variants.basic;
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'bg-success/10 text-success border-success/20',
      inactive: 'bg-muted text-muted-foreground border-border',
      prospect: 'bg-warning/10 text-warning border-warning/20'
    };
    return variants[status as keyof typeof variants] || variants.active;
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSegment = segmentFilter === 'all' || customer.segment === segmentFilter;
    return matchesSearch && matchesSegment;
  });

  const handleOpenAdd = () => {
    setFormData(emptyCustomer);
    clearErrors();
    openAddModal();
  };

  const handleOpenEdit = (customer: Customer) => {
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      dateOfBirth: customer.dateOfBirth,
      location: customer.location,
      segment: customer.segment,
      totalPolicies: customer.totalPolicies,
      totalPremium: customer.totalPremium,
      lifetimeValue: customer.lifetimeValue,
      lastContact: customer.lastContact,
      status: customer.status
    });
    clearErrors();
    openEditModal(customer);
  };

  const handleFieldChange = (field: keyof CustomerFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Real-time validation
    validateField(field, value);
  };

  const handleSubmit = () => {
    const validationData: CustomerFormData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      location: formData.location,
      segment: formData.segment,
      status: formData.status,
      totalPolicies: formData.totalPolicies,
      totalPremium: formData.totalPremium,
      lifetimeValue: formData.lifetimeValue,
    };

    if (!validateForm(validationData)) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form before submitting.",
        variant: "destructive",
      });
      return;
    }

    if (modalType === 'add') {
      handleAdd({ ...formData, id: '' } as Customer);
    } else if (modalType === 'edit' && selectedItem) {
      handleEdit({ ...selectedItem, ...formData });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">Customer Management</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm lg:text-base">
            Manage customer relationships, segments, and engagement analytics
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Export Format</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredCustomers as unknown as Record<string, unknown>[], customerExportColumns, 'customers')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredCustomers as unknown as Record<string, unknown>[], customerExportColumns, 'Customer Report', 'customers')}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button 
            onClick={handleOpenAdd}
            className="bg-primary hover:bg-primary-hover text-primary-foreground flex-1 sm:flex-none"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Customer
          </Button>
        </div>
      </div>

      {/* Customer Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Total Customers</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">{customers.length.toLocaleString()}</p>
              </div>
              <Users className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Premium Segment</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-primary">
                  {customers.filter(c => c.segment === 'premium').length}
                </p>
              </div>
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Avg Lifetime</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-success">$125K</p>
              </div>
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Prospects</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-secondary">
                  {customers.filter(c => c.status === 'prospect').length}
                </p>
              </div>
              <Users className="w-6 h-6 sm:w-8 sm:h-8 text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customer Table */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-base sm:text-lg">Customer Directory</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Comprehensive view of customer information and relationship status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
              <Select value={segmentFilter} onValueChange={setSegmentFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by segment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Segments</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="basic">Basic</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="w-full sm:w-auto">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="block lg:hidden space-y-3">
            {filteredCustomers.map((customer) => (
              <Card key={customer.id} className="p-3 sm:p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <Avatar className="w-8 h-8 sm:w-10 sm:h-10">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs sm:text-sm">
                        {customer.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.location}</p>
                    </div>
                  </div>
                  <Badge className={`${getSegmentBadge(customer.segment)} text-xs`}>
                    {customer.segment}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                  <div>
                    <span className="text-muted-foreground">Policies:</span>
                    <p className="font-medium">{customer.totalPolicies}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Premium:</span>
                    <p className="font-medium">${customer.totalPremium.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Lifetime Value:</span>
                    <p className="font-medium">${customer.lifetimeValue.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Status:</span>
                    <Badge className={`${getStatusBadge(customer.status)} text-xs`}>
                      {customer.status}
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
                      <DropdownMenuItem onClick={() => openViewModal(customer)}>
                        <Eye className="mr-2 h-4 w-4" />View
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleOpenEdit(customer)}>
                        <Edit className="mr-2 h-4 w-4" />Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => openDeleteModal(customer)}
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
          <div className="hidden lg:block overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Contact Info</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Policies</TableHead>
                  <TableHead>Premium</TableHead>
                  <TableHead className="hidden xl:table-cell">Lifetime Value</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {customer.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{customer.name}</p>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3 mr-1" />
                            {customer.location}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Mail className="w-3 h-3 mr-2 text-muted-foreground" />
                          <span className="truncate max-w-[150px]">{customer.email}</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <Phone className="w-3 h-3 mr-2 text-muted-foreground" />
                          {customer.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getSegmentBadge(customer.segment)}>
                        {customer.segment.charAt(0).toUpperCase() + customer.segment.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell>{customer.totalPolicies}</TableCell>
                    <TableCell>${customer.totalPremium.toLocaleString()}</TableCell>
                    <TableCell className="hidden xl:table-cell">${customer.lifetimeValue.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className={getStatusBadge(customer.status)}>
                        {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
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
                          <DropdownMenuItem onClick={() => openViewModal(customer)}>
                            <Eye className="mr-2 h-4 w-4" />View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenEdit(customer)}>
                            <Edit className="mr-2 h-4 w-4" />Edit Customer
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem><Phone className="mr-2 h-4 w-4" />Schedule Call</DropdownMenuItem>
                          <DropdownMenuItem><Mail className="mr-2 h-4 w-4" />Send Email</DropdownMenuItem>
                          <DropdownMenuItem><FileText className="mr-2 h-4 w-4" />View Policies</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => openDeleteModal(customer)}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />Delete Customer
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
        title="Customer Details"
        description="Complete customer profile and policy information"
      >
        <CustomerDetailView customer={selectedItem} />
      </ViewModal>

      {/* Add/Edit Modal */}
      <FormModal
        open={modalType === 'add' || modalType === 'edit'}
        onOpenChange={closeModal}
        title={modalType === 'add' ? 'Add New Customer' : 'Edit Customer'}
        description={modalType === 'add' ? 'Enter customer information to create a new record' : 'Update customer information'}
        onSubmit={handleSubmit}
        isEditing={modalType === 'edit'}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <FormField
            label="Full Name"
            id="name"
            value={formData.name}
            onChange={(value) => handleFieldChange('name', value)}
            placeholder="Enter full name"
            required
            error={errors.name}
          />
          <FormField
            label="Email"
            id="email"
            type="email"
            value={formData.email}
            onChange={(value) => handleFieldChange('email', value)}
            placeholder="Enter email address"
            required
            error={errors.email}
          />
          <FormField
            label="Phone"
            id="phone"
            value={formData.phone}
            onChange={(value) => handleFieldChange('phone', value)}
            placeholder="+1 (555) 000-0000"
            required
            error={errors.phone}
          />
          <FormField
            label="Date of Birth"
            id="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={(value) => setFormData(prev => ({ ...prev, dateOfBirth: value }))}
            required
          />
          <FormField
            label="Location"
            id="location"
            value={formData.location}
            onChange={(value) => handleFieldChange('location', value)}
            placeholder="City, State"
            required
            error={errors.location}
          />
          <div className="space-y-2">
            <Label htmlFor="segment" className={errors.segment ? 'text-destructive' : ''}>
              Segment <span className="text-destructive">*</span>
            </Label>
            <Select 
              value={formData.segment} 
              onValueChange={(value: 'premium' | 'standard' | 'basic') => {
                setFormData(prev => ({ ...prev, segment: value }));
                validateField('segment', value);
              }}
            >
              <SelectTrigger className={errors.segment ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select segment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
              </SelectContent>
            </Select>
            {errors.segment && <p className="text-sm font-medium text-destructive">{errors.segment}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="status" className={errors.status ? 'text-destructive' : ''}>
              Status <span className="text-destructive">*</span>
            </Label>
            <Select 
              value={formData.status} 
              onValueChange={(value: 'active' | 'inactive' | 'prospect') => {
                setFormData(prev => ({ ...prev, status: value }));
                validateField('status', value);
              }}
            >
              <SelectTrigger className={errors.status ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="prospect">Prospect</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && <p className="text-sm font-medium text-destructive">{errors.status}</p>}
          </div>
        </div>
      </FormModal>

      {/* Delete Modal */}
      <DeleteModal
        open={modalType === 'delete'}
        onOpenChange={closeModal}
        title="Delete Customer"
        description="Are you sure you want to delete this customer? This action cannot be undone."
        onConfirm={handleDelete}
        itemName={selectedItem?.name}
      />
    </div>
  );
};
