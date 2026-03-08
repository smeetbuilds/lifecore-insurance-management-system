import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrency } from '@/contexts/CurrencyContext';
import { 
  Calculator, TrendingUp, TrendingDown, DollarSign, FileText, Calendar,
  Download, Eye, Search, ArrowUpRight, ArrowDownRight, MoreHorizontal,
  Wallet, PieChart, BarChart3, RefreshCw, AlertCircle, CheckCircle, Filter,
  Clock, CheckCheck, XCircle, Layers, Target, Users, CreditCard, ChevronRight,
  ExternalLink, Sheet
} from 'lucide-react';
import { exportToCSV, exportToPDF, exportToExcel, exportChartToPDF, ledgerColumns, premiumCollectionColumns, cashFlowColumns, reconciliationColumns } from '@/lib/exportUtils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, BarChart, Bar, PieChart as RPieChart, Pie, Cell, LineChart, Line, ComposedChart, Legend } from 'recharts';

interface Transaction {
  id: string;
  date: string;
  reference: string;
  description: string;
  account: string;
  debit: number;
  credit: number;
  balance: number;
  type: 'premium' | 'claim' | 'commission' | 'expense' | 'investment';
  status: 'posted' | 'pending' | 'reconciled';
}

interface ReconciliationItem {
  id: string;
  account: string;
  bankBalance: number;
  bookBalance: number;
  difference: number;
  status: 'matched' | 'pending' | 'discrepancy';
  lastReconciled: string;
  items: number;
}

const mockTransactions: Transaction[] = [
  { id: '1', date: '2024-07-15', reference: 'TXN-2024-0001', description: 'Premium Collection - Policy TL-2024-0001', account: 'Premium Income', debit: 0, credit: 2847.50, balance: 2847.50, type: 'premium', status: 'reconciled' },
  { id: '2', date: '2024-07-15', reference: 'TXN-2024-0002', description: 'Claim Payment - CLM-2024-0156', account: 'Claims Expense', debit: 125000, credit: 0, balance: -122152.50, type: 'claim', status: 'posted' },
  { id: '3', date: '2024-07-14', reference: 'TXN-2024-0003', description: 'Agent Commission - Sarah Johnson', account: 'Commission Expense', debit: 284.75, credit: 0, balance: -122437.25, type: 'commission', status: 'reconciled' },
  { id: '4', date: '2024-07-14', reference: 'TXN-2024-0004', description: 'Investment Income - Bond Portfolio', account: 'Investment Income', debit: 0, credit: 45600, balance: -76837.25, type: 'investment', status: 'posted' },
  { id: '5', date: '2024-07-13', reference: 'TXN-2024-0005', description: 'Office Rent - HQ Building', account: 'Operating Expense', debit: 12500, credit: 0, balance: -89337.25, type: 'expense', status: 'reconciled' },
  { id: '6', date: '2024-07-13', reference: 'TXN-2024-0006', description: 'Bulk Premium Collection - Corporate Plan', account: 'Premium Income', debit: 0, credit: 156000, balance: 66662.75, type: 'premium', status: 'pending' },
  { id: '7', date: '2024-07-12', reference: 'TXN-2024-0007', description: 'Reinsurance Premium - Treaty XL', account: 'Reinsurance Expense', debit: 34500, credit: 0, balance: 32162.75, type: 'expense', status: 'posted' },
  { id: '8', date: '2024-07-12', reference: 'TXN-2024-0008', description: 'Maturity Payout - Policy EN-2020-0089', account: 'Maturity Payout', debit: 250000, credit: 0, balance: -217837.25, type: 'claim', status: 'reconciled' },
];

const reconciliationItems: ReconciliationItem[] = [
  { id: '1', account: 'Premium Collection Account', bankBalance: 4567890, bookBalance: 4567890, difference: 0, status: 'matched', lastReconciled: '2024-07-15', items: 156 },
  { id: '2', account: 'Claims Payment Account', bankBalance: 2345678, bookBalance: 2345890, difference: -212, status: 'discrepancy', lastReconciled: '2024-07-14', items: 89 },
  { id: '3', account: 'Operating Expenses', bankBalance: 890456, bookBalance: 890456, difference: 0, status: 'matched', lastReconciled: '2024-07-15', items: 234 },
  { id: '4', account: 'Investment Portfolio', bankBalance: 12456789, bookBalance: 12456789, difference: 0, status: 'matched', lastReconciled: '2024-07-13', items: 45 },
  { id: '5', account: 'Commission Payable', bankBalance: 567890, bookBalance: 568123, difference: -233, status: 'pending', lastReconciled: '2024-07-10', items: 67 },
];

const accountSummary = [
  { account: 'Assets', currentBalance: 45678900, previousBalance: 44567800, change: 2.49, icon: Wallet },
  { account: 'Liabilities', currentBalance: 38945600, previousBalance: 37834500, change: 2.94, icon: TrendingDown },
  { account: 'Equity', currentBalance: 6733300, previousBalance: 6733300, change: 0, icon: DollarSign },
  { account: 'Revenue', currentBalance: 12847650, previousBalance: 11645320, change: 10.32, icon: TrendingUp },
];

const cashFlowData = [
  { month: 'Jan', inflow: 4200000, outflow: 3100000, net: 1100000 },
  { month: 'Feb', inflow: 3800000, outflow: 3400000, net: 400000 },
  { month: 'Mar', inflow: 5100000, outflow: 3800000, net: 1300000 },
  { month: 'Apr', inflow: 4600000, outflow: 4200000, net: 400000 },
  { month: 'May', inflow: 5400000, outflow: 3600000, net: 1800000 },
  { month: 'Jun', inflow: 6100000, outflow: 4100000, net: 2000000 },
];

