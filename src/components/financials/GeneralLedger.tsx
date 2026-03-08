import React, { useState } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { 
  Calculator, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  FileText,
  Calendar,
  Filter,
  Download,
  Eye
} from 'lucide-react';
import { exportToCSV, exportToPDF, ledgerColumns } from '@/lib/exportUtils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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
}

const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: '2024-07-15',
    reference: 'TXN-2024-0001',
    description: 'Premium Collection - Policy TL-2024-0001',
    account: 'Premium Income',
    debit: 0,
    credit: 2847.50,
    balance: 2847.50,
    type: 'premium'
  },
  {
    id: '2',
    date: '2024-07-15',
    reference: 'TXN-2024-0002',
    description: 'Claim Payment - CLM-2024-0156',
    account: 'Claims Expense',
    debit: 125000,
    credit: 0,
    balance: -122152.50,
    type: 'claim'
  },
  {
    id: '3',
    date: '2024-07-14',
    reference: 'TXN-2024-0003',
    description: 'Agent Commission - Sarah Johnson',
    account: 'Commission Expense',
    debit: 284.75,
    credit: 0,
    balance: -122437.25,
    type: 'commission'
  }
];

const accountSummary = [
  {
    account: 'Assets',
    currentBalance: 45678900,
    previousBalance: 44567800,
    change: 2.49
  },
  {
    account: 'Liabilities',
    currentBalance: 38945600,
    previousBalance: 37834500,
    change: 2.94
  },
  {
    account: 'Equity',
    currentBalance: 6733300,
    previousBalance: 6733300,
    change: 0
  },
  {
    account: 'Premium Income',
    currentBalance: 2847650,
    previousBalance: 2645320,
    change: 7.65
  }
];

