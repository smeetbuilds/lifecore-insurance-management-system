import React, { useState } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Clock, CheckCircle, AlertTriangle, FileText, Search, Phone, Upload, IndianRupee, Shield, Filter, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';

interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'pending' | 'overdue';
  icon: React.ElementType;
  actor?: string;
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
  documents: { name: string; uploaded: boolean; required: boolean }[];
  events: TimelineEvent[];
}

const sampleClaims: ClaimTimeline[] = [
  {
    claimNumber: 'CLM-2024-0041', claimant: 'Rajesh Kumar', policyNumber: 'TL-2024-0001',
    claimType: 'Death Claim', claimAmount: 5000000, status: 'investigation',
    filedDate: '2024-12-01', slaDeadline: '2025-01-15', progress: 55,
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
  },
  {
    claimNumber: 'CLM-2024-0055', claimant: 'Sneha Patel', policyNumber: 'EN-2024-0078',
    claimType: 'Maturity Claim', claimAmount: 1500000, status: 'approved',
    filedDate: '2024-11-15', slaDeadline: '2024-12-30', progress: 85,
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
  },
  {
    claimNumber: 'CLM-2024-0063', claimant: 'Meera Singh', policyNumber: 'WL-2024-0045',
    claimType: 'Critical Illness', claimAmount: 1000000, status: 'under_review',
    filedDate: '2024-12-20', slaDeadline: '2025-02-03', progress: 25,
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
  },
];

// formatCurrency moved to component body via useCurrency hook
const formatDate = (d: string) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const statusConfig: Record<string, { label: string; color: string }> = {
  filed: { label: 'Filed', color: 'bg-muted text-muted-foreground' },
  under_review: { label: 'Under Review', color: 'bg-accent text-accent-foreground' },
  investigation: { label: 'Investigation', color: 'bg-primary/10 text-primary' },
  approved: { label: 'Approved', color: 'bg-success/10 text-success' },
  settled: { label: 'Settled', color: 'bg-success/10 text-success' },
  rejected: { label: 'Rejected', color: 'bg-destructive/10 text-destructive' },
};