const premiumCollectionData = [
  { month: 'Jan', collected: 3800000, due: 4200000, rate: 90.5 },
  { month: 'Feb', collected: 3650000, due: 3900000, rate: 93.6 },
  { month: 'Mar', collected: 4900000, due: 5200000, rate: 94.2 },
  { month: 'Apr', collected: 4400000, due: 4800000, rate: 91.7 },
  { month: 'May', collected: 5200000, due: 5500000, rate: 94.5 },
  { month: 'Jun', collected: 5800000, due: 6100000, rate: 95.1 },
];

const premiumByChannel = [
  { name: 'Direct', value: 42, color: 'hsl(213, 68%, 29%)' },
  { name: 'Agents', value: 35, color: 'hsl(142, 71%, 45%)' },
  { name: 'Brokers', value: 15, color: 'hsl(34, 100%, 55%)' },
  { name: 'Online', value: 8, color: 'hsl(280, 65%, 60%)' },
];

const premiumByProduct = [
  { product: 'Term Life', collected: 2450000, target: 2500000, pct: 98 },
  { product: 'Whole Life', collected: 1890000, target: 2000000, pct: 94.5 },
  { product: 'Health', collected: 1650000, target: 1800000, pct: 91.7 },
  { product: 'Auto', collected: 980000, target: 1000000, pct: 98 },
  { product: 'Property', collected: 830000, target: 900000, pct: 92.2 },
];

const expenseBreakdown = [
  { name: 'Claims', value: 42, color: 'hsl(0, 84%, 60%)' },
  { name: 'Commissions', value: 22, color: 'hsl(34, 100%, 55%)' },
  { name: 'Operations', value: 18, color: 'hsl(213, 68%, 29%)' },
  { name: 'Reinsurance', value: 12, color: 'hsl(142, 71%, 45%)' },
  { name: 'Other', value: 6, color: 'hsl(218, 41%, 70%)' },
];

const monthlyPL = [
  { month: 'Jan', revenue: 4200, expenses: 3100, profit: 1100 },
  { month: 'Feb', revenue: 3800, expenses: 3400, profit: 400 },
  { month: 'Mar', revenue: 5100, expenses: 3800, profit: 1300 },
  { month: 'Apr', revenue: 4600, expenses: 4200, profit: 400 },
  { month: 'May', revenue: 5400, expenses: 3600, profit: 1800 },
  { month: 'Jun', revenue: 6100, expenses: 4100, profit: 2000 },
];

const reconciliationTrend = [
  { week: 'W1', matched: 89, pending: 8, discrepancy: 3 },
  { week: 'W2', matched: 92, pending: 5, discrepancy: 3 },
  { week: 'W3', matched: 88, pending: 9, discrepancy: 3 },
  { week: 'W4', matched: 94, pending: 4, discrepancy: 2 },
];

// Chart drill-down types
interface ChartDrilldown {
  type: 'cashflow' | 'premium' | 'expense' | 'product' | 'channel';
  label: string;
  data: Record<string, unknown>;
}

// Related transactions for drill-down
const getRelatedTransactions = (type: string, month?: string): Transaction[] => {
  return mockTransactions.filter(t => {
    if (type === 'premium') return t.type === 'premium';
    if (type === 'claim') return t.type === 'claim';
    if (type === 'commission') return t.type === 'commission';
    if (type === 'expense') return t.type === 'expense' || t.type === 'commission';
    return true;
  });
};

