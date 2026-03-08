import React, { useState } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { User, FileText, CreditCard, Shield, MessageSquare, Phone, Mail, Calendar, Clock, CheckCircle, AlertTriangle, TrendingUp, Download, DollarSign, Activity, ArrowRight, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  location: string;
  segment: string;
  joinDate: string;
  kycStatus: 'verified' | 'pending' | 'expired';
  lifetimeValue: number;
}

interface CustomerPolicy {
  policyNumber: string;
  product: string;
  status: 'active' | 'lapsed' | 'matured';
  premium: number;
  coverage: number;
  nextDue: string;
}

interface CustomerClaim {
  claimNumber: string;
  type: string;
  amount: number;
  status: 'submitted' | 'approved' | 'settled' | 'rejected';
  date: string;
}

interface PaymentRecord {
  id: string;
  policyNumber: string;
  amount: number;
  date: string;
  mode: string;
  status: 'success' | 'failed' | 'pending';
  receiptNo: string;
}

interface Interaction {
  id: string;
  type: 'call' | 'email' | 'sms' | 'meeting' | 'note';
  subject: string;
  date: string;
  agent: string;
  summary: string;
}

const sampleCustomers: CustomerProfile[] = [
  { id: '1', name: 'Rajesh Kumar', email: 'rajesh.kumar@email.com', phone: '+91 98765 43210', dob: '1985-03-15', location: 'Mumbai, Maharashtra', segment: 'Premium', joinDate: '2019-06-12', kycStatus: 'verified', lifetimeValue: 1250000 },
  { id: '2', name: 'Priya Sharma', email: 'priya.sharma@email.com', phone: '+91 87654 32109', dob: '1990-11-22', location: 'Delhi NCR', segment: 'Standard', joinDate: '2021-02-08', kycStatus: 'verified', lifetimeValue: 540000 },
  { id: '3', name: 'Amit Patel', email: 'amit.patel@email.com', phone: '+91 76543 21098', dob: '1978-07-04', location: 'Ahmedabad, Gujarat', segment: 'Premium', joinDate: '2017-09-20', kycStatus: 'expired', lifetimeValue: 2100000 },
];

const samplePolicies: CustomerPolicy[] = [
  { policyNumber: 'TL-2024-0001', product: 'Term Life', status: 'active', premium: 28475, coverage: 5000000, nextDue: '2024-08-15' },
  { policyNumber: 'WL-2023-0089', product: 'Whole Life', status: 'active', premium: 42500, coverage: 2500000, nextDue: '2024-09-01' },
  { policyNumber: 'EN-2020-0034', product: 'Endowment', status: 'matured', premium: 35000, coverage: 1500000, nextDue: '-' },
];

const sampleClaims: CustomerClaim[] = [
  { claimNumber: 'CLM-2024-045', type: 'Health', amount: 125000, status: 'settled', date: '2024-03-10' },
  { claimNumber: 'CLM-2024-089', type: 'Accident', amount: 350000, status: 'submitted', date: '2024-07-02' },
];

const samplePayments: PaymentRecord[] = [
  { id: '1', policyNumber: 'TL-2024-0001', amount: 28475, date: '2024-07-15', mode: 'UPI', status: 'success', receiptNo: 'RCP-2024-1234' },
  { id: '2', policyNumber: 'WL-2023-0089', amount: 42500, date: '2024-07-01', mode: 'Net Banking', status: 'success', receiptNo: 'RCP-2024-1189' },
  { id: '3', policyNumber: 'TL-2024-0001', amount: 28475, date: '2024-06-15', mode: 'Auto Debit', status: 'success', receiptNo: 'RCP-2024-1055' },
  { id: '4', policyNumber: 'WL-2023-0089', amount: 42500, date: '2024-06-01', mode: 'UPI', status: 'failed', receiptNo: '-' },
];

const sampleInteractions: Interaction[] = [
  { id: '1', type: 'call', subject: 'Premium reminder follow-up', date: '2024-07-12', agent: 'Sarah Johnson', summary: 'Customer confirmed payment will be made by 15th.' },
  { id: '2', type: 'email', subject: 'Policy renewal notice sent', date: '2024-07-08', agent: 'System', summary: 'Auto-generated renewal notice for TL-2024-0001.' },
  { id: '3', type: 'meeting', subject: 'Annual review meeting', date: '2024-06-20', agent: 'Mike Chen', summary: 'Discussed portfolio review and new ULIP product.' },
  { id: '4', type: 'sms', subject: 'Payment confirmation', date: '2024-06-15', agent: 'System', summary: 'Payment of ₹28,475 received. Receipt: RCP-2024-1055.' },
];

