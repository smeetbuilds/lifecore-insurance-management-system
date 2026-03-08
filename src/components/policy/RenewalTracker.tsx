import React, { useState } from 'react';
import { RefreshCw, AlertTriangle, CheckCircle, Clock, Search, Filter, Bell, Download, Phone, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { exportToCSV, exportToPDF } from '@/lib/exportUtils';
import { useCurrency } from '@/contexts/CurrencyContext';

interface RenewalItem {
  id: string;
  policyNumber: string;
  customerName: string;
  phone: string;
  product: string;
  premium: number;
  dueDate: string;
  status: 'upcoming' | 'due_today' | 'overdue' | 'grace_period' | 'renewed' | 'lapsed';
  remindersSent: number;
  lastReminder?: string;
  agentName: string;
  daysUntilDue: number;
}

const mockRenewals: RenewalItem[] = [
  { id: '1', policyNumber: 'TL-2024-0001', customerName: 'Rajesh Kumar', phone: '+91 98765 43210', product: 'Term Life', premium: 28475, dueDate: '2025-01-15', status: 'due_today', remindersSent: 3, lastReminder: '2025-01-14', agentName: 'Sarah Johnson', daysUntilDue: 0 },
  { id: '2', policyNumber: 'WL-2024-0045', customerName: 'Priya Sharma', phone: '+91 87654 32109', product: 'Whole Life', premium: 42500, dueDate: '2025-01-20', status: 'upcoming', remindersSent: 1, lastReminder: '2025-01-10', agentName: 'Mike Chen', daysUntilDue: 5 },
  { id: '3', policyNumber: 'EN-2024-0078', customerName: 'Amit Patel', phone: '+91 76543 21098', product: 'Endowment', premium: 65000, dueDate: '2024-12-28', status: 'grace_period', remindersSent: 4, lastReminder: '2025-01-05', agentName: 'Lisa Rodriguez', daysUntilDue: -18 },
  { id: '4', policyNumber: 'TL-2024-0102', customerName: 'Sunita Devi', phone: '+91 65432 10987', product: 'Term Life', premium: 15200, dueDate: '2025-02-01', status: 'upcoming', remindersSent: 0, agentName: 'Sarah Johnson', daysUntilDue: 17 },
  { id: '5', policyNumber: 'UL-2024-0033', customerName: 'Vikram Singh', phone: '+91 54321 09876', product: 'ULIP', premium: 50000, dueDate: '2024-11-15', status: 'lapsed', remindersSent: 5, lastReminder: '2024-12-15', agentName: 'Mike Chen', daysUntilDue: -62 },
  { id: '6', policyNumber: 'WL-2024-0089', customerName: 'Kavita Reddy', phone: '+91 43210 98765', product: 'Whole Life', premium: 35000, dueDate: '2024-12-20', status: 'overdue', remindersSent: 3, lastReminder: '2025-01-02', agentName: 'Lisa Rodriguez', daysUntilDue: -26 },
  { id: '7', policyNumber: 'EN-2024-0112', customerName: 'Deepak Verma', phone: '+91 32109 87654', product: 'Endowment', premium: 75000, dueDate: '2025-01-10', status: 'renewed', remindersSent: 2, lastReminder: '2025-01-08', agentName: 'Sarah Johnson', daysUntilDue: -5 },
  { id: '8', policyNumber: 'TL-2024-0155', customerName: 'Anita Gupta', phone: '+91 21098 76543', product: 'Term Life', premium: 22000, dueDate: '2025-01-25', status: 'upcoming', remindersSent: 1, lastReminder: '2025-01-12', agentName: 'Mike Chen', daysUntilDue: 10 },
];

// formatCurrency moved to component body via useCurrency hook
const formatDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  upcoming: { label: 'Upcoming', color: 'bg-primary/10 text-primary', icon: Clock },
  due_today: { label: 'Due Today', color: 'bg-warning/20 text-warning', icon: AlertTriangle },
  overdue: { label: 'Overdue', color: 'bg-destructive/10 text-destructive', icon: AlertTriangle },
  grace_period: { label: 'Grace Period', color: 'bg-accent text-accent-foreground', icon: Clock },
  renewed: { label: 'Renewed', color: 'bg-success/10 text-success', icon: CheckCircle },
  lapsed: { label: 'Lapsed', color: 'bg-destructive/20 text-destructive', icon: AlertTriangle },
};

