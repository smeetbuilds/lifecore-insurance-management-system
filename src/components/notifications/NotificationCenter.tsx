import React, { useState, useEffect, useCallback } from 'react';
import { Bell, Check, CheckCheck, Trash2, Clock, AlertTriangle, FileText, Users, DollarSign, Shield, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
  timestamp: number;
  read: boolean;
  type: 'claim' | 'policy' | 'payment' | 'customer' | 'alert' | 'system' | 'sla' | 'renewal';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  actionPath?: string;
}

const initialNotifications: Notification[] = [
  { id: '1', title: '🚨 SLA Breach: CLM-2024-0041', description: 'Death claim investigation has exceeded 30-day SLA. Immediate escalation required.', time: '2 min ago', timestamp: Date.now() - 120000, read: false, type: 'sla', priority: 'urgent', actionPath: '/claims/timeline' },
  { id: '2', title: 'Overdue Renewal: TL-2024-0001', description: 'Rajesh Kumar\'s Term Life premium of ₹28,475 is due today. Send reminder now.', time: '5 min ago', timestamp: Date.now() - 300000, read: false, type: 'renewal', priority: 'high', actionPath: '/policy-admin/renewal-tracker' },
  { id: '3', title: 'Pending Claim: Critical Illness', description: 'CLM-2024-0063 — Meera Singh\'s critical illness claim (₹10L) awaiting medical panel review.', time: '18 min ago', timestamp: Date.now() - 1080000, read: false, type: 'claim', priority: 'high', actionPath: '/claims/timeline' },
  { id: '4', title: 'Policy Lapse Warning', description: 'Vikram Singh\'s ULIP policy UL-2024-0033 has lapsed. Grace period expired 62 days ago.', time: '30 min ago', timestamp: Date.now() - 1800000, read: false, type: 'renewal', priority: 'urgent', actionPath: '/policy-admin/renewal-tracker' },
  { id: '5', title: 'Fraud Alert: Duplicate Pattern', description: 'AI detected duplicate claim submissions from region R-12. 3 claims flagged.', time: '1 hour ago', timestamp: Date.now() - 3600000, read: false, type: 'alert', priority: 'high', actionPath: '/claims/fraud' },
  { id: '6', title: 'SLA Warning: Settlement Pending', description: 'Sneha Patel\'s maturity claim CLM-2024-0055 settlement processing for 5+ days.', time: '1.5 hours ago', timestamp: Date.now() - 5400000, read: true, type: 'sla', priority: 'medium', actionPath: '/claims/settlement' },
  { id: '7', title: 'Premium Collected: Batch #46', description: 'Monthly premium of ₹2,84,750 collected from 12 policies.', time: '2 hours ago', timestamp: Date.now() - 7200000, read: true, type: 'payment', priority: 'low', actionPath: '/policy-admin/premium' },
  { id: '8', title: 'Renewal Batch Expiring', description: '8 policies in Batch #47 expire within 7 days. Auto-renewal pending approval.', time: '3 hours ago', timestamp: Date.now() - 10800000, read: true, type: 'renewal', priority: 'high', actionPath: '/policy-admin/renewals' },
  { id: '9', title: 'Underwriting Approved', description: 'Application #4521 — Whole Life ₹25L coverage approved for Priya Sharma.', time: '4 hours ago', timestamp: Date.now() - 14400000, read: true, type: 'policy', priority: 'medium', actionPath: '/policy-admin/underwriting' },
  { id: '10', title: 'Monthly IRDAI Report Due', description: 'Regulatory compliance report for February pending submission. Deadline: March 15.', time: '5 hours ago', timestamp: Date.now() - 18000000, read: true, type: 'alert', priority: 'high', actionPath: '/analytics/regulatory' },
];

