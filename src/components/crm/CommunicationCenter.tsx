/**
 * Communication Center Component
 * Created and Designed by Aahav Labs
 * https://aahavlabs.in | https://insurevisor-crm.aahavlabs.in
 */
import React, { useState } from 'react';
import {
  Mail, MessageSquare, Phone, Send, Clock, User, FileText, Plus, Search,
  Filter, CheckCircle, AlertCircle, Calendar, Bell, Edit, Trash2, Copy,
  TrendingUp, BarChart3, Activity, Zap, ThumbsUp, ThumbsDown, Minus,
  ArrowUpRight, Star, Target, RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend } from 'recharts';

interface Activity {
  id: string;
  type: 'email' | 'call' | 'sms' | 'meeting' | 'note';
  customer: string;
  subject: string;
  content: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'scheduled';
  user: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  category: string;
}

const initialActivities: Activity[] = [
  { id: '1', type: 'email', customer: 'John Smith', subject: 'Policy Renewal Reminder', content: 'Sent renewal reminder for policy #POL-2024-001', timestamp: '2024-07-15 10:30 AM', status: 'completed', user: 'Sarah J.', sentiment: 'positive' },
  { id: '2', type: 'call', customer: 'Maria Garcia', subject: 'Claims Follow-up', content: 'Discussed claim status and next steps', timestamp: '2024-07-15 09:15 AM', status: 'completed', user: 'Mike C.', sentiment: 'neutral' },
  { id: '3', type: 'meeting', customer: 'Robert Wilson', subject: 'Policy Review Meeting', content: 'Scheduled meeting for comprehensive policy review', timestamp: '2024-07-16 02:00 PM', status: 'scheduled', user: 'Sarah J.', sentiment: 'positive' },
  { id: '4', type: 'sms', customer: 'Emily Davis', subject: 'Payment Confirmation', content: 'Sent payment confirmation SMS', timestamp: '2024-07-14 03:45 PM', status: 'completed', user: 'Lisa R.', sentiment: 'positive' },
  { id: '5', type: 'note', customer: 'James Brown', subject: 'Customer Preference Update', content: 'Customer prefers email communication only', timestamp: '2024-07-14 11:00 AM', status: 'completed', user: 'Mike C.', sentiment: 'neutral' },
  { id: '6', type: 'call', customer: 'Anita Desai', subject: 'Claim Dispute', content: 'Customer unhappy with claim amount, escalated', timestamp: '2024-07-13 04:20 PM', status: 'completed', user: 'David P.', sentiment: 'negative' },
  { id: '7', type: 'email', customer: 'Priya Sharma', subject: 'Welcome Onboarding', content: 'Sent welcome kit and policy documents', timestamp: '2024-07-13 10:00 AM', status: 'completed', user: 'Sarah J.', sentiment: 'positive' },
];

const emailTemplates: EmailTemplate[] = [
  { id: '1', name: 'Welcome Email', subject: 'Welcome to InsureVisor - Your Policy Details', content: 'Dear {customer_name},\n\nWelcome to InsureVisor!...', category: 'onboarding' },
  { id: '2', name: 'Renewal Reminder', subject: 'Your Policy Renewal is Due - Action Required', content: 'Dear {customer_name},\n\nYour policy {policy_number} is due for renewal...', category: 'renewal' },
  { id: '3', name: 'Claim Status Update', subject: 'Update on Your Claim - {claim_number}', content: 'Dear {customer_name},\n\nWe wanted to update you on your claim...', category: 'claims' },
  { id: '4', name: 'Payment Confirmation', subject: 'Payment Received - Thank You!', content: 'Dear {customer_name},\n\nWe have received your payment...', category: 'billing' },
  { id: '5', name: 'Birthday Wishes', subject: 'Happy Birthday, {customer_name}! 🎂', content: 'Dear {customer_name},\n\nWishing you a wonderful birthday...', category: 'engagement' },
  { id: '6', name: 'Lapse Warning', subject: 'Urgent: Your Policy is About to Lapse', content: 'Dear {customer_name},\n\nYour premium payment is overdue...', category: 'renewal' },
];

