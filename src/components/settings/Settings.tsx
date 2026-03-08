import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, User, Bell, Shield, Palette, Globe, Database,
  Key, Mail, Smartphone, Building, Users, ChevronLeft, ChevronRight,
  Activity, HardDrive, Download, Trash2, Clock, CheckCircle, AlertTriangle,
  Zap, FileText, BarChart3, RefreshCw, Lock, Eye, ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { ProfileSettings } from './ProfileSettings';
import { SecuritySettings } from './SecuritySettings';
import { NotificationSettings } from './NotificationSettings';
import { AppearanceSettings } from './AppearanceSettings';
import { OrganizationSettings } from './OrganizationSettings';

const settingsCategories = [
  { id: 'profile', icon: User, title: 'Profile', description: 'Personal information & avatar', color: 'text-primary', bg: 'bg-primary/10' },
  { id: 'security', icon: Shield, title: 'Security', description: 'Password, 2FA & sessions', color: 'text-success', bg: 'bg-success/10' },
  { id: 'notifications', icon: Bell, title: 'Notifications', description: 'Email, push & SMS alerts', color: 'text-warning', bg: 'bg-warning/10' },
  { id: 'appearance', icon: Palette, title: 'Appearance', description: 'Theme, colors & display', color: 'text-secondary', bg: 'bg-secondary/10' },
  { id: 'organization', icon: Building, title: 'Organization', description: 'Company & team settings', color: 'text-primary', bg: 'bg-primary/10' },
];

const integrations = [
  { id: 'email', name: 'Email Service', description: 'SMTP gateway for transactional emails', icon: Mail, status: 'connected', color: 'text-primary' },
  { id: 'sms', name: 'SMS Gateway', description: 'Twilio SMS for notifications & OTP', icon: Smartphone, status: 'connected', color: 'text-success' },
  { id: 'payment', name: 'Payment Gateway', description: 'Stripe for premium collections', icon: Zap, status: 'connected', color: 'text-warning' },
  { id: 'storage', name: 'Cloud Storage', description: 'AWS S3 for document storage', icon: HardDrive, status: 'connected', color: 'text-primary' },
  { id: 'analytics', name: 'Analytics Platform', description: 'Google Analytics for usage tracking', icon: BarChart3, status: 'disconnected', color: 'text-muted-foreground' },
  { id: 'crm', name: 'External CRM', description: 'Salesforce sync for customer data', icon: Users, status: 'disconnected', color: 'text-muted-foreground' },
  { id: 'reporting', name: 'Regulatory Filing', description: 'NAIC electronic filing gateway', icon: FileText, status: 'connected', color: 'text-success' },
  { id: 'backup', name: 'Backup Service', description: 'Automated daily backups', icon: RefreshCw, status: 'connected', color: 'text-primary' },
];

const recentActivity = [
  { action: 'Password changed', user: 'You', time: '2 hours ago', icon: Lock, type: 'security' },
  { action: 'Team member invited', user: 'You', time: '5 hours ago', icon: Users, type: 'team' },
  { action: 'Color scheme updated', user: 'You', time: '1 day ago', icon: Palette, type: 'appearance' },
  { action: 'Notification preferences saved', user: 'You', time: '2 days ago', icon: Bell, type: 'notification' },
  { action: 'API key generated', user: 'John Doe', time: '3 days ago', icon: Key, type: 'security' },
  { action: 'Company logo updated', user: 'Jane Smith', time: '5 days ago', icon: Building, type: 'org' },
  { action: 'New user onboarded', user: 'Admin', time: '1 week ago', icon: User, type: 'team' },
  { action: '2FA enabled', user: 'Mike Johnson', time: '1 week ago', icon: Shield, type: 'security' },
];

const apiKeys = [
  { name: 'Production API Key', key: 'iv_prod_****...8f3a', created: 'Jan 15, 2024', lastUsed: '2 min ago', status: 'active' },
  { name: 'Staging API Key', key: 'iv_stag_****...2b1c', created: 'Mar 20, 2024', lastUsed: '3 days ago', status: 'active' },
  { name: 'Webhook Secret', key: 'iv_whk_****...9d4e', created: 'Feb 8, 2024', lastUsed: 'Never', status: 'inactive' },
];

