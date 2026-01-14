import React, { useState } from 'react';
import { 
  Bell, 
  Mail, 
  Smartphone, 
  MessageSquare, 
  AlertCircle,
  FileText,
  DollarSign,
  Users,
  Calendar,
  Shield,
  Save
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface NotificationSettingsProps {
  onClose: () => void;
}

interface NotificationPreference {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  email: boolean;
  push: boolean;
  sms: boolean;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({ onClose }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [emailDigest, setEmailDigest] = useState('daily');
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(true);
  const [quietHoursStart, setQuietHoursStart] = useState('22:00');
  const [quietHoursEnd, setQuietHoursEnd] = useState('08:00');
  
  const [preferences, setPreferences] = useState<NotificationPreference[]>([
    { id: 'claims', label: 'Claims Updates', description: 'New claims, status changes, and assignments', icon: FileText, email: true, push: true, sms: false },
    { id: 'policies', label: 'Policy Notifications', description: 'Renewals, expirations, and policy changes', icon: Shield, email: true, push: true, sms: true },
    { id: 'payments', label: 'Payment Alerts', description: 'Premium payments, refunds, and billing', icon: DollarSign, email: true, push: true, sms: true },
    { id: 'customers', label: 'Customer Activity', description: 'New customers, updates, and communications', icon: Users, email: true, push: false, sms: false },
    { id: 'reminders', label: 'Task Reminders', description: 'Upcoming deadlines and scheduled tasks', icon: Calendar, email: true, push: true, sms: false },
    { id: 'security', label: 'Security Alerts', description: 'Login attempts and security notifications', icon: AlertCircle, email: true, push: true, sms: true },
    { id: 'system', label: 'System Updates', description: 'Maintenance, new features, and announcements', icon: MessageSquare, email: true, push: false, sms: false },
  ]);

  const togglePreference = (id: string, channel: 'email' | 'push' | 'sms') => {
    setPreferences(prev => prev.map(pref => 
      pref.id === id ? { ...pref, [channel]: !pref[channel] } : pref
    ));
  };

  const toggleAllChannel = (channel: 'email' | 'push' | 'sms', enabled: boolean) => {
    setPreferences(prev => prev.map(pref => ({ ...pref, [channel]: enabled })));
  };

  const isAllEnabled = (channel: 'email' | 'push' | 'sms') => 
    preferences.every(pref => pref[channel]);

  const handleSave = async () => {
    setIsSaving(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsSaving(false);
    toast.success('Notification preferences saved');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">Notification Settings</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure how and when you receive notifications
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <div className="grid gap-4 sm:gap-6">
        {/* Channel Overview */}
        <Card>
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-lg">Notification Channels</CardTitle>
            <CardDescription>Quick toggle for all notifications by channel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Email</Label>
                    <p className="text-xs text-muted-foreground">Inbox notifications</p>
                  </div>
                </div>
                <Switch 
                  checked={isAllEnabled('email')}
                  onCheckedChange={(checked) => toggleAllChannel('email', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                    <Bell className="w-5 h-5 text-warning" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Push</Label>
                    <p className="text-xs text-muted-foreground">Browser alerts</p>
                  </div>
                </div>
                <Switch 
                  checked={isAllEnabled('push')}
                  onCheckedChange={(checked) => toggleAllChannel('push', checked)}
                />
              </div>
              
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">SMS</Label>
                    <p className="text-xs text-muted-foreground">Text messages</p>
                  </div>
                </div>
                <Switch 
                  checked={isAllEnabled('sms')}
                  onCheckedChange={(checked) => toggleAllChannel('sms', checked)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Preferences */}
        <Card>
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-lg">Notification Preferences</CardTitle>
            <CardDescription>Choose which notifications you want to receive</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Header Row */}
            <div className="hidden sm:grid sm:grid-cols-[1fr,80px,80px,80px] gap-4 px-3 text-sm font-medium text-muted-foreground">
              <span>Notification Type</span>
              <span className="text-center">Email</span>
              <span className="text-center">Push</span>
              <span className="text-center">SMS</span>
            </div>
            
            <Separator className="hidden sm:block" />
            
            {preferences.map((pref, index) => (
              <div key={pref.id}>
                <div className="flex flex-col sm:grid sm:grid-cols-[1fr,80px,80px,80px] gap-3 sm:gap-4 p-3 hover:bg-muted/50 rounded-lg transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                      <pref.icon className="w-4 h-4 text-foreground" />
                    </div>
                    <div className="min-w-0">
                      <Label className="text-sm font-medium">{pref.label}</Label>
                      <p className="text-xs text-muted-foreground truncate">{pref.description}</p>
                    </div>
                  </div>
                  
                  {/* Mobile: Horizontal toggles */}
                  <div className="flex sm:hidden items-center gap-4 ml-12">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <Switch 
                        checked={pref.email}
                        onCheckedChange={() => togglePreference(pref.id, 'email')}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-muted-foreground" />
                      <Switch 
                        checked={pref.push}
                        onCheckedChange={() => togglePreference(pref.id, 'push')}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-muted-foreground" />
                      <Switch 
                        checked={pref.sms}
                        onCheckedChange={() => togglePreference(pref.id, 'sms')}
                      />
                    </div>
                  </div>
                  
                  {/* Desktop: Grid toggles */}
                  <div className="hidden sm:flex justify-center">
                    <Switch 
                      checked={pref.email}
                      onCheckedChange={() => togglePreference(pref.id, 'email')}
                    />
                  </div>
                  <div className="hidden sm:flex justify-center">
                    <Switch 
                      checked={pref.push}
                      onCheckedChange={() => togglePreference(pref.id, 'push')}
                    />
                  </div>
                  <div className="hidden sm:flex justify-center">
                    <Switch 
                      checked={pref.sms}
                      onCheckedChange={() => togglePreference(pref.id, 'sms')}
                    />
                  </div>
                </div>
                {index < preferences.length - 1 && <Separator className="sm:hidden" />}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Email Digest Settings */}
        <Card>
          <CardHeader className="pb-3 sm:pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Email Digest</CardTitle>
                <CardDescription>Receive a summary of your notifications</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <Label className="text-sm font-medium">Digest Frequency</Label>
                <p className="text-xs text-muted-foreground">How often to receive email summaries</p>
              </div>
              <Select value={emailDigest} onValueChange={setEmailDigest}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realtime">Real-time</SelectItem>
                  <SelectItem value="hourly">Hourly</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="never">Never</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Quiet Hours */}
        <Card>
          <CardHeader className="pb-3 sm:pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <Bell className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <CardTitle className="text-lg">Quiet Hours</CardTitle>
                  <CardDescription>Pause notifications during specific times</CardDescription>
                </div>
              </div>
              <Switch 
                checked={quietHoursEnabled}
                onCheckedChange={setQuietHoursEnabled}
              />
            </div>
          </CardHeader>
          {quietHoursEnabled && (
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 space-y-2">
                  <Label className="text-sm">Start Time</Label>
                  <Select value={quietHoursStart} onValueChange={setQuietHoursStart}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 24 }, (_, i) => {
                        const hour = i.toString().padStart(2, '0');
                        return (
                          <SelectItem key={hour} value={`${hour}:00`}>
                            {hour}:00
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 space-y-2">
                  <Label className="text-sm">End Time</Label>
                  <Select value={quietHoursEnd} onValueChange={setQuietHoursEnd}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 24 }, (_, i) => {
                        const hour = i.toString().padStart(2, '0');
                        return (
                          <SelectItem key={hour} value={`${hour}:00`}>
                            {hour}:00
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Push and SMS notifications will be paused from {quietHoursStart} to {quietHoursEnd}. 
                Urgent security alerts will still be delivered.
              </p>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
};
