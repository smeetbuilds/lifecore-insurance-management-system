import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Search, 
  MoreHorizontal,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Flag,
  TrendingUp,
  FileText,
  UserX,
  Activity,
  Edit,
  Trash2,
  Plus,
  Download
} from 'lucide-react';
import { exportToCSV, exportToPDF, fraudColumns } from '@/lib/exportUtils';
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
  FraudCaseDetailView,
  FormField 
} from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { fraudCaseSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';

interface FraudCase {
  id: string;
  name?: string;
  claimNumber: string;
  claimantName: string;
  riskScore: number;
  fraudType: string;
  status: 'flagged' | 'investigating' | 'confirmed' | 'cleared' | 'escalated';
  detectedDate: string;
  claimAmount: number;
  indicators: string[];
}

const initialFraudCases: FraudCase[] = [
  {
    id: '1',
    claimNumber: 'CLM-2024-0159',
    claimantName: 'John Doe',
    riskScore: 92,
    fraudType: 'Document Forgery',
    status: 'investigating',
    detectedDate: '2024-07-15',
    claimAmount: 500000,
    indicators: ['Altered documents', 'Inconsistent dates']
  },
  {
    id: '2',
    claimNumber: 'CLM-2024-0160',
    claimantName: 'Jane Smith',
    riskScore: 78,
    fraudType: 'Staged Accident',
    status: 'flagged',
    detectedDate: '2024-07-14',
    claimAmount: 75000,
    indicators: ['Multiple claims', 'Suspicious timing']
  },
  {
    id: '3',
    claimNumber: 'CLM-2024-0161',
    claimantName: 'Bob Johnson',
    riskScore: 45,
    fraudType: 'Identity Fraud',
    status: 'cleared',
    detectedDate: '2024-07-13',
    claimAmount: 125000,
    indicators: ['False positive']
  }
];

const emptyFraudCase: Omit<FraudCase, 'id'> = {
  claimNumber: '',
  claimantName: '',
  riskScore: 50,
  fraudType: '',
  status: 'flagged',
  detectedDate: new Date().toISOString().split('T')[0],
  claimAmount: 0,
  indicators: []
};

export const FraudDetection: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<FraudCase, 'id'>>(emptyFraudCase);
  const [indicatorInput, setIndicatorInput] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const {
    items: fraudCases,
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
  } = useEntityModals<FraudCase>('Fraud Case', initialFraudCases);

  const getStatusBadge = (status: string) => {
    const variants = {
      flagged: 'bg-warning/10 text-warning border-warning/20',
      investigating: 'bg-primary/10 text-primary border-primary/20',
      confirmed: 'bg-destructive/10 text-destructive border-destructive/20',
      cleared: 'bg-success/10 text-success border-success/20',
      escalated: 'bg-secondary/10 text-secondary border-secondary/20'
    };
    return variants[status as keyof typeof variants] || variants.flagged;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'flagged':
        return <Flag className="w-4 h-4 text-warning" />;
      case 'investigating':
        return <Eye className="w-4 h-4 text-primary" />;
      case 'confirmed':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'cleared':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'escalated':
        return <AlertTriangle className="w-4 h-4 text-secondary" />;
      default:
        return <Flag className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-destructive';
    if (score >= 60) return 'text-warning';
    return 'text-success';
  };

  const filteredCases = fraudCases.filter(fc => {
    const matchesSearch = fc.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         fc.claimantName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || fc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenAdd = () => {
    setFormData(emptyFraudCase);
    setIndicatorInput('');
    setFormErrors({});
    openAddModal();
  };

  const handleOpenEdit = (fc: FraudCase) => {
    setFormData({
      claimNumber: fc.claimNumber,
      claimantName: fc.claimantName,
      riskScore: fc.riskScore,
      fraudType: fc.fraudType,
      status: fc.status,
      detectedDate: fc.detectedDate,
      claimAmount: fc.claimAmount,
      indicators: fc.indicators
    });
    setIndicatorInput(fc.indicators.join(', '));
    setFormErrors({});
    openEditModal(fc);
  };

  const handleSubmit = () => {
    const indicators = indicatorInput.split(',').map(i => i.trim()).filter(i => i);
    const dataToValidate = { ...formData, indicators };
    const validation = validateFormData(fraudCaseSchema, dataToValidate);
    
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
      handleAdd({ ...formData, indicators, id: '', name: formData.claimNumber } as FraudCase);
    } else if (modalType === 'edit' && selectedItem) {
      handleEdit({ ...selectedItem, ...formData, indicators });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Fraud Detection</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            AI-powered fraud detection and investigation management
          </p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="sm:size-default w-full sm:w-auto">
                <Download className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Fraud Cases</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredCases as unknown as Record<string, unknown>[], fraudColumns, 'fraud-cases')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredCases as unknown as Record<string, unknown>[], fraudColumns, 'Fraud Detection Report', 'fraud-cases')}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" className="sm:size-default w-full sm:w-auto"
            onClick={() => toast({ title: "Analysis Running", description: "AI fraud detection scan initiated across all pending claims. Results will be available shortly." })}
          >
            <ShieldAlert className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Run Analysis</span>
          </Button>
          <Button onClick={handleOpenAdd} size="sm" className="sm:size-default bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Add Case</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Flagged</p>
                <p className="text-lg sm:text-2xl font-bold text-warning">
                  {fraudCases.filter(f => f.status === 'flagged').length}
                </p>
              </div>
              <Flag className="w-6 h-6 sm:w-8 sm:h-8 text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Confirmed</p>
                <p className="text-lg sm:text-2xl font-bold text-destructive">
                  {fraudCases.filter(f => f.status === 'confirmed').length}
                </p>
              </div>
              <XCircle className="w-6 h-6 sm:w-8 sm:h-8 text-destructive hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Saved</p>
                <p className="text-lg sm:text-2xl font-bold text-success">$2.1M</p>
              </div>
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Detection</p>
                <p className="text-lg sm:text-2xl font-bold">94%</p>
              </div>
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Fraud Cases Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Suspicious Claims</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Claims flagged by fraud detection algorithms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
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
                  <SelectItem value="flagged">Flagged</SelectItem>
                  <SelectItem value="investigating">Investigating</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="cleared">Cleared</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {filteredCases.map((fc) => (
                <Card key={fc.id} className="p-3 sm:p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-sm">{fc.claimNumber}</p>
                      <p className="text-xs text-muted-foreground">{fc.claimantName}</p>
                    </div>
                    <Badge className={`${getStatusBadge(fc.status)} text-xs`}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(fc.status)}
                        <span className="capitalize">{fc.status}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Risk Score:</span>
                      <p className={`font-bold ${getRiskColor(fc.riskScore)}`}>{fc.riskScore}%</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Amount:</span>
                      <p className="font-medium">${fc.claimAmount.toLocaleString()}</p>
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
                        <DropdownMenuItem onClick={() => openViewModal(fc)}>
                          <Eye className="mr-2 h-4 w-4" />View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenEdit(fc)}>
                          <Edit className="mr-2 h-4 w-4" />Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => openDeleteModal(fc)}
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
                    <TableHead>Claim #</TableHead>
                    <TableHead>Claimant</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead className="hidden xl:table-cell">Fraud Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCases.map((fc) => (
                    <TableRow key={fc.id}>
                      <TableCell className="font-medium">{fc.claimNumber}</TableCell>
                      <TableCell>{fc.claimantName}</TableCell>
                      <TableCell>
                        <span className={`font-bold ${getRiskColor(fc.riskScore)}`}>
                          {fc.riskScore}%
                        </span>
                      </TableCell>
                      <TableCell className="hidden xl:table-cell">{fc.fraudType}</TableCell>
                      <TableCell>${fc.claimAmount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(fc.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(fc.status)}
                            <span className="capitalize">{fc.status}</span>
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
                            <DropdownMenuItem onClick={() => openViewModal(fc)}>
                              <Eye className="mr-2 h-4 w-4" />View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEdit(fc)}>
                              <Edit className="mr-2 h-4 w-4" />Edit Case
                            </DropdownMenuItem>
                            <DropdownMenuItem><FileText className="mr-2 h-4 w-4" />View Evidence</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem><XCircle className="mr-2 h-4 w-4" />Confirm Fraud</DropdownMenuItem>
                            <DropdownMenuItem><CheckCircle className="mr-2 h-4 w-4" />Clear Case</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => openDeleteModal(fc)}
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

        {/* Fraud Analytics + Risk Heatmap */}
        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg">Fraud Analytics</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Detection patterns and trends</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between text-xs sm:text-sm"><span className="font-medium">Detection Accuracy</span><span className="text-muted-foreground">94%</span></div>
                <Progress value={94} className="h-2" />
              </div>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between text-xs sm:text-sm"><span className="font-medium">False Positive Rate</span><span className="text-muted-foreground">6%</span></div>
                <Progress value={6} className="h-2" />
              </div>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex justify-between text-xs sm:text-sm"><span className="font-medium">Cases Resolved</span><span className="text-muted-foreground">89%</span></div>
                <Progress value={89} className="h-2" />
              </div>
              <div className="pt-3 sm:pt-4 border-t">
                <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Common Fraud Types</h4>
                <div className="space-y-2 sm:space-y-3">
                  {[
                    { type: 'Document Forgery', pct: 42 },
                    { type: 'Staged Incidents', pct: 28 },
                    { type: 'Identity Fraud', pct: 18 },
                    { type: 'Inflated Claims', pct: 12 },
                  ].map((f, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs sm:text-sm">{f.type}</span>
                        <Badge variant="secondary" className="text-xs">{f.pct}%</Badge>
                      </div>
                      <Progress value={f.pct} className="h-1" />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Risk Heatmap */}
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                Risk Heatmap
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">Claim type vs risk level distribution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-1 text-[10px] sm:text-xs">
                <div className="font-medium text-muted-foreground" />
                {['Low', 'Medium', 'High'].map(l => <div key={l} className="text-center font-medium text-muted-foreground">{l}</div>)}
                {[
                  { type: 'Death Benefit', vals: [2, 5, 8] },
                  { type: 'Disability', vals: [4, 7, 3] },
                  { type: 'Maturity', vals: [6, 2, 1] },
                  { type: 'Accident', vals: [1, 4, 9] },
                ].map((row) => (
                  <React.Fragment key={row.type}>
                    <div className="font-medium text-muted-foreground truncate py-2">{row.type}</div>
                    {row.vals.map((v, j) => (
                      <div key={j} className={`rounded-md flex items-center justify-center py-2 font-bold transition-colors cursor-pointer hover:scale-105 ${
                        v >= 7 ? 'bg-destructive/20 text-destructive' : v >= 4 ? 'bg-warning/20 text-warning' : 'bg-success/20 text-success'
                      }`}>{v}</div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Alert Feed */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                <Activity className="w-4 h-4 text-warning animate-pulse" />
                Live Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { msg: 'High-risk claim detected: CLM-2024-0165', severity: 'high', time: '2 min ago' },
                { msg: 'Duplicate claim pattern found across 3 policies', severity: 'medium', time: '15 min ago' },
                { msg: 'Blacklisted entity match: ID-4521', severity: 'high', time: '1 hr ago' },
                { msg: 'Unusual claim frequency spike in Region 3', severity: 'low', time: '3 hrs ago' },
              ].map((alert, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                    alert.severity === 'high' ? 'bg-destructive animate-pulse' : alert.severity === 'medium' ? 'bg-warning' : 'bg-muted-foreground'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium truncate">{alert.msg}</p>
                    <p className="text-[10px] text-muted-foreground">{alert.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm sm:text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                <FileText className="w-3 h-3 sm:w-4 sm:h-4 mr-2" /> Fraud Report
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                <UserX className="w-3 h-3 sm:w-4 sm:h-4 mr-2" /> Blacklist Management
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* View Modal */}
      <ViewModal
        open={modalType === 'view'}
        onOpenChange={closeModal}
        title="Fraud Case Details"
        description="Complete fraud case information"
      >
        <FraudCaseDetailView fraudCase={selectedItem} />
      </ViewModal>

      {/* Add/Edit Modal */}
      <FormModal
        open={modalType === 'add' || modalType === 'edit'}
        onOpenChange={closeModal}
        title={modalType === 'add' ? 'Add Fraud Case' : 'Edit Fraud Case'}
        description={modalType === 'add' ? 'Enter fraud case details' : 'Update fraud case information'}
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
            label="Fraud Type"
            id="fraudType"
            value={formData.fraudType}
            onChange={(value) => setFormData(prev => ({ ...prev, fraudType: value }))}
            placeholder="e.g., Document Forgery"
            required
          />
          <FormField
            label="Risk Score (%)"
            id="riskScore"
            type="number"
            value={formData.riskScore.toString()}
            onChange={(value) => setFormData(prev => ({ ...prev, riskScore: Math.min(100, Math.max(0, parseInt(value) || 0)) }))}
            placeholder="0-100"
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
            label="Detected Date"
            id="detectedDate"
            type="date"
            value={formData.detectedDate}
            onChange={(value) => setFormData(prev => ({ ...prev, detectedDate: value }))}
            required
          />
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select 
              value={formData.status} 
              onValueChange={(value: FraudCase['status']) => 
                setFormData(prev => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="flagged">Flagged</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="cleared">Cleared</SelectItem>
                <SelectItem value="escalated">Escalated</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="indicators">Fraud Indicators (comma-separated)</Label>
            <Input
              id="indicators"
              value={indicatorInput}
              onChange={(e) => setIndicatorInput(e.target.value)}
              placeholder="e.g., Altered documents, Inconsistent dates"
            />
          </div>
        </div>
      </FormModal>

      {/* Delete Modal */}
      <DeleteModal
        open={modalType === 'delete'}
        onOpenChange={closeModal}
        title="Delete Fraud Case"
        description="Are you sure you want to delete this fraud case? This action cannot be undone."
        onConfirm={handleDelete}
        itemName={selectedItem?.claimNumber}
      />
    </div>
  );
};