// Real-time alert generators
const realtimeAlerts = [
  { title: '⏰ SLA Alert: Investigation Overdue', description: 'Claim CLM-2024-0041 field investigation report overdue by 3 days.', type: 'sla' as const, priority: 'urgent' as const, actionPath: '/claims/timeline' },
  { title: '🔔 Renewal Due Tomorrow', description: 'Priya Sharma\'s Whole Life premium of ₹42,500 due tomorrow.', type: 'renewal' as const, priority: 'high' as const, actionPath: '/policy-admin/renewal-tracker' },
  { title: '📋 New Claim Filed', description: 'Maturity claim filed for policy MB-2024-0091. Amount: ₹8,50,000.', type: 'claim' as const, priority: 'medium' as const, actionPath: '/claims/processing' },
  { title: '⚠️ Grace Period Ending', description: 'Kavita Reddy\'s policy WL-2024-0089 grace period ends in 2 days.', type: 'renewal' as const, priority: 'high' as const, actionPath: '/policy-admin/renewal-tracker' },
  { title: '🚨 SLA Breach Imminent', description: 'Critical illness claim CLM-2024-0063 — only 48 hours before SLA breach.', type: 'sla' as const, priority: 'urgent' as const, actionPath: '/claims/timeline' },
  { title: '💰 Large Premium Pending', description: 'Endowment premium of ₹75,000 for Deepak Verma due in 3 days.', type: 'renewal' as const, priority: 'medium' as const, actionPath: '/policy-admin/renewal-tracker' },
  { title: '🔍 Fraud Score Elevated', description: 'Claim CLM-2024-0072 fraud risk score increased to 78/100.', type: 'alert' as const, priority: 'high' as const, actionPath: '/claims/fraud' },
  { title: '📄 Document Missing', description: 'FIR copy still pending for death claim CLM-2024-0041 after 10 days.', type: 'claim' as const, priority: 'high' as const, actionPath: '/claims/timeline' },
];

const typeIcons: Record<string, React.ReactNode> = {
  claim: <Shield className="w-4 h-4" />,
  policy: <FileText className="w-4 h-4" />,
  payment: <DollarSign className="w-4 h-4" />,
  customer: <Users className="w-4 h-4" />,
  alert: <AlertTriangle className="w-4 h-4" />,
  system: <Clock className="w-4 h-4" />,
  sla: <Clock className="w-4 h-4" />,
  renewal: <RefreshCw className="w-4 h-4" />,
};

const typeColors: Record<string, string> = {
  claim: 'bg-warning/10 text-warning',
  policy: 'bg-primary/10 text-primary',
  payment: 'bg-success/10 text-success',
  customer: 'bg-accent text-accent-foreground',
  alert: 'bg-destructive/10 text-destructive',
  system: 'bg-muted text-muted-foreground',
  sla: 'bg-destructive/15 text-destructive',
  renewal: 'bg-warning/15 text-warning',
};

const priorityColors: Record<string, string> = {
  urgent: 'bg-destructive text-destructive-foreground',
  high: 'bg-warning/15 text-warning border-warning/30',
  medium: 'bg-primary/10 text-primary border-primary/20',
  low: 'bg-muted text-muted-foreground',
};

