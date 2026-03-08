import React, { useState } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Clock, CheckCircle, AlertTriangle, FileText, Search, Phone, Upload, IndianRupee, Shield, Filter, Eye, MessageSquare, Send, ArrowUpRight, AlertCircle, Star, Paperclip, ThumbsUp, ThumbsDown, MoreHorizontal, XCircle, TrendingUp, BarChart3, Activity, Target, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';

interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'pending' | 'overdue';
  icon: React.ElementType;
  actor?: string;
}

interface ClaimNote {
  id: string;
  author: string;
  date: string;
  content: string;
  type: 'internal' | 'customer' | 'system';
}

interface ClaimTimeline {
  claimNumber: string;
  claimant: string;
  policyNumber: string;
  claimType: string;
  claimAmount: number;
  status: 'filed' | 'under_review' | 'investigation' | 'approved' | 'settled' | 'rejected';
  filedDate: string;
  slaDeadline: string;
  progress: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignedTo: string;
  lastUpdated: string;
  documents: { name: string; uploaded: boolean; required: boolean }[];
  events: TimelineEvent[];
  notes: ClaimNote[];
}

const sampleClaims: ClaimTimeline[] = [
  {
    claimNumber: 'CLM-2024-0041', claimant: 'Rajesh Kumar', policyNumber: 'TL-2024-0001',
    claimType: 'Death Claim', claimAmount: 5000000, status: 'investigation',
    filedDate: '2024-12-01', slaDeadline: '2025-01-15', progress: 55,
    priority: 'high', assignedTo: 'Inv. Officer Sharma', lastUpdated: '2024-12-12',
    documents: [
      { name: 'Death Certificate', uploaded: true, required: true },
      { name: 'Policy Bond Original', uploaded: true, required: true },
      { name: 'Claimant ID Proof', uploaded: true, required: true },
      { name: 'FIR Copy', uploaded: false, required: true },
      { name: 'Hospital Records', uploaded: false, required: true },
      { name: 'Bank Details (Nominee)', uploaded: true, required: true },
    ],
    events: [
      { id: '1', date: '2024-12-01', title: 'Claim Filed', description: 'Death claim intimated by nominee Priya Kumar', status: 'completed', icon: FileText, actor: 'Priya Kumar' },
      { id: '2', date: '2024-12-02', title: 'Claim Acknowledged', description: 'Acknowledgement sent to claimant. Claim ID assigned.', status: 'completed', icon: CheckCircle, actor: 'System' },
      { id: '3', date: '2024-12-03', title: 'Documents Requested', description: 'Required documents list sent via email and SMS', status: 'completed', icon: Upload, actor: 'Claims Dept' },
      { id: '4', date: '2024-12-08', title: 'Partial Documents Received', description: '4 of 6 documents received. FIR and hospital records pending.', status: 'completed', icon: FileText, actor: 'Priya Kumar' },
      { id: '5', date: '2024-12-12', title: 'Under Investigation', description: 'Field investigation initiated. Investigator assigned.', status: 'current', icon: Search, actor: 'Inv. Officer Sharma' },
      { id: '6', date: '', title: 'Investigation Report', description: 'Awaiting field investigation report', status: 'pending', icon: FileText },
      { id: '7', date: '', title: 'Approval / Rejection', description: 'Final decision by claims committee', status: 'pending', icon: Shield },
      { id: '8', date: '', title: 'Settlement', description: 'Disbursement to nominee bank account', status: 'pending', icon: IndianRupee },
    ],
    notes: [
      { id: '1', author: 'Inv. Officer Sharma', date: '2024-12-12', content: 'Field visit scheduled for Dec 14. Neighbors to be interviewed.', type: 'internal' },
      { id: '2', author: 'System', date: '2024-12-08', content: 'Document upload notification sent to claimant for pending FIR copy.', type: 'system' },
      { id: '3', author: 'Claims Dept', date: '2024-12-03', content: 'All mandatory documents list shared via email & SMS.', type: 'internal' },
    ],
  },
  {
    claimNumber: 'CLM-2024-0055', claimant: 'Sneha Patel', policyNumber: 'EN-2024-0078',
    claimType: 'Maturity Claim', claimAmount: 1500000, status: 'approved',
    filedDate: '2024-11-15', slaDeadline: '2024-12-30', progress: 85,
    priority: 'medium', assignedTo: 'Claims Committee', lastUpdated: '2024-11-25',
    documents: [
      { name: 'Original Policy Bond', uploaded: true, required: true },
      { name: 'ID Proof', uploaded: true, required: true },
      { name: 'Discharge Voucher', uploaded: true, required: true },
      { name: 'Bank Account Proof', uploaded: true, required: true },
    ],
    events: [
      { id: '1', date: '2024-11-15', title: 'Maturity Claim Filed', description: 'Maturity claim submitted with all documents', status: 'completed', icon: FileText, actor: 'Sneha Patel' },
      { id: '2', date: '2024-11-16', title: 'Documents Verified', description: 'All required documents received and verified', status: 'completed', icon: CheckCircle, actor: 'Claims Dept' },
      { id: '3', date: '2024-11-20', title: 'Calculation Completed', description: 'Maturity value calculated: Rs. 15,00,000 (SA + Bonus)', status: 'completed', icon: IndianRupee, actor: 'Actuarial Team' },
      { id: '4', date: '2024-11-25', title: 'Approved by Committee', description: 'Approved for full maturity payout', status: 'completed', icon: Shield, actor: 'Claims Committee' },
      { id: '5', date: '', title: 'Settlement Processing', description: 'NEFT transfer to registered bank account', status: 'current', icon: IndianRupee },
    ],
    notes: [
      { id: '1', author: 'Actuarial Team', date: '2024-11-20', content: 'Final maturity value: SA ₹10L + Bonus ₹5L = ₹15L. No loans outstanding.', type: 'internal' },
    ],
  },
  {
    claimNumber: 'CLM-2024-0063', claimant: 'Meera Singh', policyNumber: 'WL-2024-0045',
    claimType: 'Critical Illness', claimAmount: 1000000, status: 'under_review',
    filedDate: '2024-12-20', slaDeadline: '2025-02-03', progress: 25,
    priority: 'urgent', assignedTo: 'Dr. Panel', lastUpdated: '2024-12-21',
    documents: [
      { name: 'Medical Reports', uploaded: true, required: true },
      { name: 'Doctor Certificate', uploaded: true, required: true },
      { name: 'Hospital Bills', uploaded: false, required: true },
      { name: 'Policy Copy', uploaded: true, required: true },
      { name: 'ID Proof', uploaded: true, required: true },
    ],
    events: [
      { id: '1', date: '2024-12-20', title: 'Claim Intimated', description: 'Critical illness claim filed for cancer diagnosis', status: 'completed', icon: FileText, actor: 'Meera Singh' },
      { id: '2', date: '2024-12-21', title: 'Under Review', description: 'Medical documents being reviewed by panel doctor', status: 'current', icon: Search, actor: 'Dr. Panel' },
      { id: '3', date: '', title: 'Additional Info Request', description: 'May require additional hospital records', status: 'pending', icon: Upload },
      { id: '4', date: '', title: 'Decision', description: 'Approval/rejection by underwriting team', status: 'pending', icon: Shield },
      { id: '5', date: '', title: 'Settlement', description: 'Payout processing', status: 'pending', icon: IndianRupee },
    ],
    notes: [
      { id: '1', author: 'Dr. Panel', date: '2024-12-21', content: 'Reviewing oncology reports. May need second opinion from specialist.', type: 'internal' },
    ],
  },
  {
    claimNumber: 'CLM-2024-0070', claimant: 'Vikram Reddy', policyNumber: 'TL-2024-0102',
    claimType: 'Accidental Death', claimAmount: 7500000, status: 'filed',
    filedDate: '2024-12-25', slaDeadline: '2025-02-08', progress: 10,
    priority: 'urgent', assignedTo: 'Unassigned', lastUpdated: '2024-12-25',
    documents: [
      { name: 'Death Certificate', uploaded: true, required: true },
      { name: 'FIR Copy', uploaded: true, required: true },
      { name: 'Post-Mortem Report', uploaded: false, required: true },
      { name: 'Policy Bond', uploaded: false, required: true },
      { name: 'Nominee ID Proof', uploaded: true, required: true },
    ],
    events: [
      { id: '1', date: '2024-12-25', title: 'Claim Filed', description: 'Accidental death claim intimated by spouse', status: 'completed', icon: FileText, actor: 'Anitha Reddy' },
      { id: '2', date: '', title: 'Document Collection', description: 'Pending post-mortem report and policy bond', status: 'current', icon: Upload },
      { id: '3', date: '', title: 'Investigation', description: 'Field investigation required', status: 'pending', icon: Search },
      { id: '4', date: '', title: 'Decision', description: 'Claims committee review', status: 'pending', icon: Shield },
      { id: '5', date: '', title: 'Settlement', description: 'Payout processing', status: 'pending', icon: IndianRupee },
    ],
    notes: [],
  },
];

