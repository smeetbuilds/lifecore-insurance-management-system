/**
 * Communication Center Component
 * Created and Designed by Aahav Labs
 * https://aahavlabs.in | https://insurevisor-crm.aahavlabs.in
 */
import React, { useState } from 'react';
import {
  Mail,
  MessageSquare,
  Phone,
  Send,
  Clock,
  User,
  FileText,
  Plus,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Calendar,
  Bell,
  Edit,
  Trash2,
  Copy
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';

interface Activity {
  id: string;
  type: 'email' | 'call' | 'sms' | 'meeting' | 'note';
  customer: string;
  subject: string;
  content: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'scheduled';
  user: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  category: string;
}

const initialActivities: Activity[] = [
  {
    id: '1',
    type: 'email',
    customer: 'John Smith',
    subject: 'Policy Renewal Reminder',
    content: 'Sent renewal reminder for policy #POL-2024-001',
    timestamp: '2024-07-15 10:30 AM',
    status: 'completed',
    user: 'Sarah J.'
  },
  {
    id: '2',
    type: 'call',
    customer: 'Maria Garcia',
    subject: 'Claims Follow-up',
    content: 'Discussed claim status and next steps',
    timestamp: '2024-07-15 09:15 AM',
    status: 'completed',
    user: 'Mike C.'
  },
  {
    id: '3',
    type: 'meeting',
    customer: 'Robert Wilson',
    subject: 'Policy Review Meeting',
    content: 'Scheduled meeting for comprehensive policy review',
    timestamp: '2024-07-16 02:00 PM',
    status: 'scheduled',
    user: 'Sarah J.'
  },
  {
    id: '4',
    type: 'sms',
    customer: 'Emily Davis',
    subject: 'Payment Confirmation',
    content: 'Sent payment confirmation SMS',
    timestamp: '2024-07-14 03:45 PM',
    status: 'completed',
    user: 'Lisa R.'
  },
  {
    id: '5',
    type: 'note',
    customer: 'James Brown',
    subject: 'Customer Preference Update',
    content: 'Customer prefers email communication only',
    timestamp: '2024-07-14 11:00 AM',
    status: 'completed',
    user: 'Mike C.'
  }
];

const emailTemplates: EmailTemplate[] = [
  {
    id: '1',
    name: 'Welcome Email',
    subject: 'Welcome to InsureVisor - Your Policy Details',
    content: 'Dear {customer_name},\n\nWelcome to InsureVisor! We are delighted to have you as our valued customer.\n\nYour policy number is: {policy_number}\n\nBest regards,\nInsureVisor Team',
    category: 'onboarding'
  },
  {
    id: '2',
    name: 'Renewal Reminder',
    subject: 'Your Policy Renewal is Due - Action Required',
    content: 'Dear {customer_name},\n\nYour policy {policy_number} is due for renewal on {renewal_date}.\n\nPlease contact us or log in to your portal to renew.\n\nBest regards,\nInsureVisor Team',
    category: 'renewal'
  },
  {
    id: '3',
    name: 'Claim Status Update',
    subject: 'Update on Your Claim - {claim_number}',
    content: 'Dear {customer_name},\n\nWe wanted to update you on the status of your claim {claim_number}.\n\nCurrent Status: {claim_status}\n\nBest regards,\nInsureVisor Team',
    category: 'claims'
  },
  {
    id: '4',
    name: 'Payment Confirmation',
    subject: 'Payment Received - Thank You!',
    content: 'Dear {customer_name},\n\nWe have received your payment of {amount} for policy {policy_number}.\n\nThank you for your continued trust.\n\nBest regards,\nInsureVisor Team',
    category: 'billing'
  }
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
    email: 'bg-primary/10 text-primary',
    call: 'bg-success/10 text-success',
    sms: 'bg-secondary/10 text-secondary',
    meeting: 'bg-warning/10 text-warning',
    note: 'bg-muted text-muted-foreground'
  };
  return variants[type] || variants.email;
};

const getStatusBadge = (status: string) => {
  const variants: Record<string, string> = {
    completed: 'bg-success/10 text-success',
    pending: 'bg-warning/10 text-warning',
    scheduled: 'bg-primary/10 text-primary'
  };
  return variants[status] || variants.pending;
};