const typeLabels: Record<string, string> = {
  all: 'All',
  sla: 'SLA',
  renewal: 'Renewals',
  claim: 'Claims',
  alert: 'Alerts',
};

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export const NotificationCenter: React.FC = () => {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [typeFilter, setTypeFilter] = useState('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter(n => !n.read).length;
  const urgentCount = notifications.filter(n => !n.read && (n.priority === 'urgent' || n.type === 'sla')).length;

  // Real-time alert simulation
  useEffect(() => {
    let alertIndex = 0;
    const interval = setInterval(() => {
      const template = realtimeAlerts[alertIndex % realtimeAlerts.length];
      const newNotif: Notification = {
        id: `rt-${Date.now()}`,
        ...template,
        time: 'Just now',
        timestamp: Date.now(),
        read: false,
      };

      setNotifications(prev => [newNotif, ...prev].slice(0, 50)); // Keep max 50

      // Show toast for urgent/high priority
      if (template.priority === 'urgent' || template.priority === 'high') {
        toast(template.title, {
          description: template.description,
          action: template.actionPath ? {
            label: 'View',
            onClick: () => navigate(template.actionPath!),
          } : undefined,
        });
      }

      alertIndex++;
    }, 45000); // Every 45 seconds

    return () => clearInterval(interval);
  }, [navigate]);

  // Update relative times
  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications(prev => prev.map(n => ({ ...n, time: timeAgo(n.timestamp) })));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const filtered = notifications.filter(n => {
    if (typeFilter === 'all') return true;
    return n.type === typeFilter;
  });

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const handleAction = (n: Notification) => {
    markAsRead(n.id);
    if (n.actionPath) {
      setIsOpen(false);
      navigate(n.actionPath);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="relative h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 p-0 hover:bg-muted/50 focus-enhanced">
          <Bell className={cn('w-4 h-4 sm:w-5 sm:h-5', urgentCount > 0 && 'animate-bounce')} />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className={cn(
                'absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-4 h-4 sm:w-5 sm:h-5 p-0 flex items-center justify-center text-[9px] sm:text-[10px]',
                urgentCount > 0 ? 'animate-pulse' : ''
              )}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-4 pt-4 pb-2 border-b space-y-3">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-bold flex items-center gap-2">
              Notifications
              {unreadCount > 0 && (
                <Badge variant="secondary" className="text-xs">{unreadCount} new</Badge>
              )}
              {urgentCount > 0 && (
                <Badge variant="destructive" className="text-xs animate-pulse">{urgentCount} urgent</Badge>
              )}
            </SheetTitle>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setSoundEnabled(!soundEnabled)} title={soundEnabled ? 'Mute' : 'Unmute'}>
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-muted-foreground" />}
              </Button>
              <Button variant="ghost" size="sm" className="text-xs text-primary h-7 px-2" onClick={markAllRead}>
                <CheckCheck className="w-3.5 h-3.5 mr-1" /> Read all
              </Button>
            </div>
          </div>

          {/* Type filters */}
          <div className="flex gap-1 flex-wrap">
            {Object.entries(typeLabels).map(([key, label]) => {
              const count = key === 'all' ? unreadCount : notifications.filter(n => n.type === key && !n.read).length;
              return (
                <Button
                  key={key}
                  variant={typeFilter === key ? 'default' : 'outline'}
                  size="sm"
                  className="h-7 text-[11px] rounded-full px-2.5"
                  onClick={() => setTypeFilter(key)}
                >
                  {label}
                  {count > 0 && <span className="ml-1 text-[10px] opacity-70">({count})</span>}
                </Button>
              );
            })}
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="divide-y">
            {filtered.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground text-sm">
                <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No {typeFilter !== 'all' ? typeLabels[typeFilter]?.toLowerCase() + ' ' : ''}notifications</p>
              </div>
            ) : (
              filtered.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    'px-4 py-3 flex gap-3 hover:bg-muted/30 transition-colors cursor-pointer group',
                    !n.read && 'bg-primary/[0.03]',
                    !n.read && n.priority === 'urgent' && 'bg-destructive/[0.04] border-l-2 border-l-destructive'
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
                      <Badge variant="outline" className={cn('text-[9px] py-0 px-1.5 h-4', priorityColors[n.priority])}>
                        {n.priority}
                      </Badge>
                      <Badge variant="outline" className="text-[9px] py-0 px-1.5 h-4">
                        {n.type === 'sla' ? 'SLA' : n.type}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                    {!n.read && (
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={(e) => { e.stopPropagation(); markAsRead(n.id); }} title="Mark read">
                        <Check className="w-3 h-3" />
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={(e) => { e.stopPropagation(); deleteNotification(n.id); }} title="Delete">
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="p-3 border-t flex justify-between items-center">
            <span className="text-[11px] text-muted-foreground">{notifications.length} total notifications</span>
            <Button variant="ghost" size="sm" className="text-xs text-destructive h-7" onClick={clearAll}>
              <Trash2 className="w-3 h-3 mr-1" /> Clear All
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
