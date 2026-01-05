import React, { useState } from 'react';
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Insurance Accounting</h1>
          <p className="text-muted-foreground mt-1">
            Specialized insurance accounting, reserves, and statutory reporting
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
            <FileText className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Reserves</p>
                <p className="text-2xl font-bold">$31.5M</p>
              </div>
              <Calculator className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Premium Income</p>
                <p className="text-2xl font-bold text-success">$12.8M</p>
              </div>
              <TrendingUp className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Claims Paid</p>
                <p className="text-2xl font-bold text-destructive">$8.4M</p>
              </div>
              <TrendingDown className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Loss Ratio</p>
                <p className="text-2xl font-bold">65.6%</p>
              </div>
              <PieChart className="w-8 h-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reserve Accounts */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Reserve Accounts</CardTitle>
            <CardDescription>
              Insurance-specific reserve and liability accounts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-6">
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current-month">Current Month</SelectItem>
                  <SelectItem value="current-quarter">Current Quarter</SelectItem>
                  <SelectItem value="ytd">Year to Date</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border">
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
          <CardHeader>
            <CardTitle>Key Ratios</CardTitle>
            <CardDescription>
              Insurance-specific financial ratios
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Loss Ratio</span>
                <span className="text-muted-foreground">65.6%</span>
              </div>
              <Progress value={65.6} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Expense Ratio</span>
                <span className="text-muted-foreground">28.4%</span>
              </div>
              <Progress value={28.4} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Combined Ratio</span>
                <span className="text-muted-foreground">94.0%</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Reserve Adequacy</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Loss Reserve</span>
                  <Badge className="bg-success/10 text-success border-success/20">
                    Adequate
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">IBNR Reserve</span>
                  <Badge className="bg-success/10 text-success border-success/20">
                    Adequate
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Premium Reserve</span>
                  <Badge className="bg-warning/10 text-warning border-warning/20">
                    Review
                  </Badge>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Calculator className="w-4 h-4 mr-2" />
                  Reserve Calculation
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Actuarial Reports
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Calendar className="w-4 h-4 mr-2" />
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
