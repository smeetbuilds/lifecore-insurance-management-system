import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Search, 
  Filter, 
  MoreHorizontal,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Flag,
  TrendingUp,
  FileText,
  UserX,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

interface FraudCase {
  id: string;
  claimNumber: string;
  claimantName: string;
  riskScore: number;
  fraudType: string;
  status: 'flagged' | 'investigating' | 'confirmed' | 'cleared' | 'escalated';
  detectedDate: string;
  claimAmount: number;
  indicators: string[];
}

const mockFraudCases: FraudCase[] = [
  {
    id: '1',
    claimNumber: 'CLM-2024-0159',
    claimantName: 'John Doe',
    riskScore: 92,
    fraudType: 'Document Forgery',
    status: 'investigating',
    detectedDate: '2024-07-15',
    claimAmount: 500000,
    indicators: ['Altered documents', 'Inconsistent dates']
  },
  {
    id: '2',
    claimNumber: 'CLM-2024-0160',
    claimantName: 'Jane Smith',
    riskScore: 78,
    fraudType: 'Staged Accident',
    status: 'flagged',
    detectedDate: '2024-07-14',
    claimAmount: 75000,
    indicators: ['Multiple claims', 'Suspicious timing']
  },
  {
    id: '3',
    claimNumber: 'CLM-2024-0161',
    claimantName: 'Bob Johnson',
    riskScore: 45,
    fraudType: 'Identity Fraud',
    status: 'cleared',
    detectedDate: '2024-07-13',
    claimAmount: 125000,
    indicators: ['False positive']
  }
];

export const FraudDetection: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const getStatusBadge = (status: string) => {
    const variants = {
      flagged: 'bg-warning/10 text-warning border-warning/20',
      investigating: 'bg-primary/10 text-primary border-primary/20',
      confirmed: 'bg-destructive/10 text-destructive border-destructive/20',
      cleared: 'bg-success/10 text-success border-success/20',
      escalated: 'bg-secondary/10 text-secondary border-secondary/20'
    };
    return variants[status as keyof typeof variants] || variants.flagged;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'flagged':
        return <Flag className="w-4 h-4 text-warning" />;
      case 'investigating':
        return <Eye className="w-4 h-4 text-primary" />;
      case 'confirmed':
        return <XCircle className="w-4 h-4 text-destructive" />;
      case 'cleared':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'escalated':
        return <AlertTriangle className="w-4 h-4 text-secondary" />;
      default:
        return <Flag className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-destructive';
    if (score >= 60) return 'text-warning';
    return 'text-success';
  };

  const filteredCases = mockFraudCases.filter(fc => {
    const matchesSearch = fc.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         fc.claimantName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || fc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Fraud Detection</h1>
          <p className="text-muted-foreground mt-1">
            AI-powered fraud detection and investigation management
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
          <ShieldAlert className="w-4 h-4 mr-2" />
          Run Analysis
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Flagged Cases</p>
                <p className="text-2xl font-bold text-warning">34</p>
              </div>
              <Flag className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Confirmed Fraud</p>
                <p className="text-2xl font-bold text-destructive">12</p>
              </div>
              <XCircle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Amount Saved</p>
                <p className="text-2xl font-bold text-success">$2.1M</p>
              </div>
              <TrendingUp className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Detection Rate</p>
                <p className="text-2xl font-bold">94%</p>
              </div>
              <Activity className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fraud Cases Table */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Suspicious Claims</CardTitle>
            <CardDescription>
              Claims flagged by fraud detection algorithms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search cases..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="flagged">Flagged</SelectItem>
                  <SelectItem value="investigating">Investigating</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="cleared">Cleared</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Claim #</TableHead>
                    <TableHead>Claimant</TableHead>
                    <TableHead>Risk Score</TableHead>
                    <TableHead>Fraud Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCases.map((fc) => (
                    <TableRow key={fc.id}>
                      <TableCell className="font-medium">{fc.claimNumber}</TableCell>
                      <TableCell>{fc.claimantName}</TableCell>
                      <TableCell>
                        <span className={`font-bold ${getRiskColor(fc.riskScore)}`}>
                          {fc.riskScore}%
                        </span>
                      </TableCell>
                      <TableCell>{fc.fraudType}</TableCell>
                      <TableCell>${fc.claimAmount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(fc.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(fc.status)}
                            <span className="capitalize">{fc.status}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <FileText className="mr-2 h-4 w-4" />
                              View Evidence
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <XCircle className="mr-2 h-4 w-4" />
                              Confirm Fraud
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Clear Case
                            </DropdownMenuItem>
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

        {/* Fraud Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Fraud Analytics</CardTitle>
            <CardDescription>
              Detection patterns and trends
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Detection Accuracy</span>
                <span className="text-muted-foreground">94%</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">False Positive Rate</span>
                <span className="text-muted-foreground">6%</span>
              </div>
              <Progress value={6} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Cases Resolved</span>
                <span className="text-muted-foreground">89%</span>
              </div>
              <Progress value={89} className="h-2" />
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Common Fraud Types</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Document Forgery</span>
                  <Badge variant="secondary">42%</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Staged Incidents</span>
                  <Badge variant="secondary">28%</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Identity Fraud</span>
                  <Badge variant="secondary">18%</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Inflated Claims</span>
                  <Badge variant="secondary">12%</Badge>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Fraud Report
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <UserX className="w-4 h-4 mr-2" />
                  Blacklist Management
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