export const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const renderSection = () => {
    switch (activeSection) {
      case 'profile': return <ProfileSettings onClose={() => setActiveSection(null)} />;
      case 'security': return <SecuritySettings onClose={() => setActiveSection(null)} />;
      case 'notifications': return <NotificationSettings onClose={() => setActiveSection(null)} />;
      case 'appearance': return <AppearanceSettings onClose={() => setActiveSection(null)} />;
      case 'organization': return <OrganizationSettings onClose={() => setActiveSection(null)} />;
      default: return null;
    }
  };

  if (activeSection) {
    return (
      <div className="space-y-4 sm:space-y-6 animate-fade-in">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setActiveSection(null)} className="gap-1">
            <ChevronLeft className="w-4 h-4" />Back to Settings
          </Button>
        </div>
        {renderSection()}
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">Settings</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage your account, security, and application preferences</p>
        </div>
      </div>

      {/* Quick Nav Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 stagger-children">
        {settingsCategories.map(cat => (
          <Card key={cat.id} className="card-enhanced hover-lift cursor-pointer group" onClick={() => setActiveSection(cat.id)}>
            <CardContent className="p-3 sm:p-4">
              <div className={cn('p-2 rounded-lg w-fit mb-2', cat.bg)}>
                <cat.icon className={cn('w-4 h-4', cat.color)} />
              </div>
              <h3 className="text-sm font-semibold group-hover:text-primary transition-colors">{cat.title}</h3>
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 line-clamp-1">{cat.description}</p>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground mt-1 group-hover:translate-x-0.5 transition-transform" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="inline-flex w-auto">
          <TabsTrigger value="overview" className="text-xs sm:text-sm gap-1"><SettingsIcon className="w-3.5 h-3.5" />Overview</TabsTrigger>
          <TabsTrigger value="integrations" className="text-xs sm:text-sm gap-1"><Database className="w-3.5 h-3.5" />Integrations</TabsTrigger>
          <TabsTrigger value="api" className="text-xs sm:text-sm gap-1"><Key className="w-3.5 h-3.5" />API Keys</TabsTrigger>
          <TabsTrigger value="data" className="text-xs sm:text-sm gap-1"><HardDrive className="w-3.5 h-3.5" />Data</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Quick Toggles */}
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">Quick Settings</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Common settings you can toggle instantly</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { label: 'Email Notifications', description: 'Receive email alerts for important events', defaultChecked: true, icon: Mail, color: 'text-primary' },
                    { label: 'Push Notifications', description: 'Browser push alerts', defaultChecked: true, icon: Bell, color: 'text-warning' },
                    { label: 'Two-Factor Auth', description: 'Enhanced login security', defaultChecked: true, icon: Shield, color: 'text-success' },
                    { label: 'Auto-Save Drafts', description: 'Automatically save form drafts', defaultChecked: true, icon: RefreshCw, color: 'text-primary' },
                    { label: 'Compact View', description: 'Reduce spacing in tables', defaultChecked: false, icon: Eye, color: 'text-muted-foreground' },
                    { label: 'Activity Logging', description: 'Log all user actions', defaultChecked: true, icon: Activity, color: 'text-success' },
                  ].map(setting => (
                    <div key={setting.label} className="flex items-center justify-between gap-3 p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <setting.icon className={cn('w-4 h-4 shrink-0', setting.color)} />
                        <div className="min-w-0">
                          <Label className="text-sm">{setting.label}</Label>
                          <p className="text-[10px] text-muted-foreground truncate">{setting.description}</p>
                        </div>
                      </div>
                      <Switch defaultChecked={setting.defaultChecked} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Account Status & Activity */}
            <div className="space-y-4">
              <Card className="card-enhanced">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Account Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm">Plan</span>
                    <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">Enterprise</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs sm:text-sm">Users</span>
                    <span className="text-xs sm:text-sm font-medium">24 / 50</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm">Storage</span>
                      <span className="text-xs font-medium">45.6 / 100 GB</span>
                    </div>
                    <Progress value={45.6} className="h-1.5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm">API Calls (this month)</span>
                      <span className="text-xs font-medium">124K / 500K</span>
                    </div>
                    <Progress value={24.8} className="h-1.5" />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Renewal Date</span>
                    <span className="text-xs font-medium">Dec 31, 2024</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-enhanced">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {recentActivity.slice(0, 5).map((item, i) => (
                      <div key={i} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                        <div className={cn('p-1 rounded mt-0.5',
                          item.type === 'security' ? 'bg-success/10' :
                          item.type === 'team' ? 'bg-primary/10' :
                          item.type === 'appearance' ? 'bg-secondary/10' : 'bg-warning/10'
                        )}>
                          <item.icon className={cn('w-3 h-3',
                            item.type === 'security' ? 'text-success' :
                            item.type === 'team' ? 'text-primary' :
                            item.type === 'appearance' ? 'text-secondary' : 'text-warning'
                          )} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium truncate">{item.action}</p>
                          <p className="text-[10px] text-muted-foreground">{item.user} • {item.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-4">
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2"><Database className="w-4 h-4 text-primary" />Connected Services</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Manage third-party integrations and API connections</CardDescription>
                </div>
                <Badge variant="outline" className="text-xs">{integrations.filter(i => i.status === 'connected').length} / {integrations.length} Connected</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {integrations.map(integration => (
                  <div key={integration.id} className={cn(
                    'flex items-center justify-between p-3 sm:p-4 rounded-lg border transition-all hover:shadow-md',
                    integration.status === 'connected' ? 'border-success/20 bg-success/5' : 'border-border hover:border-muted-foreground/30'
                  )}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={cn('p-2 rounded-lg',
                        integration.status === 'connected' ? 'bg-success/10' : 'bg-muted'
                      )}>
                        <integration.icon className={cn('w-4 h-4', integration.status === 'connected' ? integration.color : 'text-muted-foreground')} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{integration.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{integration.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <Badge className={cn('text-[10px]',
                        integration.status === 'connected' ? 'bg-success/10 text-success border-success/20' : 'bg-muted text-muted-foreground border-border'
                      )}>
                        {integration.status === 'connected' ? <CheckCircle className="w-3 h-3 mr-0.5" /> : <AlertTriangle className="w-3 h-3 mr-0.5" />}
                        {integration.status}
                      </Badge>
                      <Button size="sm" variant={integration.status === 'connected' ? 'outline' : 'default'} className="text-xs h-7"
                        onClick={() => toast({
                          title: integration.status === 'connected' ? 'Integration Settings' : 'Connect',
                          description: integration.status === 'connected' ? `Managing ${integration.name} settings.` : `Connecting ${integration.name}...`
                        })}>
                        {integration.status === 'connected' ? 'Configure' : 'Connect'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Webhooks */}
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2"><Globe className="w-4 h-4 text-primary" />Webhooks</CardTitle>
                  <CardDescription className="text-xs">Receive real-time event notifications</CardDescription>
                </div>
                <Button size="sm" className="text-xs" onClick={() => toast({ title: 'Add Webhook', description: 'Webhook configuration dialog would open here.' })}>
                  Add Webhook
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { url: 'https://api.example.com/webhooks/claims', events: ['claim.created', 'claim.updated'], status: 'active' },
                  { url: 'https://hooks.slack.com/services/T00/B00', events: ['policy.renewed', 'policy.lapsed'], status: 'active' },
                  { url: 'https://api.example.com/webhooks/payments', events: ['payment.received'], status: 'inactive' },
                ].map((webhook, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-mono text-foreground truncate">{webhook.url}</p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {webhook.events.map(e => <Badge key={e} variant="outline" className="text-[9px]">{e}</Badge>)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <Badge className={cn('text-[10px]',
                        webhook.status === 'active' ? 'bg-success/10 text-success border-success/20' : 'bg-muted text-muted-foreground border-border'
                      )}>{webhook.status}</Badge>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => toast({ title: 'Edit Webhook', description: 'Webhook editor would open.' })}>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Keys Tab */}
        <TabsContent value="api" className="space-y-4">
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2"><Key className="w-4 h-4 text-primary" />API Keys</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Manage your API keys for programmatic access</CardDescription>
                </div>
                <Button size="sm" className="text-xs" onClick={() => toast({ title: 'New API Key', description: 'A new API key has been generated. Copy it now — it won\'t be shown again.' })}>
                  Generate New Key
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {apiKeys.map((key, i) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 sm:p-4 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{key.name}</p>
                        <Badge className={cn('text-[10px]',
                          key.status === 'active' ? 'bg-success/10 text-success border-success/20' : 'bg-muted text-muted-foreground border-border'
                        )}>{key.status}</Badge>
                      </div>
                      <p className="text-xs font-mono text-muted-foreground mt-0.5">{key.key}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">Created: {key.created} • Last used: {key.lastUsed}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => toast({ title: 'Copied', description: 'API key copied to clipboard.' })}>
                        Copy
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => toast({ title: 'Regenerated', description: `${key.name} has been regenerated.` })}>
                        Regenerate
                      </Button>
                      <Button variant="ghost" size="sm" className="text-xs h-7 text-destructive hover:text-destructive" onClick={() => toast({ title: 'Revoked', description: `${key.name} has been revoked.` })}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <div className="p-3 rounded-lg bg-muted/30 border">
                <h4 className="text-sm font-medium mb-1">API Documentation</h4>
                <p className="text-xs text-muted-foreground mb-2">Access complete API docs for integration development.</p>
                <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'API Docs', description: 'Opening API documentation...' })}>
                  <ExternalLink className="w-3.5 h-3.5 mr-1" />View API Docs
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Management Tab */}
        <TabsContent value="data" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2"><HardDrive className="w-4 h-4 text-primary" />Storage Usage</CardTitle>
                <CardDescription className="text-xs">Monitor storage consumption across modules</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Policy Documents', used: 18.2, total: 100, color: 'bg-primary' },
                  { label: 'Claims Files', used: 12.8, total: 100, color: 'bg-destructive' },
                  { label: 'Customer Data', used: 8.4, total: 100, color: 'bg-warning' },
                  { label: 'Reports & Exports', used: 4.1, total: 100, color: 'bg-success' },
                  { label: 'System Backups', used: 2.1, total: 100, color: 'bg-muted-foreground' },
                ].map(item => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{item.label}</span>
                      <span className="text-muted-foreground">{item.used} GB</span>
                    </div>
                    <Progress value={(item.used / item.total) * 100} className="h-1.5" />
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold">45.6 GB</p>
                    <p className="text-[10px] text-muted-foreground">of 100 GB used</p>
                  </div>
                  <Progress value={45.6} className="w-24 h-2" />
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2"><Download className="w-4 h-4 text-primary" />Data Management</CardTitle>
                <CardDescription className="text-xs">Export, backup, and manage your data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Export All Data', description: 'Download a complete export of your data in CSV format', icon: Download, action: 'Export', variant: 'outline' as const },
                  { label: 'Create Backup', description: 'Generate a full system backup snapshot', icon: HardDrive, action: 'Backup Now', variant: 'outline' as const },
                  { label: 'Import Data', description: 'Import data from CSV, Excel, or other systems', icon: FileText, action: 'Import', variant: 'outline' as const },
                  { label: 'Clear Cache', description: 'Clear temporary files and cached data', icon: RefreshCw, action: 'Clear', variant: 'outline' as const },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <item.icon className="w-4 h-4 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-[10px] text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    <Button variant={item.variant} size="sm" className="text-xs h-7 shrink-0"
                      onClick={() => toast({ title: item.label, description: `${item.label} process initiated.` })}>
                      {item.action}
                    </Button>
                  </div>
                ))}

                <Separator />

                {/* Last Backup Info */}
                <div className="p-3 rounded-lg bg-success/5 border border-success/20">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-4 h-4 text-success" />
                    <p className="text-sm font-medium text-success">Last Backup Successful</p>
                  </div>
                  <p className="text-xs text-muted-foreground">March 8, 2026 at 2:00 AM • 12.4 GB</p>
                </div>

                <Separator />

                {/* Danger Zone */}
                <div className="p-3 rounded-lg border border-destructive/20 bg-destructive/5">
                  <h4 className="text-sm font-medium text-destructive mb-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />Danger Zone
                  </h4>
                  <p className="text-[10px] text-muted-foreground mb-2">These actions are irreversible. Please proceed with caution.</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="text-xs h-7 text-destructive border-destructive/30 hover:bg-destructive/10"
                      onClick={() => toast({ title: 'Purge Requested', description: 'A confirmation email has been sent to verify this action.' })}>
                      Purge Old Data
                    </Button>
                    <Button variant="outline" size="sm" className="text-xs h-7 text-destructive border-destructive/30 hover:bg-destructive/10"
                      onClick={() => toast({ title: 'Account Deletion', description: 'Please contact support to delete your account.' })}>
                      Delete Account
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity Log */}
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Activity Log</CardTitle>
                  <CardDescription className="text-xs">Complete history of settings changes and actions</CardDescription>
                </div>
                <Button variant="outline" size="sm" className="text-xs" onClick={() => toast({ title: 'Exported', description: 'Activity log exported to CSV.' })}>
                  <Download className="w-3.5 h-3.5 mr-1" />Export Log
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {recentActivity.map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/30 transition-colors">
                    <div className={cn('p-1.5 rounded',
                      item.type === 'security' ? 'bg-success/10' :
                      item.type === 'team' ? 'bg-primary/10' :
                      item.type === 'appearance' ? 'bg-secondary/10' : 'bg-warning/10'
                    )}>
                      <item.icon className={cn('w-3.5 h-3.5',
                        item.type === 'security' ? 'text-success' :
                        item.type === 'team' ? 'text-primary' :
                        item.type === 'appearance' ? 'text-secondary' : 'text-warning'
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{item.action}</p>
                      <p className="text-[10px] text-muted-foreground">{item.user}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                      <Clock className="w-3 h-3" />{item.time}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