const interactionIcons: Record<string, React.ReactNode> = {
  call: <Phone className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  sms: <MessageSquare className="w-4 h-4" />,
  meeting: <Calendar className="w-4 h-4" />,
  note: <FileText className="w-4 h-4" />,
};

const interactionColors: Record<string, string> = {
  call: 'bg-primary/10 text-primary',
  email: 'bg-secondary/10 text-secondary',
  sms: 'bg-success/10 text-success',
  meeting: 'bg-warning/10 text-warning',
  note: 'bg-muted text-muted-foreground',
};

export const Customer360: React.FC = () => {
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile>(sampleCustomers[0]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCustomers = sampleCustomers.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  const kycBadge = (status: string) => {
    const map: Record<string, string> = {
      verified: 'bg-success/10 text-success border-success/20',
      pending: 'bg-warning/10 text-warning border-warning/20',
      expired: 'bg-destructive/10 text-destructive border-destructive/20',
    };
    return map[status] || '';
  };

  const policyStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      active: 'bg-success/10 text-success border-success/20',
      lapsed: 'bg-destructive/10 text-destructive border-destructive/20',
      matured: 'bg-primary/10 text-primary border-primary/20',
    };
    return map[status] || '';
  };

  const claimStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      submitted: 'bg-warning/10 text-warning border-warning/20',
      approved: 'bg-primary/10 text-primary border-primary/20',
      settled: 'bg-success/10 text-success border-success/20',
      rejected: 'bg-destructive/10 text-destructive border-destructive/20',
    };
    return map[status] || '';
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Customer 360° View</h1>
          <p className="page-header-description">Complete customer profile with policies, claims, payments & interactions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 sm:gap-6">
        {/* Customer List */}
        <Card className="card-enhanced xl:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Customers</CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-8 h-8 text-xs" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1 max-h-[400px] overflow-y-auto">
            {filteredCustomers.map(c => (
              <div
                key={c.id}
                onClick={() => setSelectedCustomer(c)}
                className={cn('p-2.5 rounded-lg cursor-pointer transition-all flex items-center gap-2.5', selectedCustomer.id === c.id ? 'bg-primary/10 border border-primary/20' : 'hover:bg-muted/50')}
              >
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">{c.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{c.name}</p>
                  <p className="text-[10px] text-muted-foreground">{c.segment} • {c.location.split(',')[0]}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Customer Detail */}
        <div className="xl:col-span-3 space-y-4">
          {/* Profile Header */}
          <Card className="card-enhanced">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <Avatar className="w-16 h-16 border-2 border-primary/20">
                  <AvatarFallback className="text-lg bg-primary/10 text-primary font-bold">
                    {selectedCustomer.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <h2 className="text-xl font-bold">{selectedCustomer.name}</h2>
                    <div className="flex gap-2">
                      <Badge variant="outline" className="text-xs">{selectedCustomer.segment}</Badge>
                      <Badge variant="outline" className={cn('text-xs', kycBadge(selectedCustomer.kycStatus))}>
                        KYC: {selectedCustomer.kycStatus}
                      </Badge>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-xs text-muted-foreground">
                    <div><Mail className="w-3 h-3 inline mr-1" />{selectedCustomer.email}</div>
                    <div><Phone className="w-3 h-3 inline mr-1" />{selectedCustomer.phone}</div>
                    <div><Calendar className="w-3 h-3 inline mr-1" />DOB: {selectedCustomer.dob}</div>
                    <div><User className="w-3 h-3 inline mr-1" />Since: {selectedCustomer.joinDate}</div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Lifetime Value</p>
                  <p className="text-xl font-bold text-success">{formatCurrency(selectedCustomer.lifetimeValue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card><CardContent className="p-3 text-center"><p className="text-2xl font-bold text-primary">{samplePolicies.length}</p><p className="text-xs text-muted-foreground">Policies</p></CardContent></Card>
            <Card><CardContent className="p-3 text-center"><p className="text-2xl font-bold text-warning">{sampleClaims.length}</p><p className="text-xs text-muted-foreground">Claims</p></CardContent></Card>
            <Card><CardContent className="p-3 text-center"><p className="text-2xl font-bold text-success">{samplePayments.filter(p => p.status === 'success').length}</p><p className="text-xs text-muted-foreground">Payments</p></CardContent></Card>
            <Card><CardContent className="p-3 text-center"><p className="text-2xl font-bold text-secondary">{sampleInteractions.length}</p><p className="text-xs text-muted-foreground">Interactions</p></CardContent></Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="policies">
            <TabsList className="w-full grid grid-cols-4">
              <TabsTrigger value="policies" className="text-xs sm:text-sm">Policies</TabsTrigger>
              <TabsTrigger value="claims" className="text-xs sm:text-sm">Claims</TabsTrigger>
              <TabsTrigger value="payments" className="text-xs sm:text-sm">Payments</TabsTrigger>
              <TabsTrigger value="interactions" className="text-xs sm:text-sm">Timeline</TabsTrigger>
            </TabsList>

            <TabsContent value="policies">
              <Card className="card-enhanced">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Policy #</TableHead>
                          <TableHead className="text-xs">Product</TableHead>
                          <TableHead className="text-xs">Premium</TableHead>
                          <TableHead className="text-xs">Coverage</TableHead>
                          <TableHead className="text-xs">Next Due</TableHead>
                          <TableHead className="text-xs">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {samplePolicies.map(p => (
                          <TableRow key={p.policyNumber} className="cursor-pointer hover:bg-muted/30">
                            <TableCell className="text-xs font-medium">{p.policyNumber}</TableCell>
                            <TableCell className="text-xs">{p.product}</TableCell>
                            <TableCell className="text-xs">{formatCurrency(p.premium)}</TableCell>
                            <TableCell className="text-xs">{formatCurrency(p.coverage)}</TableCell>
                            <TableCell className="text-xs">{p.nextDue}</TableCell>
                            <TableCell><Badge variant="outline" className={cn('text-[10px]', policyStatusBadge(p.status))}>{p.status}</Badge></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="claims">
              <Card className="card-enhanced">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Claim #</TableHead>
                          <TableHead className="text-xs">Type</TableHead>
                          <TableHead className="text-xs">Amount</TableHead>
                          <TableHead className="text-xs">Date</TableHead>
                          <TableHead className="text-xs">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sampleClaims.map(c => (
                          <TableRow key={c.claimNumber}>
                            <TableCell className="text-xs font-medium">{c.claimNumber}</TableCell>
                            <TableCell className="text-xs">{c.type}</TableCell>
                            <TableCell className="text-xs">{formatCurrency(c.amount)}</TableCell>
                            <TableCell className="text-xs">{c.date}</TableCell>
                            <TableCell><Badge variant="outline" className={cn('text-[10px]', claimStatusBadge(c.status))}>{c.status}</Badge></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments">
              <Card className="card-enhanced">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Receipt #</TableHead>
                          <TableHead className="text-xs">Policy</TableHead>
                          <TableHead className="text-xs">Amount</TableHead>
                          <TableHead className="text-xs">Date</TableHead>
                          <TableHead className="text-xs">Mode</TableHead>
                          <TableHead className="text-xs">Status</TableHead>
                          <TableHead className="text-xs"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {samplePayments.map(p => (
                          <TableRow key={p.id}>
                            <TableCell className="text-xs font-medium">{p.receiptNo}</TableCell>
                            <TableCell className="text-xs">{p.policyNumber}</TableCell>
                            <TableCell className="text-xs">{formatCurrency(p.amount)}</TableCell>
                            <TableCell className="text-xs">{p.date}</TableCell>
                            <TableCell className="text-xs">{p.mode}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={cn('text-[10px]', p.status === 'success' ? 'bg-success/10 text-success' : p.status === 'failed' ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning')}>
                                {p.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {p.status === 'success' && (
                                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => toast({ title: 'Receipt Downloaded', description: `Receipt ${p.receiptNo} downloaded.` })}>
                                  <Download className="w-3 h-3" />
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="interactions">
              <Card className="card-enhanced">
                <CardContent className="p-4 space-y-3">
                  {sampleInteractions.map((item, index) => (
                    <div key={item.id} className="flex gap-3 animate-fade-in" style={{ animationDelay: `${index * 60}ms` }}>
                      <div className="flex flex-col items-center">
                        <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', interactionColors[item.type])}>
                          {interactionIcons[item.type]}
                        </div>
                        {index < sampleInteractions.length - 1 && <div className="w-px h-full bg-border mt-1" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">{item.subject}</p>
                          <span className="text-[10px] text-muted-foreground">{item.date}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.summary}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">By: {item.agent}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};
