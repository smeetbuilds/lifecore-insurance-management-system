import React, { useState } from 'react';
import { UserPlus, FileCheck, Calculator, Shield, AlertTriangle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface UnderwritingResult {
  status: 'approved' | 'declined' | 'pending' | 'requirements';
  score: number;
  requirements?: string[];
  notes?: string;
}

export const NewPolicyIssuance: React.FC = () => {
  const [formData, setFormData] = useState({
    applicantName: '',
    dateOfBirth: '',
    gender: '',
    occupation: '',
    annualIncome: '',
    productType: '',
    coverageAmount: '',
    premiumMode: '',
    beneficiaryName: '',
    beneficiaryRelation: '',
    medicalHistory: '',
    smokingStatus: ''
  });

  const [underwritingResult, setUnderwritingResult] = useState<UnderwritingResult | null>(null);
  const [isUnderwriting, setIsUnderwriting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const triggerUnderwriting = async () => {
    setIsUnderwriting(true);
    
    // Simulate underwriting API call
    setTimeout(() => {
      const mockResult: UnderwritingResult = {
        status: 'requirements',
        score: 75,
        requirements: [
          'Medical examination required',
          'Financial documents needed',
          'Motor vehicle record check'
        ],
        notes: 'Standard risk profile with additional verification needed'
      };
      setUnderwritingResult(mockResult);
      setIsUnderwriting(false);
    }, 2000);
  };

  const getUnderwritingIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'declined':
        return <AlertTriangle className="w-5 h-5 text-destructive" />;
      case 'requirements':
        return <FileCheck className="w-5 h-5 text-warning" />;
      default:
        return <Calculator className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getUnderwritingBadge = (status: string) => {
    const variants = {
      approved: 'bg-success/10 text-success border-success/20',
      declined: 'bg-destructive/10 text-destructive border-destructive/20',
      requirements: 'bg-warning/10 text-warning border-warning/20',
      pending: 'bg-muted text-muted-foreground border-border'
    };
    
    return variants[status as keyof typeof variants] || variants.pending;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">New Policy Issuance</h1>
          <p className="text-muted-foreground mt-1">
            Create new life insurance policy with automated underwriting
          </p>
        </div>
        <Button variant="outline">
          <FileCheck className="w-4 h-4 mr-2" />
          Save Draft
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Application Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applicant Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                Applicant Information
              </CardTitle>
              <CardDescription>
                Basic details of the policy applicant
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="applicantName">Full Name *</Label>
                  <Input
                    id="applicantName"
                    value={formData.applicantName}
                    onChange={(e) => handleInputChange('applicantName', e.target.value)}
                    placeholder="Enter full legal name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender *</Label>
                  <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="occupation">Occupation *</Label>
                  <Input
                    id="occupation"
                    value={formData.occupation}
                    onChange={(e) => handleInputChange('occupation', e.target.value)}
                    placeholder="Enter occupation"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="annualIncome">Annual Income *</Label>
                  <Input
                    id="annualIncome"
                    type="number"
                    value={formData.annualIncome}
                    onChange={(e) => handleInputChange('annualIncome', e.target.value)}
                    placeholder="Enter annual income"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smokingStatus">Smoking Status *</Label>
                  <Select value={formData.smokingStatus} onValueChange={(value) => handleInputChange('smokingStatus', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select smoking status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="never">Never Smoked</SelectItem>
                      <SelectItem value="former">Former Smoker</SelectItem>
                      <SelectItem value="current">Current Smoker</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Policy Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Policy Details
              </CardTitle>
              <CardDescription>
                Coverage and premium information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="productType">Product Type *</Label>
                  <Select value={formData.productType} onValueChange={(value) => handleInputChange('productType', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select product type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="term-life">Term Life</SelectItem>
                      <SelectItem value="whole-life">Whole Life</SelectItem>
                      <SelectItem value="universal-life">Universal Life</SelectItem>
                      <SelectItem value="variable-life">Variable Life</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="coverageAmount">Coverage Amount *</Label>
                  <Input
                    id="coverageAmount"
                    type="number"
                    value={formData.coverageAmount}
                    onChange={(e) => handleInputChange('coverageAmount', e.target.value)}
                    placeholder="Enter coverage amount"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="premiumMode">Premium Mode *</Label>
                  <Select value={formData.premiumMode} onValueChange={(value) => handleInputChange('premiumMode', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select premium mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="semi-annual">Semi-Annual</SelectItem>
                      <SelectItem value="annual">Annual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="beneficiaryName">Primary Beneficiary *</Label>
                  <Input
                    id="beneficiaryName"
                    value={formData.beneficiaryName}
                    onChange={(e) => handleInputChange('beneficiaryName', e.target.value)}
                    placeholder="Enter beneficiary name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="beneficiaryRelation">Relationship *</Label>
                  <Select value={formData.beneficiaryRelation} onValueChange={(value) => handleInputChange('beneficiaryRelation', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select relationship" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="spouse">Spouse</SelectItem>
                      <SelectItem value="child">Child</SelectItem>
                      <SelectItem value="parent">Parent</SelectItem>
                      <SelectItem value="sibling">Sibling</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="medicalHistory">Medical History</Label>
                <Textarea
                  id="medicalHistory"
                  value={formData.medicalHistory}
                  onChange={(e) => handleInputChange('medicalHistory', e.target.value)}
                  placeholder="Enter relevant medical history..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button 
              onClick={triggerUnderwriting}
              disabled={isUnderwriting}
              className="flex-1"
            >
              {isUnderwriting ? (
                <>
                  <Calculator className="w-4 h-4 mr-2 animate-spin" />
                  Running Underwriting...
                </>
              ) : (
                <>
                  <Calculator className="w-4 h-4 mr-2" />
                  Run Underwriting
                </>
              )}
            </Button>
            <Button variant="outline" className="flex-1">
              Save & Continue Later
            </Button>
          </div>
        </div>

        {/* Underwriting Results */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Underwriting Assessment
              </CardTitle>
              <CardDescription>
                Automated risk evaluation and requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!underwritingResult ? (
                <div className="text-center py-8">
                  <Calculator className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Complete the application form and click "Run Underwriting" to see results
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getUnderwritingIcon(underwritingResult.status)}
                      <span className="font-medium">Risk Assessment</span>
                    </div>
                    <Badge className={getUnderwritingBadge(underwritingResult.status)}>
                      {underwritingResult.status.toUpperCase()}
                    </Badge>
                  </div>

                  <div className="text-center py-4">
                    <div className="text-3xl font-bold text-primary mb-2">
                      {underwritingResult.score}/100
                    </div>
                    <p className="text-sm text-muted-foreground">Underwriting Score</p>
                  </div>

                  {underwritingResult.requirements && (
                    <div>
                      <h4 className="font-medium mb-2">Requirements</h4>
                      <ul className="space-y-1">
                        {underwritingResult.requirements.map((req, index) => (
                          <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                            <div className="w-1.5 h-1.5 bg-warning rounded-full mt-2 flex-shrink-0" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {underwritingResult.notes && (
                    <div>
                      <h4 className="font-medium mb-2">Notes</h4>
                      <p className="text-sm text-muted-foreground">
                        {underwritingResult.notes}
                      </p>
                    </div>
                  )}

                  <Separator />

                  <div className="space-y-2">
                    <Button className="w-full" disabled={underwritingResult.status === 'declined'}>
                      {underwritingResult.status === 'approved' ? 'Issue Policy' : 'Process Requirements'}
                    </Button>
                    <Button variant="outline" className="w-full">
                      Request Manual Review
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};