export const ClaimsTimeline: React.FC = () => {
  const { formatCurrency } = useCurrency();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedClaim, setSelectedClaim] = useState<ClaimTimeline | null>(null);

  const filtered = sampleClaims.filter(c => {
    const matchSearch = c.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.claimant.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const getDaysRemaining = (deadline: string) => {
    const diff = Math.ceil((new Date(deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Claims Timeline Tracker</h1>
          <p className="page-header-description">Track claim progress, SLA deadlines, and document checklists</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Active Claims', value: sampleClaims.length, color: 'text-primary' },
          { label: 'Under Investigation', value: sampleClaims.filter(c => c.status === 'investigation').length, color: 'text-warning' },
          { label: 'Pending Documents', value: sampleClaims.reduce((s, c) => s + c.documents.filter(d => d.required && !d.uploaded).length, 0), color: 'text-destructive' },
          { label: 'Avg Progress', value: `${Math.round(sampleClaims.reduce((s, c) => s + c.progress, 0) / sampleClaims.length)}%`, color: 'text-success' },
        ].map(stat => (
          <Card key={stat.label} className="card-enhanced">
            <CardContent className="p-4 text-center">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search claims..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="filed">Filed</SelectItem>
            <SelectItem value="under_review">Under Review</SelectItem>
            <SelectItem value="investigation">Investigation</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="settled">Settled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Claims List */}
      <div className="space-y-4">
        {filtered.map(claim => {
          const daysLeft = getDaysRemaining(claim.slaDeadline);
          const docsUploaded = claim.documents.filter(d => d.uploaded).length;
          const docsRequired = claim.documents.filter(d => d.required).length;

          return (
            <Card key={claim.claimNumber} className="card-enhanced hover-lift cursor-pointer" onClick={() => setSelectedClaim(claim)}>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Left: Claim Info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-foreground">{claim.claimNumber}</h3>
                      <Badge className={statusConfig[claim.status]?.color}>{statusConfig[claim.status]?.label}</Badge>
                      <Badge variant="outline" className="text-[10px]">{claim.claimType}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{claim.claimant} • Policy: {claim.policyNumber}</p>
                    <p className="text-lg font-bold text-primary">{formatCurrency(claim.claimAmount)}</p>
                  </div>

                  {/* Middle: Progress */}
                  <div className="lg:w-48 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{claim.progress}%</span>
                    </div>
                    <Progress value={claim.progress} className="h-2" />
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Docs: {docsUploaded}/{docsRequired}</span>
                      <span className={daysLeft <= 5 ? 'text-destructive font-medium' : 'text-muted-foreground'}>
                        {daysLeft > 0 ? `${daysLeft}d left` : 'Overdue!'}
                      </span>
                    </div>
                  </div>

                  {/* Right: Mini Timeline */}
                  <div className="hidden xl:flex items-center gap-1">
                    {claim.events.slice(0, 6).map((evt, i) => (
                      <div key={evt.id} className="flex items-center">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${
                          evt.status === 'completed' ? 'bg-success/20 text-success' :
                          evt.status === 'current' ? 'bg-primary/20 text-primary ring-2 ring-primary/30' :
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

                  <Button size="sm" variant="outline" onClick={e => { e.stopPropagation(); setSelectedClaim(claim); }}>
                    <Eye className="w-4 h-4 mr-1" /> View
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedClaim} onOpenChange={open => { if (!open) setSelectedClaim(null); }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedClaim?.claimNumber}
              {selectedClaim && <Badge className={statusConfig[selectedClaim.status]?.color}>{statusConfig[selectedClaim.status]?.label}</Badge>}
            </DialogTitle>
          </DialogHeader>

          {selectedClaim && (
            <div className="space-y-6 mt-4">
              {/* Claim Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div><span className="text-muted-foreground text-xs">Claimant</span><p className="font-medium">{selectedClaim.claimant}</p></div>
                <div><span className="text-muted-foreground text-xs">Amount</span><p className="font-bold text-primary">{formatCurrency(selectedClaim.claimAmount)}</p></div>
                <div><span className="text-muted-foreground text-xs">Filed</span><p className="font-medium">{formatDate(selectedClaim.filedDate)}</p></div>
                <div>
                  <span className="text-muted-foreground text-xs">SLA Deadline</span>
                  <p className={`font-medium ${getDaysRemaining(selectedClaim.slaDeadline) <= 5 ? 'text-destructive' : ''}`}>
                    {formatDate(selectedClaim.slaDeadline)}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Timeline */}
              <div>
                <h3 className="font-semibold text-sm mb-4 text-foreground">Claim Timeline</h3>
                <div className="space-y-0">
                  {selectedClaim.events.map((evt, i) => {
                    const Icon = evt.icon;
                    return (
                      <div key={evt.id} className="flex gap-4">
                        {/* Vertical line + dot */}
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            evt.status === 'completed' ? 'bg-success/20 text-success' :
                            evt.status === 'current' ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' :
                            evt.status === 'overdue' ? 'bg-destructive/20 text-destructive' :
                            'bg-muted text-muted-foreground'
                          }`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          {i < selectedClaim.events.length - 1 && (
                            <div className={`w-0.5 flex-1 min-h-[24px] ${
                              evt.status === 'completed' ? 'bg-success/30' : 'bg-border'
                            }`} />
                          )}
                        </div>

                        {/* Content */}
                        <div className="pb-6 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium text-sm text-foreground">{evt.title}</p>
                            {evt.status === 'current' && <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary">Current</Badge>}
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
              </div>

              <Separator />

              {/* Document Checklist */}
              <div>
                <h3 className="font-semibold text-sm mb-3 text-foreground">Document Checklist</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedClaim.documents.map(doc => (
                    <div key={doc.name} className={`flex items-center gap-2 p-2.5 rounded-lg border text-sm ${
                      doc.uploaded ? 'bg-success/5 border-success/20' : 'bg-destructive/5 border-destructive/20'
                    }`}>
                      {doc.uploaded
                        ? <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
                        : <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0" />
                      }
                      <span className="flex-1">{doc.name}</span>
                      {doc.required && !doc.uploaded && (
                        <Button size="sm" variant="outline" className="h-6 text-[10px]" onClick={() => toast({ title: 'Reminder Sent', description: `Document reminder sent for ${doc.name}` })}>
                          Remind
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
