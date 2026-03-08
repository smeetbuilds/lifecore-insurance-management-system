import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, Search, MoreHorizontal, Eye, AlertTriangle, CheckCircle,
  XCircle, Flag, TrendingUp, FileText, UserX, Activity, Edit, Trash2,
  Plus, Download, BarChart3, Zap, Shield, Target, Gauge, Network,
  Brain, ScanLine, AlertCircle, ExternalLink
} from 'lucide-react';
import { exportToCSV, exportToPDF, fraudColumns } from '@/lib/exportUtils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ViewModal, FormModal, DeleteModal, FraudCaseDetailView, FormField } from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { fraudCaseSchema, validateFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';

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
  { id: '1', claimNumber: 'CLM-2024-0159', claimantName: 'John Doe', riskScore: 92, fraudType: 'Document Forgery', status: 'investigating', detectedDate: '2024-07-15', claimAmount: 500000, indicators: ['Altered documents', 'Inconsistent dates'] },
  { id: '2', claimNumber: 'CLM-2024-0160', claimantName: 'Jane Smith', riskScore: 78, fraudType: 'Staged Accident', status: 'flagged', detectedDate: '2024-07-14', claimAmount: 75000, indicators: ['Multiple claims', 'Suspicious timing'] },
  { id: '3', claimNumber: 'CLM-2024-0161', claimantName: 'Bob Johnson', riskScore: 45, fraudType: 'Identity Fraud', status: 'cleared', detectedDate: '2024-07-13', claimAmount: 125000, indicators: ['False positive'] },
  { id: '4', claimNumber: 'CLM-2024-0162', claimantName: 'Sarah Williams', riskScore: 88, fraudType: 'Inflated Claims', status: 'confirmed', detectedDate: '2024-07-16', claimAmount: 340000, indicators: ['Inflated repair costs', 'Phantom injuries', 'Collusion pattern'] },
  { id: '5', claimNumber: 'CLM-2024-0163', claimantName: 'Mike Davis', riskScore: 65, fraudType: 'Document Forgery', status: 'escalated', detectedDate: '2024-07-17', claimAmount: 220000, indicators: ['Modified medical records', 'Duplicate submissions'] },
];

const emptyFraudCase: Omit<FraudCase, 'id'> = {
  claimNumber: '', claimantName: '', riskScore: 50, fraudType: '',
  status: 'flagged', detectedDate: new Date().toISOString().split('T')[0], claimAmount: 0, indicators: []
};

const detectionTrend = [
  { month: 'Jan', flagged: 5, confirmed: 2, cleared: 2 },
  { month: 'Feb', flagged: 8, confirmed: 3, cleared: 4 },
  { month: 'Mar', flagged: 6, confirmed: 4, cleared: 1 },
  { month: 'Apr', flagged: 10, confirmed: 5, cleared: 3 },
  { month: 'May', flagged: 7, confirmed: 3, cleared: 3 },
  { month: 'Jun', flagged: 12, confirmed: 6, cleared: 4 },
  { month: 'Jul', flagged: 9, confirmed: 4, cleared: 3 },
];

const riskRadar = [
  { factor: 'Documents', score: 85, fullMark: 100 },
  { factor: 'Timing', score: 72, fullMark: 100 },
  { factor: 'Amount', score: 90, fullMark: 100 },
  { factor: 'History', score: 65, fullMark: 100 },
  { factor: 'Network', score: 78, fullMark: 100 },
  { factor: 'Behavior', score: 82, fullMark: 100 },
];

