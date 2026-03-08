import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, TrendingUp, Users, Award, Calendar, Download, Filter, Calculator, IndianRupee, ArrowUpRight, ArrowDownRight, Trophy, Target, Clock, CheckCircle, BarChart3, ExternalLink } from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

interface CommissionRecord {
  id: string;
  agentName: string;
  policyNumber: string;
  product: string;
  premiumAmount: number;
  commissionRate: number;
  commissionAmount: number;
  date: string;
  status: 'paid' | 'pending' | 'processing';
  type: 'new_business' | 'renewal' | 'bonus' | 'override';
}

const commissionData: CommissionRecord[] = [
  { id: '1', agentName: 'Sarah Johnson', policyNumber: 'TL-2024-0089', product: 'Term Life', premiumAmount: 45000, commissionRate: 35, commissionAmount: 15750, date: '2024-07-12', status: 'paid', type: 'new_business' },
  { id: '2', agentName: 'Sarah Johnson', policyNumber: 'WL-2024-0123', product: 'Whole Life', premiumAmount: 85000, commissionRate: 40, commissionAmount: 34000, date: '2024-07-10', status: 'paid', type: 'new_business' },
  { id: '3', agentName: 'Mike Chen', policyNumber: 'EN-2024-0067', product: 'Endowment', premiumAmount: 60000, commissionRate: 30, commissionAmount: 18000, date: '2024-07-08', status: 'pending', type: 'new_business' },
  { id: '4', agentName: 'Sarah Johnson', policyNumber: 'TL-2023-0045', product: 'Term Life', premiumAmount: 28000, commissionRate: 5, commissionAmount: 1400, date: '2024-07-05', status: 'paid', type: 'renewal' },
  { id: '5', agentName: 'Lisa Rodriguez', policyNumber: 'UL-2024-0034', product: 'ULIP', premiumAmount: 120000, commissionRate: 25, commissionAmount: 30000, date: '2024-07-03', status: 'processing', type: 'new_business' },
  { id: '6', agentName: 'Mike Chen', policyNumber: 'WL-2023-0089', product: 'Whole Life', premiumAmount: 42500, commissionRate: 5, commissionAmount: 2125, date: '2024-07-01', status: 'paid', type: 'renewal' },
  { id: '7', agentName: 'David Park', policyNumber: 'TL-2024-0112', product: 'Term Life', premiumAmount: 35000, commissionRate: 35, commissionAmount: 12250, date: '2024-06-28', status: 'paid', type: 'new_business' },
  { id: '8', agentName: 'Sarah Johnson', policyNumber: '-', product: 'Quarterly Bonus', premiumAmount: 0, commissionRate: 0, commissionAmount: 25000, date: '2024-06-30', status: 'paid', type: 'bonus' },
  { id: '9', agentName: 'Priya Sharma', policyNumber: 'TL-2024-0145', product: 'Term Life', premiumAmount: 55000, commissionRate: 35, commissionAmount: 19250, date: '2024-07-14', status: 'pending', type: 'new_business' },
  { id: '10', agentName: 'Lisa Rodriguez', policyNumber: 'EN-2024-0098', product: 'Endowment', premiumAmount: 75000, commissionRate: 30, commissionAmount: 22500, date: '2024-07-11', status: 'paid', type: 'new_business' },
];

const monthlyTrend = [
  { month: 'Jan', commission: 85000, policies: 12 },
  { month: 'Feb', commission: 92000, policies: 14 },
  { month: 'Mar', commission: 78000, policies: 10 },
  { month: 'Apr', commission: 105000, policies: 16 },
  { month: 'May', commission: 118000, policies: 18 },
  { month: 'Jun', commission: 95000, policies: 13 },
  { month: 'Jul', commission: 180275, policies: 22 },
];