const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const statusConfig: Record<string, { label: string; color: string }> = {
  filed: { label: 'Filed', color: 'bg-muted text-muted-foreground' },
  under_review: { label: 'Under Review', color: 'bg-accent text-accent-foreground' },
  investigation: { label: 'Investigation', color: 'bg-primary/10 text-primary' },
  approved: { label: 'Approved', color: 'bg-success/10 text-success' },
  settled: { label: 'Settled', color: 'bg-success/10 text-success' },
  rejected: { label: 'Rejected', color: 'bg-destructive/10 text-destructive' },
};

const priorityConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  low: { label: 'Low', color: 'bg-muted text-muted-foreground', icon: ArrowUpRight },
  medium: { label: 'Medium', color: 'bg-primary/10 text-primary', icon: ArrowUpRight },
  high: { label: 'High', color: 'bg-warning/10 text-warning', icon: AlertTriangle },
  urgent: { label: 'Urgent', color: 'bg-destructive/10 text-destructive', icon: AlertCircle },
};

// Chart data
const claimProgressTrend = [
  { week: 'W1', filed: 5, reviewed: 3, settled: 2 },
  { week: 'W2', filed: 8, reviewed: 5, settled: 3 },
  { week: 'W3', filed: 4, reviewed: 6, settled: 4 },
  { week: 'W4', filed: 7, reviewed: 4, settled: 5 },
  { week: 'W5', filed: 6, reviewed: 7, settled: 3 },
  { week: 'W6', filed: 9, reviewed: 5, settled: 6 },
];

