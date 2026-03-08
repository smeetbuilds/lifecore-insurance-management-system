import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ClipboardCheck, Search, MoreHorizontal, Eye, Edit, CheckCircle, Clock,
  AlertTriangle, XCircle, FileText, User, Activity, TrendingUp, Download, Plus, Trash2, ExternalLink
} from 'lucide-react';
import { exportToCSV, exportToPDF, underwritingColumns } from '@/lib/exportUtils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { ViewModal, FormModal, DeleteModal, UnderwritingDetailView, FormField } from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { underwritingSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';

interface Application {
  id: string;
  name?: string;
  applicationNumber: string;
  applicantName: string;
  productType: string;
  sumAssured: number;
  status: 'pending' | 'in_review' | 'approved' | 'declined' | 'referred';
  riskScore: number;
  submittedDate: string;
  underwriter: string;
}

const initialApplications: Application[] = [
  { id: '1', applicationNumber: 'APP-2024-0156', applicantName: 'John Smith', productType: 'Term Life', sumAssured: 500000, status: 'in_review', riskScore: 72, submittedDate: '2024-07-15', underwriter: 'Sarah Johnson' },
  { id: '2', applicationNumber: 'APP-2024-0157', applicantName: 'Maria Garcia', productType: 'Whole Life', sumAssured: 750000, status: 'pending', riskScore: 85, submittedDate: '2024-07-14', underwriter: 'Unassigned' },
  { id: '3', applicationNumber: 'APP-2024-0158', applicantName: 'Robert Wilson', productType: 'Universal Life', sumAssured: 1000000, status: 'referred', riskScore: 45, submittedDate: '2024-07-13', underwriter: 'Mike Chen' },
  { id: '4', applicationNumber: 'APP-2024-0159', applicantName: 'Emily Davis', productType: 'Term Life', sumAssured: 250000, status: 'approved', riskScore: 92, submittedDate: '2024-07-12', underwriter: 'Lisa Rodriguez' },
];

const emptyApplication: Omit<Application, 'id'> = {
  applicationNumber: '', applicantName: '', productType: '', sumAssured: 0,
  status: 'pending', riskScore: 50, submittedDate: new Date().toISOString().split('T')[0], underwriter: '',
};