export const FraudDetection: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<FraudCase, 'id'>>(emptyFraudCase);
  const [indicatorInput, setIndicatorInput] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const {
    items: fraudCases, modalType, selectedItem,
    openViewModal, openAddModal, openEditModal, openDeleteModal,
    closeModal, handleAdd, handleEdit, handleDelete
  } = useEntityModals<FraudCase>('Fraud Case', initialFraudCases);

  const navigate = useNavigate();

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      flagged: 'bg-warning/10 text-warning border-warning/20',
      investigating: 'bg-primary/10 text-primary border-primary/20',
      confirmed: 'bg-destructive/10 text-destructive border-destructive/20',
      cleared: 'bg-success/10 text-success border-success/20',
      escalated: 'bg-secondary/10 text-secondary border-secondary/20'
    };
    return variants[status] || variants.flagged;
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, React.ReactNode> = {
      flagged: <Flag className="w-4 h-4 text-warning" />,
      investigating: <Eye className="w-4 h-4 text-primary" />,
      confirmed: <XCircle className="w-4 h-4 text-destructive" />,
      cleared: <CheckCircle className="w-4 h-4 text-success" />,
      escalated: <AlertTriangle className="w-4 h-4 text-secondary" />,
    };
    return icons[status] || <Flag className="w-4 h-4 text-muted-foreground" />;
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-destructive';
    if (score >= 60) return 'text-warning';
    return 'text-success';
  };

  const getRiskBg = (score: number) => {
    if (score >= 80) return 'bg-destructive/10 border-destructive/20';
    if (score >= 60) return 'bg-warning/10 border-warning/20';
    return 'bg-success/10 border-success/20';
  };

  const filteredCases = useMemo(() => fraudCases.filter(fc => {
    const matchesSearch = fc.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) || fc.claimantName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || fc.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [fraudCases, searchTerm, statusFilter]);

  const totalExposure = fraudCases.reduce((s, c) => s + c.claimAmount, 0);
  const avgRisk = fraudCases.length > 0 ? Math.round(fraudCases.reduce((s, c) => s + c.riskScore, 0) / fraudCases.length) : 0;
  const savedAmount = fraudCases.filter(c => c.status === 'confirmed').reduce((s, c) => s + c.claimAmount, 0);

  const handleOpenAdd = () => { setFormData(emptyFraudCase); setIndicatorInput(''); setFormErrors({}); openAddModal(); };
  const handleOpenEdit = (fc: FraudCase) => {
    setFormData({ claimNumber: fc.claimNumber, claimantName: fc.claimantName, riskScore: fc.riskScore, fraudType: fc.fraudType, status: fc.status, detectedDate: fc.detectedDate, claimAmount: fc.claimAmount, indicators: fc.indicators });
    setIndicatorInput(fc.indicators.join(', ')); setFormErrors({}); openEditModal(fc);
  };
  const handleSubmit = () => {
    const indicators = indicatorInput.split(',').map(i => i.trim()).filter(i => i);
    const dataToValidate = { ...formData, indicators };
    const validation = validateFormData(fraudCaseSchema, dataToValidate);
    if (!validation.success && 'errors' in validation) { setFormErrors(validation.errors); toast({ title: "Validation Error", description: "Please fix the errors in the form.", variant: "destructive" }); return; }
    setFormErrors({});
    if (modalType === 'add') handleAdd({ ...formData, indicators, id: '', name: formData.claimNumber } as FraudCase);
    else if (modalType === 'edit' && selectedItem) handleEdit({ ...selectedItem, ...formData, indicators });
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Fraud Detection</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">AI-powered fraud detection and investigation management</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><Download className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Export</span></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Fraud Cases</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredCases as unknown as Record<string, unknown>[], fraudColumns, 'fraud-cases')}>Export as CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredCases as unknown as Record<string, unknown>[], fraudColumns, 'Fraud Detection Report', 'fraud-cases')}>Export as PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" onClick={() => toast({ title: "AI Analysis Running", description: "Deep learning fraud detection scan initiated across all pending claims." })}>
            <Brain className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Run AI Scan</span>
          </Button>
          <Button onClick={handleOpenAdd} size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground">
            <Plus className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Add Case</span>
          </Button>
        </div>
      </div>

      {/* Risk Score Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-3">
        {[
          { label: 'Active Cases', value: fraudCases.filter(f => f.status !== 'cleared').length, icon: ShieldAlert, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Avg Risk Score', value: `${avgRisk}%`, icon: Gauge, color: avgRisk >= 70 ? 'text-destructive' : 'text-warning', bg: avgRisk >= 70 ? 'bg-destructive/10' : 'bg-warning/10' },
          { label: 'Confirmed Fraud', value: fraudCases.filter(f => f.status === 'confirmed').length, icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
          { label: 'Amount Saved', value: formatCurrency(savedAmount, true), icon: TrendingUp, color: 'text-success', bg: 'bg-success/10' },
          { label: 'Detection Rate', value: '94%', icon: Target, color: 'text-primary', bg: 'bg-primary/10' },
        ].map(stat => (
          <Card key={stat.label} className="card-enhanced hover-lift">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1.5 rounded-lg', stat.bg)}><stat.icon className={cn('w-3.5 h-3.5', stat.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <p className={cn('text-lg sm:text-xl font-bold', stat.color)}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Live Alert Banner */}
      {fraudCases.filter(f => f.riskScore >= 85 && f.status === 'flagged').length > 0 && (
        <div className="flex items-center gap-3 p-3 rounded-lg border border-destructive/30 bg-destructive/5 animate-fade-in">
          <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">{fraudCases.filter(f => f.riskScore >= 85 && f.status === 'flagged').length} high-risk case(s) require immediate review</p>
            <p className="text-xs text-muted-foreground">AI confidence score exceeds 85% threshold</p>
          </div>
          <Button size="sm" variant="destructive" onClick={() => setStatusFilter('flagged')}>Review Now</Button>
        </div>
      )}

      <Tabs defaultValue="cases" className="space-y-4">
        <TabsList className="inline-flex w-auto">
          <TabsTrigger value="cases" className="text-xs sm:text-sm gap-1"><FileText className="w-3.5 h-3.5" />Cases</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm gap-1"><BarChart3 className="w-3.5 h-3.5" />Analytics</TabsTrigger>
          <TabsTrigger value="intelligence" className="text-xs sm:text-sm gap-1"><Brain className="w-3.5 h-3.5" />AI Intelligence</TabsTrigger>
        </TabsList>

        {/* Cases Tab */}
        <TabsContent value="cases">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">Suspicious Claims</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Claims flagged by fraud detection algorithms</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input placeholder="Search cases..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Filter" /></SelectTrigger>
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

                <div className="text-xs text-muted-foreground mb-3">{filteredCases.length} of {fraudCases.length} cases</div>

                {/* Mobile Cards */}
                <div className="block lg:hidden space-y-3">
                  {filteredCases.map((fc) => (
                    <Card key={fc.id} className="p-3 sm:p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div><p className="font-medium text-sm">{fc.claimNumber}</p><p className="text-xs text-muted-foreground">{fc.claimantName}</p></div>
                        <Badge className={cn(getStatusBadge(fc.status), 'text-xs')}><div className="flex items-center gap-1">{getStatusIcon(fc.status)}<span className="capitalize">{fc.status}</span></div></Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                        <div><span className="text-muted-foreground">Risk:</span><p className={cn('font-bold', getRiskColor(fc.riskScore))}>{fc.riskScore}%</p></div>
                        <div><span className="text-muted-foreground">Amount:</span><p className="font-medium">{formatCurrency(fc.claimAmount)}</p></div>
                        <div><span className="text-muted-foreground">Type:</span><p className="font-medium truncate">{fc.fraudType}</p></div>
                      </div>
                      {/* Risk bar */}
                      <Progress value={fc.riskScore} className="h-1.5 mb-2" />
                      {/* Indicators */}
                      <div className="flex gap-1 flex-wrap mb-2">
                        {fc.indicators.slice(0, 2).map(ind => <Badge key={ind} variant="outline" className="text-[9px]">{ind}</Badge>)}
                        {fc.indicators.length > 2 && <Badge variant="outline" className="text-[9px]">+{fc.indicators.length - 2}</Badge>}
                      </div>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openViewModal(fc)}><Eye className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(fc)}><Edit className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => openDeleteModal(fc)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden lg:block rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Claim #</TableHead>
                        <TableHead>Claimant</TableHead>
                        <TableHead>Risk Score</TableHead>
                        <TableHead className="hidden xl:table-cell">Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="hidden xl:table-cell">Indicators</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCases.map((fc) => (
                        <TableRow key={fc.id} className="hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => openViewModal(fc)}>
                          <TableCell className="font-medium">{fc.claimNumber}</TableCell>
                          <TableCell>{fc.claimantName}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className={cn('px-2 py-0.5 rounded-md text-xs font-bold border', getRiskBg(fc.riskScore), getRiskColor(fc.riskScore))}>{fc.riskScore}%</div>
                              <Progress value={fc.riskScore} className="h-1 w-12" />
                            </div>
                          </TableCell>
                          <TableCell className="hidden xl:table-cell text-sm">{fc.fraudType}</TableCell>
                          <TableCell>{formatCurrency(fc.claimAmount)}</TableCell>
                          <TableCell><Badge className={getStatusBadge(fc.status)}><div className="flex items-center gap-1">{getStatusIcon(fc.status)}<span className="capitalize">{fc.status}</span></div></Badge></TableCell>
                          <TableCell className="hidden xl:table-cell">
                            <div className="flex gap-1 flex-wrap">
                              {fc.indicators.slice(0, 2).map(ind => <Badge key={ind} variant="outline" className="text-[9px]">{ind}</Badge>)}
                              {fc.indicators.length > 2 && <Badge variant="outline" className="text-[9px]">+{fc.indicators.length - 2}</Badge>}
                            </div>
                          </TableCell>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => openViewModal(fc)}><Eye className="mr-2 h-4 w-4" />View Details</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleOpenEdit(fc)}><Edit className="mr-2 h-4 w-4" />Edit Case</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: "Fraud Confirmed", description: `${fc.claimNumber} marked as confirmed fraud.` })}><XCircle className="mr-2 h-4 w-4" />Confirm Fraud</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: "Case Cleared", description: `${fc.claimNumber} has been cleared.` })}><CheckCircle className="mr-2 h-4 w-4" />Clear Case</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => openDeleteModal(fc)} className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete Case</DropdownMenuItem>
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

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Live Alerts */}
              <Card className="card-enhanced">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-warning animate-pulse" />Live Alerts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {[
                    { msg: 'High-risk claim detected: CLM-2024-0165', severity: 'high', time: '2 min ago' },
                    { msg: 'Duplicate pattern across 3 policies', severity: 'medium', time: '15 min ago' },
                    { msg: 'Blacklisted entity match: ID-4521', severity: 'high', time: '1 hr ago' },
                    { msg: 'Unusual frequency spike in Region 3', severity: 'low', time: '3 hrs ago' },
                  ].map((alert, i) => (
                    <div key={i} className="flex items-start gap-2 p-2 rounded-lg border hover:bg-muted/30 transition-colors cursor-pointer">
                      <div className={cn('w-2 h-2 rounded-full mt-1.5 shrink-0',
                        alert.severity === 'high' ? 'bg-destructive animate-pulse' : alert.severity === 'medium' ? 'bg-warning' : 'bg-muted-foreground'
                      )} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{alert.msg}</p>
                        <p className="text-[10px] text-muted-foreground">{alert.time}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Risk Heatmap */}
              <Card className="card-enhanced">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-destructive" />Risk Heatmap</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-1 text-[10px]">
                    <div className="font-medium text-muted-foreground" />
                    {['Low', 'Med', 'High'].map(l => <div key={l} className="text-center font-medium text-muted-foreground">{l}</div>)}
                    {[
                      { type: 'Death', vals: [2, 5, 8] },
                      { type: 'Disability', vals: [4, 7, 3] },
                      { type: 'Maturity', vals: [6, 2, 1] },
                      { type: 'Accident', vals: [1, 4, 9] },
                    ].map((row) => (
                      <React.Fragment key={row.type}>
                        <div className="font-medium text-muted-foreground truncate py-2">{row.type}</div>
                        {row.vals.map((v, j) => (
                          <div key={j} className={cn('rounded-md flex items-center justify-center py-2 font-bold transition-all cursor-pointer hover:scale-105',
                            v >= 7 ? 'bg-destructive/20 text-destructive' : v >= 4 ? 'bg-warning/20 text-warning' : 'bg-success/20 text-success'
                          )}>{v}</div>
                        ))}
                      </React.Fragment>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="card-enhanced">
                <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Zap className="w-4 h-4 text-primary" />Quick Actions</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {[
                    { label: 'Fraud Report', icon: FileText, msg: 'Generating comprehensive fraud report...' },
                    { label: 'Blacklist Management', icon: UserX, msg: 'Opening blacklist management...' },
                    { label: 'Run Pattern Analysis', icon: ScanLine, msg: 'Running cross-claim pattern analysis...' },
                    { label: 'Export Risk Data', icon: Download, msg: 'Exporting risk assessment data...' },
                  ].map(a => (
                    <Button key={a.label} variant="outline" size="sm" className="w-full justify-start text-xs"
                      onClick={() => toast({ title: a.label, description: a.msg })}>
                      <a.icon className="w-3.5 h-3.5 mr-2" />{a.label}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Detection Trend */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Detection Trend</CardTitle>
                <CardDescription className="text-xs">Monthly flagged vs confirmed vs cleared</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={detectionTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="flagged" name="Flagged" stroke="hsl(var(--warning))" fill="hsl(var(--warning))" fillOpacity={0.15} strokeWidth={2} />
                      <Area type="monotone" dataKey="confirmed" name="Confirmed" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.15} strokeWidth={2} />
                      <Area type="monotone" dataKey="cleared" name="Cleared" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.1} strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Fraud Type Breakdown */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" />Fraud Type Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { type: 'Document Forgery', pct: 42, cases: 12, color: 'text-destructive' },
                  { type: 'Staged Incidents', pct: 28, cases: 8, color: 'text-warning' },
                  { type: 'Identity Fraud', pct: 18, cases: 5, color: 'text-primary' },
                  { type: 'Inflated Claims', pct: 12, cases: 3, color: 'text-secondary' },
                ].map((f) => (
                  <div key={f.type}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs sm:text-sm font-medium">{f.type}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px]">{f.cases} cases</Badge>
                        <span className={cn('text-xs font-bold', f.color)}>{f.pct}%</span>
                      </div>
                    </div>
                    <Progress value={f.pct} className="h-2" />
                  </div>
                ))}
                <Separator />
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Detection Accuracy', value: '94%', color: 'text-success' },
                    { label: 'False Positive Rate', value: '6%', color: 'text-primary' },
                    { label: 'Cases Resolved', value: '89%', color: 'text-success' },
                    { label: 'Avg Resolution', value: '8.5d', color: 'text-muted-foreground' },
                  ].map(m => (
                    <div key={m.label} className="text-center p-2 rounded-lg bg-muted/30">
                      <p className={cn('text-lg font-bold', m.color)}>{m.value}</p>
                      <p className="text-[10px] text-muted-foreground">{m.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* AI Intelligence Tab */}
        <TabsContent value="intelligence">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Risk Radar */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Brain className="w-4 h-4 text-primary" />AI Risk Factor Analysis</CardTitle>
                <CardDescription className="text-xs">Multi-dimensional fraud risk scoring</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={riskRadar}>
                      <PolarGrid stroke="hsl(var(--border))" />
                      <PolarAngleAxis dataKey="factor" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Radar name="Risk Score" dataKey="score" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.2} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* AI Model Performance */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Target className="w-4 h-4 text-primary" />Model Performance</CardTitle>
                <CardDescription className="text-xs">AI detection model accuracy metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Precision', value: 94, description: 'Correctly identified fraud cases' },
                  { label: 'Recall', value: 91, description: 'Fraud cases detected out of total' },
                  { label: 'F1 Score', value: 92, description: 'Harmonic mean of precision/recall' },
                  { label: 'AUC-ROC', value: 96, description: 'Model discrimination ability' },
                ].map(m => (
                  <div key={m.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <div>
                        <span className="font-medium">{m.label}</span>
                        <p className="text-[10px] text-muted-foreground">{m.description}</p>
                      </div>
                      <span className={cn('font-bold text-sm', m.value >= 90 ? 'text-success' : 'text-warning')}>{m.value}%</span>
                    </div>
                    <Progress value={m.value} className="h-2" />
                  </div>
                ))}

                <Separator />

                {/* Top Predictive Features */}
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Top Predictive Features</h4>
                  {[
                    { feature: 'Claim amount vs policy value', importance: 92 },
                    { feature: 'Document metadata analysis', importance: 88 },
                    { feature: 'Historical claim frequency', importance: 85 },
                    { feature: 'Network relationship score', importance: 79 },
                    { feature: 'Behavioral anomaly index', importance: 74 },
                  ].map(f => (
                    <div key={f.feature} className="flex items-center gap-2 py-1">
                      <Progress value={f.importance} className="h-1 flex-1" />
                      <span className="text-[10px] text-muted-foreground min-w-[30px] text-right">{f.importance}%</span>
                      <span className="text-xs truncate min-w-0 flex-1">{f.feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent AI Detections */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><ScanLine className="w-4 h-4 text-primary" />Recent AI Detections</CardTitle>
                <CardDescription className="text-xs">Latest automated fraud detection results</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { claim: 'CLM-2024-0170', risk: 95, type: 'Document Forgery', findings: 'Altered death certificate timestamp', time: '5 min ago' },
                    { claim: 'CLM-2024-0171', risk: 82, type: 'Collusion', findings: 'Connected to 2 other flagged claims via phone number', time: '20 min ago' },
                    { claim: 'CLM-2024-0172', risk: 67, type: 'Inflated Amount', findings: 'Medical expenses 340% above regional average', time: '1 hr ago' },
                    { claim: 'CLM-2024-0173', risk: 91, type: 'Identity Fraud', findings: 'SSN mismatch with national database', time: '2 hrs ago' },
                    { claim: 'CLM-2024-0174', risk: 55, type: 'Timing Anomaly', findings: 'Claim filed 24hrs after policy activation', time: '4 hrs ago' },
                    { claim: 'CLM-2024-0175', risk: 78, type: 'Multiple Claims', findings: '4 claims across different insurers in 90 days', time: '6 hrs ago' },
                  ].map(d => (
                    <div key={d.claim} className={cn('p-3 rounded-lg border transition-all hover:shadow-md cursor-pointer', getRiskBg(d.risk))}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium">{d.claim}</span>
                        <div className={cn('px-2 py-0.5 rounded text-[10px] font-bold', getRiskColor(d.risk), getRiskBg(d.risk))}>{d.risk}%</div>
                      </div>
                      <Badge variant="outline" className="text-[9px] mb-1.5">{d.type}</Badge>
                      <p className="text-xs text-muted-foreground line-clamp-2">{d.findings}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{d.time}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <ViewModal open={modalType === 'view'} onOpenChange={closeModal} title="Fraud Case Details" description="Complete fraud case information">
        <FraudCaseDetailView fraudCase={selectedItem} />
        {selectedItem && (
          <div className="mt-4 p-3 rounded-lg border bg-muted/10">
            <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/processing'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Claims Processing
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/investigation'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Investigation
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/claims/settlement'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Settlement
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/policy-admin/lifecycle'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />View Policy
              </Button>
              <Button size="sm" variant="outline" className="text-xs" onClick={() => { closeModal(); navigate('/analytics/executive'); }}>
                <ExternalLink className="w-3 h-3 mr-1" />Executive Dashboard
              </Button>
            </div>
          </div>
        )}
      </ViewModal>
      <FormModal open={modalType === 'add' || modalType === 'edit'} onOpenChange={closeModal} title={modalType === 'add' ? 'Add Fraud Case' : 'Edit Fraud Case'} description={modalType === 'add' ? 'Enter fraud case details' : 'Update fraud case information'} onSubmit={handleSubmit} isEditing={modalType === 'edit'}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Claim Number" id="claimNumber" value={formData.claimNumber} onChange={(v) => setFormData(p => ({ ...p, claimNumber: v }))} placeholder="CLM-2024-0000" required />
          <FormField label="Claimant Name" id="claimantName" value={formData.claimantName} onChange={(v) => setFormData(p => ({ ...p, claimantName: v }))} placeholder="Enter claimant name" required />
          <FormField label="Fraud Type" id="fraudType" value={formData.fraudType} onChange={(v) => setFormData(p => ({ ...p, fraudType: v }))} placeholder="e.g., Document Forgery" required />
          <FormField label="Risk Score (%)" id="riskScore" type="number" value={formData.riskScore.toString()} onChange={(v) => setFormData(p => ({ ...p, riskScore: Math.min(100, Math.max(0, parseInt(v) || 0)) }))} placeholder="0-100" required />
          <FormField label="Claim Amount" id="claimAmount" type="number" value={formData.claimAmount.toString()} onChange={(v) => setFormData(p => ({ ...p, claimAmount: parseFloat(v) || 0 }))} placeholder="Enter amount" required />
          <FormField label="Detected Date" id="detectedDate" type="date" value={formData.detectedDate} onChange={(v) => setFormData(p => ({ ...p, detectedDate: v }))} required />
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={formData.status} onValueChange={(v: FraudCase['status']) => setFormData(p => ({ ...p, status: v }))}>
              <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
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
            <Input id="indicators" value={indicatorInput} onChange={(e) => setIndicatorInput(e.target.value)} placeholder="e.g., Altered documents, Inconsistent dates" />
          </div>
        </div>
      </FormModal>
      <DeleteModal open={modalType === 'delete'} onOpenChange={closeModal} title="Delete Fraud Case" description="Are you sure you want to delete this fraud case? This action cannot be undone." onConfirm={handleDelete} itemName={selectedItem?.claimNumber} />
    </div>
  );
};
