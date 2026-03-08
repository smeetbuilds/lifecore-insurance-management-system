import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, Plus, Search, Filter, MoreHorizontal, Eye, Edit, Phone, Mail,
  MapPin, TrendingUp, FileText, Trash2, Download, Star, UserCheck,
  Activity, ArrowUpRight, Layers, ExternalLink
} from 'lucide-react';
import { exportToCSV, exportToPDF, customerExportColumns } from '@/lib/exportUtils';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ViewModal, FormModal, DeleteModal, CustomerDetailView, FormField } from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { useFormValidation } from '@/hooks/useFormValidation';
import { customerSchema, type CustomerFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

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
  { id: '1', name: 'John Smith', email: 'john.smith@email.com', phone: '+1 (555) 123-4567', dateOfBirth: '1985-03-15', location: 'New York, NY', segment: 'premium', totalPolicies: 3, totalPremium: 8547.50, lifetimeValue: 156750, lastContact: '2024-07-10', status: 'active' },
  { id: '2', name: 'Maria Garcia', email: 'maria.garcia@email.com', phone: '+1 (555) 987-6543', dateOfBirth: '1990-08-22', location: 'Los Angeles, CA', segment: 'standard', totalPolicies: 2, totalPremium: 4250.00, lifetimeValue: 89500, lastContact: '2024-07-08', status: 'active' },
  { id: '3', name: 'Robert Wilson', email: 'robert.wilson@email.com', phone: '+1 (555) 456-7890', dateOfBirth: '1978-12-05', location: 'Chicago, IL', segment: 'premium', totalPolicies: 1, totalPremium: 3150.75, lifetimeValue: 67890, lastContact: '2024-06-15', status: 'inactive' },
  { id: '4', name: 'Emily Davis', email: 'emily.davis@email.com', phone: '+1 (555) 321-0987', dateOfBirth: '1995-01-18', location: 'Houston, TX', segment: 'basic', totalPolicies: 1, totalPremium: 1250.00, lifetimeValue: 15200, lastContact: '2024-07-12', status: 'active' },
  { id: '5', name: 'James Taylor', email: 'james.taylor@email.com', phone: '+1 (555) 654-3210', dateOfBirth: '1982-09-30', location: 'Phoenix, AZ', segment: 'standard', totalPolicies: 2, totalPremium: 5100.25, lifetimeValue: 98400, lastContact: '2024-07-01', status: 'prospect' },
  { id: '6', name: 'Sarah Anderson', email: 'sarah.anderson@email.com', phone: '+1 (555) 111-2233', dateOfBirth: '1988-04-12', location: 'Denver, CO', segment: 'premium', totalPolicies: 4, totalPremium: 12350.00, lifetimeValue: 234000, lastContact: '2024-07-14', status: 'active' },
];

const emptyCustomer: Omit<Customer, 'id'> = {
  name: '', email: '', phone: '', dateOfBirth: '', location: '', segment: 'standard',
  totalPolicies: 0, totalPremium: 0, lifetimeValue: 0,
  lastContact: new Date().toISOString().split('T')[0], status: 'prospect'
};

