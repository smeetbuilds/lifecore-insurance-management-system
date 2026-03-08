import React, { useState } from 'react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { 
  Calculator, 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  FileText,
  PieChart,
  BarChart3,
  Download,
  Calendar
} from 'lucide-react';
import { exportToCSV, exportToPDF, accountingColumns } from '@/lib/exportUtils';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

interface AccountEntry {
  id: string;
  account: string;
  category: string;
  currentBalance: number;
  previousBalance: number;
  change: number;
}

const mockAccounts: AccountEntry[] = [
  {
    id: '1',
    account: 'Unearned Premium Reserve',
    category: 'Liability',
    currentBalance: 15678900,
    previousBalance: 14567800,
    change: 7.63
  },
  {
    id: '2',
    account: 'Loss Reserve',
    category: 'Liability',
    currentBalance: 8945600,
    previousBalance: 9234500,
    change: -3.13
  },
  {
    id: '3',
    account: 'IBNR Reserve',
    category: 'Liability',
    currentBalance: 4567800,
    previousBalance: 4123400,
    change: 10.78
  },
  {
    id: '4',
    account: 'Commission Payable',
    category: 'Liability',
    currentBalance: 2345600,
    previousBalance: 2456700,
    change: -4.52
  }
];

export const InsuranceAccounting: React.FC = () => {
  const [periodFilter, setPeriodFilter] = useState('current-quarter');
  const { formatCurrency } = useCurrency();

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Insurance Accounting</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Specialized insurance accounting, reserves, and statutory reporting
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
              <DropdownMenuLabel>Export Accounting</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(mockAccounts as unknown as Record<string, unknown>[], accountingColumns, 'insurance-accounting')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(mockAccounts as unknown as Record<string, unknown>[], accountingColumns, 'Insurance Accounting Report', 'insurance-accounting')}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="flex-1 sm:flex-none bg-primary hover:bg-primary-hover text-primary-foreground"
            onClick={() => exportToPDF(mockAccounts as unknown as Record<string, unknown>[], accountingColumns, 'Insurance Accounting Report', 'accounting-report')}
          >
            <FileText className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Generate Report</span>
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Reserves</p>
                <p className="text-lg sm:text-2xl font-bold">{formatCurrency(31500000, true)}</p>
              </div>
              <Calculator className="w-6 h-6 sm:w-8 sm:h-8 text-primary shrink-0" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Premium Income</p>
                <p className="text-lg sm:text-2xl font-bold text-success">{formatCurrency(12800000, true)}</p>
              </div>
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-success shrink-0" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Claims Paid</p>
                <p className="text-lg sm:text-2xl font-bold text-destructive">{formatCurrency(8400000, true)}</p>
              </div>
              <TrendingDown className="w-6 h-6 sm:w-8 sm:h-8 text-destructive shrink-0" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Loss Ratio</p>
                <p className="text-lg sm:text-2xl font-bold">65.6%</p>
              </div>
              <PieChart className="w-6 h-6 sm:w-8 sm:h-8 text-secondary shrink-0" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Reserve Accounts */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Reserve Accounts</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Insurance-specific reserve and liability accounts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 sm:gap-4 mb-4 sm:mb-6">
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current-month">Current Month</SelectItem>
                  <SelectItem value="current-quarter">Current Quarter</SelectItem>
                  <SelectItem value="ytd">Year to Date</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Mobile Card View */}
            <div className="block md:hidden space-y-3">
              {mockAccounts.map((account) => (
                <Card key={account.id} className="p-3 sm:p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{account.account}</p>
                      <Badge variant="outline" className="mt-1 text-xs">{account.category}</Badge>
                    </div>
                    <div className="flex items-center space-x-1 shrink-0 ml-2">
                      {account.change > 0 ? (
                        <TrendingUp className="w-3 h-3 text-success" />
                      ) : (
                        <TrendingDown className="w-3 h-3 text-destructive" />
                      )}
                      <span className={`text-xs font-medium ${account.change > 0 ? 'text-success' : 'text-destructive'}`}>
                        {account.change > 0 ? '+' : ''}{account.change}%
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs sm:text-sm mt-2">
                    <div>
                      <span className="text-muted-foreground">Current: </span>
                      <span className="font-bold">${(account.currentBalance / 1000000).toFixed(2)}M</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Previous: </span>
                      <span>${(account.previousBalance / 1000000).toFixed(2)}M</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Account</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Current Balance</TableHead>
                    <TableHead className="text-right">Previous</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockAccounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell className="font-medium">{account.account}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{account.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-bold">
                        ${(account.currentBalance / 1000000).toFixed(2)}M
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        ${(account.previousBalance / 1000000).toFixed(2)}M
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-1">
                          {account.change > 0 ? (
                            <TrendingUp className="w-4 h-4 text-success" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-destructive" />
                          )}
                          <span className={account.change > 0 ? 'text-success' : 'text-destructive'}>
                            {account.change > 0 ? '+' : ''}{account.change}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Accounting Metrics */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Key Ratios</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Insurance-specific financial ratios
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Loss Ratio</span>
                <span className="text-muted-foreground">65.6%</span>
              </div>
              <Progress value={65.6} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Expense Ratio</span>
                <span className="text-muted-foreground">28.4%</span>
              </div>
              <Progress value={28.4} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Combined Ratio</span>
                <span className="text-muted-foreground">94.0%</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm">Reserve Adequacy</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Loss Reserve</span>
                  <Badge className="bg-success/10 text-success border-success/20 text-xs">
                    Adequate
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">IBNR Reserve</span>
                  <Badge className="bg-success/10 text-success border-success/20 text-xs">
                    Adequate
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Premium Reserve</span>
                  <Badge className="bg-warning/10 text-warning border-warning/20 text-xs">
                    Review
                  </Badge>
                </div>
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Calculator className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Reserve Calculation
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Actuarial Reports
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Quarterly Close
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
