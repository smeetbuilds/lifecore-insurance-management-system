import React, { useState } from 'react';
import { Mail, MessageSquare, Send, Users, Filter, CheckCircle, Clock, AlertTriangle, ChevronRight, Search, Download, BarChart3, Cake, RefreshCw, FileText, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  dob: string;
  policyNumber: string;
  policyType: string;
  renewalDate: string;
  premiumAmount: number;
  status: 'active' | 'lapsed' | 'grace';
  region: string;
  agent: string;
}

interface Campaign {
  id: string;
  name: string;
  type: 'renewal' | 'birthday' | 'lapse' | 'festive' | 'custom';
  channel: 'sms' | 'email' | 'both';
  status: 'draft' | 'scheduled' | 'sending' | 'completed' | 'failed';
  recipientCount: number;
  sentCount: number;
  deliveredCount: number;
  openedCount: number;
  createdAt: string;
  scheduledAt?: string;
  completedAt?: string;
  template: string;
}

const mockCustomers: Customer[] = [
  { id: '1', name: 'Rajesh Kumar', phone: '+91 98765 43210', email: 'rajesh.kumar@email.com', dob: '1985-03-15', policyNumber: 'TL-2024-0001', policyType: 'Term Life', renewalDate: '2025-03-08', premiumAmount: 28475, status: 'active', region: 'Delhi NCR', agent: 'Amit Sharma' },
  { id: '2', name: 'Priya Sharma', phone: '+91 87654 32109', email: 'priya.sharma@email.com', dob: '1990-03-12', policyNumber: 'WL-2024-0015', policyType: 'Whole Life', renewalDate: '2025-03-10', premiumAmount: 42500, status: 'active', region: 'Mumbai', agent: 'Sneha Patel' },
  { id: '3', name: 'Vikram Singh', phone: '+91 76543 21098', email: 'vikram.singh@email.com', dob: '1978-06-22', policyNumber: 'UL-2024-0033', policyType: 'ULIP', renewalDate: '2025-01-05', premiumAmount: 55000, status: 'lapsed', region: 'Bangalore', agent: 'Amit Sharma' },
  { id: '4', name: 'Meera Reddy', phone: '+91 65432 10987', email: 'meera.reddy@email.com', dob: '1992-03-08', policyNumber: 'EN-2024-0042', policyType: 'Endowment', renewalDate: '2025-03-15', premiumAmount: 35000, status: 'active', region: 'Hyderabad', agent: 'Kavita Iyer' },
  { id: '5', name: 'Arjun Mehta', phone: '+91 54321 09876', email: 'arjun.mehta@email.com', dob: '1988-08-30', policyNumber: 'TL-2024-0056', policyType: 'Term Life', renewalDate: '2025-03-20', premiumAmount: 18900, status: 'active', region: 'Pune', agent: 'Sneha Patel' },
  { id: '6', name: 'Kavita Iyer', phone: '+91 43210 98765', email: 'kavita.iyer@email.com', dob: '1995-12-01', policyNumber: 'WL-2024-0071', policyType: 'Whole Life', renewalDate: '2025-04-01', premiumAmount: 31000, status: 'active', region: 'Chennai', agent: 'Deepak Verma' },
  { id: '7', name: 'Deepak Verma', phone: '+91 32109 87654', email: 'deepak.verma@email.com', dob: '1982-03-10', policyNumber: 'MB-2024-0088', policyType: 'Money Back', renewalDate: '2025-02-28', premiumAmount: 22000, status: 'grace', region: 'Delhi NCR', agent: 'Amit Sharma' },
  { id: '8', name: 'Anita Desai', phone: '+91 21098 76543', email: 'anita.desai@email.com', dob: '1991-07-19', policyNumber: 'TL-2024-0095', policyType: 'Term Life', renewalDate: '2025-03-25', premiumAmount: 15750, status: 'active', region: 'Ahmedabad', agent: 'Kavita Iyer' },
  { id: '9', name: 'Suresh Nair', phone: '+91 10987 65432', email: 'suresh.nair@email.com', dob: '1975-11-05', policyNumber: 'EN-2024-0102', policyType: 'Endowment', renewalDate: '2025-03-12', premiumAmount: 48000, status: 'active', region: 'Kochi', agent: 'Deepak Verma' },
  { id: '10', name: 'Pooja Gupta', phone: '+91 09876 54321', email: 'pooja.gupta@email.com', dob: '1993-03-09', policyNumber: 'UL-2024-0118', policyType: 'ULIP', renewalDate: '2025-05-01', premiumAmount: 60000, status: 'active', region: 'Jaipur', agent: 'Amit Sharma' },
];