export const RenewalTracker: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { formatCurrency } = useCurrency();
  const [renewals, setRenewals] = useState(mockRenewals);

  const filtered = renewals.filter(r => {
    const matchSearch = r.policyNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total: renewals.length,
    dueToday: renewals.filter(r => r.status === 'due_today').length,
    overdue: renewals.filter(r => r.status === 'overdue' || r.status === 'grace_period').length,
    renewed: renewals.filter(r => r.status === 'renewed').length,
    lapsed: renewals.filter(r => r.status === 'lapsed').length,
    totalPremium: renewals.filter(r => r.status !== 'renewed' && r.status !== 'lapsed').reduce((s, r) => s + r.premium, 0),
    renewalRate: Math.round((renewals.filter(r => r.status === 'renewed').length / renewals.length) * 100),
  };

  const sendReminder = (item: RenewalItem, channel: 'sms' | 'email') => {
    setRenewals(prev => prev.map(r => r.id === item.id ? { ...r, remindersSent: r.remindersSent + 1, lastReminder: new Date().toISOString().split('T')[0] } : r));
    toast({ title: `${channel.toUpperCase()} Reminder Sent`, description: `Renewal reminder sent to ${item.customerName} for ${item.policyNumber}` });
  };

  const markRenewed = (item: RenewalItem) => {
    setRenewals(prev => prev.map(r => r.id === item.id ? { ...r, status: 'renewed' as const } : r));
    toast({ title: 'Policy Renewed', description: `${item.policyNumber} marked as renewed` });
  };

  const handleExport = () => {
    const columns = [
      { key: 'policyNumber', label: 'Policy #' }, { key: 'customerName', label: 'Customer' },
      { key: 'product', label: 'Product' }, { key: 'premium', label: 'Premium' },
      { key: 'dueDate', label: 'Due Date' }, { key: 'status', label: 'Status' },
      { key: 'remindersSent', label: 'Reminders Sent' }, { key: 'agentName', label: 'Agent' },
    ];
    exportToCSV(filtered as unknown as Record<string, unknown>[], columns, 'renewal-tracker');
    toast({ title: 'Exported', description: 'Renewal data exported to CSV' });
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Renewal Tracker</h1>
          <p className="page-header-description">Track policy renewals, send reminders, and manage lapsation risk</p>
        </div>
        <Button variant="outline" onClick={handleExport}><Download className="w-4 h-4 mr-1.5" /> Export</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Renewals', value: stats.total, color: 'text-foreground' },
          { label: 'Due Today', value: stats.dueToday, color: 'text-warning' },
          { label: 'Overdue / Grace', value: stats.overdue, color: 'text-destructive' },
          { label: 'Renewed', value: stats.renewed, color: 'text-success' },
          { label: 'Lapsed', value: stats.lapsed, color: 'text-destructive' },
          { label: 'Renewal Rate', value: `${stats.renewalRate}%`, color: 'text-primary' },
        ].map(s => (
          <Card key={s.label} className="card-enhanced">
            <CardContent className="p-3 text-center">
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Premium at Risk */}
      <Card className="card-enhanced border-warning/30 bg-warning/5">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">Premium at Risk</p>
            <p className="text-xs text-muted-foreground">{stats.overdue + stats.dueToday} policies with {formatCurrency(stats.totalPremium)} pending renewal</p>
          </div>
          <Button size="sm" onClick={() => {
            filtered.filter(r => ['overdue', 'due_today', 'grace_period'].includes(r.status)).forEach(r => sendReminder(r, 'sms'));
          }}>
            <Bell className="w-4 h-4 mr-1" /> Send Bulk Reminders
          </Button>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by policy or customer..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48"><Filter className="w-4 h-4 mr-2" /><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="due_today">Due Today</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
            <SelectItem value="grace_period">Grace Period</SelectItem>
            <SelectItem value="renewed">Renewed</SelectItem>
            <SelectItem value="lapsed">Lapsed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-3">
        {filtered.map(r => {
          const sc = statusConfig[r.status];
          return (
            <Card key={r.id} className="card-enhanced">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{r.customerName}</p>
                    <p className="text-xs text-muted-foreground">{r.policyNumber} • {r.product}</p>
                  </div>
                  <Badge className={sc.color}>{sc.label}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div><span className="text-muted-foreground">Premium</span><p className="font-semibold">{formatCurrency(r.premium)}</p></div>
                  <div><span className="text-muted-foreground">Due</span><p className="font-medium">{formatDate(r.dueDate)}</p></div>
                  <div><span className="text-muted-foreground">Reminders</span><p className="font-medium">{r.remindersSent}</p></div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1 text-xs h-8" onClick={() => sendReminder(r, 'sms')}><Phone className="w-3 h-3 mr-1" /> SMS</Button>
                  <Button size="sm" variant="outline" className="flex-1 text-xs h-8" onClick={() => sendReminder(r, 'email')}><Mail className="w-3 h-3 mr-1" /> Email</Button>
                  {r.status !== 'renewed' && r.status !== 'lapsed' && (
                    <Button size="sm" className="flex-1 text-xs h-8" onClick={() => markRenewed(r)}><CheckCircle className="w-3 h-3 mr-1" /> Renew</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block">
        <Card className="card-enhanced">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Policy / Customer</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Premium</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reminders</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(r => {
                  const sc = statusConfig[r.status];
                  return (
                    <TableRow key={r.id} className={r.status === 'overdue' || r.status === 'due_today' ? 'bg-destructive/5' : ''}>
                      <TableCell>
                        <p className="font-medium text-sm">{r.customerName}</p>
                        <p className="text-xs text-muted-foreground">{r.policyNumber}</p>
                      </TableCell>
                      <TableCell className="text-sm">{r.product}</TableCell>
                      <TableCell className="font-medium text-sm">{formatCurrency(r.premium)}</TableCell>
                      <TableCell>
                        <span className="text-sm">{formatDate(r.dueDate)}</span>
                        {r.daysUntilDue < 0 && r.status !== 'renewed' && (
                          <p className="text-[11px] text-destructive">{Math.abs(r.daysUntilDue)}d overdue</p>
                        )}
                      </TableCell>
                      <TableCell><Badge className={sc.color}>{sc.label}</Badge></TableCell>
                      <TableCell>
                        <span className="text-sm">{r.remindersSent}</span>
                        {r.lastReminder && <p className="text-[11px] text-muted-foreground">Last: {formatDate(r.lastReminder)}</p>}
                      </TableCell>
                      <TableCell className="text-sm">{r.agentName}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => sendReminder(r, 'sms')} title="Send SMS">
                            <Phone className="w-3.5 h-3.5" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => sendReminder(r, 'email')} title="Send Email">
                            <Mail className="w-3.5 h-3.5" />
                          </Button>
                          {r.status !== 'renewed' && r.status !== 'lapsed' && (
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-success" onClick={() => markRenewed(r)} title="Mark Renewed">
                              <CheckCircle className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
