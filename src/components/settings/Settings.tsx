import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, User, Bell, Shield, Palette, Globe, Database,
  Key, Mail, Smartphone, Building, Users, ChevronLeft, ChevronRight,
  Activity, HardDrive, Download, Trash2, Clock, CheckCircle, AlertTriangle,
  Zap, FileText, BarChart3, RefreshCw, Lock, Eye, ExternalLink,
  Cpu, Wifi, Server, MemoryStick, TrendingUp, AlertCircle, Gauge,
  UserCog, ShieldCheck, History, Layers, Webhook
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
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';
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
  { id: 'email', name: 'Email Service', description: 'SMTP gateway for transactional emails', icon: Mail, status: 'connected', color: 'text-primary', uptime: 99.9, lastSync: '2 min ago' },
  { id: 'sms', name: 'SMS Gateway', description: 'Twilio SMS for notifications & OTP', icon: Smartphone, status: 'connected', color: 'text-success', uptime: 99.7, lastSync: '5 min ago' },
  { id: 'payment', name: 'Payment Gateway', description: 'Stripe for premium collections', icon: Zap, status: 'connected', color: 'text-warning', uptime: 100, lastSync: '1 min ago' },
  { id: 'storage', name: 'Cloud Storage', description: 'AWS S3 for document storage', icon: HardDrive, status: 'connected', color: 'text-primary', uptime: 99.99, lastSync: '30 sec ago' },
  { id: 'analytics', name: 'Analytics Platform', description: 'Google Analytics for usage tracking', icon: BarChart3, status: 'disconnected', color: 'text-muted-foreground', uptime: 0, lastSync: 'Never' },
  { id: 'crm', name: 'External CRM', description: 'Salesforce sync for customer data', icon: Users, status: 'disconnected', color: 'text-muted-foreground', uptime: 0, lastSync: 'Never' },
  { id: 'reporting', name: 'Regulatory Filing', description: 'NAIC electronic filing gateway', icon: FileText, status: 'connected', color: 'text-success', uptime: 99.5, lastSync: '1 hr ago' },
  { id: 'backup', name: 'Backup Service', description: 'Automated daily backups', icon: RefreshCw, status: 'connected', color: 'text-primary', uptime: 100, lastSync: '6 hrs ago' },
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
  { name: 'Production API Key', key: 'iv_prod_****...8f3a', created: 'Jan 15, 2024', lastUsed: '2 min ago', status: 'active', calls: 124000 },
  { name: 'Staging API Key', key: 'iv_stag_****...2b1c', created: 'Mar 20, 2024', lastUsed: '3 days ago', status: 'active', calls: 8500 },
  { name: 'Webhook Secret', key: 'iv_whk_****...9d4e', created: 'Feb 8, 2024', lastUsed: 'Never', status: 'inactive', calls: 0 },
];

const systemHealthData = [
  { time: '00:00', cpu: 32, memory: 58, requests: 120 },
  { time: '04:00', cpu: 18, memory: 52, requests: 45 },
  { time: '08:00', cpu: 45, memory: 62, requests: 340 },
  { time: '12:00', cpu: 72, memory: 71, requests: 890 },
  { time: '16:00', cpu: 65, memory: 68, requests: 720 },
  { time: '20:00', cpu: 48, memory: 64, requests: 480 },
  { time: 'Now', cpu: 38, memory: 60, requests: 280 },
];

const apiUsageTrend = [
  { day: 'Mon', calls: 18500, errors: 12 },
  { day: 'Tue', calls: 22300, errors: 8 },
  { day: 'Wed', calls: 19800, errors: 15 },
  { day: 'Thu', calls: 24100, errors: 5 },
  { day: 'Fri', calls: 21700, errors: 9 },
  { day: 'Sat', calls: 8200, errors: 2 },
  { day: 'Sun', calls: 6400, errors: 1 },
];

const auditLogTrend = [
  { month: 'Jan', security: 45, admin: 120, user: 340 },
  { month: 'Feb', security: 38, admin: 95, user: 310 },
  { month: 'Mar', security: 52, admin: 110, user: 380 },
  { month: 'Apr', security: 41, admin: 88, user: 350 },
  { month: 'May', security: 35, admin: 102, user: 390 },
  { month: 'Jun', security: 48, admin: 115, user: 420 },
];