const pastCampaigns: Campaign[] = [
  { id: 'C001', name: 'March Renewal Batch', type: 'renewal', channel: 'both', status: 'completed', recipientCount: 245, sentCount: 245, deliveredCount: 238, openedCount: 156, createdAt: '2025-02-28', completedAt: '2025-02-28', template: 'Premium Due Reminder' },
  { id: 'C002', name: 'February Birthday Wishes', type: 'birthday', channel: 'sms', status: 'completed', recipientCount: 89, sentCount: 89, deliveredCount: 87, openedCount: 0, createdAt: '2025-02-01', completedAt: '2025-02-28', template: 'Birthday Greeting' },
  { id: 'C003', name: 'Lapse Recovery Drive', type: 'lapse', channel: 'email', status: 'completed', recipientCount: 67, sentCount: 67, deliveredCount: 62, openedCount: 41, createdAt: '2025-02-15', completedAt: '2025-02-16', template: 'Policy Lapse Warning' },
  { id: 'C004', name: 'Holi Festival Greetings', type: 'festive', channel: 'both', status: 'scheduled', recipientCount: 1250, sentCount: 0, deliveredCount: 0, openedCount: 0, createdAt: '2025-03-05', scheduledAt: '2025-03-14', template: 'Festive Greeting' },
];

const campaignTemplates: Record<string, { sms: string; email: { subject: string; body: string } }> = {
  renewal: {
    sms: 'Dear {{name}}, your {{policy_type}} premium of ₹{{amount}} for policy {{policy_no}} is due on {{date}}. Pay now to keep coverage active. Call 1800-XXX-XXXX. - InsureVisor',
    email: {
      subject: 'Premium Renewal Reminder — Policy {{policy_no}}',
      body: 'Dear {{name}},\n\nThis is a friendly reminder that your {{policy_type}} policy ({{policy_no}}) premium of ₹{{amount}} is due on {{date}}.\n\nPayment Options:\n• UPI / Net Banking: pay.insurevisor.com/{{policy_no}}\n• Auto-debit: Already set up\n• Branch visit: Nearest InsureVisor branch\n\nTimely payment ensures uninterrupted coverage for you and your family.\n\nWarm regards,\n{{agent_name}}\nInsureVisor',
    },
  },
  birthday: {
    sms: 'Happy Birthday {{name}}! 🎂 Wishing you health, happiness & prosperity. Your InsureVisor family celebrates with you! - {{agent_name}}',
    email: {
      subject: '🎂 Happy Birthday, {{name}}! — From InsureVisor',
      body: 'Dear {{name}},\n\nWishing you a very Happy Birthday! 🎉\n\nMay this year bring you good health, happiness, and financial security.\n\nAs a special birthday offer, we\'d love to review your coverage and ensure your family is fully protected.\n\nSchedule a free review: Call {{agent_name}} at your convenience.\n\nWith warm wishes,\n{{agent_name}}\nInsureVisor Team',
    },
  },
  lapse: {
    sms: 'URGENT: {{name}}, your policy {{policy_no}} has lapsed. Reinstate within 30 days to avoid losing benefits. Call 1800-XXX-XXXX now. - InsureVisor',
    email: {
      subject: '⚠️ Action Required — Policy {{policy_no}} Has Lapsed',
      body: 'Dear {{name}},\n\nWe noticed that your {{policy_type}} policy ({{policy_no}}) has lapsed due to non-payment of premium.\n\nReinstatement Window: 30 days remaining\nOutstanding Amount: ₹{{amount}}\n\nTo reinstate your policy:\n1. Pay the outstanding premium\n2. Submit a declaration of good health\n3. Contact your agent {{agent_name}}\n\nDon\'t lose the protection you\'ve built. Act now.\n\nRegards,\nInsureVisor Policy Services',
    },
  },
  festive: {
    sms: 'Season\'s greetings from InsureVisor! 🎊 Wishing you and your family joy & prosperity. Special festive plans available — call {{agent_name}}!',
    email: {
      subject: '🎊 Festive Greetings from InsureVisor!',
      body: 'Dear {{name}},\n\nSeason\'s greetings from the InsureVisor family! 🎊\n\nMay this festive season bring you joy, health, and prosperity.\n\n🎁 Festive Special: Get a complimentary coverage review and explore our exclusive festive plans.\n\nContact {{agent_name}} to learn more.\n\nWith warm regards,\nInsureVisor Team',
    },
  },
};

