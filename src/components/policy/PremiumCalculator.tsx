import React, { useState, useMemo } from 'react';
import { Calculator, IndianRupee, FileText, Download, RefreshCw, Info, CheckCircle, Shield, TrendingUp, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { useCurrency } from '@/contexts/CurrencyContext';

interface QuoteResult {
  basePremium: number;
  riderCost: number;
  gst: number;
  totalPremium: number;
  annualPremium: number;
  totalPayable: number;
  maturityBenefit: number;
  deathBenefit: number;
}

const productTypes = [
  { value: 'term-life', label: 'Term Life Insurance', baseRate: 0.0012, hasMaturity: false },
  { value: 'whole-life', label: 'Whole Life Insurance', baseRate: 0.0045, hasMaturity: true },
  { value: 'endowment', label: 'Endowment Plan', baseRate: 0.0065, hasMaturity: true },
  { value: 'ulip', label: 'ULIP', baseRate: 0.0055, hasMaturity: true },
  { value: 'money-back', label: 'Money Back Plan', baseRate: 0.0058, hasMaturity: true },
  { value: 'pension', label: 'Pension Plan', baseRate: 0.005, hasMaturity: true },
];

const riders = [
  { id: 'accident', label: 'Accidental Death Benefit', rate: 0.0003 },
  { id: 'critical', label: 'Critical Illness Cover', rate: 0.0008 },
  { id: 'waiver', label: 'Premium Waiver', rate: 0.0002 },
  { id: 'hospital', label: 'Hospital Cash Benefit', rate: 0.0005 },
];

export const PremiumCalculator: React.FC = () => {
  const { formatCurrency: fc } = useCurrency();
  const [age, setAge] = useState(30);
  const [gender, setGender] = useState('male');
  const [smoker, setSmoker] = useState(false);
  const [product, setProduct] = useState('term-life');
  const [coverageAmount, setCoverageAmount] = useState(5000000);
  const [policyTerm, setPolicyTerm] = useState(20);
  const [paymentFrequency, setPaymentFrequency] = useState<'monthly' | 'quarterly' | 'semi-annual' | 'annual'>('annual');
  const [selectedRiders, setSelectedRiders] = useState<string[]>([]);
  const [showQuote, setShowQuote] = useState(false);

  const toggleRider = (id: string) => {
    setSelectedRiders(prev => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]);
  };

  const quote = useMemo<QuoteResult>(() => {
    const productInfo = productTypes.find(p => p.value === product)!;
    let rate = productInfo.baseRate;

    // Age factor
    if (age > 40) rate *= 1 + (age - 40) * 0.03;
    else if (age < 25) rate *= 0.85;

    // Gender factor
    if (gender === 'female') rate *= 0.92;

    // Smoker factor
    if (smoker) rate *= 1.5;

    // Term factor
    if (policyTerm > 25) rate *= 1.1;
    if (policyTerm < 10) rate *= 0.95;

    const basePremium = Math.round(coverageAmount * rate);

    // Riders
    const riderCost = selectedRiders.reduce((sum, riderId) => {
      const rider = riders.find(r => r.id === riderId);
      return sum + (rider ? Math.round(coverageAmount * rider.rate) : 0);
    }, 0);

    const subtotal = basePremium + riderCost;
    const gst = Math.round(subtotal * 0.18);
    const annualPremium = subtotal + gst;

    // Frequency multiplier
    const freqMultiplier = { monthly: 12, quarterly: 4, 'semi-annual': 2, annual: 1 };
    const totalPremium = Math.round(annualPremium / freqMultiplier[paymentFrequency]);

    const totalPayable = annualPremium * policyTerm;
    const maturityBenefit = productInfo.hasMaturity ? Math.round(totalPayable * 1.4) : 0;
    const deathBenefit = coverageAmount;

    return { basePremium, riderCost, gst, totalPremium, annualPremium, totalPayable, maturityBenefit, deathBenefit };
  }, [age, gender, smoker, product, coverageAmount, policyTerm, paymentFrequency, selectedRiders]);

  const handleGenerateQuote = () => {
    if (!product) {
      toast({ title: 'Select a product', description: 'Please choose an insurance product type.', variant: 'destructive' });
      return;
    }
    setShowQuote(true);
    toast({ title: 'Quote Generated', description: 'Premium quote calculated successfully.' });
  };

  const handleDownloadQuote = () => {
    toast({ title: 'Quote Downloaded', description: 'Premium quotation PDF has been downloaded.' });
  };

  const handleSendQuote = () => {
    toast({ title: 'Quote Sent', description: 'Premium quotation has been sent to the customer.' });
  };

  const formatCurrency = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  const freqLabel = { monthly: '/mo', quarterly: '/qtr', 'semi-annual': '/half-yr', annual: '/yr' };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Premium Calculator</h1>
          <p className="page-header-description">Calculate insurance premiums with real-time underwriting factors</p>
        </div>
        <div className="page-header-actions">
          <Button variant="outline" size="sm" onClick={() => { setShowQuote(false); setAge(30); setCoverageAmount(5000000); setPolicyTerm(20); setSelectedRiders([]); }}>
            <RefreshCw className="w-4 h-4 mr-1" /> Reset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Input Panel */}
        <div className="xl:col-span-2 space-y-4">
          <Card className="card-enhanced">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Calculator className="w-5 h-5 text-primary" /> Customer & Coverage Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Age of Applicant</Label>
                  <div className="flex items-center gap-3">
                    <Slider value={[age]} onValueChange={([v]) => setAge(v)} min={18} max={65} step={1} className="flex-1" />
                    <Badge variant="outline" className="min-w-[3rem] justify-center">{age}</Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tobacco / Smoker</Label>
                  <div className="flex items-center gap-3 h-10">
                    <Switch checked={smoker} onCheckedChange={setSmoker} />
                    <span className={cn('text-sm', smoker ? 'text-destructive font-medium' : 'text-muted-foreground')}>
                      {smoker ? 'Yes (+50% loading)' : 'Non-smoker'}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Insurance Product</Label>
                  <Select value={product} onValueChange={setProduct}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {productTypes.map(p => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Payment Frequency</Label>
                  <Select value={paymentFrequency} onValueChange={(v) => setPaymentFrequency(v as any)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="quarterly">Quarterly</SelectItem>
                      <SelectItem value="semi-annual">Semi-Annual</SelectItem>
                      <SelectItem value="annual">Annual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Sum Assured / Coverage Amount</Label>
                  <span className="text-sm font-bold text-primary">{formatCurrency(coverageAmount)}</span>
                </div>
                <Slider value={[coverageAmount]} onValueChange={([v]) => setCoverageAmount(v)} min={500000} max={50000000} step={500000} />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>₹5L</span><span>₹5Cr</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Policy Term (Years)</Label>
                  <Badge variant="outline">{policyTerm} years</Badge>
                </div>
                <Slider value={[policyTerm]} onValueChange={([v]) => setPolicyTerm(v)} min={5} max={40} step={1} />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>5 yrs</span><span>40 yrs</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Riders */}
          <Card className="card-enhanced">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Shield className="w-5 h-5 text-secondary" /> Optional Riders & Add-ons
              </CardTitle>
              <CardDescription>Enhance your coverage with additional benefits</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {riders.map(rider => {
                  const isSelected = selectedRiders.includes(rider.id);
                  const cost = Math.round(coverageAmount * rider.rate);
                  return (
                    <div
                      key={rider.id}
                      onClick={() => toggleRider(rider.id)}
                      className={cn(
                        'p-3 rounded-lg border cursor-pointer transition-all hover-lift',
                        isSelected ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/20' : 'bg-muted/20 hover:bg-muted/40'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center', isSelected ? 'border-primary bg-primary' : 'border-muted-foreground')}>
                            {isSelected && <CheckCircle className="w-3 h-3 text-primary-foreground" />}
                          </div>
                          <span className="text-sm font-medium">{rider.label}</span>
                        </div>
                        <span className="text-xs font-semibold text-muted-foreground">+{formatCurrency(cost)}/yr</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Button className="w-full h-12 text-base" onClick={handleGenerateQuote}>
            <Calculator className="w-5 h-5 mr-2" /> Calculate Premium
          </Button>
        </div>

        {/* Quote Result Panel */}
        <div className="space-y-4">
          <Card className={cn('card-enhanced sticky top-20 transition-all', showQuote ? 'ring-2 ring-primary/20' : '')}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <IndianRupee className="w-5 h-5 text-success" /> Premium Quote
              </CardTitle>
              {showQuote && <CardDescription>Based on your inputs</CardDescription>}
            </CardHeader>
            <CardContent>
              {!showQuote ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calculator className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Configure your plan and click Calculate</p>
                </div>
              ) : (
                <div className="space-y-4 animate-fade-in">
                  {/* Main Premium */}
                  <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Your Premium</p>
                    <p className="text-3xl font-bold text-primary">{formatCurrency(quote.totalPremium)}</p>
                    <p className="text-xs text-muted-foreground">{freqLabel[paymentFrequency]}</p>
                  </div>

                  {/* Breakdown */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Base Premium</span><span>{formatCurrency(quote.basePremium)}/yr</span></div>
                    {quote.riderCost > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Riders</span><span>+{formatCurrency(quote.riderCost)}/yr</span></div>}
                    <div className="flex justify-between"><span className="text-muted-foreground">GST (18%)</span><span>+{formatCurrency(quote.gst)}/yr</span></div>
                    <Separator />
                    <div className="flex justify-between font-semibold"><span>Annual Premium</span><span className="text-primary">{formatCurrency(quote.annualPremium)}</span></div>
                  </div>

                  <Separator />

                  {/* Benefits */}
                  <div className="space-y-2 text-sm">
                    <p className="font-semibold text-xs text-muted-foreground uppercase tracking-wide">Benefits</p>
                    <div className="flex justify-between"><span className="text-muted-foreground">Death Benefit</span><span className="font-semibold text-success">{formatCurrency(quote.deathBenefit)}</span></div>
                    {quote.maturityBenefit > 0 && (
                      <div className="flex justify-between"><span className="text-muted-foreground">Maturity Benefit*</span><span className="font-semibold">{formatCurrency(quote.maturityBenefit)}</span></div>
                    )}
                    <div className="flex justify-between"><span className="text-muted-foreground">Total Payable ({policyTerm} yrs)</span><span>{formatCurrency(quote.totalPayable)}</span></div>
                  </div>

                  <Separator />

                  {/* Actions */}
                  <div className="space-y-2">
                    <Button className="w-full" size="sm" onClick={handleDownloadQuote}>
                      <Download className="w-4 h-4 mr-1" /> Download Quotation
                    </Button>
                    <Button variant="outline" className="w-full" size="sm" onClick={handleSendQuote}>
                      <FileText className="w-4 h-4 mr-1" /> Send to Customer
                    </Button>
                  </div>

                  <p className="text-[10px] text-muted-foreground text-center">*Maturity benefits are illustrative and subject to fund performance.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