const rolePermissions = [
  { role: 'Administrator', users: 3, permissions: 'Full access', level: 100, color: 'text-destructive', bg: 'bg-destructive/10' },
  { role: 'Senior Underwriter', users: 5, permissions: 'Policy + Claims + Analytics', level: 75, color: 'text-warning', bg: 'bg-warning/10' },
  { role: 'Insurance Agent', users: 12, permissions: 'Policy + CRM', level: 50, color: 'text-primary', bg: 'bg-primary/10' },
  { role: 'Claims Manager', users: 4, permissions: 'Claims + Settlement', level: 60, color: 'text-secondary', bg: 'bg-secondary/10' },
  { role: 'Branch Manager', users: 6, permissions: 'Analytics + Reports', level: 40, color: 'text-success', bg: 'bg-success/10' },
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
        <TabsList className="inline-flex w-auto overflow-x-auto">
          <TabsTrigger value="overview" className="text-xs sm:text-sm gap-1"><SettingsIcon className="w-3.5 h-3.5" />Overview</TabsTrigger>
          <TabsTrigger value="health" className="text-xs sm:text-sm gap-1"><Gauge className="w-3.5 h-3.5" />System Health</TabsTrigger>
          <TabsTrigger value="integrations" className="text-xs sm:text-sm gap-1"><Database className="w-3.5 h-3.5" />Integrations</TabsTrigger>
          <TabsTrigger value="api" className="text-xs sm:text-sm gap-1"><Key className="w-3.5 h-3.5" />API Keys</TabsTrigger>
          <TabsTrigger value="roles" className="text-xs sm:text-sm gap-1"><UserCog className="w-3.5 h-3.5" />Roles</TabsTrigger>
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

        {/* System Health Tab */}
        <TabsContent value="health" className="space-y-4">
          {/* Live Status Indicators */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-3">
            {[
              { label: 'System Status', value: 'Operational', icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
              { label: 'CPU Usage', value: '38%', icon: Cpu, color: 'text-primary', bg: 'bg-primary/10' },
              { label: 'Memory', value: '60%', icon: MemoryStick, color: 'text-warning', bg: 'bg-warning/10' },
              { label: 'Uptime', value: '99.97%', icon: TrendingUp, color: 'text-success', bg: 'bg-success/10' },
              { label: 'Response Time', value: '142ms', icon: Gauge, color: 'text-primary', bg: 'bg-primary/10' },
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Resource Usage Chart */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Cpu className="w-4 h-4 text-primary" />Resource Usage (24h)</CardTitle>
                <CardDescription className="text-xs">CPU and memory utilization over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={systemHealthData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="time" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} unit="%" />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="cpu" name="CPU" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} />
                      <Area type="monotone" dataKey="memory" name="Memory" stroke="hsl(var(--warning))" fill="hsl(var(--warning))" fillOpacity={0.1} strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Request Volume */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Request Volume (24h)</CardTitle>
                <CardDescription className="text-xs">Incoming requests per time period</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={systemHealthData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="time" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="requests" name="Requests" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Service Health */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Server className="w-4 h-4 text-primary" />Service Health</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { name: 'Application Server', status: 'healthy', latency: '45ms', uptime: '99.99%' },
                  { name: 'Database Cluster', status: 'healthy', latency: '12ms', uptime: '99.97%' },
                  { name: 'Cache Layer', status: 'healthy', latency: '2ms', uptime: '100%' },
                  { name: 'File Storage', status: 'healthy', latency: '85ms', uptime: '99.95%' },
                  { name: 'Email Service', status: 'degraded', latency: '320ms', uptime: '99.2%' },
                  { name: 'Search Engine', status: 'healthy', latency: '28ms', uptime: '99.98%' },
                ].map(svc => (
                  <div key={svc.name} className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-2.5">
                      <div className={cn('w-2 h-2 rounded-full', svc.status === 'healthy' ? 'bg-success' : 'bg-warning animate-pulse')} />
                      <span className="text-sm font-medium">{svc.name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{svc.latency}</span>
                      <Badge variant="outline" className={cn('text-[10px]', svc.status === 'healthy' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20')}>
                        {svc.uptime}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Audit Log Trend */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><History className="w-4 h-4 text-primary" />Audit Log Trend</CardTitle>
                <CardDescription className="text-xs">Event distribution by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={auditLogTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="user" name="User Actions" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.1} strokeWidth={2} />
                      <Area type="monotone" dataKey="admin" name="Admin" stroke="hsl(var(--warning))" fill="hsl(var(--warning))" fillOpacity={0.1} strokeWidth={2} />
                      <Area type="monotone" dataKey="security" name="Security" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.1} strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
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
                        {integration.status === 'connected' && (
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            Uptime: <span className="text-success font-medium">{integration.uptime}%</span> • Synced {integration.lastSync}
                          </p>
                        )}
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
                  <CardTitle className="text-base flex items-center gap-2"><Webhook className="w-4 h-4 text-primary" />Webhooks</CardTitle>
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
                  { url: 'https://api.example.com/webhooks/claims', events: ['claim.created', 'claim.updated'], status: 'active', deliveries: 1245, successRate: 99.8 },
                  { url: 'https://hooks.slack.com/services/T00/B00', events: ['policy.renewed', 'policy.lapsed'], status: 'active', deliveries: 342, successRate: 100 },
                  { url: 'https://api.example.com/webhooks/payments', events: ['payment.received'], status: 'inactive', deliveries: 0, successRate: 0 },
                ].map((webhook, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-mono text-foreground truncate">{webhook.url}</p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {webhook.events.map(e => <Badge key={e} variant="outline" className="text-[9px]">{e}</Badge>)}
                      </div>
                      {webhook.status === 'active' && (
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {webhook.deliveries.toLocaleString()} deliveries • {webhook.successRate}% success
                        </p>
                      )}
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 card-enhanced">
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
                        <p className="text-[10px] text-muted-foreground mt-1">Created: {key.created} • Last used: {key.lastUsed} • {key.calls.toLocaleString()} calls</p>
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

            {/* API Usage Chart */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" />API Usage (7d)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={apiUsageTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="calls" name="Calls" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <Separator className="my-3" />
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Total (7d)</span>
                    <span className="font-bold">{apiUsageTrend.reduce((s, d) => s + d.calls, 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Errors (7d)</span>
                    <span className="font-bold text-destructive">{apiUsageTrend.reduce((s, d) => s + d.errors, 0)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Success Rate</span>
                    <span className="font-bold text-success">99.96%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Roles Tab */}
        <TabsContent value="roles" className="space-y-4">
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2"><UserCog className="w-4 h-4 text-primary" />Role Management</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Configure user roles and permission levels</CardDescription>
                </div>
                <Button size="sm" className="text-xs" onClick={() => toast({ title: 'Create Role', description: 'Custom role creation dialog would open here.' })}>
                  Create Role
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {rolePermissions.map(role => (
                <div key={role.role} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-4 rounded-lg border hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={cn('p-2 rounded-lg', role.bg)}>
                      <ShieldCheck className={cn('w-4 h-4', role.color)} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{role.role}</p>
                        <Badge variant="outline" className="text-[10px]">{role.users} users</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{role.permissions}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 ml-11 sm:ml-0">
                    <div className="w-24 sm:w-32">
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-0.5">
                        <span>Access Level</span>
                        <span className={cn('font-bold', role.color)}>{role.level}%</span>
                      </div>
                      <Progress value={role.level} className="h-1.5" />
                    </div>
                    <Button variant="outline" size="sm" className="text-xs h-7" onClick={() => toast({ title: 'Edit Role', description: `Editing ${role.role} permissions...` })}>
                      Edit
                    </Button>
                  </div>
                </div>
              ))}

              <Separator />

              {/* Permission Matrix Preview */}
              <div>
                <h4 className="text-sm font-medium mb-3 flex items-center gap-2"><Layers className="w-4 h-4 text-primary" />Permission Matrix</h4>
                <div className="overflow-x-auto">
                  <div className="grid grid-cols-6 gap-1 text-[10px] min-w-[500px]">
                    <div className="font-medium text-muted-foreground p-2" />
                    {['Dashboard', 'Policies', 'Claims', 'CRM', 'Analytics'].map(m => (
                      <div key={m} className="font-medium text-center p-2 text-muted-foreground">{m}</div>
                    ))}
                    {[
                      { role: 'Admin', perms: [true, true, true, true, true] },
                      { role: 'Underwriter', perms: [true, true, true, false, true] },
                      { role: 'Agent', perms: [true, true, false, true, false] },
                      { role: 'Claims Mgr', perms: [true, false, true, false, true] },
                      { role: 'Branch Mgr', perms: [true, false, false, false, true] },
                    ].map(row => (
                      <React.Fragment key={row.role}>
                        <div className="font-medium text-muted-foreground p-2 truncate">{row.role}</div>
                        {row.perms.map((p, j) => (
                          <div key={j} className={cn('flex items-center justify-center p-2 rounded-md',
                            p ? 'bg-success/15 text-success' : 'bg-muted/50 text-muted-foreground'
                          )}>
                            {p ? <CheckCircle className="w-3.5 h-3.5" /> : '—'}
                          </div>
                        ))}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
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
