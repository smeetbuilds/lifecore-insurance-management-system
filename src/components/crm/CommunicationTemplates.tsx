import React, { useState } from 'react';
import { Mail, MessageSquare, Phone, Send, Copy, Edit2, Plus, Search, Eye, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';

interface Template {
  id: string;
  name: string;
  channel: 'email' | 'sms' | 'whatsapp';
  category: string;
  subject?: string;
  body: string;
  variables: string[];
  lastUsed?: string;
  usageCount: number;
}

const initialTemplates: Template[] = [
  {
    id: '1', name: 'Welcome - New Policy', channel: 'email', category: 'Onboarding',
    subject: 'Welcome to InsureVisor — Your Policy {{policy_number}} is Active',
    body: 'Dear {{customer_name}},\n\nCongratulations! Your {{plan_name}} policy ({{policy_number}}) is now active.\n\nPolicy Details:\n• Sum Assured: ₹{{sum_assured}}\n• Premium: ₹{{premium}} / {{mode}}\n• Term: {{term}} years\n\nYour nominee: {{nominee_name}}\n\nFor queries, call us at 1800-XXX-XXXX or email support@insurevisor.com.\n\nWarm regards,\nInsureVisor Team',
    variables: ['customer_name', 'policy_number', 'plan_name', 'sum_assured', 'premium', 'mode', 'term', 'nominee_name'],
    lastUsed: '2024-12-15', usageCount: 342,
  },
  {
    id: '2', name: 'Premium Due Reminder', channel: 'sms', category: 'Reminders',
    body: 'Dear {{customer_name}}, your premium of ₹{{premium}} for policy {{policy_number}} is due on {{due_date}}. Pay now to keep your coverage active. Reply HELP for assistance. - InsureVisor',
    variables: ['customer_name', 'premium', 'policy_number', 'due_date'],
    lastUsed: '2024-12-20', usageCount: 1250,
  },
  {
    id: '3', name: 'Claim Status Update', channel: 'email', category: 'Claims',
    subject: 'Claim Update — {{claim_number}}',
    body: 'Dear {{customer_name}},\n\nYour claim {{claim_number}} has been updated.\n\nCurrent Status: {{status}}\nRemarks: {{remarks}}\n\nExpected resolution: {{expected_date}}\n\nIf you have questions, contact your claims officer at {{officer_phone}}.\n\nRegards,\nInsureVisor Claims Dept.',
    variables: ['customer_name', 'claim_number', 'status', 'remarks', 'expected_date', 'officer_phone'],
    lastUsed: '2024-12-18', usageCount: 567,
  },
  {
    id: '4', name: 'Policy Lapse Warning', channel: 'sms', category: 'Reminders',
    body: 'URGENT: {{customer_name}}, your policy {{policy_number}} will LAPSE on {{lapse_date}} if premium of ₹{{premium}} is not paid. Call 1800-XXX-XXXX immediately. - InsureVisor',
    variables: ['customer_name', 'policy_number', 'lapse_date', 'premium'],
    lastUsed: '2024-12-19', usageCount: 89,
  },
  {
    id: '5', name: 'Renewal Reminder', channel: 'whatsapp', category: 'Reminders',
    body: 'Hello {{customer_name}} 👋\n\nYour policy *{{policy_number}}* is up for renewal on *{{renewal_date}}*.\n\n📋 Plan: {{plan_name}}\n💰 Renewal Premium: ₹{{premium}}\n\nRenew now to enjoy uninterrupted coverage!\n\nReply YES to renew or CALL to speak with your advisor.',
    variables: ['customer_name', 'policy_number', 'renewal_date', 'plan_name', 'premium'],
    usageCount: 210,
  },
  {
    id: '6', name: 'Birthday Wishes', channel: 'whatsapp', category: 'Engagement',
    body: '🎂 Happy Birthday, {{customer_name}}! 🎉\n\nWishing you health, happiness, and prosperity on your special day.\n\nAs a valued InsureVisor customer, your well-being is our priority.\n\nWarm wishes,\n{{agent_name}}\nInsureVisor',
    variables: ['customer_name', 'agent_name'],
    usageCount: 456,
  },
  {
    id: '7', name: 'KYC Update Request', channel: 'email', category: 'Compliance',
    subject: 'Action Required: KYC Update for Policy {{policy_number}}',
    body: 'Dear {{customer_name}},\n\nAs per IRDA guidelines, we need updated KYC documents for your policy {{policy_number}}.\n\nDocuments required:\n1. Aadhaar Card / PAN Card\n2. Address Proof (recent utility bill)\n3. Recent Passport Photo\n\nPlease submit by {{deadline}} to avoid service disruption.\n\nUpload at: https://portal.insurevisor.com/kyc\n\nRegards,\nCompliance Team, InsureVisor',
    variables: ['customer_name', 'policy_number', 'deadline'],
    usageCount: 178,
  },
];

const channelIcons: Record<string, React.ElementType> = { email: Mail, sms: MessageSquare, whatsapp: Phone };
const channelColors: Record<string, string> = {
  email: 'bg-primary/10 text-primary',
  sms: 'bg-success/10 text-success',
  whatsapp: 'bg-emerald-100 text-emerald-700',
};

export const CommunicationTemplates: React.FC = () => {
  const [templates, setTemplates] = useState(initialTemplates);
  const [searchTerm, setSearchTerm] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [composeData, setComposeData] = useState<Record<string, string>>({});
  const [showCreate, setShowCreate] = useState(false);
  const [newTemplate, setNewTemplate] = useState<Partial<Template>>({ channel: 'email', category: 'Onboarding', body: '', variables: [] });

  const filtered = templates.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) || t.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchChannel = channelFilter === 'all' || t.channel === channelFilter;
    return matchSearch && matchChannel;
  });

  const categories = [...new Set(templates.map(t => t.category))];

  const handleCopy = (t: Template) => {
    navigator.clipboard.writeText(t.body);
    toast({ title: 'Copied', description: `${t.name} template copied to clipboard` });
  };

  const handleSendSimulation = () => {
    if (!selectedTemplate) return;
    const missingVars = selectedTemplate.variables.filter(v => !composeData[v]?.trim());
    if (missingVars.length > 0) {
      toast({ title: 'Missing Fields', description: `Please fill: ${missingVars.join(', ')}`, variant: 'destructive' });
      return;
    }
    toast({ title: 'Message Sent (Simulated)', description: `${selectedTemplate.channel.toUpperCase()} sent using "${selectedTemplate.name}" template` });
    setShowCompose(false);
    setComposeData({});
  };

  const getPreviewText = (template: Template) => {
    let text = template.body;
    template.variables.forEach(v => {
      text = text.split(`{{${v}}}`).join(composeData[v] || `[${v}]`);
    });
    return text;
  };

  const handleCreateTemplate = () => {
    if (!newTemplate.name?.trim() || !newTemplate.body?.trim()) {
      toast({ title: 'Error', description: 'Name and body are required', variant: 'destructive' });
      return;
    }
    const vars = [...newTemplate.body.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]);
    const created: Template = {
      id: Date.now().toString(), name: newTemplate.name, channel: newTemplate.channel as Template['channel'],
      category: newTemplate.category || 'Custom', subject: newTemplate.subject, body: newTemplate.body,
      variables: vars, usageCount: 0,
    };
    setTemplates(prev => [created, ...prev]);
    setShowCreate(false);
    setNewTemplate({ channel: 'email', category: 'Onboarding', body: '', variables: [] });
    toast({ title: 'Template Created', description: `"${created.name}" is ready to use` });
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Communication Templates</h1>
          <p className="page-header-description">Pre-built email, SMS, and WhatsApp templates for insurance communications</p>
        </div>
        <Button onClick={() => setShowCreate(true)}><Plus className="w-4 h-4 mr-1.5" /> Create Template</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total Templates', value: templates.length, icon: Mail },
          { label: 'Email', value: templates.filter(t => t.channel === 'email').length, icon: Mail },
          { label: 'SMS', value: templates.filter(t => t.channel === 'sms').length, icon: MessageSquare },
          { label: 'WhatsApp', value: templates.filter(t => t.channel === 'whatsapp').length, icon: Phone },
        ].map(s => (
          <Card key={s.label} className="card-enhanced">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><s.icon className="w-5 h-5 text-primary" /></div>
              <div><p className="text-xl font-bold text-foreground">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search templates..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        <Select value={channelFilter} onValueChange={setChannelFilter}>
          <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="All Channels" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Channels</SelectItem>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="sms">SMS</SelectItem>
            <SelectItem value="whatsapp">WhatsApp</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(t => {
          const Icon = channelIcons[t.channel];
          return (
            <Card key={t.id} className="card-enhanced hover-lift">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge className={channelColors[t.channel]}><Icon className="w-3 h-3 mr-1" />{t.channel.toUpperCase()}</Badge>
                  <Badge variant="outline" className="text-[10px]">{t.category}</Badge>
                </div>
                <CardTitle className="text-sm mt-2">{t.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground line-clamp-3 whitespace-pre-line">{t.body.slice(0, 120)}...</p>

                <div className="flex flex-wrap gap-1">
                  {t.variables.slice(0, 4).map(v => (
                    <Badge key={v} variant="secondary" className="text-[10px]">{`{{${v}}}`}</Badge>
                  ))}
                  {t.variables.length > 4 && <Badge variant="secondary" className="text-[10px]">+{t.variables.length - 4}</Badge>}
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Used {t.usageCount} times</span>
                  {t.lastUsed && <span>Last: {new Date(t.lastUsed).toLocaleDateString('en-IN')}</span>}
                </div>

                <Separator />

                <div className="flex gap-2">
                  <Button size="sm" className="flex-1 text-xs h-8" onClick={() => { setSelectedTemplate(t); setShowCompose(true); setComposeData({}); }}>
                    <Send className="w-3 h-3 mr-1" /> Use
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs h-8" onClick={() => handleCopy(t)}>
                    <Copy className="w-3 h-3" />
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs h-8" onClick={() => { setSelectedTemplate(t); setPreviewMode(true); }}>
                    <Eye className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Compose Dialog */}
      <Dialog open={showCompose} onOpenChange={setShowCompose}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Compose: {selectedTemplate?.name}</DialogTitle>
          </DialogHeader>
          {selectedTemplate && (
            <div className="space-y-4 mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedTemplate.variables.map(v => (
                  <div key={v} className="space-y-1">
                    <Label className="text-xs capitalize">{v.replace(/_/g, ' ')}</Label>
                    <Input placeholder={v} value={composeData[v] || ''} onChange={e => setComposeData(prev => ({ ...prev, [v]: e.target.value }))} />
                  </div>
                ))}
              </div>

              <Separator />

              <div>
                <Label className="text-xs text-muted-foreground">Preview</Label>
                <div className="mt-2 p-4 rounded-lg bg-muted/50 border text-sm whitespace-pre-line">{getPreviewText(selectedTemplate)}</div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCompose(false)}>Cancel</Button>
            <Button onClick={handleSendSimulation}><Send className="w-4 h-4 mr-1.5" /> Send (Simulated)</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewMode} onOpenChange={setPreviewMode}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{selectedTemplate?.name}</DialogTitle></DialogHeader>
          {selectedTemplate && (
            <div className="space-y-3 mt-2">
              {selectedTemplate.subject && (
                <div><Label className="text-xs text-muted-foreground">Subject</Label><p className="text-sm font-medium">{selectedTemplate.subject}</p></div>
              )}
              <div><Label className="text-xs text-muted-foreground">Body</Label><div className="mt-1 p-3 rounded-lg bg-muted/50 border text-sm whitespace-pre-line">{selectedTemplate.body}</div></div>
              <div><Label className="text-xs text-muted-foreground">Variables</Label>
                <div className="flex flex-wrap gap-1 mt-1">{selectedTemplate.variables.map(v => <Badge key={v} variant="outline" className="text-xs">{`{{${v}}}`}</Badge>)}</div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Template Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Create New Template</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Template Name *</Label>
                <Input value={newTemplate.name || ''} onChange={e => setNewTemplate(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Policy Welcome" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Channel</Label>
                <Select value={newTemplate.channel} onValueChange={v => setNewTemplate(p => ({ ...p, channel: v as Template['channel'] }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Category</Label>
                <Select value={newTemplate.category} onValueChange={v => setNewTemplate(p => ({ ...p, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    <SelectItem value="Custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {newTemplate.channel === 'email' && (
              <div className="space-y-1">
                <Label className="text-xs">Subject Line</Label>
                <Input value={newTemplate.subject || ''} onChange={e => setNewTemplate(p => ({ ...p, subject: e.target.value }))} placeholder="Use {{variable}} for dynamic values" />
              </div>
            )}
            <div className="space-y-1">
              <Label className="text-xs">Body *</Label>
              <Textarea rows={8} value={newTemplate.body || ''} onChange={e => setNewTemplate(p => ({ ...p, body: e.target.value }))} placeholder="Type your message. Use {{variable_name}} for dynamic placeholders." />
              <p className="text-[11px] text-muted-foreground">Use {'{{variable_name}}'} syntax for dynamic content</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreateTemplate}><CheckCircle className="w-4 h-4 mr-1.5" /> Create Template</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
