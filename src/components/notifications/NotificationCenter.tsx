import React, { useState } from 'react';
import { Bell, Check, CheckCheck, Filter, Trash2, ExternalLink, Clock, AlertTriangle, FileText, Users, DollarSign, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: 'claim' | 'policy' | 'payment' | 'customer' | 'alert' | 'system';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  actionPath?: string;
}

const initialNotifications: Notification[] = [
  { id: '1', title: 'Urgent: High-value claim submitted', description: 'CLM-2024-089 — $450,000 life claim requires immediate review.', time: '2 min ago', read: false, type: 'claim', priority: 'urgent', actionPath: '/claims/processing' },
  { id: '2', title: 'Policy renewal batch expiring', description: '12 policies in Batch #47 expire within 7 days. Auto-renewal pending approval.', time: '18 min ago', read: false, type: 'policy', priority: 'high', actionPath: '/policy-admin/renewals' },
  { id: '3', title: 'Premium payment received', description: 'Monthly premium of ₹2,84,750 collected from Batch #46.', time: '1 hour ago', read: false, type: 'payment', priority: 'low', actionPath: '/policy-admin/premium' },
  { id: '4', title: 'Fraud alert: Suspicious pattern', description: 'AI detected duplicate claim submissions from region R-12.', time: '2 hours ago', read: true, type: 'alert', priority: 'high', actionPath: '/claims/fraud' },
  { id: '5', title: 'New agent onboarded', description: 'Agent Priya Sharma (AG-2024-078) has completed KYC verification.', time: '3 hours ago', read: true, type: 'customer', priority: 'medium', actionPath: '/crm/agents' },
  { id: '6', title: 'Underwriting review complete', description: 'Application #4521 approved — Whole Life ₹25L coverage.', time: '4 hours ago', read: true, type: 'policy', priority: 'medium', actionPath: '/policy-admin/underwriting' },
  { id: '7', title: 'System maintenance scheduled', description: 'Planned downtime on March 15, 2:00 AM – 4:00 AM IST.', time: '5 hours ago', read: true, type: 'system', priority: 'low' },
  { id: '8', title: 'Monthly regulatory report due', description: 'IRDAI compliance report for February is pending submission.', time: '6 hours ago', read: false, type: 'alert', priority: 'high', actionPath: '/analytics/regulatory' },
];

const typeIcons: Record<string, React.ReactNode> = {
  claim: <Shield className="w-4 h-4" />,
  policy: <FileText className="w-4 h-4" />,
  payment: <DollarSign className="w-4 h-4" />,
  customer: <Users className="w-4 h-4" />,
  alert: <AlertTriangle className="w-4 h-4" />,
  system: <Clock className="w-4 h-4" />,
};

const typeColors: Record<string, string> = {
  claim: 'bg-warning/10 text-warning',
  policy: 'bg-primary/10 text-primary',
  payment: 'bg-success/10 text-success',
  customer: 'bg-accent text-accent-foreground',
  alert: 'bg-destructive/10 text-destructive',
  system: 'bg-muted text-muted-foreground',
};

const priorityColors: Record<string, string> = {
  urgent: 'bg-destructive text-destructive-foreground',
  high: 'bg-warning/15 text-warning border-warning/30',
  medium: 'bg-primary/10 text-primary border-primary/20',
  low: 'bg-muted text-muted-foreground',
};

export const NotificationCenter: React.FC = () => {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  const unreadCount = notifications.filter(n => !n.read).length;

  const filtered = filter === 'unread' 
    ? notifications.filter(n => !n.read) 
    : notifications;

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleAction = (n: Notification) => {
    markAsRead(n.id);
    if (n.actionPath) navigate(n.actionPath);
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="relative h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 p-0 hover:bg-muted/50 focus-enhanced">
          <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
          {unreadCount > 0 && (
            <Badge variant="destructive" className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-4 h-4 sm:w-5 sm:h-5 p-0 flex items-center justify-center text-[9px] sm:text-[10px] animate-pulse">
              {unreadCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-4 pt-4 pb-2 border-b">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-bold flex items-center gap-2">
              Notifications
              {unreadCount > 0 && (
                <Badge variant="secondary" className="text-xs">{unreadCount} new</Badge>
              )}
            </SheetTitle>
            <Button variant="ghost" size="sm" className="text-xs text-primary h-7" onClick={markAllRead}>
              <CheckCheck className="w-3.5 h-3.5 mr-1" />
              Mark all read
            </Button>
          </div>
          <div className="flex gap-1 mt-2">
            <Button variant={filter === 'all' ? 'default' : 'outline'} size="sm" className="h-7 text-xs rounded-full" onClick={() => setFilter('all')}>All</Button>
            <Button variant={filter === 'unread' ? 'default' : 'outline'} size="sm" className="h-7 text-xs rounded-full" onClick={() => setFilter('unread')}>
              Unread ({unreadCount})
            </Button>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="divide-y">
            {filtered.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground text-sm">
                <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No {filter === 'unread' ? 'unread ' : ''}notifications</p>
              </div>
            ) : (
              filtered.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    'px-4 py-3 flex gap-3 hover:bg-muted/30 transition-colors cursor-pointer group',
                    !n.read && 'bg-primary/[0.03]'
                  )}
                  onClick={() => handleAction(n)}
                >
                  <div className={cn('mt-0.5 p-2 rounded-lg flex-shrink-0', typeColors[n.type])}>
                    {typeIcons[n.type]}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className={cn('text-sm leading-tight', !n.read ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground')}>
                        {n.title}
                      </p>
                      {!n.read && <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{n.description}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground">{n.time}</span>
                      {n.priority !== 'low' && (
                        <Badge variant="outline" className={cn('text-[9px] py-0 px-1.5 h-4', priorityColors[n.priority])}>
                          {n.priority}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={(e) => { e.stopPropagation(); markAsRead(n.id); }}>
                      <Check className="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={(e) => { e.stopPropagation(); deleteNotification(n.id); }}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};