export const CustomerManagement: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('name');
  const [formData, setFormData] = useState<Omit<Customer, 'id'>>(emptyCustomer);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const navigate = useNavigate();

  const {
    items: customers, modalType, selectedItem,
    openViewModal, openAddModal, openEditModal, openDeleteModal,
    closeModal, handleAdd, handleEdit, handleDelete
  } = useEntityModals<Customer>('Customer', initialCustomers);

  const { errors, validateField, validateForm, clearErrors } = useFormValidation<CustomerFormData>(customerSchema);

  useEffect(() => { if (!modalType) clearErrors(); }, [modalType, clearErrors]);

  const getSegmentBadge = (segment: string) => {
    const v: Record<string, string> = { premium: 'bg-primary/10 text-primary border-primary/20', standard: 'bg-secondary/10 text-secondary border-secondary/20', basic: 'bg-muted text-muted-foreground border-border' };
    return v[segment] || v.basic;
  };

  const getStatusBadge = (status: string) => {
    const v: Record<string, string> = { active: 'bg-success/10 text-success border-success/20', inactive: 'bg-muted text-muted-foreground border-border', prospect: 'bg-warning/10 text-warning border-warning/20' };
    return v[status] || v.active;
  };

  const filteredCustomers = useMemo(() => {
    let result = customers.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.email.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm);
      const matchesSegment = segmentFilter === 'all' || c.segment === segmentFilter;
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesSearch && matchesSegment && matchesStatus;
    });
    result.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'premium') return b.totalPremium - a.totalPremium;
      if (sortBy === 'ltv') return b.lifetimeValue - a.lifetimeValue;
      if (sortBy === 'recent') return new Date(b.lastContact).getTime() - new Date(a.lastContact).getTime();
      return 0;
    });
    return result;
  }, [customers, searchTerm, segmentFilter, statusFilter, sortBy]);

  const stats = useMemo(() => ({
    total: customers.length,
    premium: customers.filter(c => c.segment === 'premium').length,
    avgLtv: customers.length ? Math.round(customers.reduce((s, c) => s + c.lifetimeValue, 0) / customers.length) : 0,
    prospects: customers.filter(c => c.status === 'prospect').length,
    active: customers.filter(c => c.status === 'active').length,
    totalPremium: customers.reduce((s, c) => s + c.totalPremium, 0),
  }), [customers]);

  const toggleSelect = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const toggleAll = () => setSelectedIds(prev => prev.length === filteredCustomers.length ? [] : filteredCustomers.map(c => c.id));

  const handleOpenAdd = () => { setFormData(emptyCustomer); clearErrors(); openAddModal(); };
  const handleOpenEdit = (customer: Customer) => {
    setFormData({ name: customer.name, email: customer.email, phone: customer.phone, dateOfBirth: customer.dateOfBirth, location: customer.location, segment: customer.segment, totalPolicies: customer.totalPolicies, totalPremium: customer.totalPremium, lifetimeValue: customer.lifetimeValue, lastContact: customer.lastContact, status: customer.status });
    clearErrors(); openEditModal(customer);
  };
  const handleFieldChange = (field: keyof CustomerFormData, value: string | number) => { setFormData(prev => ({ ...prev, [field]: value })); validateField(field, value); };
  const handleSubmit = () => {
    const validationData: CustomerFormData = { name: formData.name, email: formData.email, phone: formData.phone, location: formData.location, segment: formData.segment, status: formData.status, totalPolicies: formData.totalPolicies, totalPremium: formData.totalPremium, lifetimeValue: formData.lifetimeValue };
    if (!validateForm(validationData)) { toast({ title: "Validation Error", description: "Please fix the errors.", variant: "destructive" }); return; }
    if (modalType === 'add') handleAdd({ ...formData, id: '' } as Customer);
    else if (modalType === 'edit' && selectedItem) handleEdit({ ...selectedItem, ...formData });
  };

  const daysSince = (d: string) => {
    const diff = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return `${diff}d ago`;
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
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
              <Button variant="outline"><Download className="w-4 h-4 mr-2" />Export</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Export Format</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredCustomers as unknown as Record<string, unknown>[], customerExportColumns, 'customers')}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredCustomers as unknown as Record<string, unknown>[], customerExportColumns, 'Customer Report', 'customers')}>Export as PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={handleOpenAdd} className="bg-primary hover:bg-primary-hover text-primary-foreground flex-1 sm:flex-none">
            <Plus className="w-4 h-4 mr-2" /> Add Customer
          </Button>
        </div>
      </div>

      {/* Enhanced Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
        {[
          { label: 'Total', value: stats.total, icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Active', value: stats.active, icon: UserCheck, color: 'text-success', bg: 'bg-success/10' },
          { label: 'Premium', value: stats.premium, icon: Star, color: 'text-secondary', bg: 'bg-secondary/10' },
          { label: 'Prospects', value: stats.prospects, icon: Activity, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Avg LTV', value: formatCurrency(stats.avgLtv, true), icon: ArrowUpRight, color: 'text-success', bg: 'bg-success/10' },
          { label: 'Total Premium', value: formatCurrency(stats.totalPremium, true), icon: Layers, color: 'text-primary', bg: 'bg-primary/10' },
        ].map((s) => (
          <Card key={s.label} className="card-enhanced group hover:shadow-floating transition-all">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1 rounded', s.bg)}><s.icon className={cn('w-3 h-3', s.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{s.label}</span>
              </div>
              <p className="text-lg sm:text-xl font-bold">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Customer Table */}
      <Card className="card-enhanced">
        <CardHeader className="pb-3">
          <CardTitle className="text-base sm:text-lg">Customer Directory</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Comprehensive view of customer information and relationship status</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input placeholder="Search by name, email or phone..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select value={segmentFilter} onValueChange={setSegmentFilter}>
                <SelectTrigger className="w-[130px]"><SelectValue placeholder="Segment" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Segments</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="basic">Basic</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[120px]"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="prospect">Prospect</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[130px]"><SelectValue placeholder="Sort" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name A-Z</SelectItem>
                  <SelectItem value="premium">Highest Premium</SelectItem>
                  <SelectItem value="ltv">Highest LTV</SelectItem>
                  <SelectItem value="recent">Recent Contact</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Bulk actions bar */}
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-3 p-2 rounded-lg bg-primary/5 border border-primary/20 mb-3 animate-fade-in">
              <span className="text-sm font-medium text-primary">{selectedIds.length} selected</span>
              <Button size="sm" variant="outline" onClick={() => { toast({ title: 'Bulk email sent', description: `Sent to ${selectedIds.length} customers.` }); setSelectedIds([]); }}>
                <Mail className="w-3.5 h-3.5 mr-1" />Email
              </Button>
              <Button size="sm" variant="outline" onClick={() => navigate('/crm/campaigns')}>
                <Users className="w-3.5 h-3.5 mr-1" />Campaign
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>Clear</Button>
            </div>
          )}

          <div className="text-xs text-muted-foreground mb-2">{filteredCustomers.length} of {customers.length} customers</div>

          {/* Mobile Card View */}
          <div className="block lg:hidden space-y-3">
            {filteredCustomers.map((customer) => (
              <Card key={customer.id} className="p-3 sm:p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="relative">
                      <Avatar className="w-8 h-8 sm:w-10 sm:h-10">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs sm:text-sm">
                          {customer.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      {customer.segment === 'premium' && <Star className="absolute -top-0.5 -right-0.5 w-3 h-3 text-secondary fill-secondary" />}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.location}</p>
                    </div>
                  </div>
                  <Badge className={cn(getSegmentBadge(customer.segment), 'text-xs')}>{customer.segment}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                  <div><span className="text-muted-foreground">Policies:</span><p className="font-medium">{customer.totalPolicies}</p></div>
                  <div><span className="text-muted-foreground">Premium:</span><p className="font-medium">{formatCurrency(customer.totalPremium)}</p></div>
                  <div><span className="text-muted-foreground">LTV:</span><p className="font-medium">{formatCurrency(customer.lifetimeValue)}</p></div>
                  <div><span className="text-muted-foreground">Last Contact:</span><p className="font-medium">{daysSince(customer.lastContact)}</p></div>
                </div>
                <div className="flex justify-between items-center">
                  <Badge className={cn(getStatusBadge(customer.status), 'text-xs')}>{customer.status}</Badge>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => openViewModal(customer)}><Eye className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(customer)}><Edit className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">
                    <Checkbox checked={selectedIds.length === filteredCustomers.length && filteredCustomers.length > 0} onCheckedChange={toggleAll} />
                  </TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Policies</TableHead>
                  <TableHead>Premium</TableHead>
                  <TableHead className="hidden xl:table-cell">LTV</TableHead>
                  <TableHead>Last Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id} className={cn('hover:bg-muted/30 transition-colors', selectedIds.includes(customer.id) && 'bg-primary/5')}>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox checked={selectedIds.includes(customer.id)} onCheckedChange={() => toggleSelect(customer.id)} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3 cursor-pointer" onClick={() => openViewModal(customer)}>
                        <div className="relative">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-primary/10 text-primary">{customer.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          {customer.segment === 'premium' && <Star className="absolute -top-0.5 -right-0.5 w-3 h-3 text-secondary fill-secondary" />}
                        </div>
                        <div>
                          <p className="font-medium hover:text-primary transition-colors">{customer.name}</p>
                          <div className="flex items-center text-xs text-muted-foreground"><MapPin className="w-3 h-3 mr-1" />{customer.location}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm"><Mail className="w-3 h-3 mr-2 text-muted-foreground" /><span className="truncate max-w-[150px]">{customer.email}</span></div>
                        <div className="flex items-center text-sm"><Phone className="w-3 h-3 mr-2 text-muted-foreground" />{customer.phone}</div>
                      </div>
                    </TableCell>
                    <TableCell><Badge className={getSegmentBadge(customer.segment)}>{customer.segment.charAt(0).toUpperCase() + customer.segment.slice(1)}</Badge></TableCell>
                    <TableCell className="font-medium">{customer.totalPolicies}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(customer.totalPremium)}</TableCell>
                    <TableCell className="hidden xl:table-cell font-medium">{formatCurrency(customer.lifetimeValue)}</TableCell>
                    <TableCell>
                      <Tooltip>
                        <TooltipTrigger><span className="text-sm">{daysSince(customer.lastContact)}</span></TooltipTrigger>
                        <TooltipContent>{new Date(customer.lastContact).toLocaleDateString()}</TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell><Badge className={getStatusBadge(customer.status)}>{customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}</Badge></TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => openViewModal(customer)}><Eye className="mr-2 h-4 w-4" />View Profile</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenEdit(customer)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => navigate('/crm/customer-360')}><Activity className="mr-2 h-4 w-4" />360° View</DropdownMenuItem>
                          <DropdownMenuItem><Phone className="mr-2 h-4 w-4" />Schedule Call</DropdownMenuItem>
                          <DropdownMenuItem><Mail className="mr-2 h-4 w-4" />Send Email</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => openDeleteModal(customer)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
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

      {/* Modals */}
      <ViewModal open={modalType === 'view'} onOpenChange={closeModal} title="Customer Details" description="Complete customer profile and policy information">
        <CustomerDetailView customer={selectedItem} />
        {selectedItem && (
          <div className="mt-4 p-3 rounded-lg border bg-muted/10">
            <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/policy-admin/lifecycle'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Policies
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/processing'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Claims
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/crm/commissions'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Commissions
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/crm/communications'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Communications
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/crm/analytics'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />CRM Analytics
              </Button>
            </div>
          </div>
        )}
      </ViewModal>

      <FormModal open={modalType === 'add' || modalType === 'edit'} onOpenChange={closeModal} title={modalType === 'add' ? 'Add New Customer' : 'Edit Customer'} description={modalType === 'add' ? 'Enter customer information' : 'Update customer information'} onSubmit={handleSubmit} isEditing={modalType === 'edit'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <FormField label="Full Name" id="name" value={formData.name} onChange={(v) => handleFieldChange('name', v)} placeholder="Enter full name" required error={errors.name} />
          <FormField label="Email" id="email" type="email" value={formData.email} onChange={(v) => handleFieldChange('email', v)} placeholder="Enter email" required error={errors.email} />
          <FormField label="Phone" id="phone" value={formData.phone} onChange={(v) => handleFieldChange('phone', v)} placeholder="+1 (555) 000-0000" required error={errors.phone} />
          <FormField label="Date of Birth" id="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={(v) => setFormData(prev => ({ ...prev, dateOfBirth: v }))} required />
          <FormField label="Location" id="location" value={formData.location} onChange={(v) => handleFieldChange('location', v)} placeholder="City, State" required error={errors.location} />
          <div className="space-y-2">
            <Label htmlFor="segment" className={errors.segment ? 'text-destructive' : ''}>Segment <span className="text-destructive">*</span></Label>
            <Select value={formData.segment} onValueChange={(v: 'premium' | 'standard' | 'basic') => { setFormData(prev => ({ ...prev, segment: v })); validateField('segment', v); }}>
              <SelectTrigger className={errors.segment ? 'border-destructive' : ''}><SelectValue placeholder="Select segment" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
              </SelectContent>
            </Select>
            {errors.segment && <p className="text-sm text-destructive">{errors.segment}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="status" className={errors.status ? 'text-destructive' : ''}>Status <span className="text-destructive">*</span></Label>
            <Select value={formData.status} onValueChange={(v: 'active' | 'inactive' | 'prospect') => { setFormData(prev => ({ ...prev, status: v })); validateField('status', v); }}>
              <SelectTrigger className={errors.status ? 'border-destructive' : ''}><SelectValue placeholder="Select status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="prospect">Prospect</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && <p className="text-sm text-destructive">{errors.status}</p>}
          </div>
        </div>
      </FormModal>

      <DeleteModal open={modalType === 'delete'} onOpenChange={closeModal} title="Delete Customer" description="Are you sure? This action cannot be undone." onConfirm={handleDelete} itemName={selectedItem?.name} />
    </div>
  );
};
