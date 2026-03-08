import React, { useState } from 'react';
import { 
  User, FileText, CreditCard, Bell, Shield, MessageSquare, Download,
  Settings, HelpCircle, TrendingUp, Activity, Eye, Smartphone, Monitor,
  Globe, Clock, CheckCircle, AlertTriangle, BarChart3, Zap, Star,
  UserCheck, ArrowUpRight, Target, Ticket, Search
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';

const sessionTrend = [
  { date: 'Mon', sessions: 280, unique: 210, pageViews: 1240 },
  { date: 'Tue', sessions: 340, unique: 250, pageViews: 1580 },
  { date: 'Wed', sessions: 310, unique: 230, pageViews: 1420 },
  { date: 'Thu', sessions: 380, unique: 275, pageViews: 1780 },
  { date: 'Fri', sessions: 290, unique: 215, pageViews: 1310 },
  { date: 'Sat', sessions: 180, unique: 140, pageViews: 820 },
  { date: 'Sun', sessions: 120, unique: 95, pageViews: 540 },
];

const deviceBreakdown = [
  { name: 'Mobile', value: 58, color: 'hsl(var(--primary))' },
  { name: 'Desktop', value: 32, color: 'hsl(var(--success))' },
  { name: 'Tablet', value: 10, color: 'hsl(var(--warning))' },
];

const featureUsage = [
  { feature: 'View Policy', usage: 2345, pct: 34, icon: FileText, color: 'text-primary', bg: 'bg-primary/10' },
  { feature: 'Make Payment', usage: 1920, pct: 28, icon: CreditCard, color: 'text-success', bg: 'bg-success/10' },
  { feature: 'Download Docs', usage: 1230, pct: 18, icon: Download, color: 'text-warning', bg: 'bg-warning/10' },
  { feature: 'File Claim', usage: 820, pct: 12, icon: Shield, color: 'text-destructive', bg: 'bg-destructive/10' },
  { feature: 'Support Chat', usage: 548, pct: 8, icon: MessageSquare, color: 'text-secondary', bg: 'bg-secondary/10' },
];

const supportTickets = [
  { id: 'TKT-001', customer: 'Rajesh Kumar', subject: 'Unable to download e-policy', priority: 'medium', status: 'open', created: '2 hrs ago', category: 'Technical' },
  { id: 'TKT-002', customer: 'Sneha Patel', subject: 'Payment gateway error', priority: 'high', status: 'in_progress', created: '4 hrs ago', category: 'Payment' },
  { id: 'TKT-003', customer: 'Vikram Singh', subject: 'Claim status not updating', priority: 'urgent', status: 'open', created: '1 hr ago', category: 'Claims' },
  { id: 'TKT-004', customer: 'Priya Sharma', subject: 'Update nominee details', priority: 'low', status: 'resolved', created: '1 day ago', category: 'Policy' },
  { id: 'TKT-005', customer: 'Amit Desai', subject: 'Reset password not working', priority: 'medium', status: 'in_progress', created: '6 hrs ago', category: 'Account' },
];

const monthlyAdoption = [
  { month: 'Jan', registered: 5800, active: 4200 },
  { month: 'Feb', registered: 5950, active: 4350 },
  { month: 'Mar', registered: 6100, active: 4500 },
  { month: 'Apr', registered: 6350, active: 4700 },
  { month: 'May', registered: 6580, active: 4900 },
  { month: 'Jun', registered: 6847, active: 5100 },
];

export const CustomerPortal: React.FC = () => {
  const [ticketSearch, setTicketSearch] = useState('');
  const filteredTickets = supportTickets.filter(t =>
    t.customer.toLowerCase().includes(ticketSearch.toLowerCase()) ||
    t.subject.toLowerCase().includes(ticketSearch.toLowerCase()) ||
    t.id.toLowerCase().includes(ticketSearch.toLowerCase())
  );

  const getPriorityBadge = (p: string) => {
    const m: Record<string, string> = { urgent: 'bg-destructive/10 text-destructive border-destructive/20', high: 'bg-warning/10 text-warning border-warning/20', medium: 'bg-primary/10 text-primary border-primary/20', low: 'bg-muted text-muted-foreground border-border' };
    return m[p] || m.low;
  };
  const getStatusBadge = (s: string) => {
    const m: Record<string, string> = { open: 'bg-primary/10 text-primary', in_progress: 'bg-warning/10 text-warning', resolved: 'bg-success/10 text-success' };
    return m[s] || m.open;
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Customer Portal</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Self-service portal management, analytics, and support ticket tracking</p>
        </div>
        <Button className="bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto"
          onClick={() => toast({ title: "Portal Configuration", description: "Opening portal settings panel." })}>
          <Settings className="w-4 h-4 mr-2" />Configure Portal
        </Button>
      </div>

      {/* Enhanced Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 stagger-children">
        {[
          { label: 'Registered Users', value: '6,847', icon: User, color: 'text-primary', bg: 'bg-primary/10', change: '+245' },
          { label: 'Active Sessions', value: '342', icon: Activity, color: 'text-success', bg: 'bg-success/10', change: '+12%' },
          { label: 'Adoption Rate', value: '76%', icon: UserCheck, color: 'text-primary', bg: 'bg-primary/10', change: '+3%' },
          { label: 'Open Tickets', value: supportTickets.filter(t => t.status !== 'resolved').length.toString(), icon: Ticket, color: 'text-warning', bg: 'bg-warning/10', change: null },
          { label: 'Satisfaction', value: '94%', icon: Star, color: 'text-secondary', bg: 'bg-secondary/10', change: '+2%' },
          { label: 'Avg Session', value: '8.2m', icon: Clock, color: 'text-muted-foreground', bg: 'bg-muted', change: '+0.5m' },
        ].map(stat => (
          <Card key={stat.label} className="card-enhanced hover-lift">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1 rounded', stat.bg)}><stat.icon className={cn('w-3 h-3', stat.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <div className="flex items-end justify-between">
                <p className={cn('text-lg sm:text-xl font-bold', stat.color)}>{stat.value}</p>
                {stat.change && <span className="text-[10px] font-semibold text-success">{stat.change}</span>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="inline-flex w-auto overflow-x-auto">
          <TabsTrigger value="overview" className="text-xs sm:text-sm gap-1"><Globe className="w-3.5 h-3.5" />Overview</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm gap-1"><BarChart3 className="w-3.5 h-3.5" />Analytics</TabsTrigger>
          <TabsTrigger value="tickets" className="text-xs sm:text-sm gap-1"><Ticket className="w-3.5 h-3.5" />Support Tickets</TabsTrigger>
          <TabsTrigger value="features" className="text-xs sm:text-sm gap-1"><Zap className="w-3.5 h-3.5" />Features</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">Portal Features</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Self-service features available to customers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { title: 'Policy Management', desc: 'View policies, download certificates, request changes', icon: FileText, color: 'text-primary', borderColor: 'border-primary/20', status: 'Active', uses: '2,345/day' },
                    { title: 'Online Payments', desc: 'Pay premiums, set up auto-pay, view history', icon: CreditCard, color: 'text-success', borderColor: 'border-success/20', status: 'Active', uses: '1,567/day' },
                    { title: 'Claims Filing', desc: 'Submit claims, upload documents, track status', icon: Shield, color: 'text-warning', borderColor: 'border-warning/20', status: 'Active', uses: '234/day' },
                    { title: 'Support Chat', desc: 'Live chat, chatbot, support ticket creation', icon: MessageSquare, color: 'text-secondary', borderColor: 'border-secondary/20', status: 'Active', uses: '456/day' },
                  ].map(f => (
                    <Card key={f.title} className={cn('hover:shadow-md transition-all', f.borderColor)}>
                      <CardHeader className="pb-2 p-3">
                        <CardTitle className="text-sm flex items-center gap-2"><f.icon className={cn('w-4 h-4', f.color)} />{f.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="p-3 pt-0">
                        <p className="text-xs text-muted-foreground mb-2">{f.desc}</p>
                        <div className="flex items-center justify-between">
                          <Badge className="bg-success/10 text-success border-success/20 text-xs">{f.status}</Badge>
                          <span className="text-xs text-muted-foreground">{f.uses}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card className="card-enhanced">
                <CardHeader className="pb-2"><CardTitle className="text-base">Portal Health</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { label: 'Uptime', value: 99.98, color: 'text-success' },
                    { label: 'Page Load Time', value: 85, color: 'text-primary', suffix: ' (1.2s avg)' },
                    { label: 'Error Rate', value: 2, color: 'text-destructive', suffix: ' (0.02%)' },
                  ].map(h => (
                    <div key={h.label} className="space-y-1">
                      <div className="flex justify-between text-xs"><span className="font-medium">{h.label}</span><span className={cn('font-bold', h.color)}>{h.value}{h.suffix || '%'}</span></div>
                      <Progress value={h.label === 'Error Rate' ? 100 - h.value : h.value} className="h-1.5" />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="card-enhanced">
                <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Bell className="w-4 h-4 text-primary" />Recent Alerts</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {[
                    { msg: 'Payment gateway timeout (3 users)', time: '15 min ago', type: 'warning' },
                    { msg: 'New user registrations spike', time: '1 hr ago', type: 'info' },
                    { msg: 'Document download issue resolved', time: '3 hrs ago', type: 'success' },
                  ].map((alert, i) => (
                    <div key={i} className="flex items-start gap-2 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                      <div className={cn('w-2 h-2 rounded-full mt-1.5 shrink-0',
                        alert.type === 'warning' ? 'bg-warning' : alert.type === 'success' ? 'bg-success' : 'bg-primary'
                      )} />
                      <div><p className="text-xs">{alert.msg}</p><p className="text-[10px] text-muted-foreground">{alert.time}</p></div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Session Trend */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Session Analytics (7 Days)</CardTitle>
                <CardDescription className="text-xs">Daily sessions, unique users, and page views</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sessionTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="pageViews" name="Page Views" stroke="hsl(var(--muted-foreground))" fill="hsl(var(--muted-foreground))" fillOpacity={0.05} strokeWidth={1.5} />
                      <Area type="monotone" dataKey="sessions" name="Sessions" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} />
                      <Area type="monotone" dataKey="unique" name="Unique Users" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.1} strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Device Breakdown */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Smartphone className="w-4 h-4 text-primary" />Device Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={deviceBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {deviceBreakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-2">
                  {deviceBreakdown.map(d => (
                    <div key={d.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm" style={{ backgroundColor: d.color }} /><span className="text-muted-foreground">{d.name}</span></div>
                      <span className="font-medium">{d.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Adoption Trend */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><UserCheck className="w-4 h-4 text-primary" />Adoption Growth</CardTitle>
                <CardDescription className="text-xs">Registered vs active users</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyAdoption}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="registered" name="Registered" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="active" name="Active" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
                      <Legend />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Support Tickets Tab */}
        <TabsContent value="tickets">
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2"><Ticket className="w-4 h-4 text-primary" />Support Tickets</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Customer support requests and issue tracking</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-xs">{supportTickets.filter(t => t.status === 'open').length} Open</Badge>
                  <Badge variant="outline" className="text-xs bg-warning/10 text-warning">{supportTickets.filter(t => t.status === 'in_progress').length} In Progress</Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search tickets..." value={ticketSearch} onChange={e => setTicketSearch(e.target.value)} className="pl-9" />
              </div>

              <div className="space-y-3">
                {filteredTickets.map(ticket => (
                  <div key={ticket.id} className={cn('flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 sm:p-4 rounded-lg border transition-all hover:shadow-md cursor-pointer',
                    ticket.priority === 'urgent' ? 'border-destructive/30 bg-destructive/5' :
                    ticket.priority === 'high' ? 'border-warning/30 bg-warning/5' : 'hover:bg-muted/30'
                  )} onClick={() => toast({ title: `Ticket ${ticket.id}`, description: `Opening ticket details for "${ticket.subject}"` })}>
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={cn('w-2 h-2 rounded-full mt-2 shrink-0',
                        ticket.status === 'open' ? 'bg-primary' : ticket.status === 'in_progress' ? 'bg-warning animate-pulse' : 'bg-success'
                      )} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <span className="text-xs font-mono text-muted-foreground">{ticket.id}</span>
                          <Badge className={cn('text-[10px]', getPriorityBadge(ticket.priority))}>{ticket.priority}</Badge>
                          <Badge className={cn('text-[10px]', getStatusBadge(ticket.status))}>{ticket.status.replace('_', ' ')}</Badge>
                          <Badge variant="outline" className="text-[10px]">{ticket.category}</Badge>
                        </div>
                        <p className="text-sm font-medium truncate">{ticket.subject}</p>
                        <p className="text-xs text-muted-foreground">{ticket.customer} • {ticket.created}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-5 sm:ml-0 shrink-0">
                      <Button size="sm" variant="outline" className="text-xs h-7" onClick={e => { e.stopPropagation(); toast({ title: 'Assigned', description: `Ticket ${ticket.id} assigned to you.` }); }}>
                        Assign to Me
                      </Button>
                      <Button size="sm" variant="ghost" className="text-xs h-7" onClick={e => { e.stopPropagation(); toast({ title: 'Reply Sent', description: `Reply sent for ${ticket.id}.` }); }}>
                        Reply
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Features Tab */}
        <TabsContent value="features">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Zap className="w-4 h-4 text-primary" />Feature Usage</CardTitle>
                <CardDescription className="text-xs">Most used self-service features</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {featureUsage.map(f => (
                  <div key={f.feature} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className={cn('p-2 rounded-lg', f.bg)}><f.icon className={cn('w-4 h-4', f.color)} /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{f.feature}</span>
                        <span className="text-sm font-bold">{f.usage.toLocaleString()}/day</span>
                      </div>
                      <Progress value={f.pct} className="h-1.5" />
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">{f.pct}%</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Feature Configuration</CardTitle>
                <CardDescription className="text-xs">Enable or disable portal features</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: 'Policy Downloads', enabled: true, users: '89%' },
                  { name: 'Online Premium Payment', enabled: true, users: '76%' },
                  { name: 'Claim Self-Filing', enabled: true, users: '42%' },
                  { name: 'Live Chat Support', enabled: true, users: '65%' },
                  { name: 'Document Upload', enabled: true, users: '58%' },
                  { name: 'Nominee Update', enabled: false, users: '0%' },
                  { name: 'Loan Against Policy', enabled: false, users: '0%' },
                ].map(f => (
                  <div key={f.name} className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-2">
                      <div className={cn('w-2 h-2 rounded-full', f.enabled ? 'bg-success' : 'bg-muted-foreground')} />
                      <span className="text-sm">{f.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{f.users} adoption</span>
                      <Button size="sm" variant="ghost" className="text-xs h-6 px-2"
                        onClick={() => toast({ title: f.enabled ? 'Feature Disabled' : 'Feature Enabled', description: `${f.name} has been ${f.enabled ? 'disabled' : 'enabled'}.` })}>
                        {f.enabled ? 'Disable' : 'Enable'}
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
