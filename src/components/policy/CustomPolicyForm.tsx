import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from '@/hooks/use-toast';

interface PolicyData {
  policyNumber: string;
  holderName: string;
  fatherName: string;
  dob: string;
  address: string;
  phone: string;
  email: string;
  nominee: string;
  nomineeRelation: string;
  product: string;
  planName: string;
  sumAssured: number;
  premium: number;
  premiumMode: string;
  policyTerm: number;
  premiumTerm: number;
  commencementDate: string;
  maturityDate: string;
  riders: string[];
  agentName: string;
  agentCode: string;
  branchName: string;
}

const emptyPolicy: PolicyData = {
  policyNumber: '', holderName: '', fatherName: '', dob: '', address: '', phone: '', email: '',
  nominee: '', nomineeRelation: '', product: '', planName: '', sumAssured: 0, premium: 0,
  premiumMode: 'Annual', policyTerm: 10, premiumTerm: 10, commencementDate: '', maturityDate: '',
  riders: [], agentName: '', agentCode: '', branchName: '',
};

const allRiders = ['Accidental Death Benefit', 'Critical Illness Cover', 'Premium Waiver', 'Hospital Cash', 'Disability Rider'];

interface CustomPolicyFormProps {
  onGenerate: (policy: PolicyData, type: 'bond' | 'certificate') => void;
}

export const CustomPolicyForm: React.FC<CustomPolicyFormProps> = ({ onGenerate }) => {
  const [form, setForm] = useState<PolicyData>({ ...emptyPolicy });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (field: keyof PolicyData, value: string | number | string[]) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
  };

  const toggleRider = (rider: string) => {
    setForm(prev => ({
      ...prev,
      riders: prev.riders.includes(rider)
        ? prev.riders.filter(r => r !== rider)
        : [...prev.riders, rider],
    }));
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.policyNumber.trim()) e.policyNumber = 'Required';
    if (!form.holderName.trim()) e.holderName = 'Required';
    if (!form.dob) e.dob = 'Required';
    if (!form.address.trim()) e.address = 'Required';
    if (!form.phone.trim()) e.phone = 'Required';
    if (!form.nominee.trim()) e.nominee = 'Required';
    if (!form.nomineeRelation.trim()) e.nomineeRelation = 'Required';
    if (!form.product) e.product = 'Select a product';
    if (!form.planName.trim()) e.planName = 'Required';
    if (form.sumAssured <= 0) e.sumAssured = 'Must be > 0';
    if (form.premium <= 0) e.premium = 'Must be > 0';
    if (!form.commencementDate) e.commencementDate = 'Required';
    if (!form.maturityDate) e.maturityDate = 'Required';
    setErrors(e);
    if (Object.keys(e).length > 0) {
      toast({ title: 'Validation Error', description: 'Please fill all required fields.', variant: 'destructive' });
    }
    return Object.keys(e).length === 0;
  };

  const handleGenerate = (type: 'bond' | 'certificate') => {
    if (validate()) onGenerate(form, type);
  };

  const handleReset = () => {
    setForm({ ...emptyPolicy });
    setErrors({});
  };

  const Field = ({ label, field, type = 'text', placeholder = '' }: { label: string; field: keyof PolicyData; type?: string; placeholder?: string }) => (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-muted-foreground">{label} <span className="text-destructive">*</span></Label>
      <Input
        type={type}
        placeholder={placeholder}
        value={form[field] as string | number}
        onChange={e => update(field, type === 'number' ? Number(e.target.value) : e.target.value)}
        className={errors[field] ? 'border-destructive' : ''}
      />
      {errors[field] && <p className="text-[11px] text-destructive">{errors[field]}</p>}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Policyholder */}
      <Card className="card-enhanced">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-primary">Policyholder Details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Policy Number" field="policyNumber" placeholder="e.g. TL-2024-0100" />
          <Field label="Full Name" field="holderName" placeholder="Policyholder name" />
          <Field label="Father's / Husband's Name" field="fatherName" placeholder="Guardian name" />
          <Field label="Date of Birth" field="dob" type="date" />
          <div className="sm:col-span-2">
            <Field label="Address" field="address" placeholder="Full residential address" />
          </div>
          <Field label="Phone" field="phone" placeholder="+91 XXXXX XXXXX" />
          <Field label="Email" field="email" type="email" placeholder="email@example.com" />
        </CardContent>
      </Card>

      {/* Policy Details */}
      <Card className="card-enhanced">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-primary">Policy Details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Product Type <span className="text-destructive">*</span></Label>
            <Select value={form.product} onValueChange={v => update('product', v)}>
              <SelectTrigger className={errors.product ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select product" />
              </SelectTrigger>
              <SelectContent>
                {['Term Life', 'Whole Life', 'Endowment', 'ULIP', 'Money Back', 'Pension'].map(p => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.product && <p className="text-[11px] text-destructive">{errors.product}</p>}
          </div>
          <Field label="Plan Name" field="planName" placeholder="e.g. InsureVisor Term Shield Plus" />
          <Field label="Sum Assured (₹)" field="sumAssured" type="number" placeholder="500000" />
          <Field label="Premium Amount (₹)" field="premium" type="number" placeholder="25000" />
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Premium Mode</Label>
            <Select value={form.premiumMode} onValueChange={v => update('premiumMode', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {['Monthly', 'Quarterly', 'Semi-Annual', 'Annual'].map(m => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Field label="Policy Term (Years)" field="policyTerm" type="number" />
          <Field label="Premium Paying Term (Years)" field="premiumTerm" type="number" />
          <Field label="Commencement Date" field="commencementDate" type="date" />
          <Field label="Maturity Date" field="maturityDate" type="date" />
        </CardContent>
      </Card>

      {/* Riders */}
      <Card className="card-enhanced">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-primary">Riders / Add-ons</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {allRiders.map(rider => (
              <label key={rider} className="flex items-center gap-2 cursor-pointer text-sm">
                <Checkbox
                  checked={form.riders.includes(rider)}
                  onCheckedChange={() => toggleRider(rider)}
                />
                {rider}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Nominee */}
      <Card className="card-enhanced">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-primary">Nominee Details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Field label="Nominee Name" field="nominee" placeholder="Nominee full name" />
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Relationship <span className="text-destructive">*</span></Label>
            <Select value={form.nomineeRelation} onValueChange={v => update('nomineeRelation', v)}>
              <SelectTrigger className={errors.nomineeRelation ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select relationship" />
              </SelectTrigger>
              <SelectContent>
                {['Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Brother', 'Sister', 'Other'].map(r => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.nomineeRelation && <p className="text-[11px] text-destructive">{errors.nomineeRelation}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Agent / Branch */}
      <Card className="card-enhanced">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-primary">Agent / Branch Details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Agent Name" field="agentName" placeholder="Agent name" />
          <Field label="Agent Code" field="agentCode" placeholder="AG-XXXX-XXX" />
          <Field label="Branch Name" field="branchName" placeholder="Branch" />
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 justify-end">
        <Button variant="outline" onClick={handleReset}>
          <Trash2 className="w-4 h-4 mr-1.5" /> Reset Form
        </Button>
        <Button variant="outline" onClick={() => handleGenerate('certificate')}>
          Generate Certificate
        </Button>
        <Button onClick={() => handleGenerate('bond')}>
          Generate Policy Bond
        </Button>
      </div>
    </div>
  );
};