export const GeneralLedger: React.FC = () => {
  const [periodFilter, setPeriodFilter] = useState('current-month');
  const [accountFilter, setAccountFilter] = useState('all');
  const { formatCurrency } = useCurrency();

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'premium':
        return <TrendingUp className="w-4 h-4 text-success" />;
      case 'claim':
        return <TrendingDown className="w-4 h-4 text-destructive" />;
      case 'commission':
        return <DollarSign className="w-4 h-4 text-warning" />;
      case 'expense':
        return <TrendingDown className="w-4 h-4 text-muted-foreground" />;
      case 'investment':
        return <TrendingUp className="w-4 h-4 text-primary" />;
      default:
        return <FileText className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTransactionBadge = (type: string) => {
    const variants = {
      premium: 'bg-success/10 text-success border-success/20',
      claim: 'bg-destructive/10 text-destructive border-destructive/20',
      commission: 'bg-warning/10 text-warning border-warning/20',
      expense: 'bg-muted text-muted-foreground border-border',
      investment: 'bg-primary/10 text-primary border-primary/20'
    };
    
    return variants[type as keyof typeof variants] || variants.expense;
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 text-foreground">General Ledger</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Monitor financial transactions, account balances, and regulatory compliance
          </p>
        </div>
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
                <Download className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Ledger</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(mockTransactions as any[], ledgerColumns, 'general-ledger')}>
                <FileText className="w-4 h-4 mr-2" /> Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(mockTransactions as any[], ledgerColumns, 'General Ledger Report', 'general-ledger')}>
                <FileText className="w-4 h-4 mr-2" /> Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="flex-1 sm:flex-none bg-primary hover:bg-primary-hover text-primary-foreground">
            <Eye className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">View Reports</span>
          </Button>
        </div>
      </div>

      {/* Account Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {accountSummary.map((account, index) => (
          <Card key={index}>
            <CardContent className="stat-card">
              <div className="flex items-center justify-between mb-1 sm:mb-2">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground truncate">{account.account}</p>
                <Calculator className="w-3 h-3 sm:w-4 sm:h-4 text-primary hidden sm:block" />
              </div>
              <div className="space-y-1">
                <p className="stat-card-value">${(account.currentBalance / 1000000).toFixed(1)}M</p>
                <div className="flex items-center space-x-1">
                  {account.change > 0 ? (
                    <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-success" />
                  ) : account.change < 0 ? (
                    <TrendingDown className="w-3 h-3 sm:w-4 sm:h-4 text-destructive" />
                  ) : null}
                  <span className={`text-xs sm:text-sm font-medium ${
                    account.change > 0 ? 'text-success' : 
                    account.change < 0 ? 'text-destructive' : 
                    'text-muted-foreground'
                  }`}>
                    {account.change > 0 ? '+' : ''}{account.change}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Transaction Log */}
        <Card className="xl:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Recent Transactions</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Latest financial transactions and account movements
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
                <Select value={periodFilter} onValueChange={setPeriodFilter}>
                  <SelectTrigger className="w-full sm:w-[160px]">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current-month">Current Month</SelectItem>
                    <SelectItem value="last-month">Last Month</SelectItem>
                    <SelectItem value="quarter">This Quarter</SelectItem>
                    <SelectItem value="year">This Year</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={accountFilter} onValueChange={setAccountFilter}>
                  <SelectTrigger className="w-full sm:w-[160px]">
                    <SelectValue placeholder="Filter account" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Accounts</SelectItem>
                    <SelectItem value="premium">Premium Income</SelectItem>
                    <SelectItem value="claims">Claims Expense</SelectItem>
                    <SelectItem value="commission">Commission</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {mockTransactions.map((transaction) => (
                <Card key={transaction.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-sm">{transaction.reference}</p>
                      <p className="text-xs text-muted-foreground">{new Date(transaction.date).toLocaleDateString()}</p>
                    </div>
                    <Badge className={`${getTransactionBadge(transaction.type)} text-xs`}>
                      <div className="flex items-center space-x-1">
                        {getTransactionIcon(transaction.type)}
                        <span className="capitalize">{transaction.type}</span>
                      </div>
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{transaction.description}</p>
                  <div className="flex justify-between text-xs">
                    <div>
                      {transaction.debit > 0 && <span className="text-destructive">-${transaction.debit.toLocaleString()}</span>}
                      {transaction.credit > 0 && <span className="text-success">+${transaction.credit.toLocaleString()}</span>}
                    </div>
                    <span className={`font-medium ${transaction.balance >= 0 ? 'text-success' : 'text-destructive'}`}>
                      Bal: ${transaction.balance.toLocaleString()}
                    </span>
                  </div>
                </Card>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block table-responsive rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Debit</TableHead>
                    <TableHead className="text-right">Credit</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{new Date(transaction.date).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{transaction.reference}</TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm font-medium truncate max-w-[200px]">{transaction.description}</p>
                          <p className="text-xs text-muted-foreground">{transaction.account}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getTransactionBadge(transaction.type)}>
                          <div className="flex items-center space-x-1">
                            {getTransactionIcon(transaction.type)}
                            <span className="capitalize">{transaction.type}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {transaction.debit > 0 && <span className="text-destructive">${transaction.debit.toLocaleString()}</span>}
                      </TableCell>
                      <TableCell className="text-right">
                        {transaction.credit > 0 && <span className="text-success">${transaction.credit.toLocaleString()}</span>}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        <span className={transaction.balance >= 0 ? 'text-success' : 'text-destructive'}>
                          ${transaction.balance.toLocaleString()}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Financial Ratios & Compliance */}
        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Financial Ratios</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Key financial metrics and compliance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm font-medium">Solvency Ratio</span>
                <Badge className="bg-success/10 text-success border-success/20 text-xs">152%</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm font-medium">Liquidity Ratio</span>
                <Badge className="bg-success/10 text-success border-success/20 text-xs">2.34</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm font-medium">Claims Ratio</span>
                <Badge className="bg-warning/10 text-warning border-warning/20 text-xs">78%</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm font-medium">Expense Ratio</span>
                <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">23%</Badge>
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm">Regulatory Status</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Capital Adequacy</span>
                  <Badge className="bg-success/10 text-success border-success/20 text-xs">Compliant</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Reserve Requirements</span>
                  <Badge className="bg-success/10 text-success border-success/20 text-xs">Met</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Reporting Status</span>
                  <Badge className="bg-warning/10 text-warning border-warning/20 text-xs">Due Soon</Badge>
                </div>
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm"
                  onClick={() => exportToPDF(mockTransactions as any[], ledgerColumns, 'Profit & Loss Report', 'pnl-report')}>
                  <FileText className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Generate P&L Report
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm"
                  onClick={() => exportToPDF(mockTransactions as any[], ledgerColumns, 'Balance Sheet', 'balance-sheet')}>
                  <Calculator className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Balance Sheet
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};