import React, { useState, useMemo } from 'react';
import { DollarSign, TrendingUp, Users, Award, Calendar, Download, Filter, Calculator, IndianRupee, ArrowUpRight, ArrowDownRight } from 'lucide-react';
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
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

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
];

const monthlyTrend = [
  { month: 'Jan', commission: 85000, policies: 12 },
  { month: 'Feb', commission: 92000, policies: 14 },
  { month: 'Mar', commission: 78000, policies: 10 },
  { month: 'Apr', commission: 105000, policies: 16 },
  { month: 'May', commission: 118000, policies: 18 },
  { month: 'Jun', commission: 95000, policies: 13 },
  { month: 'Jul', commission: 136525, policies: 20 },
];

const commissionSlabs = [
  { product: 'Term Life', firstYear: '30-40%', renewal: '5%', bonus: '₹5,000 per 10 policies' },
  { product: 'Whole Life', firstYear: '35-45%', renewal: '5%', bonus: '₹8,000 per 10 policies' },
  { product: 'Endowment', firstYear: '25-35%', renewal: '5%', bonus: '₹6,000 per 10 policies' },
  { product: 'ULIP', firstYear: '20-30%', renewal: '2%', bonus: '₹4,000 per 10 policies' },
  { product: 'Money Back', firstYear: '25-35%', renewal: '5%', bonus: '₹5,500 per 10 policies' },
];

export const CommissionTracker: React.FC = () => {
  const [periodFilter, setPeriodFilter] = useState('this-month');
  const [typeFilter, setTypeFilter] = useState('all');

  const formatCurrency = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  const filtered = commissionData.filter(c => typeFilter === 'all' || c.type === typeFilter);

  const totalCommission = filtered.reduce((sum, c) => sum + c.commissionAmount, 0);
  const paidCommission = filtered.filter(c => c.status === 'paid').reduce((sum, c) => sum + c.commissionAmount, 0);
  const pendingCommission = filtered.filter(c => c.status !== 'paid').reduce((sum, c) => sum + c.commissionAmount, 0);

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
          <p className="page-header-description">Track agent commissions, payouts, and performance incentives</p>
        </div>
        <div className="page-header-actions">
          <Button variant="outline" size="sm" onClick={() => toast({ title: 'Report Generated', description: 'Commission report downloaded.' })}>
            <Download className="w-4 h-4 mr-1" /> Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="card-enhanced">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Total Commission</p>
            <p className="text-lg sm:text-xl font-bold text-foreground">{formatCurrency(totalCommission)}</p>
            <div className="flex items-center gap-1 text-xs text-success mt-1"><ArrowUpRight className="w-3 h-3" />+18% vs last month</div>
          </CardContent>
        </Card>
        <Card className="card-enhanced">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Paid Out</p>
            <p className="text-lg sm:text-xl font-bold text-success">{formatCurrency(paidCommission)}</p>
            <Progress value={(paidCommission / totalCommission) * 100} className="h-1 mt-2" />
          </CardContent>
        </Card>
        <Card className="card-enhanced">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Pending</p>
            <p className="text-lg sm:text-xl font-bold text-warning">{formatCurrency(pendingCommission)}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{filtered.filter(c => c.status !== 'paid').length} transactions</p>
          </CardContent>
        </Card>
        <Card className="card-enhanced">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Avg. Commission Rate</p>
            <p className="text-lg sm:text-xl font-bold text-primary">28.5%</p>
            <p className="text-[10px] text-muted-foreground mt-1">Across all products</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="transactions">
        <TabsList>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="slabs">Commission Slabs</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          {/* Filters */}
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
          </div>

          <Card className="card-enhanced">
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
                      <TableRow key={c.id}>
                        <TableCell className="text-xs font-medium">{c.agentName}</TableCell>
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

        <TabsContent value="trends">
          <Card className="card-enhanced">
            <CardHeader><CardTitle className="text-base">Monthly Commission Trend</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyTrend} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(213, 20%, 45%)' }} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(213, 20%, 45%)' }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}K`} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Commission']} />
                    <Bar dataKey="commission" fill="hsl(213, 68%, 29%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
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