const typeIcons: Record<string, React.ReactNode> = {
  renewal: <RefreshCw className="w-4 h-4" />,
  birthday: <Cake className="w-4 h-4" />,
  lapse: <AlertTriangle className="w-4 h-4" />,
  festive: <Cake className="w-4 h-4" />,
  custom: <FileText className="w-4 h-4" />,
};

const statusColors: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  scheduled: 'bg-primary/10 text-primary',
  sending: 'bg-warning/10 text-warning',
  completed: 'bg-green-500/10 text-green-600',
  failed: 'bg-destructive/10 text-destructive',
};

export const BulkCampaigns: React.FC = () => {
  const [activeTab, setActiveTab] = useState('create');
  const [campaignType, setCampaignType] = useState<string>('renewal');
  const [channel, setChannel] = useState<string>('both');
  const [campaignName, setCampaignName] = useState('');
  const [selectedCustomers, setSelectedCustomers] = useState<Set<string>>(new Set());
  const [filterRegion, setFilterRegion] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterAgent, setFilterAgent] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [showSending, setShowSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [customMessage, setCustomMessage] = useState('');
  const [customSubject, setCustomSubject] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');

  const today = new Date().toISOString().split('T')[0];

  // Smart filters
  const filteredCustomers = mockCustomers.filter(c => {
    if (filterRegion !== 'all' && c.region !== filterRegion) return false;
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    if (filterAgent !== 'all' && c.agent !== filterAgent) return false;
    if (searchQuery && !c.name.toLowerCase().includes(searchQuery.toLowerCase()) && !c.policyNumber.toLowerCase().includes(searchQuery.toLowerCase())) return false;

    // Auto-filter by campaign type
    if (campaignType === 'birthday') {
      const dob = new Date(c.dob);
      const now = new Date();
      return dob.getMonth() === now.getMonth();
    }
    if (campaignType === 'renewal') {
      const renewal = new Date(c.renewalDate);
      const now = new Date();
      const diff = (renewal.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diff <= 30 && diff >= -15;
    }
    if (campaignType === 'lapse') {
      return c.status === 'lapsed' || c.status === 'grace';
    }
    return true;
  });

  const toggleCustomer = (id: string) => {
    setSelectedCustomers(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedCustomers.size === filteredCustomers.length) {
      setSelectedCustomers(new Set());
    } else {
      setSelectedCustomers(new Set(filteredCustomers.map(c => c.id)));
    }
  };

  const getTemplate = () => {
    if (campaignType === 'custom') return { sms: customMessage, email: { subject: customSubject, body: customMessage } };
    return campaignTemplates[campaignType] || campaignTemplates.renewal;
  };

  const previewMessage = (customer: Customer) => {
    const tmpl = getTemplate();
    const text = channel === 'sms' ? tmpl.sms : tmpl.email.body;
    return text
      .replace(/\{\{name\}\}/g, customer.name)
      .replace(/\{\{policy_type\}\}/g, customer.policyType)
      .replace(/\{\{amount\}\}/g, customer.premiumAmount.toLocaleString('en-IN'))
      .replace(/\{\{policy_no\}\}/g, customer.policyNumber)
      .replace(/\{\{date\}\}/g, customer.renewalDate)
      .replace(/\{\{agent_name\}\}/g, customer.agent);
  };

  const handleSend = () => {
    if (selectedCustomers.size === 0) {
      toast({ title: 'No recipients', description: 'Please select at least one customer.', variant: 'destructive' });
      return;
    }
    setShowSending(true);
    setSendProgress(0);
    const total = selectedCustomers.size;
    let sent = 0;
    const interval = setInterval(() => {
      sent += Math.ceil(total / 10);
      if (sent >= total) {
        sent = total;
        clearInterval(interval);
        setTimeout(() => {
          setShowSending(false);
          setSendProgress(0);
          setSelectedCustomers(new Set());
          setActiveTab('history');
          toast({
            title: '✅ Campaign Sent Successfully',
            description: `${total} ${channel === 'both' ? 'emails & SMS' : channel === 'sms' ? 'SMS messages' : 'emails'} delivered.`,
          });
        }, 800);
      }
      setSendProgress(Math.min(100, Math.round((sent / total) * 100)));
    }, 300);
  };

  const regions = [...new Set(mockCustomers.map(c => c.region))];
  const agents = [...new Set(mockCustomers.map(c => c.agent))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Bulk Campaigns</h1>
          <p className="text-sm text-muted-foreground">Send renewal reminders, birthday wishes & more to multiple customers</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="gap-1"><Mail className="w-3 h-3" /> Email</Badge>
          <Badge variant="outline" className="gap-1"><MessageSquare className="w-3 h-3" /> SMS</Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Sent', value: '1,651', icon: Send, color: 'text-primary' },
          { label: 'Delivery Rate', value: '96.8%', icon: CheckCircle, color: 'text-green-600' },
          { label: 'Open Rate', value: '49.2%', icon: Mail, color: 'text-warning' },
          { label: 'Scheduled', value: '1', icon: Clock, color: 'text-muted-foreground' },
        ].map((s, i) => (
          <Card key={i}>
            <CardContent className="p-4 flex items-center gap-3">
              <s.icon className={cn('w-8 h-8', s.color)} />
              <div>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="create">Create Campaign</TabsTrigger>
          <TabsTrigger value="history">Campaign History</TabsTrigger>
        </TabsList>

        {/* === CREATE CAMPAIGN === */}
        <TabsContent value="create" className="space-y-4 mt-4">
          {/* Step 1: Campaign Setup */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Step 1 — Campaign Setup</CardTitle>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Campaign Name</Label>
                <Input placeholder="e.g. March Renewal Batch" value={campaignName} onChange={e => setCampaignName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Campaign Type</Label>
                <Select value={campaignType} onValueChange={v => { setCampaignType(v); setSelectedCustomers(new Set()); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="renewal">📋 Renewal Reminder</SelectItem>
                    <SelectItem value="birthday">🎂 Birthday Wishes</SelectItem>
                    <SelectItem value="lapse">⚠️ Lapse Recovery</SelectItem>
                    <SelectItem value="festive">🎊 Festive Greetings</SelectItem>
                    <SelectItem value="custom">✏️ Custom Message</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Channel</Label>
                <Select value={channel} onValueChange={setChannel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sms">📱 SMS Only</SelectItem>
                    <SelectItem value="email">📧 Email Only</SelectItem>
                    <SelectItem value="both">📱📧 Both</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Schedule (optional)</Label>
                <Input type="datetime-local" value={scheduleDate} onChange={e => setScheduleDate(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {/* Custom message for custom type */}
          {campaignType === 'custom' && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Custom Message</CardTitle>
                <CardDescription>Use {'{{name}}'}, {'{{policy_no}}'}, {'{{amount}}'}, {'{{agent_name}}'} as variables</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {channel !== 'sms' && (
                  <div className="space-y-1.5">
                    <Label className="text-xs">Email Subject</Label>
                    <Input placeholder="Enter email subject..." value={customSubject} onChange={e => setCustomSubject(e.target.value)} />
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label className="text-xs">Message Body</Label>
                  <Textarea rows={5} placeholder="Type your message..." value={customMessage} onChange={e => setCustomMessage(e.target.value)} />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Select Recipients */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Step 2 — Select Recipients</CardTitle>
                  <CardDescription>
                    {campaignType === 'birthday' && 'Showing customers with birthdays this month'}
                    {campaignType === 'renewal' && 'Showing customers with renewals due within 30 days'}
                    {campaignType === 'lapse' && 'Showing lapsed/grace period policies'}
                    {(campaignType === 'festive' || campaignType === 'custom') && 'Showing all customers — apply filters as needed'}
                  </CardDescription>
                </div>
                <Badge variant="secondary">{selectedCustomers.size} / {filteredCustomers.length} selected</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Filters */}
              <div className="flex flex-wrap gap-2 items-center">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-8 h-9" placeholder="Search name or policy..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <Select value={filterRegion} onValueChange={setFilterRegion}>
                  <SelectTrigger className="w-[140px] h-9"><SelectValue placeholder="Region" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Regions</SelectItem>
                    {regions.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-[130px] h-9"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="lapsed">Lapsed</SelectItem>
                    <SelectItem value="grace">Grace</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterAgent} onValueChange={setFilterAgent}>
                  <SelectTrigger className="w-[150px] h-9"><SelectValue placeholder="Agent" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Agents</SelectItem>
                    {agents.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="h-9" onClick={selectAll}>
                  {selectedCustomers.size === filteredCustomers.length ? 'Deselect All' : 'Select All'}
                </Button>
              </div>

              {/* Customer List */}
              <ScrollArea className="h-[320px] border rounded-lg">
                <div className="divide-y">
                  {filteredCustomers.length === 0 ? (
                    <div className="py-10 text-center text-muted-foreground text-sm">
                      <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      No customers match this campaign type & filters
                    </div>
                  ) : filteredCustomers.map(c => (
                    <div key={c.id} className={cn('flex items-center gap-3 px-4 py-2.5 hover:bg-muted/30 transition-colors cursor-pointer', selectedCustomers.has(c.id) && 'bg-primary/[0.04]')} onClick={() => toggleCustomer(c.id)}>
                      <Checkbox checked={selectedCustomers.has(c.id)} onCheckedChange={() => toggleCustomer(c.id)} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-foreground">{c.name}</span>
                          <Badge variant="outline" className="text-[10px] py-0 h-4">{c.policyType}</Badge>
                          <Badge variant="outline" className={cn('text-[10px] py-0 h-4', c.status === 'active' ? 'text-green-600' : c.status === 'lapsed' ? 'text-destructive' : 'text-warning')}>{c.status}</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground flex gap-3 mt-0.5">
                          <span>{c.policyNumber}</span>
                          <span>₹{c.premiumAmount.toLocaleString('en-IN')}</span>
                          <span>{c.region}</span>
                          {campaignType === 'birthday' && <span>🎂 {new Date(c.dob).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>}
                          {campaignType === 'renewal' && <span>📅 Due: {new Date(c.renewalDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground hidden sm:block">{c.agent}</div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Step 3: Preview & Send */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Step 3 — Preview & Send</CardTitle>
            </CardHeader>
            <CardContent>
              {selectedCustomers.size > 0 ? (
                <div className="space-y-4">
                  {/* Preview of first selected customer */}
                  <div className="border rounded-lg p-4 bg-muted/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary" className="text-xs">Preview — {[...selectedCustomers][0] && mockCustomers.find(c => c.id === [...selectedCustomers][0])?.name}</Badge>
                      <Badge variant="outline" className="text-xs">{channel === 'both' ? 'Email + SMS' : channel.toUpperCase()}</Badge>
                    </div>
                    {channel !== 'sms' && campaignType !== 'custom' && (
                      <p className="text-sm font-medium text-foreground mb-1">
                        Subject: {getTemplate().email.subject.replace(/\{\{.*?\}\}/g, (m) => {
                          const c = mockCustomers.find(c => c.id === [...selectedCustomers][0]);
                          if (!c) return m;
                          return m === '{{name}}' ? c.name : m === '{{policy_no}}' ? c.policyNumber : m;
                        })}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground whitespace-pre-line">
                      {(() => {
                        const first = mockCustomers.find(c => c.id === [...selectedCustomers][0]);
                        return first ? previewMessage(first) : '';
                      })()}
                    </p>
                  </div>

                  <Separator />

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="text-sm text-muted-foreground">
                      <strong className="text-foreground">{selectedCustomers.size}</strong> recipients via <strong className="text-foreground">{channel === 'both' ? 'Email + SMS' : channel.toUpperCase()}</strong>
                      {scheduleDate && <span> · Scheduled: {new Date(scheduleDate).toLocaleString('en-IN')}</span>}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setShowPreview(true)}>
                        <Mail className="w-4 h-4 mr-1" /> Full Preview
                      </Button>
                      <Button onClick={handleSend} className="bg-primary hover:bg-primary/90">
                        <Send className="w-4 h-4 mr-1" /> {scheduleDate ? 'Schedule Campaign' : 'Send Now'}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">Select customers above to preview and send</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* === CAMPAIGN HISTORY === */}
        <TabsContent value="history" className="mt-4 space-y-4">
          {pastCampaigns.map(c => (
            <Card key={c.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className={cn('p-2.5 rounded-lg', c.type === 'renewal' ? 'bg-primary/10' : c.type === 'birthday' ? 'bg-pink-500/10' : c.type === 'lapse' ? 'bg-destructive/10' : 'bg-warning/10')}>
                  {typeIcons[c.type]}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-foreground">{c.name}</span>
                    <Badge className={cn('text-[10px]', statusColors[c.status])}>{c.status}</Badge>
                    <Badge variant="outline" className="text-[10px]">{c.channel === 'both' ? 'Email + SMS' : c.channel.toUpperCase()}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {c.recipientCount} recipients · Template: {c.template} · {c.scheduledAt ? `Scheduled: ${c.scheduledAt}` : `Sent: ${c.completedAt}`}
                  </p>
                </div>
                {c.status === 'completed' && (
                  <div className="flex gap-4 text-center">
                    <div><p className="text-lg font-bold text-foreground">{Math.round((c.deliveredCount / c.sentCount) * 100)}%</p><p className="text-[10px] text-muted-foreground">Delivered</p></div>
                    {c.channel !== 'sms' && <div><p className="text-lg font-bold text-foreground">{Math.round((c.openedCount / c.deliveredCount) * 100)}%</p><p className="text-[10px] text-muted-foreground">Opened</p></div>}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      {/* Sending Progress Dialog */}
      <Dialog open={showSending} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md" onPointerDownOutside={e => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-primary animate-pulse" /> Sending Campaign...
            </DialogTitle>
            <DialogDescription>Please wait while messages are being sent</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Progress value={sendProgress} className="h-3" />
            <p className="text-center text-sm text-muted-foreground">{sendProgress}% complete — {Math.round(selectedCustomers.size * sendProgress / 100)} of {selectedCustomers.size} sent</p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Full Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="sm:max-w-lg max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Message Preview</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-3 pr-4">
              {[...selectedCustomers].slice(0, 5).map(id => {
                const c = mockCustomers.find(c => c.id === id);
                if (!c) return null;
                return (
                  <div key={id} className="border rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-medium text-sm text-foreground">{c.name}</span>
                      <span className="text-xs text-muted-foreground">{channel !== 'email' ? c.phone : c.email}</span>
                    </div>
                    <p className="text-xs text-muted-foreground whitespace-pre-line">{previewMessage(c)}</p>
                  </div>
                );
              })}
              {selectedCustomers.size > 5 && (
                <p className="text-xs text-muted-foreground text-center py-2">+ {selectedCustomers.size - 5} more recipients</p>
              )}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreview(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