// Chart data
const commTrend = [
  { month: 'Jan', emails: 820, calls: 310, sms: 450, meetings: 45 },
  { month: 'Feb', emails: 950, calls: 340, sms: 520, meetings: 52 },
  { month: 'Mar', emails: 1100, calls: 380, sms: 580, meetings: 48 },
  { month: 'Apr', emails: 980, calls: 420, sms: 610, meetings: 55 },
  { month: 'May', emails: 1200, calls: 390, sms: 680, meetings: 62 },
  { month: 'Jun', emails: 1350, calls: 456, sms: 890, meetings: 58 },
];

const sentimentTrend = [
  { week: 'W1', positive: 68, neutral: 22, negative: 10 },
  { week: 'W2', positive: 72, neutral: 18, negative: 10 },
  { week: 'W3', positive: 65, neutral: 25, negative: 10 },
  { week: 'W4', positive: 74, neutral: 20, negative: 6 },
  { week: 'W5', positive: 70, neutral: 19, negative: 11 },
  { week: 'W6', positive: 78, neutral: 16, negative: 6 },
];

const channelEffectiveness = [
  { name: 'Email', sent: 1350, delivered: 1310, opened: 680, replied: 210, color: 'hsl(var(--primary))' },
  { name: 'Call', sent: 456, connected: 380, resolved: 340, followUp: 45, color: 'hsl(var(--success))' },
  { name: 'SMS', sent: 890, delivered: 875, read: 720, clicked: 180, color: 'hsl(var(--warning))' },
];

const hourlyVolume = [
  { hour: '8AM', volume: 12 }, { hour: '9AM', volume: 45 }, { hour: '10AM', volume: 72 },
  { hour: '11AM', volume: 88 }, { hour: '12PM', volume: 60 }, { hour: '1PM', volume: 55 },
  { hour: '2PM', volume: 78 }, { hour: '3PM', volume: 92 }, { hour: '4PM', volume: 85 },
  { hour: '5PM', volume: 65 }, { hour: '6PM', volume: 40 }, { hour: '7PM', volume: 15 },
];

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'email': return <Mail className="w-4 h-4" />;
    case 'call': return <Phone className="w-4 h-4" />;
    case 'sms': return <MessageSquare className="w-4 h-4" />;
    case 'meeting': return <Calendar className="w-4 h-4" />;
    case 'note': return <FileText className="w-4 h-4" />;
    default: return <Mail className="w-4 h-4" />;
  }
};

const getTypeBadge = (type: string) => {
  const variants: Record<string, string> = {
    email: 'bg-primary/10 text-primary', call: 'bg-success/10 text-success',
    sms: 'bg-secondary/10 text-secondary', meeting: 'bg-warning/10 text-warning',
    note: 'bg-muted text-muted-foreground'
  };
  return variants[type] || variants.email;
};

const getStatusBadge = (status: string) => {
  const variants: Record<string, string> = {
    completed: 'bg-success/10 text-success', pending: 'bg-warning/10 text-warning', scheduled: 'bg-primary/10 text-primary'
  };
  return variants[status] || variants.pending;
};

const getSentimentIcon = (sentiment?: string) => {
  switch (sentiment) {
    case 'positive': return <ThumbsUp className="w-3 h-3 text-success" />;
    case 'negative': return <ThumbsDown className="w-3 h-3 text-destructive" />;
    default: return <Minus className="w-3 h-3 text-muted-foreground" />;
  }
};

