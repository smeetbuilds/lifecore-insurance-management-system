import React, { useState } from 'react';
import { FileEdit, Search, Plus, Save, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Policy {
  id: string;
  policyNumber: string;
  customerName: string;
  productType: string;
  status: string;
  premiumAmount: number;
  coverageAmount: number;
  issueDate: string;
}

interface Endorsement {
  id: string;
  type: string;
  description: string;
  effectiveDate: string;
  premiumChange: number;
  coverageChange: number;
  status: 'draft' | 'submitted' | 'approved' | 'declined';
}

const mockPolicies: Policy[] = [
  {
    id: '1',
    policyNumber: 'TL-2024-0001',
    customerName: 'John Smith',
    productType: 'Term Life',
    status: 'active',
    premiumAmount: 2847.50,
    coverageAmount: 500000,
    issueDate: '2024-01-15'
  },
  {
    id: '2',
    policyNumber: 'WL-2024-0045',
    customerName: 'Maria Garcia',
    productType: 'Whole Life',
    status: 'active',
    premiumAmount: 4250.00,
    coverageAmount: 750000,
    issueDate: '2024-07-10'
  }
];

export const PolicyEndorsements: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [endorsements, setEndorsements] = useState<Endorsement[]>([]);
  const [newEndorsement, setNewEndorsement] = useState({
    type: '',
    description: '',
    effectiveDate: '',
    premiumChange: 0,
    coverageChange: 0
  });

  const filteredPolicies = mockPolicies.filter(policy =>
    policy.policyNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    policy.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePolicySelect = (policy: Policy) => {
    setSelectedPolicy(policy);
    // Load existing endorsements for this policy
    setEndorsements([
      {
        id: '1',
        type: 'Beneficiary Change',
        description: 'Updated primary beneficiary from spouse to child',
        effectiveDate: '2024-06-15',
        premiumChange: 0,
        coverageChange: 0,
        status: 'approved'
      },
      {
        id: '2',
        type: 'Coverage Increase',
        description: 'Increased coverage amount due to salary increase',
        effectiveDate: '2024-05-20',
        premiumChange: 125.50,
        coverageChange: 100000,
        status: 'approved'
      }
    ]);
  };

  const handleAddEndorsement = () => {
    if (!selectedPolicy || !newEndorsement.type) return;

    const endorsement: Endorsement = {
      id: Date.now().toString(),
      ...newEndorsement,
      status: 'draft'
    };

    setEndorsements(prev => [...prev, endorsement]);
    setNewEndorsement({
      type: '',
      description: '',
      effectiveDate: '',
      premiumChange: 0,
      coverageChange: 0
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      draft: 'bg-muted text-muted-foreground border-border',
      submitted: 'bg-warning/10 text-warning border-warning/20',
      approved: 'bg-success/10 text-success border-success/20',
      declined: 'bg-destructive/10 text-destructive border-destructive/20'
    };
    
    return variants[status as keyof typeof variants] || variants.draft;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'declined':
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Policy Endorsements</h1>
          <p className="text-muted-foreground mt-1">
            Modify and update existing policy details
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Policy Search & Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Select Policy
            </CardTitle>
            <CardDescription>
              Search and select a policy to modify
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by policy number or customer name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {filteredPolicies.map((policy) => (
                <div
                  key={policy.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedPolicy?.id === policy.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:bg-muted/50'
                  }`}
                  onClick={() => handlePolicySelect(policy)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{policy.policyNumber}</p>
                      <p className="text-sm text-muted-foreground">{policy.customerName}</p>
                      <p className="text-xs text-muted-foreground">{policy.productType}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {policy.status}
                    </Badge>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <span>Premium: ${policy.premiumAmount.toLocaleString()}</span>
                    <span>Coverage: ${policy.coverageAmount.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Add New Endorsement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              New Endorsement
            </CardTitle>
            <CardDescription>
              Add modifications to the selected policy
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!selectedPolicy ? (
              <div className="text-center py-8">
                <FileEdit className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Select a policy to create endorsements
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="endorsementType">Endorsement Type *</Label>
                  <Select 
                    value={newEndorsement.type} 
                    onValueChange={(value) => setNewEndorsement(prev => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select endorsement type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beneficiary-change">Beneficiary Change</SelectItem>
                      <SelectItem value="coverage-increase">Coverage Increase</SelectItem>
                      <SelectItem value="coverage-decrease">Coverage Decrease</SelectItem>
                      <SelectItem value="premium-mode-change">Premium Mode Change</SelectItem>
                      <SelectItem value="rider-addition">Rider Addition</SelectItem>
                      <SelectItem value="rider-removal">Rider Removal</SelectItem>
                      <SelectItem value="address-change">Address Change</SelectItem>
                      <SelectItem value="contact-update">Contact Update</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={newEndorsement.description}
                    onChange={(e) => setNewEndorsement(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter endorsement description"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="effectiveDate">Effective Date *</Label>
                  <Input
                    id="effectiveDate"
                    type="date"
                    value={newEndorsement.effectiveDate}
                    onChange={(e) => setNewEndorsement(prev => ({ ...prev, effectiveDate: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="premiumChange">Premium Change ($)</Label>
                    <Input
                      id="premiumChange"
                      type="number"
                      step="0.01"
                      value={newEndorsement.premiumChange}
                      onChange={(e) => setNewEndorsement(prev => ({ ...prev, premiumChange: parseFloat(e.target.value) || 0 }))}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="coverageChange">Coverage Change ($)</Label>
                    <Input
                      id="coverageChange"
                      type="number"
                      value={newEndorsement.coverageChange}
                      onChange={(e) => setNewEndorsement(prev => ({ ...prev, coverageChange: parseInt(e.target.value) || 0 }))}
                      placeholder="0"
                    />
                  </div>
                </div>

                <Button onClick={handleAddEndorsement} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Endorsement
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Endorsement History */}
      {selectedPolicy && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileEdit className="w-5 h-5" />
              Endorsement History - {selectedPolicy.policyNumber}
            </CardTitle>
            <CardDescription>
              All modifications made to this policy
            </CardDescription>
          </CardHeader>
          <CardContent>
            {endorsements.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  No endorsements found for this policy
                </p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Effective Date</TableHead>
                      <TableHead>Premium Change</TableHead>
                      <TableHead>Coverage Change</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {endorsements.map((endorsement) => (
                      <TableRow key={endorsement.id}>
                        <TableCell className="font-medium">{endorsement.type}</TableCell>
                        <TableCell>{endorsement.description}</TableCell>
                        <TableCell>{new Date(endorsement.effectiveDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          {endorsement.premiumChange !== 0 && (
                            <span className={endorsement.premiumChange > 0 ? 'text-success' : 'text-destructive'}>
                              {endorsement.premiumChange > 0 ? '+' : ''}${endorsement.premiumChange.toFixed(2)}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {endorsement.coverageChange !== 0 && (
                            <span className={endorsement.coverageChange > 0 ? 'text-success' : 'text-destructive'}>
                              {endorsement.coverageChange > 0 ? '+' : ''}${endorsement.coverageChange.toLocaleString()}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusBadge(endorsement.status)}>
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(endorsement.status)}
                              <span className="capitalize">{endorsement.status}</span>
                            </div>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {endorsement.status === 'draft' && (
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm">
                                <Save className="w-3 h-3" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};