const commissionSlabs = [
  { product: 'Term Life', firstYear: '30-40%', renewal: '5%', bonus: '₹5,000 per 10 policies' },
  { product: 'Whole Life', firstYear: '35-45%', renewal: '5%', bonus: '₹8,000 per 10 policies' },
  { product: 'Endowment', firstYear: '25-35%', renewal: '5%', bonus: '₹6,000 per 10 policies' },
  { product: 'ULIP', firstYear: '20-30%', renewal: '2%', bonus: '₹4,000 per 10 policies' },
  { product: 'Money Back', firstYear: '25-35%', renewal: '5%', bonus: '₹5,500 per 10 policies' },
];

const commissionByType = [
  { name: 'New Business', value: 65, color: 'hsl(var(--success))' },
  { name: 'Renewal', value: 15, color: 'hsl(var(--primary))' },
  { name: 'Bonus', value: 12, color: 'hsl(var(--secondary))' },
  { name: 'Override', value: 8, color: 'hsl(var(--warning))' },
];

export const CommissionTracker: React.FC = () => {
  const navigate = useNavigate();
  const [typeFilter, setTypeFilter] = useState('all');
  const [agentFilter, setAgentFilter] = useState('all');
  const { formatCurrency } = useCurrency();

  const agents = [...new Set(commissionData.map(c => c.agentName))];
  const filtered = commissionData.filter(c =>
    (typeFilter === 'all' || c.type === typeFilter) &&
    (agentFilter === 'all' || c.agentName === agentFilter)
  );

  const totalCommission = filtered.reduce((sum, c) => sum + c.commissionAmount, 0);
  const paidCommission = filtered.filter(c => c.status === 'paid').reduce((sum, c) => sum + c.commissionAmount, 0);
  const pendingCommission = filtered.filter(c => c.status !== 'paid').reduce((sum, c) => sum + c.commissionAmount, 0);

  // Agent leaderboard
  const agentStats = agents.map(name => {
    const agentRecords = commissionData.filter(c => c.agentName === name);
    return {
      name,
      totalCommission: agentRecords.reduce((s, c) => s + c.commissionAmount, 0),
      policies: agentRecords.filter(c => c.type === 'new_business').length,
      avgRate: Math.round(agentRecords.filter(c => c.commissionRate > 0).reduce((s, c) => s + c.commissionRate, 0) / agentRecords.filter(c => c.commissionRate > 0).length),
      target: 200000,
    };
  }).sort((a, b) => b.totalCommission - a.totalCommission);

  const typeBadge = (type: string) => {
    const map: Record<string, string> = {
      new_business: 'bg-success/10 text-success border-success/20',
      renewal: 'bg-primary/10 text-primary border-primary/20',
      bonus: 'bg-secondary/10 text-secondary border-secondary/20',
      override: 'bg-warning/10 text-warning border-warning/20',
    };
    return map[type] || '';
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      paid: 'bg-success/10 text-success border-success/20',
      pending: 'bg-warning/10 text-warning border-warning/20',
      processing: 'bg-primary/10 text-primary border-primary/20',
    };
    return map[status] || '';
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Commission Tracker</h1>
          <p className="page-header-description">Track agent commissions, payouts, leaderboard, and performance incentives</p>
        </div>
        <div className="page-header-actions">
          <Button variant="outline" size="sm" onClick={() => toast({ title: 'Report Generated', description: 'Commission report downloaded.' })}>
            <Download className="w-4 h-4 mr-1" /> Export
          </Button>
          <Button size="sm" onClick={() => toast({ title: 'Payout Initiated', description: 'Batch payout processing started for pending commissions.' })}>
            <DollarSign className="w-4 h-4 mr-1" /> Process Payouts
          </Button>
        </div>
      </div>

      {/* Enhanced Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 stagger-children">
        {[
          { label: 'Total Commission', value: formatCurrency(totalCommission), icon: DollarSign, color: 'text-foreground', bg: 'bg-muted', change: '+18%' },
          { label: 'Paid Out', value: formatCurrency(paidCommission), icon: CheckCircle, color: 'text-success', bg: 'bg-success/10', change: null },
          { label: 'Pending', value: formatCurrency(pendingCommission), icon: Clock, color: 'text-warning', bg: 'bg-warning/10', change: null },
          { label: 'Active Agents', value: agents.length.toString(), icon: Users, color: 'text-primary', bg: 'bg-primary/10', change: '+2' },
          { label: 'Avg Rate', value: '28.5%', icon: Target, color: 'text-secondary', bg: 'bg-secondary/10', change: '+1.2%' },
          { label: 'Transactions', value: filtered.length.toString(), icon: BarChart3, color: 'text-primary', bg: 'bg-primary/10', change: null },
        ].map(stat => (
          <Card key={stat.label} className="card-enhanced hover-lift">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className={cn('p-1 rounded', stat.bg)}><stat.icon className={cn('w-3 h-3', stat.color)} /></div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <div className="flex items-end justify-between">
                <p className="text-lg sm:text-xl font-bold">{stat.value}</p>
                {stat.change && <span className="text-[10px] font-semibold text-success">{stat.change}</span>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="transactions">
        <TabsList className="w-full grid grid-cols-4">
          <TabsTrigger value="transactions" className="text-xs sm:text-sm">Transactions</TabsTrigger>
          <TabsTrigger value="leaderboard" className="text-xs sm:text-sm">Leaderboard</TabsTrigger>
          <TabsTrigger value="trends" className="text-xs sm:text-sm">Trends</TabsTrigger>
          <TabsTrigger value="slabs" className="text-xs sm:text-sm">Commission Slabs</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          {/* Enhanced Filters */}
          <div className="flex flex-wrap gap-2">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[160px] h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="new_business">New Business</SelectItem>
                <SelectItem value="renewal">Renewal</SelectItem>
                <SelectItem value="bonus">Bonus</SelectItem>
              </SelectContent>
            </Select>
            <Select value={agentFilter} onValueChange={setAgentFilter}>
              <SelectTrigger className="w-[160px] h-8 text-xs"><SelectValue placeholder="All Agents" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Agents</SelectItem>
                {agents.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Mobile Cards + Desktop Table */}
          <div className="block lg:hidden space-y-3">
            {filtered.map(c => (
              <Card key={c.id} className="card-enhanced p-3">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="text-sm font-medium">{c.agentName}</p>
                    <p className="text-xs text-muted-foreground">{c.policyNumber} • {c.product}</p>
                  </div>
                  <Badge variant="outline" className={cn('text-[10px]', statusBadge(c.status))}>{c.status}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <Badge variant="outline" className={cn('text-[10px]', typeBadge(c.type))}>{c.type.replace('_', ' ')}</Badge>
                  <p className="text-sm font-bold text-success">{formatCurrency(c.commissionAmount)}</p>
                </div>
              </Card>
            ))}
          </div>

          <Card className="card-enhanced hidden lg:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Agent</TableHead>
                      <TableHead className="text-xs">Policy #</TableHead>
                      <TableHead className="text-xs">Product</TableHead>
                      <TableHead className="text-xs">Premium</TableHead>
                      <TableHead className="text-xs">Rate</TableHead>
                      <TableHead className="text-xs">Commission</TableHead>
                      <TableHead className="text-xs">Type</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map(c => (
                      <TableRow key={c.id} className="hover:bg-muted/30">
                        <TableCell className="text-xs font-medium">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-6 h-6"><AvatarFallback className="text-[9px] bg-primary/10 text-primary">{c.agentName.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar>
                            {c.agentName}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">{c.policyNumber}</TableCell>
                        <TableCell className="text-xs">{c.product}</TableCell>
                        <TableCell className="text-xs">{c.premiumAmount > 0 ? formatCurrency(c.premiumAmount) : '-'}</TableCell>
                        <TableCell className="text-xs">{c.commissionRate > 0 ? `${c.commissionRate}%` : '-'}</TableCell>
                        <TableCell className="text-xs font-semibold text-success">{formatCurrency(c.commissionAmount)}</TableCell>
                        <TableCell><Badge variant="outline" className={cn('text-[10px]', typeBadge(c.type))}>{c.type.replace('_', ' ')}</Badge></TableCell>
                        <TableCell><Badge variant="outline" className={cn('text-[10px]', statusBadge(c.status))}>{c.status}</Badge></TableCell>
                        <TableCell className="text-xs">{c.date}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* New Leaderboard Tab */}
        <TabsContent value="leaderboard" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Agent Rankings */}
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><Trophy className="w-4 h-4 text-secondary" /> Agent Leaderboard</CardTitle>
                <CardDescription className="text-xs">Ranked by total commission earned</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {agentStats.map((agent, i) => (
                  <div key={agent.name} className={cn(
                    'flex items-center gap-3 p-3 rounded-lg border transition-all',
                    i === 0 ? 'border-secondary/30 bg-secondary/5' : 'hover:bg-muted/30'
                  )}>
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0',
                      i === 0 ? 'bg-secondary/20 text-secondary' :
                      i === 1 ? 'bg-muted text-muted-foreground' :
                      i === 2 ? 'bg-warning/20 text-warning' :
                      'bg-muted text-muted-foreground'
                    )}>
                      {i < 3 ? <Trophy className="w-5 h-5" /> : `#${i + 1}`}
                    </div>
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">{agent.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{agent.name}</p>
                        <p className="text-sm font-bold text-success">{formatCurrency(agent.totalCommission)}</p>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span>{agent.policies} new policies</span>
                        <span>Avg rate: {agent.avgRate}%</span>
                      </div>
                      <div className="mt-2">
                        <div className="flex justify-between text-[10px] mb-0.5">
                          <span className="text-muted-foreground">Target: {formatCurrency(agent.target, true)}</span>
                          <span className="font-medium">{Math.round((agent.totalCommission / agent.target) * 100)}%</span>
                        </div>
                        <Progress value={Math.min((agent.totalCommission / agent.target) * 100, 100)} className="h-1.5" />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Commission Breakdown by Type */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Commission by Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[180px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={commissionByType} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                        {commissionByType.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                        formatter={(v: number) => [`${v}%`, 'Share']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-2">
                  {commissionByType.map(t => (
                    <div key={t.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: t.color }} />
                        <span className="text-muted-foreground">{t.name}</span>
                      </div>
                      <span className="font-medium">{t.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader><CardTitle className="text-base">Monthly Commission Trend</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyTrend} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => formatCurrency(v, true)} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                        formatter={(v: number) => [formatCurrency(v), 'Commission']} />
                      <Bar dataKey="commission" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader><CardTitle className="text-base">Policies vs Commission</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => formatCurrency(v, true)} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Line yAxisId="left" type="monotone" dataKey="policies" stroke="hsl(var(--secondary))" strokeWidth={2} name="Policies" dot={{ r: 4 }} />
                      <Line yAxisId="right" type="monotone" dataKey="commission" stroke="hsl(var(--success))" strokeWidth={2} name="Commission" dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="slabs">
          <Card className="card-enhanced">
            <CardHeader>
              <CardTitle className="text-base">Commission Structure</CardTitle>
              <CardDescription>Standard commission rates by product type</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Product</TableHead>
                      <TableHead className="text-xs">1st Year Commission</TableHead>
                      <TableHead className="text-xs">Renewal Commission</TableHead>
                      <TableHead className="text-xs">Performance Bonus</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {commissionSlabs.map(s => (
                      <TableRow key={s.product}>
                        <TableCell className="text-xs font-medium">{s.product}</TableCell>
                        <TableCell className="text-xs font-semibold text-success">{s.firstYear}</TableCell>
                        <TableCell className="text-xs">{s.renewal}</TableCell>
                        <TableCell className="text-xs">{s.bonus}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