export const GeneralLedger: React.FC = () => {
  const [periodFilter, setPeriodFilter] = useState('current-month');
  const [accountFilter, setAccountFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [selectedRecon, setSelectedRecon] = useState<ReconciliationItem | null>(null);
  const [chartDrilldown, setChartDrilldown] = useState<ChartDrilldown | null>(null);
  const { formatCurrency } = useCurrency();
  const navigate = useNavigate();

  const getTransactionIcon = (type: string) => {
    const icons: Record<string, React.ReactNode> = {
      premium: <ArrowDownRight className="w-4 h-4 text-success" />,
      claim: <ArrowUpRight className="w-4 h-4 text-destructive" />,
      commission: <DollarSign className="w-4 h-4 text-warning" />,
      expense: <TrendingDown className="w-4 h-4 text-muted-foreground" />,
      investment: <TrendingUp className="w-4 h-4 text-primary" />,
    };
    return icons[type] || <FileText className="w-4 h-4 text-muted-foreground" />;
  };

  const getTransactionBadge = (type: string) => {
    const variants: Record<string, string> = {
      premium: 'bg-success/10 text-success border-success/20',
      claim: 'bg-destructive/10 text-destructive border-destructive/20',
      commission: 'bg-warning/10 text-warning border-warning/20',
      expense: 'bg-muted text-muted-foreground border-border',
      investment: 'bg-primary/10 text-primary border-primary/20',
    };
    return variants[type] || variants.expense;
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      posted: 'bg-primary/10 text-primary border-primary/20',
      pending: 'bg-warning/10 text-warning border-warning/20',
      reconciled: 'bg-success/10 text-success border-success/20',
      matched: 'bg-success/10 text-success border-success/20',
      discrepancy: 'bg-destructive/10 text-destructive border-destructive/20',
    };
    return variants[status] || '';
  };

  const filteredTransactions = useMemo(() => mockTransactions.filter(t => {
    const matchesSearch = t.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAccount = accountFilter === 'all' || t.type === accountFilter;
    return matchesSearch && matchesAccount;
  }), [searchTerm, accountFilter]);

  const totalDebit = mockTransactions.reduce((s, t) => s + t.debit, 0);
  const totalCredit = mockTransactions.reduce((s, t) => s + t.credit, 0);
  const pendingCount = mockTransactions.filter(t => t.status === 'pending').length;
  const totalPremiumCollected = premiumCollectionData.reduce((s, p) => s + p.collected, 0);
  const avgCollectionRate = premiumCollectionData.reduce((s, p) => s + p.rate, 0) / premiumCollectionData.length;

  const reconStats = {
    matched: reconciliationItems.filter(r => r.status === 'matched').length,
    pending: reconciliationItems.filter(r => r.status === 'pending').length,
    discrepancy: reconciliationItems.filter(r => r.status === 'discrepancy').length,
    totalDiff: reconciliationItems.reduce((s, r) => s + Math.abs(r.difference), 0),
  };

  // Chart click handlers
  const handleCashflowClick = (data: any) => {
    if (data?.activePayload?.[0]) {
      const payload = data.activePayload[0].payload;
      setChartDrilldown({ type: 'cashflow', label: payload.month, data: payload });
    }
  };

  const handlePremiumChartClick = (data: any) => {
    if (data?.activePayload?.[0]) {
      const payload = data.activePayload[0].payload;
      setChartDrilldown({ type: 'premium', label: payload.month, data: payload });
    }
  };

  const handleExpenseClick = (data: any) => {
    if (data) {
      setChartDrilldown({ type: 'expense', label: data.name, data: data });
    }
  };

  const handleProductClick = (product: typeof premiumByProduct[0]) => {
    setChartDrilldown({ type: 'product', label: product.product, data: product });
  };

  const handleChannelClick = (data: any) => {
    if (data) {
      setChartDrilldown({ type: 'channel', label: data.name, data: data });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 text-foreground">General Ledger</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">Monitor financial transactions, cash flow, and account balances</p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm"><Download className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Export</span></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Ledger</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(mockTransactions as any[], ledgerColumns, 'general-ledger')}>CSV</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(mockTransactions as any[], ledgerColumns, 'General Ledger Report', 'general-ledger')}>PDF</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground" onClick={() => toast({ title: 'Reconciliation', description: 'Account reconciliation process started.' })}>
            <RefreshCw className="w-4 h-4 sm:mr-2" /><span className="hidden sm:inline">Reconcile</span>
          </Button>
        </div>
      </div>

      {/* Account Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 stagger-children">
        {accountSummary.map((account) => (
          <Card key={account.account} className="card-enhanced hover-lift">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground truncate">{account.account}</p>
                <div className="p-1.5 rounded-lg bg-primary/10"><account.icon className="w-3.5 h-3.5 text-primary" /></div>
              </div>
              <p className="text-lg sm:text-2xl font-bold">{formatCurrency(account.currentBalance, true)}</p>
              <div className="flex items-center space-x-1 mt-1">
                {account.change > 0 ? <TrendingUp className="w-3 h-3 text-success" /> : account.change < 0 ? <TrendingDown className="w-3 h-3 text-destructive" /> : null}
                <span className={cn('text-xs font-semibold', account.change > 0 ? 'text-success' : account.change < 0 ? 'text-destructive' : 'text-muted-foreground')}>
                  {account.change > 0 ? '+' : ''}{account.change}%
                </span>
                <span className="text-[10px] text-muted-foreground">vs last period</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Insights Bar */}
      <div className="flex flex-wrap gap-3">
        <Card className="flex-1 min-w-[140px]">
          <CardContent className="p-3 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10"><ArrowDownRight className="w-4 h-4 text-success" /></div>
            <div>
              <p className="text-[10px] text-muted-foreground">Total Credits</p>
              <p className="text-sm font-bold text-success">{formatCurrency(totalCredit, true)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="flex-1 min-w-[140px]">
          <CardContent className="p-3 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10"><ArrowUpRight className="w-4 h-4 text-destructive" /></div>
            <div>
              <p className="text-[10px] text-muted-foreground">Total Debits</p>
              <p className="text-sm font-bold text-destructive">{formatCurrency(totalDebit, true)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="flex-1 min-w-[140px]">
          <CardContent className="p-3 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10"><AlertCircle className="w-4 h-4 text-warning" /></div>
            <div>
              <p className="text-[10px] text-muted-foreground">Pending</p>
              <p className="text-sm font-bold text-warning">{pendingCount} txns</p>
            </div>
          </CardContent>
        </Card>
        <Card className="flex-1 min-w-[140px]">
          <CardContent className="p-3 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10"><CheckCircle className="w-4 h-4 text-primary" /></div>
            <div>
              <p className="text-[10px] text-muted-foreground">Reconciled</p>
              <p className="text-sm font-bold">{mockTransactions.filter(t => t.status === 'reconciled').length} txns</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="transactions" className="space-y-4">
        <TabsList className="inline-flex w-auto">
          <TabsTrigger value="transactions" className="text-xs sm:text-sm gap-1"><FileText className="w-3.5 h-3.5" />Transactions</TabsTrigger>
          <TabsTrigger value="premiums" className="text-xs sm:text-sm gap-1"><CreditCard className="w-3.5 h-3.5" />Premium Collection</TabsTrigger>
          <TabsTrigger value="reconciliation" className="text-xs sm:text-sm gap-1"><CheckCheck className="w-3.5 h-3.5" />Reconciliation</TabsTrigger>
          <TabsTrigger value="cashflow" className="text-xs sm:text-sm gap-1"><BarChart3 className="w-3.5 h-3.5" />Cash Flow</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm gap-1"><PieChart className="w-3.5 h-3.5" />Analytics</TabsTrigger>
        </TabsList>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="space-y-4">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
            <Card className="xl:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <CardTitle className="text-base sm:text-lg">Transaction Journal</CardTitle>
                <CardDescription className="text-xs sm:text-sm">All financial transactions with search and filtering</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-2 mb-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input placeholder="Search by reference or description..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
                  </div>
                  <Select value={periodFilter} onValueChange={setPeriodFilter}>
                    <SelectTrigger className="w-full sm:w-[140px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="current-month">This Month</SelectItem>
                      <SelectItem value="last-month">Last Month</SelectItem>
                      <SelectItem value="quarter">This Quarter</SelectItem>
                      <SelectItem value="year">This Year</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={accountFilter} onValueChange={setAccountFilter}>
                    <SelectTrigger className="w-full sm:w-[140px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="premium">Premium</SelectItem>
                      <SelectItem value="claim">Claims</SelectItem>
                      <SelectItem value="commission">Commission</SelectItem>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="investment">Investment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-xs text-muted-foreground mb-2">{filteredTransactions.length} transactions</div>

                {/* Mobile Card View */}
                <div className="block lg:hidden space-y-3">
                  {filteredTransactions.map(t => (
                    <Card key={t.id} className="p-3 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedTxn(t)}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm truncate">{t.reference}</p>
                          <p className="text-xs text-muted-foreground">{new Date(t.date).toLocaleDateString()}</p>
                        </div>
                        <div className="flex gap-1.5 ml-2">
                          <Badge className={cn(getTransactionBadge(t.type), 'text-[10px]')}>{t.type}</Badge>
                          <Badge className={cn(getStatusBadge(t.status), 'text-[10px]')}>{t.status}</Badge>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{t.description}</p>
                      <div className="flex justify-between text-xs">
                        {t.debit > 0 && <span className="text-destructive font-medium">-{formatCurrency(t.debit)}</span>}
                        {t.credit > 0 && <span className="text-success font-medium">+{formatCurrency(t.credit)}</span>}
                        <span className={cn('font-medium', t.balance >= 0 ? 'text-success' : 'text-destructive')}>Bal: {formatCurrency(t.balance)}</span>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden lg:block rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Reference</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Debit</TableHead>
                        <TableHead className="text-right">Credit</TableHead>
                        <TableHead className="text-right">Balance</TableHead>
                        <TableHead className="w-[40px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTransactions.map(t => (
                        <TableRow key={t.id} className="cursor-pointer hover:bg-muted/30" onClick={() => setSelectedTxn(t)}>
                          <TableCell className="text-sm">{new Date(t.date).toLocaleDateString()}</TableCell>
                          <TableCell className="font-medium text-sm">{t.reference}</TableCell>
                          <TableCell>
                            <p className="text-sm truncate max-w-[200px]">{t.description}</p>
                            <p className="text-xs text-muted-foreground">{t.account}</p>
                          </TableCell>
                          <TableCell>
                            <Badge className={cn(getTransactionBadge(t.type), 'text-xs')}>
                              <div className="flex items-center gap-1">{getTransactionIcon(t.type)}<span className="capitalize">{t.type}</span></div>
                            </Badge>
                          </TableCell>
                          <TableCell><Badge className={cn(getStatusBadge(t.status), 'text-xs capitalize')}>{t.status}</Badge></TableCell>
                          <TableCell className="text-right">{t.debit > 0 && <span className="text-destructive">{formatCurrency(t.debit)}</span>}</TableCell>
                          <TableCell className="text-right">{t.credit > 0 && <span className="text-success">{formatCurrency(t.credit)}</span>}</TableCell>
                          <TableCell className="text-right font-medium">
                            <span className={t.balance >= 0 ? 'text-success' : 'text-destructive'}>{formatCurrency(t.balance)}</span>
                          </TableCell>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="sm"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setSelectedTxn(t)}><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: 'Reconciled', description: `${t.reference} marked as reconciled.` })}><CheckCircle className="mr-2 h-4 w-4" />Reconcile</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => toast({ title: 'Reversed', description: `Reversal entry created for ${t.reference}.` })}><RefreshCw className="mr-2 h-4 w-4" />Reverse</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Financial Ratios Sidebar */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Financial Ratios</CardTitle>
                <CardDescription className="text-xs">Key metrics and compliance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Solvency Ratio', value: '152%', progress: 76, status: 'Compliant', color: 'text-success' },
                  { label: 'Liquidity Ratio', value: '2.34', progress: 78, status: 'Healthy', color: 'text-success' },
                  { label: 'Claims Ratio', value: '78%', progress: 78, status: 'Moderate', color: 'text-warning' },
                  { label: 'Expense Ratio', value: '23%', progress: 23, status: 'Optimal', color: 'text-success' },
                  { label: 'Combined Ratio', value: '94%', progress: 94, status: 'Good', color: 'text-primary' },
                ].map(r => (
                  <div key={r.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{r.label}</span>
                      <span className={cn('font-semibold', r.color)}>{r.value}</span>
                    </div>
                    <Progress value={r.progress} className="h-1.5" />
                    <p className={cn('text-[10px]', r.color)}>{r.status}</p>
                  </div>
                ))}

                <Separator />

                <div>
                  <h4 className="font-medium mb-2 text-sm">Regulatory Status</h4>
                  <div className="space-y-2">
                    {[
                      { label: 'Capital Adequacy', status: 'Compliant', ok: true },
                      { label: 'Reserve Requirements', status: 'Met', ok: true },
                      { label: 'Reporting Status', status: 'Due Soon', ok: false },
                    ].map(item => (
                      <div key={item.label} className="flex items-center justify-between">
                        <span className="text-xs">{item.label}</span>
                        <Badge className={cn('text-[10px]', item.ok ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20')}>{item.status}</Badge>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Quick Reports</h4>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => exportToPDF(mockTransactions as any[], ledgerColumns, 'Profit & Loss Report', 'pnl-report')}>
                    <FileText className="w-3.5 h-3.5 mr-2" />P&L Statement
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => exportToPDF(mockTransactions as any[], ledgerColumns, 'Balance Sheet', 'balance-sheet')}>
                    <Calculator className="w-3.5 h-3.5 mr-2" />Balance Sheet
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => exportToPDF(mockTransactions as any[], ledgerColumns, 'Cash Flow Statement', 'cashflow')}>
                    <BarChart3 className="w-3.5 h-3.5 mr-2" />Cash Flow Statement
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Premium Collection Tab */}
        <TabsContent value="premiums" className="space-y-4">
          {/* Premium Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Total Collected', value: formatCurrency(totalPremiumCollected, true), icon: CreditCard, color: 'text-success', bg: 'bg-success/10', trend: '+12.4%' },
              { label: 'Collection Rate', value: `${avgCollectionRate.toFixed(1)}%`, icon: Target, color: 'text-primary', bg: 'bg-primary/10', trend: '+2.1%' },
              { label: 'Outstanding', value: formatCurrency(1850000, true), icon: Clock, color: 'text-warning', bg: 'bg-warning/10', trend: '-5.3%' },
              { label: 'Overdue', value: formatCurrency(420000, true), icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10', trend: '-8.2%' },
            ].map(stat => (
              <Card key={stat.label} className="card-enhanced">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <div className={cn('p-1.5 rounded-lg', stat.bg)}><stat.icon className={cn('w-4 h-4', stat.color)} /></div>
                  </div>
                  <p className="text-lg sm:text-xl font-bold">{stat.value}</p>
                  <span className={cn('text-xs font-medium', stat.trend.startsWith('+') ? 'text-success' : 'text-destructive')}>{stat.trend}</span>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Collection Trend */}
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Premium Collection Trend</CardTitle>
                <CardDescription className="text-xs">Monthly collection vs due amounts</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-[10px] text-muted-foreground mb-2 flex items-center gap-1"><Eye className="w-3 h-3" />Click on chart bars to drill down</p>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={premiumCollectionData} onClick={handlePremiumChartClick} style={{ cursor: 'pointer' }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} domain={[85, 100]} tickFormatter={(v) => `${v}%`} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar yAxisId="left" dataKey="due" name="Due" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
                      <Bar yAxisId="left" dataKey="collected" name="Collected" fill="hsl(142, 71%, 45%)" radius={[4, 4, 0, 0]} />
                      <Line yAxisId="right" type="monotone" dataKey="rate" name="Collection Rate" stroke="hsl(213, 68%, 29%)" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(213, 68%, 29%)' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Premium by Channel */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Collection by Channel</CardTitle>
                <CardDescription className="text-xs">Premium distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RPieChart>
                      <Pie data={premiumByChannel} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value" onClick={handleChannelClick} style={{ cursor: 'pointer' }}>
                        {premiumByChannel.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </RPieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-2">
                  {premiumByChannel.map(c => (
                    <div key={c.name} className="flex items-center justify-between text-xs cursor-pointer hover:bg-muted/50 p-1 rounded transition-colors" onClick={() => handleChannelClick(c)}>
                      <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c.color }} /><span className="text-muted-foreground">{c.name}</span></div>
                      <span className="font-medium">{c.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Premium by Product */}
          <Card className="card-enhanced">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2"><Layers className="w-4 h-4 text-primary" />Collection by Product Line</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {premiumByProduct.map(p => (
                  <div key={p.product} className="flex items-center gap-4 p-2 rounded-lg hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => handleProductClick(p)}>
                    <div className="w-24 text-sm font-medium">{p.product}</div>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span>{formatCurrency(p.collected, true)} / {formatCurrency(p.target, true)}</span>
                        <span className={cn('font-medium', p.pct >= 95 ? 'text-success' : p.pct >= 90 ? 'text-warning' : 'text-destructive')}>{p.pct}%</span>
                      </div>
                      <Progress value={p.pct} className="h-2" />
                    </div>
                    <Badge className={cn('text-[10px]', p.pct >= 95 ? 'bg-success/10 text-success' : p.pct >= 90 ? 'bg-warning/10 text-warning' : 'bg-destructive/10 text-destructive')}>
                      {p.pct >= 95 ? 'On Track' : p.pct >= 90 ? 'At Risk' : 'Behind'}
                    </Badge>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reconciliation Tab */}
        <TabsContent value="reconciliation" className="space-y-4">
          {/* Recon Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Matched Accounts', value: reconStats.matched, icon: CheckCheck, color: 'text-success', bg: 'bg-success/10' },
              { label: 'Pending Review', value: reconStats.pending, icon: Clock, color: 'text-warning', bg: 'bg-warning/10' },
              { label: 'Discrepancies', value: reconStats.discrepancy, icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
              { label: 'Total Variance', value: formatCurrency(reconStats.totalDiff), icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10' },
            ].map(stat => (
              <Card key={stat.label} className="card-enhanced">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <div className={cn('p-1.5 rounded-lg', stat.bg)}><stat.icon className={cn('w-4 h-4', stat.color)} /></div>
                  </div>
                  <p className="text-lg sm:text-xl font-bold">{stat.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Reconciliation Table */}
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Account Reconciliation</CardTitle>
                    <CardDescription className="text-xs">Bank vs book balance comparison</CardDescription>
                  </div>
                  <Button size="sm" onClick={() => toast({ title: 'Auto-Reconcile', description: 'Automatic reconciliation started for all accounts.' })}>
                    <RefreshCw className="w-3.5 h-3.5 mr-1" />Auto-Reconcile
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Account</TableHead>
                        <TableHead className="text-right">Bank Balance</TableHead>
                        <TableHead className="text-right">Book Balance</TableHead>
                        <TableHead className="text-right">Difference</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[40px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reconciliationItems.map(r => (
                        <TableRow key={r.id} className="cursor-pointer hover:bg-muted/30" onClick={() => setSelectedRecon(r)}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">{r.account}</p>
                              <p className="text-xs text-muted-foreground">{r.items} items • Last: {new Date(r.lastReconciled).toLocaleDateString()}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-medium">{formatCurrency(r.bankBalance, true)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(r.bookBalance, true)}</TableCell>
                          <TableCell className="text-right">
                            <span className={cn('font-medium', r.difference === 0 ? 'text-success' : 'text-destructive')}>
                              {r.difference === 0 ? '—' : formatCurrency(r.difference)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge className={cn(getStatusBadge(r.status), 'text-xs capitalize')}>
                              {r.status === 'matched' ? <CheckCheck className="w-3 h-3 mr-1" /> : r.status === 'discrepancy' ? <XCircle className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                              {r.status}
                            </Badge>
                          </TableCell>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" onClick={() => toast({ title: 'Reconcile', description: `${r.account} reconciliation started.` })}>
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Reconciliation Trend */}
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Reconciliation Trend</CardTitle>
                <CardDescription className="text-xs">Weekly status breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reconciliationTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="matched" name="Matched" fill="hsl(142, 71%, 45%)" stackId="a" />
                      <Bar dataKey="pending" name="Pending" fill="hsl(34, 100%, 55%)" stackId="a" />
                      <Bar dataKey="discrepancy" name="Discrepancy" fill="hsl(0, 84%, 60%)" stackId="a" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <Separator className="my-4" />

                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Quick Actions</h4>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => toast({ title: 'Bank Statement', description: 'Importing bank statement...' })}>
                    <Download className="w-3.5 h-3.5 mr-2" />Import Bank Statement
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => toast({ title: 'Discrepancy Report', description: 'Generating discrepancy report...' })}>
                    <FileText className="w-3.5 h-3.5 mr-2" />Discrepancy Report
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start text-xs" onClick={() => toast({ title: 'Audit Trail', description: 'Opening reconciliation audit trail...' })}>
                    <Eye className="w-3.5 h-3.5 mr-2" />Audit Trail
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Cash Flow Tab */}
        <TabsContent value="cashflow" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Cash Flow Trend</CardTitle>
                <CardDescription className="text-xs">Monthly inflows vs outflows</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={cashFlowData}>
                      <defs>
                        <linearGradient id="inflowGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="outflowGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="inflow" name="Inflow" stroke="hsl(142, 71%, 45%)" fill="url(#inflowGrad)" strokeWidth={2} />
                      <Area type="monotone" dataKey="outflow" name="Outflow" stroke="hsl(0, 84%, 60%)" fill="url(#outflowGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" />Net Cash Flow</CardTitle>
                <CardDescription className="text-xs">Monthly net position</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cashFlowData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="net" name="Net Flow" fill="hsl(213, 68%, 29%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Summary */}
          <Card className="card-enhanced">
            <CardHeader className="pb-2"><CardTitle className="text-base">Monthly Cash Flow Summary</CardTitle></CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead className="text-right">Inflow</TableHead>
                      <TableHead className="text-right">Outflow</TableHead>
                      <TableHead className="text-right">Net</TableHead>
                      <TableHead>Trend</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cashFlowData.map((m) => (
                      <TableRow key={m.month}>
                        <TableCell className="font-medium">{m.month}</TableCell>
                        <TableCell className="text-right text-success">{formatCurrency(m.inflow, true)}</TableCell>
                        <TableCell className="text-right text-destructive">{formatCurrency(m.outflow, true)}</TableCell>
                        <TableCell className="text-right font-bold">{formatCurrency(m.net, true)}</TableCell>
                        <TableCell>
                          <div className="w-24"><Progress value={(m.net / 2000000) * 100} className="h-2" /></div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="card-enhanced lg:col-span-2">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Revenue vs Expenses (in thousands)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyPL}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="revenue" name="Revenue" fill="hsl(142, 71%, 45%)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="expenses" name="Expenses" fill="hsl(0, 84%, 60%)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="profit" name="Profit" fill="hsl(213, 68%, 29%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Expense Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RPieChart>
                      <Pie data={expenseBreakdown} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                        {expenseBreakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </RPieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-2">
                  {expenseBreakdown.map(e => (
                    <div key={e.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: e.color }} /><span className="text-muted-foreground">{e.name}</span></div>
                      <span className="font-medium">{e.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Transaction Detail Dialog */}
      <Dialog open={!!selectedTxn} onOpenChange={open => { if (!open) setSelectedTxn(null); }}>
        <DialogContent className="max-w-lg">
          {selectedTxn && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  {selectedTxn.reference}
                  <Badge className={cn(getTransactionBadge(selectedTxn.type), 'text-xs capitalize')}>{selectedTxn.type}</Badge>
                  <Badge className={cn(getStatusBadge(selectedTxn.status), 'text-xs capitalize')}>{selectedTxn.status}</Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-3">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Date', value: new Date(selectedTxn.date).toLocaleDateString() },
                    { label: 'Account', value: selectedTxn.account },
                    { label: 'Debit', value: selectedTxn.debit > 0 ? formatCurrency(selectedTxn.debit) : '—' },
                    { label: 'Credit', value: selectedTxn.credit > 0 ? formatCurrency(selectedTxn.credit) : '—' },
                    { label: 'Running Balance', value: formatCurrency(selectedTxn.balance) },
                    { label: 'Status', value: selectedTxn.status },
                  ].map(item => (
                    <div key={item.label} className="p-2 rounded-lg bg-muted/30">
                      <p className="text-[10px] text-muted-foreground">{item.label}</p>
                      <p className="text-sm font-medium">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="p-3 rounded-lg bg-muted/30">
                  <p className="text-[10px] text-muted-foreground mb-1">Description</p>
                  <p className="text-sm">{selectedTxn.description}</p>
                </div>
                {/* Cross-module Navigation */}
                <div className="p-3 rounded-lg border bg-muted/10">
                  <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
                  <div className="flex gap-2 flex-wrap">
                    {selectedTxn.type === 'premium' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedTxn(null); navigate('/policy-admin/lifecycle'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />View Policies
                      </Button>
                    )}
                    {selectedTxn.type === 'claim' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedTxn(null); navigate('/claims/processing'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />View Claims
                      </Button>
                    )}
                    {selectedTxn.type === 'commission' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedTxn(null); navigate('/crm/commissions'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />Commission Tracker
                      </Button>
                    )}
                    {selectedTxn.type === 'investment' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedTxn(null); navigate('/financials/insurance'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />Insurance Accounting
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setSelectedTxn(null); navigate('/analytics/executive'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />Executive Dashboard
                    </Button>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" onClick={() => { toast({ title: 'Reconciled', description: `${selectedTxn.reference} reconciled.` }); setSelectedTxn(null); }}>
                    <CheckCircle className="w-3.5 h-3.5 mr-1" />Reconcile
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Reversal Created', description: `Reversal for ${selectedTxn.reference}` })}>
                    <RefreshCw className="w-3.5 h-3.5 mr-1" />Reverse
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="sm" variant="outline"><Download className="w-3.5 h-3.5 mr-1" />Export</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => exportToCSV([selectedTxn] as any[], ledgerColumns, `txn-${selectedTxn.reference}`)}>
                        <FileText className="w-3.5 h-3.5 mr-2" />Export CSV
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => exportToExcel([selectedTxn] as any[], ledgerColumns, `txn-${selectedTxn.reference}`)}>
                        <Sheet className="w-3.5 h-3.5 mr-2" />Export Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => exportToPDF([selectedTxn] as any[], ledgerColumns, `Transaction ${selectedTxn.reference}`, `txn-${selectedTxn.reference}`)}>
                        <FileText className="w-3.5 h-3.5 mr-2" />Export PDF
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reconciliation Detail Dialog */}
      <Dialog open={!!selectedRecon} onOpenChange={open => { if (!open) setSelectedRecon(null); }}>
        <DialogContent className="max-w-lg">
          {selectedRecon && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  {selectedRecon.account}
                  <Badge className={cn(getStatusBadge(selectedRecon.status), 'text-xs capitalize')}>{selectedRecon.status}</Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-[10px] text-muted-foreground">Bank Balance</p>
                    <p className="text-lg font-bold">{formatCurrency(selectedRecon.bankBalance, true)}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/30">
                    <p className="text-[10px] text-muted-foreground">Book Balance</p>
                    <p className="text-lg font-bold">{formatCurrency(selectedRecon.bookBalance, true)}</p>
                  </div>
                </div>
                <div className="p-3 rounded-lg border">
                  <p className="text-xs text-muted-foreground mb-1">Difference</p>
                  <div className="flex items-center gap-2">
                    {selectedRecon.difference === 0 ? (
                      <CheckCheck className="w-5 h-5 text-success" />
                    ) : (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                    <span className={cn('text-xl font-bold', selectedRecon.difference === 0 ? 'text-success' : 'text-destructive')}>
                      {selectedRecon.difference === 0 ? 'Balanced' : formatCurrency(selectedRecon.difference)}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-2 rounded-lg bg-muted/30">
                    <p className="text-[10px] text-muted-foreground">Items</p>
                    <p className="font-medium">{selectedRecon.items} transactions</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted/30">
                    <p className="text-[10px] text-muted-foreground">Last Reconciled</p>
                    <p className="font-medium">{new Date(selectedRecon.lastReconciled).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" onClick={() => { toast({ title: 'Reconciled', description: `${selectedRecon.account} reconciled.` }); setSelectedRecon(null); }}>
                    <CheckCheck className="w-3.5 h-3.5 mr-1" />Mark Reconciled
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'View Items', description: 'Opening transaction list...' })}>
                    <Eye className="w-3.5 h-3.5 mr-1" />View Items
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: 'Export', description: 'Exporting reconciliation details...' })}>
                    <Download className="w-3.5 h-3.5 mr-1" />Export
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Chart Drill-down Dialog */}
      <Dialog open={!!chartDrilldown} onOpenChange={open => { if (!open) setChartDrilldown(null); }}>
        <DialogContent className="max-w-2xl">
          {chartDrilldown && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 flex-wrap">
                  <Eye className="w-5 h-5 text-primary" />
                  {chartDrilldown.type === 'cashflow' && `Cash Flow Details — ${chartDrilldown.label}`}
                  {chartDrilldown.type === 'premium' && `Premium Collection — ${chartDrilldown.label}`}
                  {chartDrilldown.type === 'expense' && `${chartDrilldown.label} Expenses`}
                  {chartDrilldown.type === 'product' && `${chartDrilldown.label} Product Line`}
                  {chartDrilldown.type === 'channel' && `${chartDrilldown.label} Channel`}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-3">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {chartDrilldown.type === 'premium' && (
                    <>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Collected</p>
                        <p className="text-lg font-bold text-success">{formatCurrency((chartDrilldown.data as any).collected, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Due</p>
                        <p className="text-lg font-bold">{formatCurrency((chartDrilldown.data as any).due, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Collection Rate</p>
                        <p className="text-lg font-bold text-primary">{(chartDrilldown.data as any).rate}%</p>
                      </div>
                    </>
                  )}
                  {chartDrilldown.type === 'cashflow' && (
                    <>
                      <div className="p-3 rounded-lg bg-success/10">
                        <p className="text-[10px] text-muted-foreground">Inflow</p>
                        <p className="text-lg font-bold text-success">{formatCurrency((chartDrilldown.data as any).inflow, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-destructive/10">
                        <p className="text-[10px] text-muted-foreground">Outflow</p>
                        <p className="text-lg font-bold text-destructive">{formatCurrency((chartDrilldown.data as any).outflow, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-primary/10">
                        <p className="text-[10px] text-muted-foreground">Net</p>
                        <p className="text-lg font-bold text-primary">{formatCurrency((chartDrilldown.data as any).net, true)}</p>
                      </div>
                    </>
                  )}
                  {chartDrilldown.type === 'product' && (
                    <>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Collected</p>
                        <p className="text-lg font-bold">{formatCurrency((chartDrilldown.data as any).collected, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Target</p>
                        <p className="text-lg font-bold">{formatCurrency((chartDrilldown.data as any).target, true)}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Achievement</p>
                        <p className={cn('text-lg font-bold', (chartDrilldown.data as any).pct >= 95 ? 'text-success' : 'text-warning')}>{(chartDrilldown.data as any).pct}%</p>
                      </div>
                    </>
                  )}
                  {(chartDrilldown.type === 'channel' || chartDrilldown.type === 'expense') && (
                    <>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Share</p>
                        <p className="text-lg font-bold">{(chartDrilldown.data as any).value}%</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/30">
                        <p className="text-[10px] text-muted-foreground">Estimated Amount</p>
                        <p className="text-lg font-bold">{formatCurrency(totalPremiumCollected * (chartDrilldown.data as any).value / 100, true)}</p>
                      </div>
                    </>
                  )}
                </div>

                {/* Related Transactions */}
                <div className="border rounded-lg">
                  <div className="p-3 border-b bg-muted/30">
                    <h4 className="text-sm font-semibold flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      Related Transactions
                    </h4>
                  </div>
                  <div className="max-h-[200px] overflow-y-auto">
                    {getRelatedTransactions(chartDrilldown.type === 'premium' ? 'premium' : chartDrilldown.type === 'expense' ? 'expense' : 'premium').slice(0, 5).map(txn => (
                      <div key={txn.id} className="flex items-center justify-between p-3 border-b last:border-0 hover:bg-muted/20 cursor-pointer transition-colors" onClick={() => { setChartDrilldown(null); setSelectedTxn(txn); }}>
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 rounded-lg bg-muted">{getTransactionIcon(txn.type)}</div>
                          <div>
                            <p className="text-sm font-medium">{txn.reference}</p>
                            <p className="text-xs text-muted-foreground truncate max-w-[200px]">{txn.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          {txn.credit > 0 && <p className="text-sm font-medium text-success">+{formatCurrency(txn.credit)}</p>}
                          {txn.debit > 0 && <p className="text-sm font-medium text-destructive">-{formatCurrency(txn.debit)}</p>}
                          <p className="text-xs text-muted-foreground">{new Date(txn.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cross-module Navigation */}
                <div className="p-3 rounded-lg border bg-muted/10">
                  <p className="text-[10px] font-semibold text-muted-foreground mb-2">NAVIGATE TO RELATED</p>
                  <div className="flex gap-2 flex-wrap">
                    {(chartDrilldown.type === 'premium' || chartDrilldown.type === 'product' || chartDrilldown.type === 'channel') && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/policy-admin/premium'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />Premium Management
                      </Button>
                    )}
                    {chartDrilldown.type === 'expense' && chartDrilldown.label === 'Claims' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/claims/settlement'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />Claims Settlement
                      </Button>
                    )}
                    {chartDrilldown.type === 'expense' && chartDrilldown.label === 'Commissions' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/crm/commissions'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />Commission Tracker
                      </Button>
                    )}
                    {chartDrilldown.type === 'cashflow' && (
                      <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/financials/insurance'); }}>
                        <ExternalLink className="w-3 h-3 mr-1" />Insurance Accounting
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => { setChartDrilldown(null); navigate('/analytics/executive'); }}>
                      <ExternalLink className="w-3 h-3 mr-1" />Executive Dashboard
                    </Button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-wrap">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="sm"><Download className="w-3.5 h-3.5 mr-1" />Export Data</Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Export Format</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => exportToCSV(getRelatedTransactions(chartDrilldown.type) as any[], ledgerColumns, `${chartDrilldown.label}-drilldown`)}>
                        <FileText className="w-3.5 h-3.5 mr-2" />CSV
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => exportToExcel(getRelatedTransactions(chartDrilldown.type) as any[], ledgerColumns, `${chartDrilldown.label}-drilldown`)}>
                        <Sheet className="w-3.5 h-3.5 mr-2" />Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => exportToPDF(getRelatedTransactions(chartDrilldown.type) as any[], ledgerColumns, `${chartDrilldown.label} — Drill-down Report`, `${chartDrilldown.label}-drilldown`)}>
                        <FileText className="w-3.5 h-3.5 mr-2" />PDF
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button size="sm" variant="outline" onClick={() => { setChartDrilldown(null); setAccountFilter(chartDrilldown.type === 'premium' ? 'premium' : chartDrilldown.type === 'expense' ? 'expense' : 'all'); }}>
                    <Filter className="w-3.5 h-3.5 mr-1" />Filter Ledger
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