const slaTrend = [
  { month: 'Oct', onTime: 92, late: 8 },
  { month: 'Nov', onTime: 88, late: 12 },
  { month: 'Dec', onTime: 95, late: 5 },
  { month: 'Jan', onTime: 90, late: 10 },
];

const claimTypeBreakdown = [
  { name: 'Death', value: 35, color: 'hsl(var(--primary))' },
  { name: 'Maturity', value: 28, color: 'hsl(var(--success))' },
  { name: 'Critical Illness', value: 20, color: 'hsl(var(--warning))' },
  { name: 'Accidental', value: 12, color: 'hsl(var(--destructive))' },
  { name: 'Disability', value: 5, color: 'hsl(var(--secondary))' },
];

export const ClaimsTimeline: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedClaim, setSelectedClaim] = useState<ClaimTimeline | null>(null);
  const [newNote, setNewNote] = useState('');
  const [claimNotes, setClaimNotes] = useState<Record<string, ClaimNote[]>>({});
  const [activeDetailTab, setActiveDetailTab] = useState('timeline');
  const [mainTab, setMainTab] = useState('tracker');

  const filtered = sampleClaims.filter(c => {
    const matchSearch = c.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.claimant.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchPriority = priorityFilter === 'all' || c.priority === priorityFilter;
    return matchSearch && matchStatus && matchPriority;
  });

  const getDaysRemaining = (deadline: string) => {
    const diff = Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const getNotesForClaim = (claimNumber: string, originalNotes: ClaimNote[]) => {
    return [...originalNotes, ...(claimNotes[claimNumber] || [])];
  };

  const handleAddNote = (claimNumber: string) => {
    if (!newNote.trim()) return;
    const note: ClaimNote = { id: Date.now().toString(), author: 'Current User', date: new Date().toISOString().split('T')[0], content: newNote.trim(), type: 'internal' };
    setClaimNotes(prev => ({ ...prev, [claimNumber]: [...(prev[claimNumber] || []), note] }));
    setNewNote('');
    toast({ title: 'Note Added', description: 'Internal note has been added to the claim.' });
  };

  const handleClaimAction = (claim: ClaimTimeline, action: string) => {
    const messages: Record<string, { title: string; description: string }> = {
      approve: { title: 'Claim Approved', description: `${claim.claimNumber} has been approved for settlement.` },
      reject: { title: 'Claim Rejected', description: `${claim.claimNumber} has been marked as rejected.` },
      escalate: { title: 'Claim Escalated', description: `${claim.claimNumber} has been escalated to senior management.` },
      assign: { title: 'Investigator Assigned', description: `An investigator has been assigned to ${claim.claimNumber}.` },
      request_docs: { title: 'Documents Requested', description: `Document reminder sent to claimant for ${claim.claimNumber}.` },
      call_claimant: { title: 'Call Scheduled', description: `Follow-up call scheduled with ${claim.claimant}.` },
    };
    toast(messages[action] || { title: 'Action Completed', description: 'The action was performed successfully.' });
  };

  // Aggregate stats
  const totalClaimValue = sampleClaims.reduce((s, c) => s + c.claimAmount, 0);
  const urgentCount = sampleClaims.filter(c => c.priority === 'urgent').length;
  const overdueSLA = sampleClaims.filter(c => getDaysRemaining(c.slaDeadline) <= 0).length;
  const avgProgress = Math.round(sampleClaims.reduce((s, c) => s + c.progress, 0) / sampleClaims.length);

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Claims Timeline Tracker</h1>
          <p className="page-header-description">Track claim progress, SLA deadlines, priorities, and document checklists</p>
        </div>
        <div className="page-header-actions">
          <Button variant="outline" size="sm" onClick={() => toast({ title: 'Report Generated', description: 'Claims timeline report exported.' })}>
            <FileText className="w-4 h-4 mr-1" /> Export Report
          </Button>
        </div>
      </div>

      {/* Enhanced Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 stagger-children">
        {[
          { label: 'Active Claims', value: sampleClaims.length, color: 'text-primary', bg: 'bg-primary/10', icon: FileText },
          { label: 'Total Value', value: formatCurrency(totalClaimValue, true), color: 'text-foreground', bg: 'bg-muted', icon: IndianRupee },
          { label: 'Under Investigation', value: sampleClaims.filter(c => c.status === 'investigation').length, color: 'text-warning', bg: 'bg-warning/10', icon: Search },
          { label: 'Urgent Priority', value: urgentCount, color: 'text-destructive', bg: 'bg-destructive/10', icon: AlertCircle },
          { label: 'Pending Docs', value: sampleClaims.reduce((s, c) => s + c.documents.filter(d => d.required && !d.uploaded).length, 0), color: 'text-secondary', bg: 'bg-secondary/10', icon: Upload },
          { label: 'Avg Progress', value: `${avgProgress}%`, color: 'text-success', bg: 'bg-success/10', icon: CheckCircle },
        ].map(stat => (
          <Card key={stat.label} className="card-enhanced hover-lift">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1 rounded', stat.bg)}><stat.icon className={cn('w-3 h-3', stat.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <p className={cn('text-lg sm:text-xl font-bold', stat.color)}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* SLA Alert Banner */}
      {overdueSLA > 0 && (
        <div className="flex items-center gap-3 p-3 rounded-lg border border-destructive/30 bg-destructive/5 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">{overdueSLA} claim(s) past SLA deadline</p>
            <p className="text-xs text-muted-foreground">Immediate action required to prevent regulatory penalties.</p>
          </div>
          <Button size="sm" variant="destructive" onClick={() => { setStatusFilter('all'); setPriorityFilter('urgent'); }}>
            View Urgent
          </Button>
        </div>
      )}

      {/* Main Tabs */}
      <Tabs value={mainTab} onValueChange={setMainTab} className="space-y-4">
        <TabsList className="inline-flex w-auto">
          <TabsTrigger value="tracker" className="text-xs sm:text-sm gap-1"><FileText className="w-3.5 h-3.5" />Tracker</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm gap-1"><BarChart3 className="w-3.5 h-3.5" />Analytics</TabsTrigger>
          <TabsTrigger value="sla" className="text-xs sm:text-sm gap-1"><Target className="w-3.5 h-3.5" />SLA Dashboard</TabsTrigger>
        </TabsList>

        {/* Tracker Tab */}
        <TabsContent value="tracker">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search claims..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-44"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="filed">Filed</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="investigation">Investigation</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="settled">Settled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Priority" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="text-xs text-muted-foreground mb-3">{filtered.length} of {sampleClaims.length} claims</div>

          {/* Claims List */}
          <div className="space-y-3">
            {filtered.map(claim => {
              const daysLeft = getDaysRemaining(claim.slaDeadline);
              const docsUploaded = claim.documents.filter(d => d.uploaded).length;
              const docsRequired = claim.documents.filter(d => d.required).length;
              const PriorityIcon = priorityConfig[claim.priority]?.icon || ArrowUpRight;

              return (
                <Card key={claim.claimNumber} className="card-enhanced hover-lift cursor-pointer group" onClick={() => { setSelectedClaim(claim); setActiveDetailTab('timeline'); }}>
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {/* Left: Claim Info */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-foreground">{claim.claimNumber}</h3>
                          <Badge className={statusConfig[claim.status]?.color}>{statusConfig[claim.status]?.label}</Badge>
                          <Badge className={priorityConfig[claim.priority]?.color} variant="outline">
                            <PriorityIcon className="w-3 h-3 mr-1" />{priorityConfig[claim.priority]?.label}
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">{claim.claimType}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                          <span>{claim.claimant}</span>
                          <span>•</span>
                          <span>Policy: {claim.policyNumber}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Avatar className="w-4 h-4"><AvatarFallback className="text-[8px] bg-primary/10 text-primary">{claim.assignedTo.charAt(0)}</AvatarFallback></Avatar>
                            {claim.assignedTo}
                          </span>
                        </div>
                        <p className="text-lg font-bold text-primary">{formatCurrency(claim.claimAmount)}</p>
                      </div>

                      {/* Middle: Progress */}
                      <div className="lg:w-52 space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">{claim.progress}%</span>
                        </div>
                        <Progress value={claim.progress} className="h-2" />
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Docs: {docsUploaded}/{docsRequired}</span>
                          <span className={cn(
                            daysLeft <= 0 ? 'text-destructive font-bold' :
                            daysLeft <= 5 ? 'text-warning font-medium' : 'text-muted-foreground'
                          )}>
                            {daysLeft > 0 ? `${daysLeft}d left` : `${Math.abs(daysLeft)}d overdue!`}
                          </span>
                        </div>
                        <p className="text-[10px] text-muted-foreground">Last updated: {formatDate(claim.lastUpdated)}</p>
                      </div>

                      {/* Right: Mini Timeline */}
                      <div className="hidden xl:flex items-center gap-1">
                        {claim.events.slice(0, 6).map((evt, i) => (
                          <div key={evt.id} className="flex items-center">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${
                              evt.status === 'completed' ? 'bg-success/20 text-success' :
                              evt.status === 'current' ? 'bg-primary/20 text-primary ring-2 ring-primary/30' :
                              evt.status === 'overdue' ? 'bg-destructive/20 text-destructive' :
                              'bg-muted text-muted-foreground'
                            }`}>
                              {evt.status === 'completed' ? <CheckCircle className="w-3.5 h-3.5" /> : (i + 1)}
                            </div>
                            {i < Math.min(claim.events.length, 6) - 1 && (
                              <div className={`w-4 h-0.5 ${evt.status === 'completed' ? 'bg-success/40' : 'bg-border'}`} />
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); setSelectedClaim(claim); setActiveDetailTab('timeline'); }}>
                          <Eye className="w-4 h-4 mr-1" /> View
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                            <Button size="sm" variant="ghost"><MoreHorizontal className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleClaimAction(claim, 'approve')}>
                              <ThumbsUp className="w-4 h-4 mr-2 text-success" /> Approve Claim
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleClaimAction(claim, 'reject')}>
                              <ThumbsDown className="w-4 h-4 mr-2 text-destructive" /> Reject Claim
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleClaimAction(claim, 'escalate')}>
                              <AlertTriangle className="w-4 h-4 mr-2 text-warning" /> Escalate
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleClaimAction(claim, 'assign')}>
                              <Star className="w-4 h-4 mr-2 text-primary" /> Assign Investigator
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleClaimAction(claim, 'request_docs')}>
                              <Upload className="w-4 h-4 mr-2 text-secondary" /> Request Documents
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleClaimAction(claim, 'call_claimant')}>
                              <Phone className="w-4 h-4 mr-2" /> Call Claimant
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {filtered.length === 0 && (
              <Card className="card-enhanced">
                <CardContent className="p-8 text-center">
                  <Search className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No claims match your filters.</p>
                  <Button variant="link" onClick={() => { setSearchTerm(''); setStatusFilter('all'); setPriorityFilter('all'); }}>Clear filters</Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Claims Progress Trend */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Claims Progress Trend</CardTitle>
                <CardDescription className="text-xs">Weekly filed vs reviewed vs settled</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={claimProgressTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="week" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="filed" name="Filed" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} />
                      <Area type="monotone" dataKey="reviewed" name="Reviewed" stroke="hsl(var(--warning))" fill="hsl(var(--warning))" fillOpacity={0.1} strokeWidth={2} />
                      <Area type="monotone" dataKey="settled" name="Settled" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.15} strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Claim Type Pie */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Claim Type Distribution</CardTitle>
                <CardDescription className="text-xs">Breakdown by claim category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={claimTypeBreakdown} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={3}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {claimTypeBreakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Processing Speed */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Clock className="w-4 h-4 text-primary" />Average Processing Time by Stage</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { stage: 'Filing → Review', days: 1.5, target: 2, color: 'text-success' },
                    { stage: 'Review → Investigation', days: 3.2, target: 5, color: 'text-success' },
                    { stage: 'Investigation → Decision', days: 8.5, target: 10, color: 'text-warning' },
                    { stage: 'Decision → Settlement', days: 4.1, target: 5, color: 'text-success' },
                  ].map(stage => (
                    <div key={stage.stage} className="p-3 rounded-lg border bg-muted/20">
                      <p className="text-xs text-muted-foreground mb-1">{stage.stage}</p>
                      <p className={cn('text-xl font-bold', stage.color)}>{stage.days}d</p>
                      <p className="text-[10px] text-muted-foreground">Target: {stage.target}d</p>
                      <Progress value={(stage.target / Math.max(stage.days, stage.target)) * 100} className="h-1 mt-1.5" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SLA Dashboard Tab */}
        <TabsContent value="sla">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* SLA Compliance Chart */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Target className="w-4 h-4 text-primary" />SLA Compliance Trend</CardTitle>
                <CardDescription className="text-xs">Monthly on-time vs late resolution</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={slaTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} unit="%" />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="onTime" name="On Time" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} stackId="a" />
                      <Bar dataKey="late" name="Late" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} stackId="a" />
                      <Legend />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* SLA Performance */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">SLA Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Acknowledgement (24h)', compliance: 98, target: 95, status: 'on-track' },
                  { label: 'First Response (4h)', compliance: 95, target: 90, status: 'on-track' },
                  { label: 'Investigation Start (48h)', compliance: 88, target: 85, status: 'on-track' },
                  { label: 'Decision (15d)', compliance: 82, target: 80, status: 'warning' },
                  { label: 'Settlement (5d)', compliance: 91, target: 90, status: 'on-track' },
                ].map(sla => (
                  <div key={sla.label} className="p-2.5 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium">{sla.label}</span>
                      <Badge variant="outline" className={cn('text-[10px]', sla.compliance >= sla.target ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20')}>
                        {sla.compliance}%
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                      <span>Target: {sla.target}%</span>
                      <span className={sla.compliance >= sla.target ? 'text-success' : 'text-warning'}>
                        {sla.compliance >= sla.target ? '✓ Meeting' : '⚠ At risk'}
                      </span>
                    </div>
                    <Progress value={sla.compliance} className="h-1" />
                  </div>
                ))}

                <Separator />

                <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <p className="text-xs font-medium text-primary">Overall SLA Score</p>
                  <p className="text-2xl font-bold text-primary">90.8%</p>
                  <p className="text-[10px] text-muted-foreground">+2.3% vs last quarter</p>
                </div>
              </CardContent>
            </Card>

            {/* Claims at SLA Risk */}
            <Card className="card-enhanced lg:col-span-3">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-warning" />Claims at SLA Risk</CardTitle>
                <CardDescription className="text-xs">Claims approaching or past their SLA deadlines</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {sampleClaims.filter(c => getDaysRemaining(c.slaDeadline) <= 10).map(claim => {
                    const daysLeft = getDaysRemaining(claim.slaDeadline);
                    return (
                      <div key={claim.claimNumber} className={cn('flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border transition-all cursor-pointer hover:shadow-md',
                        daysLeft <= 0 ? 'border-destructive/30 bg-destructive/5' : 'border-warning/30 bg-warning/5'
                      )} onClick={() => { setSelectedClaim(claim); setActiveDetailTab('timeline'); }}>
                        <div className="flex items-center gap-3">
                          <div className={cn('w-2 h-2 rounded-full shrink-0', daysLeft <= 0 ? 'bg-destructive animate-pulse' : 'bg-warning')} />
                          <div>
                            <p className="text-sm font-medium">{claim.claimNumber} — {claim.claimant}</p>
                            <p className="text-xs text-muted-foreground">{claim.claimType} • {formatCurrency(claim.claimAmount)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 ml-5 sm:ml-0">
                          <Badge className={statusConfig[claim.status]?.color}>{statusConfig[claim.status]?.label}</Badge>
                          <span className={cn('text-xs font-bold', daysLeft <= 0 ? 'text-destructive' : 'text-warning')}>
                            {daysLeft <= 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d remaining`}
                          </span>
                          <Button size="sm" variant="outline" className="text-xs h-7" onClick={e => { e.stopPropagation(); handleClaimAction(claim, 'escalate'); }}>
                            <Zap className="w-3 h-3 mr-1" />Escalate
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                  {sampleClaims.filter(c => getDaysRemaining(c.slaDeadline) <= 10).length === 0 && (
                    <div className="text-center py-6">
                      <CheckCircle className="w-8 h-8 text-success mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No claims currently at SLA risk.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={!!selectedClaim} onOpenChange={open => { if (!open) setSelectedClaim(null); }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 flex-wrap">
              {selectedClaim?.claimNumber}
              {selectedClaim && <Badge className={statusConfig[selectedClaim.status]?.color}>{statusConfig[selectedClaim.status]?.label}</Badge>}
              {selectedClaim && <Badge className={priorityConfig[selectedClaim.priority]?.color} variant="outline">
                {priorityConfig[selectedClaim.priority]?.label} Priority
              </Badge>}
            </DialogTitle>
          </DialogHeader>

          {selectedClaim && (
            <div className="space-y-4 mt-2">
              {/* Claim Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground text-xs">Claimant</span><p className="font-medium text-sm">{selectedClaim.claimant}</p></div>
                <div className="p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground text-xs">Claim Amount</span><p className="font-bold text-primary text-sm">{formatCurrency(selectedClaim.claimAmount)}</p></div>
                <div className="p-3 rounded-lg bg-muted/50"><span className="text-muted-foreground text-xs">Filed Date</span><p className="font-medium text-sm">{formatDate(selectedClaim.filedDate)}</p></div>
                <div className={cn('p-3 rounded-lg', getDaysRemaining(selectedClaim.slaDeadline) <= 5 ? 'bg-destructive/5 border border-destructive/20' : 'bg-muted/50')}>
                  <span className="text-muted-foreground text-xs">SLA Deadline</span>
                  <p className={cn('font-medium text-sm', getDaysRemaining(selectedClaim.slaDeadline) <= 5 ? 'text-destructive' : '')}>
                    {formatDate(selectedClaim.slaDeadline)}
                    <span className="text-[10px] ml-1">({getDaysRemaining(selectedClaim.slaDeadline) > 0 ? `${getDaysRemaining(selectedClaim.slaDeadline)}d left` : 'Overdue!'})</span>
                  </p>
                </div>
              </div>

              {/* Assigned To & Action Buttons */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-2">
                  <Avatar className="w-8 h-8"><AvatarFallback className="text-xs bg-primary/10 text-primary">{selectedClaim.assignedTo.charAt(0)}</AvatarFallback></Avatar>
                  <div><p className="text-xs text-muted-foreground">Assigned To</p><p className="text-sm font-medium">{selectedClaim.assignedTo}</p></div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" onClick={() => handleClaimAction(selectedClaim, 'approve')} className="bg-success hover:bg-success/90 text-success-foreground"><ThumbsUp className="w-3.5 h-3.5 mr-1" /> Approve</Button>
                  <Button size="sm" variant="destructive" onClick={() => handleClaimAction(selectedClaim, 'reject')}><XCircle className="w-3.5 h-3.5 mr-1" /> Reject</Button>
                  <Button size="sm" variant="outline" onClick={() => handleClaimAction(selectedClaim, 'escalate')}><AlertTriangle className="w-3.5 h-3.5 mr-1" /> Escalate</Button>
                  <Button size="sm" variant="outline" onClick={() => handleClaimAction(selectedClaim, 'request_docs')}><Upload className="w-3.5 h-3.5 mr-1" /> Request Docs</Button>
                </div>
              </div>

              {/* Tabbed Content */}
              <Tabs value={activeDetailTab} onValueChange={setActiveDetailTab}>
                <TabsList className="w-full grid grid-cols-3">
                  <TabsTrigger value="timeline" className="text-xs sm:text-sm">Timeline</TabsTrigger>
                  <TabsTrigger value="documents" className="text-xs sm:text-sm">Documents ({selectedClaim.documents.filter(d => d.uploaded).length}/{selectedClaim.documents.length})</TabsTrigger>
                  <TabsTrigger value="notes" className="text-xs sm:text-sm">Notes ({getNotesForClaim(selectedClaim.claimNumber, selectedClaim.notes).length})</TabsTrigger>
                </TabsList>

                <TabsContent value="timeline" className="mt-4">
                  <div className="space-y-0">
                    {selectedClaim.events.map((evt, i) => {
                      const Icon = evt.icon;
                      return (
                        <div key={evt.id} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                              evt.status === 'completed' ? 'bg-success/20 text-success' :
                              evt.status === 'current' ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' :
                              evt.status === 'overdue' ? 'bg-destructive/20 text-destructive' :
                              'bg-muted text-muted-foreground'
                            )}>
                              <Icon className="w-4 h-4" />
                            </div>
                            {i < selectedClaim.events.length - 1 && (
                              <div className={cn('w-0.5 flex-1 min-h-[24px]', evt.status === 'completed' ? 'bg-success/30' : 'bg-border')} />
                            )}
                          </div>
                          <div className="pb-6 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium text-sm text-foreground">{evt.title}</p>
                              {evt.status === 'current' && <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary animate-pulse">Current Step</Badge>}
                              {evt.status === 'overdue' && <Badge variant="outline" className="text-[10px] bg-destructive/10 text-destructive">Overdue</Badge>}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{evt.description}</p>
                            <div className="flex gap-3 mt-1 text-[11px] text-muted-foreground">
                              {evt.date && <span>{formatDate(evt.date)}</span>}
                              {evt.actor && <span>by {evt.actor}</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </TabsContent>

                <TabsContent value="documents" className="mt-4">
                  <div className="space-y-2">
                    {selectedClaim.documents.map(doc => (
                      <div key={doc.name} className={cn(
                        'flex items-center justify-between p-3 rounded-lg border transition-all',
                        doc.uploaded ? 'bg-success/5 border-success/20' : 'bg-destructive/5 border-destructive/20'
                      )}>
                        <div className="flex items-center gap-2">
                          {doc.uploaded ? <CheckCircle className="w-4 h-4 text-success" /> : <AlertTriangle className="w-4 h-4 text-destructive" />}
                          <span className="text-sm">{doc.name}</span>
                          {doc.required && <Badge variant="outline" className="text-[9px]">Required</Badge>}
                        </div>
                        {!doc.uploaded ? (
                          <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => handleClaimAction(selectedClaim, 'request_docs')}><Send className="w-3 h-3 mr-1" /> Remind</Button>
                        ) : (
                          <Button size="sm" variant="ghost" className="text-xs h-7"><Eye className="w-3 h-3 mr-1" /> View</Button>
                        )}
                      </div>
                    ))}
                    <div className="pt-3 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{selectedClaim.documents.filter(d => d.uploaded).length} of {selectedClaim.documents.length} uploaded</span>
                      <Progress value={(selectedClaim.documents.filter(d => d.uploaded).length / selectedClaim.documents.length) * 100} className="w-32 h-2" />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="notes" className="mt-4 space-y-4">
                  <div className="flex gap-2">
                    <Textarea placeholder="Add an internal note..." value={newNote} onChange={e => setNewNote(e.target.value)} className="min-h-[60px] text-sm flex-1" />
                    <Button size="sm" className="self-end" onClick={() => handleAddNote(selectedClaim.claimNumber)} disabled={!newNote.trim()}><Send className="w-4 h-4" /></Button>
                  </div>
                  <div className="space-y-3">
                    {getNotesForClaim(selectedClaim.claimNumber, selectedClaim.notes).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No notes yet. Add the first one above.</p>
                    )}
                    {getNotesForClaim(selectedClaim.claimNumber, selectedClaim.notes).map(note => (
                      <div key={note.id} className={cn('p-3 rounded-lg border',
                        note.type === 'system' ? 'bg-muted/50 border-border' : note.type === 'customer' ? 'bg-primary/5 border-primary/20' : 'bg-card border-border'
                      )}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-5 h-5"><AvatarFallback className="text-[8px]">{note.author.charAt(0)}</AvatarFallback></Avatar>
                            <span className="text-xs font-medium">{note.author}</span>
                            <Badge variant="outline" className="text-[9px]">{note.type}</Badge>
                          </div>
                          <span className="text-[10px] text-muted-foreground">{formatDate(note.date)}</span>
                        </div>
                        <p className="text-sm text-foreground">{note.content}</p>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