export const CommunicationCenter: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>(initialActivities);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [composeOpen, setComposeOpen] = useState(false);
  const [newActivity, setNewActivity] = useState({
    type: 'email' as Activity['type'],
    customer: '',
    subject: '',
    content: ''
  });

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = 
      activity.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || activity.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleSendCommunication = () => {
    if (!newActivity.customer || !newActivity.subject) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const activity: Activity = {
      id: Date.now().toString(),
      ...newActivity,
      timestamp: new Date().toLocaleString(),
      status: 'completed',
      user: 'Current User'
    };

    setActivities([activity, ...activities]);
    setComposeOpen(false);
    setNewActivity({ type: 'email', customer: '', subject: '', content: '' });
    
    toast({
      title: "Success",
      description: `${newActivity.type.charAt(0).toUpperCase() + newActivity.type.slice(1)} sent successfully!`
    });
  };

  const handleUseTemplate = (template: EmailTemplate) => {
    setNewActivity({
      type: 'email',
      customer: '',
      subject: template.subject,
      content: template.content
    });
    setComposeOpen(true);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">Communication Center</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm lg:text-base">
            Manage all customer communications and activity history
          </p>
        </div>
        <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              New Communication
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Compose Communication</DialogTitle>
              <DialogDescription>
                Send a new message or log a communication activity
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select 
                  value={newActivity.type} 
                  onValueChange={(value: Activity['type']) => setNewActivity({ ...newActivity, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="call">Phone Call</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                    <SelectItem value="note">Note</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Customer</Label>
                <Input 
                  placeholder="Enter customer name"
                  value={newActivity.customer}
                  onChange={(e) => setNewActivity({ ...newActivity, customer: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input 
                  placeholder="Enter subject"
                  value={newActivity.subject}
                  onChange={(e) => setNewActivity({ ...newActivity, subject: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Content</Label>
                <Textarea 
                  placeholder="Enter message content"
                  rows={5}
                  value={newActivity.content}
                  onChange={(e) => setNewActivity({ ...newActivity, content: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setComposeOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSendCommunication}>
                <Send className="w-4 h-4 mr-2" />
                Send
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Emails Sent</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">1,247</p>
              </div>
              <Mail className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Calls Made</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-success">456</p>
              </div>
              <Phone className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">SMS Sent</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-secondary">892</p>
              </div>
              <MessageSquare className="w-6 h-6 sm:w-8 sm:h-8 text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Scheduled</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-warning">23</p>
              </div>
              <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="timeline" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 h-auto">
          <TabsTrigger value="timeline" className="text-xs sm:text-sm py-2">Activity Timeline</TabsTrigger>
          <TabsTrigger value="templates" className="text-xs sm:text-sm py-2">Email Templates</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm py-2">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg">Communication History</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Complete timeline of all customer interactions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search activities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full sm:w-[150px]">
                      <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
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
              </div>

              <div className="space-y-4">
                {filteredActivities.map((activity, index) => (
                  <div 
                    key={activity.id}
                    className={`flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border ${
                      index === 0 ? 'bg-accent/50' : 'bg-card'
                    }`}
                  >
                    <div className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center ${getTypeBadge(activity.type)}`}>
                      {getTypeIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 mb-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm">{activity.customer}</span>
                          <Badge variant="outline" className={`text-xs ${getTypeBadge(activity.type)}`}>
                            {activity.type}
                          </Badge>
                          <Badge variant="outline" className={`text-xs ${getStatusBadge(activity.status)}`}>
                            {activity.status}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">{activity.timestamp}</span>
                      </div>
                      <p className="font-medium text-sm text-foreground">{activity.subject}</p>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-2">{activity.content}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <User className="w-3 h-3" />
                        <span>by {activity.user}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base sm:text-lg">Email Templates</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Pre-built templates for common communications
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  New Template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {emailTemplates.map((template) => (
                  <Card key={template.id} className="border-2 hover:border-primary/50 transition-colors">
                    <CardHeader className="p-3 sm:p-4 pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-medium">{template.name}</CardTitle>
                        <Badge variant="outline" className="text-xs capitalize">{template.category}</Badge>
                      </div>
                      <CardDescription className="text-xs line-clamp-1">
                        {template.subject}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-3 sm:p-4 pt-0">
                      <p className="text-xs text-muted-foreground line-clamp-3 mb-3">
                        {template.content}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1 text-xs"
                          onClick={() => handleUseTemplate(template)}
                        >
                          <Send className="w-3 h-3 mr-1" />
                          Use
                        </Button>
                        <Button variant="ghost" size="sm" className="text-xs">
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-xs">
                          <Edit className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Engagement Metrics */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-base sm:text-lg">Engagement Metrics</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Communication effectiveness overview</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Email Open Rate', value: 68, target: 60, color: 'bg-primary' },
                  { label: 'SMS Response Rate', value: 42, target: 35, color: 'bg-success' },
                  { label: 'Call Connect Rate', value: 78, target: 70, color: 'bg-warning' },
                  { label: 'Meeting Attendance', value: 91, target: 85, color: 'bg-secondary' },
                ].map((m, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{m.label}</span>
                      <span className={m.value >= m.target ? 'text-success font-bold' : 'text-warning font-bold'}>{m.value}%</span>
                    </div>
                    <div className="relative">
                      <Progress value={m.value} className="h-2" />
                      <div className="absolute top-0 w-0.5 h-2 bg-destructive/60" style={{ left: `${m.target}%` }} />
                    </div>
                    <p className="text-[10px] text-muted-foreground">Target: {m.target}%</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Channel Distribution */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-base sm:text-lg">Channel Distribution</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Communications by channel this month</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { channel: 'Email', count: 1247, pct: 48, icon: Mail, color: 'text-primary bg-primary/10' },
                  { channel: 'Phone', count: 456, pct: 18, icon: Phone, color: 'text-success bg-success/10' },
                  { channel: 'SMS', count: 892, pct: 34, icon: MessageSquare, color: 'text-secondary bg-secondary/10' },
                ].map((ch, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${ch.color}`}>
                      <ch.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{ch.channel}</span>
                        <span className="text-sm font-bold">{ch.count.toLocaleString()}</span>
                      </div>
                      <Progress value={ch.pct} className="h-1.5" />
                    </div>
                    <Badge variant="outline" className="text-xs">{ch.pct}%</Badge>
                  </div>
                ))}

                <div className="pt-3 border-t">
                  <h4 className="font-medium mb-3 text-sm">Peak Hours</h4>
                  <div className="grid grid-cols-6 gap-1">
                    {['9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM'].map((h, i) => {
                      const intensity = [45, 72, 88, 60, 55, 78, 92, 85, 65, 40, 25, 15][i];
                      return (
                        <div key={h} className="text-center">
                          <div className={`h-8 rounded-sm mb-1 transition-colors ${
                            intensity >= 80 ? 'bg-primary/60' : intensity >= 50 ? 'bg-primary/30' : 'bg-primary/10'
                          }`} />
                          <span className="text-[9px] text-muted-foreground">{h}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Response Time Tracker */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                  <Clock className="w-4 h-4 text-warning" />
                  Response Times
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { agent: 'Sarah J.', avgTime: '8 min', responses: 342, rating: 4.8 },
                  { agent: 'Mike C.', avgTime: '12 min', responses: 287, rating: 4.6 },
                  { agent: 'Lisa R.', avgTime: '6 min', responses: 412, rating: 4.9 },
                  { agent: 'David P.', avgTime: '15 min', responses: 198, rating: 4.3 },
                ].map((a, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">{a.agent.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{a.agent}</p>
                      <p className="text-xs text-muted-foreground">{a.responses} responses</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{a.avgTime}</p>
                      <div className="flex items-center gap-0.5">
                        <span className="text-[10px] text-warning">★</span>
                        <span className="text-[10px] font-medium">{a.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Scheduled Messages */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  Scheduled Messages
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { to: 'Maria Garcia', type: 'email', subject: 'Renewal Reminder', scheduledFor: 'Jul 18, 9:00 AM' },
                  { to: 'Robert Wilson', type: 'sms', subject: 'Payment Due', scheduledFor: 'Jul 18, 2:00 PM' },
                  { to: 'Emily Davis', type: 'email', subject: 'Welcome Package', scheduledFor: 'Jul 19, 10:00 AM' },
                  { to: 'James Brown', type: 'call', subject: 'Policy Review', scheduledFor: 'Jul 20, 11:00 AM' },
                ].map((msg, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getTypeBadge(msg.type)}`}>
                      {getTypeIcon(msg.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{msg.subject}</p>
                      <p className="text-xs text-muted-foreground">To: {msg.to}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-muted-foreground">{msg.scheduledFor}</p>
                      <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary">Scheduled</Badge>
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