export const Underwriting: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<Application, 'id'>>(emptyApplication);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const {
    items: applications, modalType, selectedItem,
    openViewModal, openAddModal, openEditModal, openDeleteModal,
    closeModal, handleAdd, handleEdit, handleDelete
  } = useEntityModals<Application>('Application', initialApplications);

  const navigate = useNavigate();

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending: 'bg-warning/10 text-warning border-warning/20',
      in_review: 'bg-primary/10 text-primary border-primary/20',
      approved: 'bg-success/10 text-success border-success/20',
      declined: 'bg-destructive/10 text-destructive border-destructive/20',
      referred: 'bg-secondary/10 text-secondary border-secondary/20'
    };
    return variants[status] || variants.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-warning" />;
      case 'in_review': return <Eye className="w-4 h-4 text-primary" />;
      case 'approved': return <CheckCircle className="w-4 h-4 text-success" />;
      case 'declined': return <XCircle className="w-4 h-4 text-destructive" />;
      case 'referred': return <AlertTriangle className="w-4 h-4 text-secondary" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.applicationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.applicantName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenAdd = () => {
    setFormData(emptyApplication);
    setFormErrors({});
    openAddModal();
  };

  const handleOpenEdit = (app: Application) => {
    setFormData({
      applicationNumber: app.applicationNumber, applicantName: app.applicantName,
      productType: app.productType, sumAssured: app.sumAssured, status: app.status,
      riskScore: app.riskScore, submittedDate: app.submittedDate, underwriter: app.underwriter,
    });
    setFormErrors({});
    openEditModal(app);
  };

  const handleSubmit = () => {
    const validation = validateFormData(underwritingSchema, formData);
    if (!validation.success && 'errors' in validation) {
      setFormErrors(validation.errors);
      toast({ title: "Validation Error", description: "Please fix the errors in the form.", variant: "destructive" });
      return;
    }
    setFormErrors({});
    if (modalType === 'add') {
      handleAdd({ ...formData, id: '', name: formData.applicationNumber } as Application);
    } else if (modalType === 'edit' && selectedItem) {
      handleEdit({ ...selectedItem, ...formData });
    }
  };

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
              <DropdownMenuItem onClick={() => exportToCSV(filteredApplications as unknown as Record<string, unknown>[], underwritingColumns, 'underwriting')}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredApplications as unknown as Record<string, unknown>[], underwritingColumns, 'Underwriting Report', 'underwriting')}>Export as PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" variant="outline"
            onClick={() => {
              const pendingCount = applications.filter(a => a.status === 'pending').length;
              toast({ title: "Review Queue", description: `${pendingCount} pending applications ready for review.` });
            }}
          >
            <ClipboardCheck className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Start Review</span>
          </Button>
          <Button onClick={handleOpenAdd} size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground">
            <Plus className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Application</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card><CardContent className="p-3 sm:p-4"><div className="flex items-center justify-between"><div><p className="text-xs sm:text-sm text-muted-foreground">Pending</p><p className="text-lg sm:text-2xl font-bold">{applications.filter(a => a.status === 'pending').length}</p></div><Clock className="w-6 h-6 sm:w-8 sm:h-8 text-warning hidden sm:block" /></div></CardContent></Card>
        <Card><CardContent className="p-3 sm:p-4"><div className="flex items-center justify-between"><div><p className="text-xs sm:text-sm text-muted-foreground">In Review</p><p className="text-lg sm:text-2xl font-bold text-primary">{applications.filter(a => a.status === 'in_review').length}</p></div><Eye className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" /></div></CardContent></Card>
        <Card><CardContent className="p-3 sm:p-4"><div className="flex items-center justify-between"><div><p className="text-xs sm:text-sm text-muted-foreground">Approved</p><p className="text-lg sm:text-2xl font-bold text-success">{applications.filter(a => a.status === 'approved').length}</p></div><CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" /></div></CardContent></Card>
        <Card><CardContent className="p-3 sm:p-4"><div className="flex items-center justify-between"><div><p className="text-xs sm:text-sm text-muted-foreground">Turnaround</p><p className="text-lg sm:text-2xl font-bold">2.5d</p></div><Activity className="w-6 h-6 sm:w-8 sm:h-8 text-secondary hidden sm:block" /></div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Underwriting Queue</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Applications pending risk assessment and approval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input placeholder="Search applications..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Filter by status" /></SelectTrigger>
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
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><User className="w-3 h-3" />{app.applicantName}</p>
                    </div>
                    <Badge className={`${getStatusBadge(app.status)} text-xs`}>
                      <div className="flex items-center space-x-1">{getStatusIcon(app.status)}<span className="capitalize">{app.status.replace('_', ' ')}</span></div>
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Product:</span><p className="font-medium">{app.productType}</p></div>
                    <div><span className="text-muted-foreground">Sum Assured:</span><p className="font-medium">{formatCurrency(app.sumAssured)}</p></div>
                    <div><span className="text-muted-foreground">Risk Score:</span><p className={`font-bold ${getRiskColor(app.riskScore)}`}>{app.riskScore}</p></div>
                    <div><span className="text-muted-foreground">Underwriter:</span><p className="font-medium">{app.underwriter}</p></div>
                  </div>
                  <div className="flex justify-end mt-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><MoreHorizontal className="w-4 h-4 mr-1" />Actions</Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openViewModal(app)}><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenEdit(app)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => openDeleteModal(app)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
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
                        <div className="flex items-center space-x-2"><User className="w-4 h-4 text-muted-foreground" /><span>{app.applicantName}</span></div>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">{app.productType}</TableCell>
                      <TableCell>{formatCurrency(app.sumAssured)}</TableCell>
                      <TableCell><span className={`font-bold ${getRiskColor(app.riskScore)}`}>{app.riskScore}</span></TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(app.status)}>
                          <div className="flex items-center space-x-1">{getStatusIcon(app.status)}<span className="capitalize">{app.status.replace('_', ' ')}</span></div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => openViewModal(app)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEdit(app)}><Edit className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => openDeleteModal(app)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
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

        {/* Underwriting Metrics + Risk Matrix */}
        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg">Underwriting Metrics</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Performance and decision analytics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              <div className="space-y-2 sm:space-y-3"><div className="flex justify-between text-xs sm:text-sm"><span className="font-medium">Approval Rate</span><span className="text-muted-foreground">78%</span></div><Progress value={78} className="h-2" /></div>
              <div className="space-y-2 sm:space-y-3"><div className="flex justify-between text-xs sm:text-sm"><span className="font-medium">Auto-Approval</span><span className="text-muted-foreground">45%</span></div><Progress value={45} className="h-2" /></div>
              <div className="space-y-2 sm:space-y-3"><div className="flex justify-between text-xs sm:text-sm"><span className="font-medium">Referral Rate</span><span className="text-muted-foreground">12%</span></div><Progress value={12} className="h-2" /></div>
              <div className="pt-3 sm:pt-4 border-t">
                <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Decision Summary</h4>
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex items-center justify-between"><span className="text-xs sm:text-sm flex items-center"><CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-success mr-2" />Approved</span><span className="text-xs sm:text-sm font-medium">{applications.filter(a => a.status === 'approved').length}</span></div>
                  <div className="flex items-center justify-between"><span className="text-xs sm:text-sm flex items-center"><XCircle className="w-3 h-3 sm:w-4 sm:h-4 text-destructive mr-2" />Declined</span><span className="text-xs sm:text-sm font-medium">{applications.filter(a => a.status === 'declined').length}</span></div>
                  <div className="flex items-center justify-between"><span className="text-xs sm:text-sm flex items-center"><AlertTriangle className="w-3 h-3 sm:w-4 sm:h-4 text-secondary mr-2" />Referred</span><span className="text-xs sm:text-sm font-medium">{applications.filter(a => a.status === 'referred').length}</span></div>
                </div>
              </div>
              <div className="pt-3 sm:pt-4 border-t">
                <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Quick Actions</h4>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm"><FileText className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />View Guidelines</Button>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm"><TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />Risk Reports</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Scoring Matrix */}
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                Risk Scoring Matrix
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">Automated risk factor analysis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { factor: 'Medical History', weight: 30, score: 85 },
                { factor: 'Age & Demographics', weight: 20, score: 72 },
                { factor: 'Lifestyle Risk', weight: 15, score: 58 },
                { factor: 'Financial Standing', weight: 15, score: 91 },
                { factor: 'Claims History', weight: 10, score: 95 },
                { factor: 'Occupation Risk', weight: 10, score: 67 },
              ].map((f, i) => (
                <div key={i} className="p-2.5 rounded-lg border hover:bg-muted/30 transition-colors">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{f.factor}</span>
                      <Badge variant="outline" className="text-[10px]">wt: {f.weight}%</Badge>
                    </div>
                    <span className={`text-sm font-bold ${f.score >= 80 ? 'text-success' : f.score >= 60 ? 'text-warning' : 'text-destructive'}`}>
                      {f.score}
                    </span>
                  </div>
                  <Progress value={f.score} className="h-1.5" />
                </div>
              ))}
              <div className="pt-3 border-t flex items-center justify-between">
                <span className="text-sm font-medium">Weighted Score</span>
                <span className="text-lg font-bold text-primary">79.4</span>
              </div>
            </CardContent>
          </Card>

          {/* Decision Timeline */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                <Clock className="w-4 h-4 text-warning" />
                Processing Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { step: 'Application Received', status: 'done', time: 'Jul 14, 9:00 AM' },
                { step: 'Document Verification', status: 'done', time: 'Jul 14, 2:30 PM' },
                { step: 'Medical Review', status: 'done', time: 'Jul 15, 11:00 AM' },
                { step: 'Risk Assessment', status: 'current', time: 'In Progress' },
                { step: 'Final Decision', status: 'pending', time: 'Pending' },
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${
                      s.status === 'done' ? 'bg-success' : s.status === 'current' ? 'bg-primary animate-pulse' : 'bg-muted'
                    }`} />
                    {i < 4 && <div className={`w-0.5 h-6 ${s.status === 'done' ? 'bg-success/30' : 'bg-muted'}`} />}
                  </div>
                  <div className="flex-1 flex items-center justify-between">
                    <span className={`text-sm ${s.status === 'current' ? 'font-medium text-primary' : s.status === 'pending' ? 'text-muted-foreground' : ''}`}>{s.step}</span>
                    <span className="text-[10px] text-muted-foreground">{s.time}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* View Modal */}
      <ViewModal open={modalType === 'view'} onOpenChange={closeModal} title="Application Details" description="Complete underwriting application information">
        <UnderwritingDetailView application={selectedItem} />
        {selectedItem && (
          <div className="mt-4 p-3 rounded-lg border bg-muted/10">
            <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/policy-admin/lifecycle'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Policy Lifecycle
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/policy-admin/premium'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Premium Management
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/policy-admin/documents'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Documents
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/processing'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Claims
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/crm/customers'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Customer Profile
              </Button>
            </div>
          </div>
        )}
      </ViewModal>

      {/* Add/Edit Modal */}
      <FormModal
        open={modalType === 'add' || modalType === 'edit'}
        onOpenChange={closeModal}
        title={modalType === 'add' ? 'Add Application' : 'Edit Application'}
        description={modalType === 'add' ? 'Enter application details' : 'Update application information'}
        onSubmit={handleSubmit}
        isEditing={modalType === 'edit'}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Application Number" id="applicationNumber" value={formData.applicationNumber} onChange={(v) => setFormData(p => ({ ...p, applicationNumber: v }))} placeholder="APP-2024-0000" required error={formErrors.applicationNumber} />
          <FormField label="Applicant Name" id="applicantName" value={formData.applicantName} onChange={(v) => setFormData(p => ({ ...p, applicantName: v }))} placeholder="Enter name" required error={formErrors.applicantName} />
          <div className="space-y-2">
            <Label htmlFor="productType">Product Type <span className="text-destructive">*</span></Label>
            <Select value={formData.productType} onValueChange={(v) => setFormData(p => ({ ...p, productType: v }))}>
              <SelectTrigger className={formErrors.productType ? 'border-destructive' : ''}><SelectValue placeholder="Select product" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Term Life">Term Life</SelectItem>
                <SelectItem value="Whole Life">Whole Life</SelectItem>
                <SelectItem value="Universal Life">Universal Life</SelectItem>
                <SelectItem value="Variable Life">Variable Life</SelectItem>
              </SelectContent>
            </Select>
            {formErrors.productType && <p className="text-sm font-medium text-destructive">{formErrors.productType}</p>}
          </div>
          <FormField label="Sum Assured" id="sumAssured" type="number" value={formData.sumAssured.toString()} onChange={(v) => setFormData(p => ({ ...p, sumAssured: parseFloat(v) || 0 }))} required error={formErrors.sumAssured} />
          <FormField label="Risk Score" id="riskScore" type="number" value={formData.riskScore.toString()} onChange={(v) => setFormData(p => ({ ...p, riskScore: Math.min(100, Math.max(0, parseInt(v) || 0)) }))} placeholder="0-100" required error={formErrors.riskScore} />
          <FormField label="Submitted Date" id="submittedDate" type="date" value={formData.submittedDate} onChange={(v) => setFormData(p => ({ ...p, submittedDate: v }))} required error={formErrors.submittedDate} />
          <FormField label="Underwriter" id="underwriter" value={formData.underwriter} onChange={(v) => setFormData(p => ({ ...p, underwriter: v }))} placeholder="Enter underwriter name" required error={formErrors.underwriter} />
          <div className="space-y-2">
            <Label htmlFor="status">Status <span className="text-destructive">*</span></Label>
            <Select value={formData.status} onValueChange={(v: Application['status']) => setFormData(p => ({ ...p, status: v }))}>
              <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_review">In Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
                <SelectItem value="referred">Referred</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </FormModal>

      {/* Delete Modal */}
      <DeleteModal
        open={modalType === 'delete'} onOpenChange={closeModal}
        title="Delete Application" description="Are you sure you want to delete this application? This action cannot be undone."
        onConfirm={handleDelete} itemName={selectedItem?.applicationNumber}
      />
    </div>
  );
};