export const CommunicationCenter: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [composeOpen, setComposeOpen] = useState(false);
  const [newActivity, setNewActivity] = useState({ type: 'email' as Activity['type'], customer: '', subject: '', content: '' });

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.customer.toLowerCase().includes(searchTerm.toLowerCase()) || activity.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || activity.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleSendCommunication = () => {
    if (!newActivity.customer || !newActivity.subject) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    const activity: Activity = { id: Date.now().toString(), ...newActivity, timestamp: new Date().toLocaleString(), status: 'completed', user: 'Current User', sentiment: 'neutral' };
    setActivities([activity, ...activities]);
    setComposeOpen(false);
    setNewActivity({ type: 'email', customer: '', subject: '', content: '' });
    toast({ title: "Success", description: `${newActivity.type.charAt(0).toUpperCase() + newActivity.type.slice(1)} sent successfully!` });
  };

  const handleUseTemplate = (template: EmailTemplate) => {
    setNewActivity({ type: 'email', customer: '', subject: template.subject, content: template.content });
    setComposeOpen(true);
  };

  const positiveCount = activities.filter(a => a.sentiment === 'positive').length;
  const negativeCount = activities.filter(a => a.sentiment === 'negative').length;
  const avgSentiment = activities.length > 0 ? Math.round((positiveCount / activities.length) * 100) : 0;

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">Communication Center</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm lg:text-base">Manage all customer communications, sentiment tracking, and channel analytics</p>
        </div>
        <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />New Communication
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Compose Communication</DialogTitle>
              <DialogDescription>Send a new message or log a communication activity</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2"><Label>Type</Label>
                <Select value={newActivity.type} onValueChange={(value: Activity['type']) => setNewActivity({ ...newActivity, type: value })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="call">Phone Call</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                    <SelectItem value="note">Note</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Customer</Label><Input placeholder="Enter customer name" value={newActivity.customer} onChange={(e) => setNewActivity({ ...newActivity, customer: e.target.value })} /></div>
              <div className="space-y-2"><Label>Subject</Label><Input placeholder="Enter subject" value={newActivity.subject} onChange={(e) => setNewActivity({ ...newActivity, subject: e.target.value })} /></div>
              <div className="space-y-2"><Label>Content</Label><Textarea placeholder="Enter message content" rows={5} value={newActivity.content} onChange={(e) => setNewActivity({ ...newActivity, content: e.target.value })} /></div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setComposeOpen(false)}>Cancel</Button>
              <Button onClick={handleSendCommunication}><Send className="w-4 h-4 mr-2" />Send</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Enhanced Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 stagger-children">
        {[
          { label: 'Emails Sent', value: '1,350', icon: Mail, color: 'text-primary', bg: 'bg-primary/10', change: '+12%' },
          { label: 'Calls Made', value: '456', icon: Phone, color: 'text-success', bg: 'bg-success/10', change: '+8%' },
          { label: 'SMS Sent', value: '890', icon: MessageSquare, color: 'text-warning', bg: 'bg-warning/10', change: '+15%' },
          { label: 'Meetings', value: '58', icon: Calendar, color: 'text-secondary', bg: 'bg-secondary/10', change: '+5%' },
          { label: 'Scheduled', value: '23', icon: Clock, color: 'text-muted-foreground', bg: 'bg-muted', change: null },
          { label: 'Sentiment', value: `${avgSentiment}%`, icon: ThumbsUp, color: 'text-success', bg: 'bg-success/10', change: '+4%' },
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

      <Tabs defaultValue="timeline" className="space-y-4">
        <TabsList className="inline-flex w-auto overflow-x-auto">
          <TabsTrigger value="timeline" className="text-xs sm:text-sm gap-1"><Activity className="w-3.5 h-3.5" />Timeline</TabsTrigger>
          <TabsTrigger value="templates" className="text-xs sm:text-sm gap-1"><FileText className="w-3.5 h-3.5" />Templates</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm gap-1"><BarChart3 className="w-3.5 h-3.5" />Analytics</TabsTrigger>
          <TabsTrigger value="sentiment" className="text-xs sm:text-sm gap-1"><ThumbsUp className="w-3.5 h-3.5" />Sentiment</TabsTrigger>
        </TabsList>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">Communication History</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Complete timeline of all customer interactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input placeholder="Search activities..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-[150px]"><SelectValue placeholder="Filter by type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="email">Emails</SelectItem>
                    <SelectItem value="call">Calls</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="meeting">Meetings</SelectItem>
                    <SelectItem value="note">Notes</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="text-xs text-muted-foreground mb-3">{filteredActivities.length} of {activities.length} activities</div>

              <div className="space-y-3">
                {filteredActivities.map((activity, index) => (
                  <div key={activity.id} className={cn('flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border transition-all hover:shadow-md', index === 0 ? 'bg-accent/50 border-primary/20' : 'bg-card')}>
                    <div className={cn('flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center', getTypeBadge(activity.type))}>
                      {getTypeIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 mb-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm">{activity.customer}</span>
                          <Badge variant="outline" className={cn('text-xs', getTypeBadge(activity.type))}>{activity.type}</Badge>
                          <Badge variant="outline" className={cn('text-xs', getStatusBadge(activity.status))}>{activity.status}</Badge>
                          {activity.sentiment && (
                            <div className="flex items-center gap-0.5">{getSentimentIcon(activity.sentiment)}</div>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                      </div>
                      <p className="font-medium text-sm text-foreground">{activity.subject}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-2">{activity.content}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <User className="w-3 h-3" /><span>by {activity.user}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg">Email Templates</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Pre-built templates for common communications</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => toast({ title: 'New Template', description: 'Template editor would open here.' })}>
                  <Plus className="w-4 h-4 mr-2" />New Template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {emailTemplates.map((template) => (
                  <Card key={template.id} className="border hover:border-primary/50 transition-all hover:shadow-md group">
                    <CardHeader className="p-3 pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium">{template.name}</CardTitle>
                        <Badge variant="outline" className="text-xs capitalize">{template.category}</Badge>
                      </div>
                      <CardDescription className="text-xs line-clamp-1">{template.subject}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-3 pt-0">
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{template.content}</p>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => handleUseTemplate(template)}>
                          <Send className="w-3 h-3 mr-1" />Use
                        </Button>
                        <Button variant="ghost" size="sm" className="text-xs" onClick={() => toast({ title: 'Copied', description: 'Template copied to clipboard.' })}><Copy className="w-3 h-3" /></Button>
                        <Button variant="ghost" size="sm" className="text-xs" onClick={() => toast({ title: 'Edit', description: 'Template editor would open.' })}><Edit className="w-3 h-3" /></Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Communication Trend */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Communication Volume Trend</CardTitle>
                <CardDescription className="text-xs">Monthly breakdown by channel</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={commTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="emails" name="Emails" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} />
                      <Area type="monotone" dataKey="sms" name="SMS" stroke="hsl(var(--warning))" fill="hsl(var(--warning))" fillOpacity={0.1} strokeWidth={2} />
                      <Area type="monotone" dataKey="calls" name="Calls" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.1} strokeWidth={2} />
                      <Area type="monotone" dataKey="meetings" name="Meetings" stroke="hsl(var(--secondary))" fill="hsl(var(--secondary))" fillOpacity={0.1} strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Channel Effectiveness */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Target className="w-4 h-4 text-primary" />Channel Effectiveness</CardTitle>
                <CardDescription className="text-xs">Conversion funnel by channel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {channelEffectiveness.map(ch => {
                  const deliveryRate = ch.name === 'Call' ? Math.round((ch.connected! / ch.sent) * 100) : Math.round((ch.delivered! / ch.sent) * 100);
                  return (
                    <div key={ch.name} className="p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', getTypeBadge(ch.name.toLowerCase()))}>
                            {getTypeIcon(ch.name.toLowerCase())}
                          </div>
                          <span className="text-sm font-semibold">{ch.name}</span>
                        </div>
                        <Badge variant="outline" className="text-[10px]">{ch.sent.toLocaleString()} sent</Badge>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs"><span className="text-muted-foreground">Delivery Rate</span><span className="font-bold text-success">{deliveryRate}%</span></div>
                        <Progress value={deliveryRate} className="h-1.5" />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Peak Hours Heatmap */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Clock className="w-4 h-4 text-primary" />Peak Communication Hours</CardTitle>
                <CardDescription className="text-xs">Activity volume by hour of day</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourlyVolume}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="hour" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="volume" name="Activities" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <Separator className="my-3" />
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div><p className="text-lg font-bold text-primary">3PM</p><p className="text-[10px] text-muted-foreground">Peak Hour</p></div>
                  <div><p className="text-lg font-bold text-foreground">92</p><p className="text-[10px] text-muted-foreground">Peak Volume</p></div>
                  <div><p className="text-lg font-bold text-success">Tue</p><p className="text-[10px] text-muted-foreground">Best Day</p></div>
                </div>
              </CardContent>
            </Card>

            {/* Response Times */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Zap className="w-4 h-4 text-primary" />Agent Response Performance</CardTitle>
                <CardDescription className="text-xs">Response times and quality metrics by agent</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { agent: 'Sarah J.', avgTime: '8 min', responses: 342, rating: 4.8, sentiment: 82 },
                    { agent: 'Mike C.', avgTime: '12 min', responses: 287, rating: 4.6, sentiment: 75 },
                    { agent: 'Lisa R.', avgTime: '6 min', responses: 412, rating: 4.9, sentiment: 88 },
                    { agent: 'David P.', avgTime: '15 min', responses: 198, rating: 4.3, sentiment: 68 },
                  ].map(a => (
                    <div key={a.agent} className="p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="w-8 h-8"><AvatarFallback className="text-xs bg-primary/10 text-primary">{a.agent.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                        <div><p className="text-sm font-semibold">{a.agent}</p><p className="text-[10px] text-muted-foreground">{a.responses} responses</p></div>
                      </div>
                      <div className="grid grid-cols-3 gap-1 text-center">
                        <div><p className="text-sm font-bold text-primary">{a.avgTime}</p><p className="text-[9px] text-muted-foreground">Avg Time</p></div>
                        <div><p className="text-sm font-bold text-warning">{a.rating}<Star className="w-2.5 h-2.5 inline ml-0.5" /></p><p className="text-[9px] text-muted-foreground">Rating</p></div>
                        <div><p className={cn('text-sm font-bold', a.sentiment >= 80 ? 'text-success' : 'text-warning')}>{a.sentiment}%</p><p className="text-[9px] text-muted-foreground">Positive</p></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Sentiment Tab */}
        <TabsContent value="sentiment" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Sentiment Trend */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Sentiment Trend</CardTitle>
                <CardDescription className="text-xs">Weekly customer sentiment distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={sentimentTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="week" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} unit="%" />
                      <RechartsTooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="positive" name="Positive" stroke="hsl(var(--success))" fill="hsl(var(--success))" fillOpacity={0.2} stackId="1" strokeWidth={2} />
                      <Area type="monotone" dataKey="neutral" name="Neutral" stroke="hsl(var(--muted-foreground))" fill="hsl(var(--muted-foreground))" fillOpacity={0.1} stackId="1" strokeWidth={2} />
                      <Area type="monotone" dataKey="negative" name="Negative" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.15} stackId="1" strokeWidth={2} />
                      <Legend />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Sentiment Summary */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Sentiment Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Positive', value: 72, icon: ThumbsUp, color: 'text-success', bg: 'bg-success/10' },
                  { label: 'Neutral', value: 19, icon: Minus, color: 'text-muted-foreground', bg: 'bg-muted' },
                  { label: 'Negative', value: 9, icon: ThumbsDown, color: 'text-destructive', bg: 'bg-destructive/10' },
                ].map(s => (
                  <div key={s.label} className="p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className={cn('p-1.5 rounded-lg', s.bg)}><s.icon className={cn('w-3.5 h-3.5', s.color)} /></div>
                        <span className="text-sm font-medium">{s.label}</span>
                      </div>
                      <span className={cn('text-lg font-bold', s.color)}>{s.value}%</span>
                    </div>
                    <Progress value={s.value} className="h-2" />
                  </div>
                ))}

                <Separator />

                {/* Top Concerns */}
                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5 text-warning" />Top Customer Concerns</h4>
                  <div className="space-y-2">
                    {[
                      { issue: 'Claim processing delays', count: 34, trend: 'up' },
                      { issue: 'Premium amount queries', count: 28, trend: 'down' },
                      { issue: 'Document requirements', count: 22, trend: 'up' },
                      { issue: 'Portal access issues', count: 15, trend: 'down' },
                    ].map(concern => (
                      <div key={concern.issue} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/30 transition-colors">
                        <span className="text-xs">{concern.issue}</span>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="text-[10px]">{concern.count}</Badge>
                          {concern.trend === 'up' ? <ArrowUpRight className="w-3 h-3 text-destructive" /> : <TrendingUp className="w-3 h-3 text-success rotate-180" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* CSAT Score */}
                <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-center">
                  <p className="text-xs text-muted-foreground">Overall CSAT Score</p>
                  <p className="text-3xl font-bold text-primary">4.6<span className="text-base font-normal text-muted-foreground">/5</span></p>
                  <p className="text-[10px] text-success font-medium">+0.3 vs last month</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
