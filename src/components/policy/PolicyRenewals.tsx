import React, { useState } from 'react';
import { RefreshCw, Bell, Calendar, CheckCircle, AlertTriangle, Clock, DollarSign } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface RenewalPolicy {
  id: string;
  policyNumber: string;
  customerName: string;
  productType: string;
  currentPremium: number;
  renewalPremium: number;
  renewalDate: string;
  status: 'pending' | 'confirmed' | 'declined' | 'overdue';
  autoRenewal: boolean;
  daysUntilRenewal: number;
  riskProfile: 'low' | 'medium' | 'high';
  paymentMethod: string;
}

const mockRenewals: RenewalPolicy[] = [
  {
    id: '1',
    policyNumber: 'TL-2024-0001',
    customerName: 'John Smith',
    productType: 'Term Life',
    currentPremium: 2847.50,
    renewalPremium: 3125.75,
    renewalDate: '2024-08-15',
    status: 'pending',
    autoRenewal: true,
    daysUntilRenewal: 15,
    riskProfile: 'low',
    paymentMethod: 'Auto-Pay'
  },
  {
    id: '2',
    policyNumber: 'TL-2024-0023',
    customerName: 'Sarah Johnson',
    productType: 'Term Life',
    currentPremium: 1890.25,
    renewalPremium: 2156.30,
    renewalDate: '2024-08-10',
    status: 'confirmed',
    autoRenewal: true,
    daysUntilRenewal: 10,
    riskProfile: 'medium',
    paymentMethod: 'Manual'
  },
  {
    id: '3',
    policyNumber: 'TL-2024-0067',
    customerName: 'Michael Chen',
    productType: 'Term Life',
    currentPremium: 4250.00,
    renewalPremium: 5125.50,
    renewalDate: '2024-07-28',
    status: 'overdue',
    autoRenewal: false,
    daysUntilRenewal: -3,
    riskProfile: 'high',
    paymentMethod: 'Check'
  }
];

export const PolicyRenewals: React.FC = () => {
  const [renewals, setRenewals] = useState<RenewalPolicy[]>(mockRenewals);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredRenewals = renewals.filter(renewal => 
    statusFilter === 'all' || renewal.status === statusFilter
  );

  const handleAutoRenewalToggle = (id: string, enabled: boolean) => {
    setRenewals(prev => prev.map(renewal => 
      renewal.id === id 
        ? { ...renewal, autoRenewal: enabled }
        : renewal
    ));
  };

  const handleRenewalAction = (id: string, action: 'confirm' | 'decline') => {
    setRenewals(prev => prev.map(renewal => 
      renewal.id === id 
        ? { ...renewal, status: action === 'confirm' ? 'confirmed' : 'declined' }
        : renewal
    ));
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'bg-warning/10 text-warning border-warning/20',
      confirmed: 'bg-success/10 text-success border-success/20',
      declined: 'bg-destructive/10 text-destructive border-destructive/20',
      overdue: 'bg-destructive/20 text-destructive border-destructive/30'
    };
    
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'declined':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default:
        return <Clock className="w-4 h-4 text-warning" />;
    }
  };

  const getRiskBadge = (risk: string) => {
    const variants = {
      low: 'bg-success/10 text-success border-success/20',
      medium: 'bg-warning/10 text-warning border-warning/20',
      high: 'bg-destructive/10 text-destructive border-destructive/20'
    };
    
    return variants[risk as keyof typeof variants] || variants.medium;
  };

  const getDaysUntilRenewalBadge = (days: number) => {
    if (days < 0) return 'bg-destructive/20 text-destructive border-destructive/30';
    if (days <= 7) return 'bg-warning/10 text-warning border-warning/20';
    if (days <= 30) return 'bg-primary/10 text-primary border-primary/20';
    return 'bg-muted text-muted-foreground border-border';
  };

  const getPremiumChangeColor = (current: number, renewal: number) => {
    const change = ((renewal - current) / current) * 100;
    if (change > 0) return 'text-destructive';
    if (change < 0) return 'text-success';
    return 'text-muted-foreground';
  };

  const calculatePremiumChange = (current: number, renewal: number) => {
    const change = ((renewal - current) / current) * 100;
    const prefix = change > 0 ? '+' : '';
    return `${prefix}${change.toFixed(1)}%`;
  };

  const pendingCount = renewals.filter(r => r.status === 'pending').length;
  const overdueCount = renewals.filter(r => r.status === 'overdue').length;
  const autoRenewalCount = renewals.filter(r => r.autoRenewal).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Policy Renewals</h1>
          <p className="text-muted-foreground mt-1">
            Manage automatic and manual policy renewals
          </p>
        </div>
        <Button>
          <Bell className="w-4 h-4 mr-2" />
          Send Renewal Notices
        </Button>
      </div>

      {/* Renewal Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Renewals</p>
                <p className="text-2xl font-bold text-warning">{pendingCount}</p>
              </div>
              <Clock className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold text-destructive">{overdueCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Auto-Renewal</p>
                <p className="text-2xl font-bold text-success">{autoRenewalCount}</p>
              </div>
              <RefreshCw className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Revenue Impact</p>
                <p className="text-2xl font-bold text-primary">$48.2K</p>
              </div>
              <DollarSign className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Renewals Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5" />
                Renewal Dashboard
              </CardTitle>
              <CardDescription>
                Monitor and process policy renewals
              </CardDescription>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Policy</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Current Premium</TableHead>
                  <TableHead>Renewal Premium</TableHead>
                  <TableHead>Change</TableHead>
                  <TableHead>Renewal Date</TableHead>
                  <TableHead>Days Left</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Auto-Renewal</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRenewals.map((renewal) => (
                  <TableRow key={renewal.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{renewal.policyNumber}</p>
                        <p className="text-sm text-muted-foreground">{renewal.productType}</p>
                      </div>
                    </TableCell>
                    <TableCell>{renewal.customerName}</TableCell>
                    <TableCell>${renewal.currentPremium.toLocaleString()}</TableCell>
                    <TableCell>${renewal.renewalPremium.toLocaleString()}</TableCell>
                    <TableCell>
                      <span className={getPremiumChangeColor(renewal.currentPremium, renewal.renewalPremium)}>
                        {calculatePremiumChange(renewal.currentPremium, renewal.renewalPremium)}
                      </span>
                    </TableCell>
                    <TableCell>{new Date(renewal.renewalDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge className={getDaysUntilRenewalBadge(renewal.daysUntilRenewal)}>
                        {renewal.daysUntilRenewal < 0 
                          ? `${Math.abs(renewal.daysUntilRenewal)} days overdue`
                          : `${renewal.daysUntilRenewal} days`
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getRiskBadge(renewal.riskProfile)}>
                        {renewal.riskProfile.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={renewal.autoRenewal}
                          onCheckedChange={(checked) => handleAutoRenewalToggle(renewal.id, checked)}
                        />
                        <Label className="text-xs">
                          {renewal.autoRenewal ? 'On' : 'Off'}
                        </Label>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadge(renewal.status)}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(renewal.status)}
                          <span className="capitalize">{renewal.status}</span>
                        </div>
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {renewal.status === 'pending' && (
                        <div className="flex gap-1">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleRenewalAction(renewal.id, 'confirm')}
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Confirm
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleRenewalAction(renewal.id, 'decline')}
                          >
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Decline
                          </Button>
                        </div>
                      )}
                      {renewal.status === 'overdue' && (
                        <Button variant="outline" size="sm">
                          <Bell className="w-3 h-3 mr-1" />
                          Send Notice
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};