import React, { useState } from 'react';
import { FileText, Download, Printer, Award, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';
import { CustomPolicyForm } from './CustomPolicyForm';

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

const samplePolicies: PolicyData[] = [
  {
    policyNumber: 'TL-2024-0001', holderName: 'Rajesh Kumar', fatherName: 'Suresh Kumar',
    dob: '1985-03-15', address: '42, MG Road, Andheri West, Mumbai 400058', phone: '+91 98765 43210',
    email: 'rajesh.kumar@email.com', nominee: 'Priya Kumar', nomineeRelation: 'Spouse',
    product: 'Term Life', planName: 'InsureVisor Term Shield Plus', sumAssured: 5000000,
    premium: 28475, premiumMode: 'Annual', policyTerm: 20, premiumTerm: 20,
    commencementDate: '2024-01-15', maturityDate: '2044-01-15',
    riders: ['Accidental Death Benefit', 'Critical Illness Cover'],
    agentName: 'Sarah Johnson', agentCode: 'AG-2024-001', branchName: 'Mumbai HQ',
  },
  {
    policyNumber: 'WL-2024-0045', holderName: 'Priya Sharma', fatherName: 'Ramesh Sharma',
    dob: '1990-11-22', address: '15, Connaught Place, New Delhi 110001', phone: '+91 87654 32109',
    email: 'priya.sharma@email.com', nominee: 'Amit Sharma', nomineeRelation: 'Husband',
    product: 'Whole Life', planName: 'InsureVisor Whole Life Secure', sumAssured: 2500000,
    premium: 42500, premiumMode: 'Annual', policyTerm: 99, premiumTerm: 25,
    commencementDate: '2024-07-10', maturityDate: '2049-07-10',
    riders: ['Premium Waiver'], agentName: 'Mike Chen', agentCode: 'AG-2024-015', branchName: 'Delhi NCR',
  },
  {
    policyNumber: 'EN-2024-0078', holderName: 'Amit Patel', fatherName: 'Kiran Patel',
    dob: '1978-07-04', address: '8, CG Road, Navrangpura, Ahmedabad 380009', phone: '+91 76543 21098',
    email: 'amit.patel@email.com', nominee: 'Sneha Patel', nomineeRelation: 'Wife',
    product: 'Endowment', planName: 'InsureVisor Endowment Gold', sumAssured: 1500000,
    premium: 65000, premiumMode: 'Semi-Annual', policyTerm: 15, premiumTerm: 15,
    commencementDate: '2024-03-01', maturityDate: '2039-03-01',
    riders: ['Accidental Death Benefit', 'Hospital Cash'], agentName: 'Lisa Rodriguez', agentCode: 'AG-2024-022', branchName: 'Ahmedabad',
  },
];

const formatCurrency = (n: number) => `Rs. ${n.toLocaleString('en-IN')}`;
const formatDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

const generatePolicyBondPDF = (policy: PolicyData) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const w = doc.internal.pageSize.getWidth();
  let y = 15;

  // Border
  doc.setDrawColor(26, 61, 124);
  doc.setLineWidth(1.5);
  doc.rect(8, 8, w - 16, doc.internal.pageSize.getHeight() - 16);
  doc.setLineWidth(0.5);
  doc.rect(11, 11, w - 22, doc.internal.pageSize.getHeight() - 22);

  // Header
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('IRDA Reg. No: 000-0000-00', 15, y);
  doc.text('CIN: U00000MH2024PLC000000', w - 15, y, { align: 'right' });

  y += 10;
  doc.setFontSize(22);
  doc.setTextColor(26, 61, 124);
  doc.setFont('helvetica', 'bold');
  doc.text('INSUREVISOR', w / 2, y, { align: 'center' });
  y += 7;
  doc.setFontSize(10);
  doc.setTextColor(80);
  doc.setFont('helvetica', 'normal');
  doc.text('Life Insurance Corporation', w / 2, y, { align: 'center' });

  y += 12;
  doc.setFontSize(16);
  doc.setTextColor(26, 61, 124);
  doc.setFont('helvetica', 'bold');
  doc.text('POLICY BOND', w / 2, y, { align: 'center' });
  y += 3;
  doc.setDrawColor(255, 159, 28);
  doc.setLineWidth(1);
  doc.line(w / 2 - 25, y, w / 2 + 25, y);

  y += 10;
  doc.setFontSize(12);
  doc.setTextColor(26, 61, 124);
  doc.text(`Policy No: ${policy.policyNumber}`, w / 2, y, { align: 'center' });

  // Policy Details Table
  y += 12;
  const addRow = (label: string, value: string, bold = false) => {
    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.setFont('helvetica', 'normal');
    doc.text(label, 18, y);
    doc.setTextColor(30);
    if (bold) doc.setFont('helvetica', 'bold');
    doc.text(value, 85, y);
    y += 6.5;
  };

  doc.setFillColor(240, 243, 248);
  doc.rect(15, y - 4, w - 30, 7, 'F');
  doc.setFontSize(10);
  doc.setTextColor(26, 61, 124);
  doc.setFont('helvetica', 'bold');
  doc.text('POLICYHOLDER DETAILS', 18, y);
  y += 10;

  addRow('Name of Life Assured', policy.holderName, true);
  addRow("Father's / Husband's Name", policy.fatherName);
  addRow('Date of Birth', formatDate(policy.dob));
  addRow('Address', policy.address);
  addRow('Phone', policy.phone);
  addRow('Email', policy.email);

  y += 3;
  doc.setFillColor(240, 243, 248);
  doc.rect(15, y - 4, w - 30, 7, 'F');
  doc.setFontSize(10);
  doc.setTextColor(26, 61, 124);
  doc.setFont('helvetica', 'bold');
  doc.text('POLICY DETAILS', 18, y);
  y += 10;

  addRow('Plan Name', policy.planName, true);
  addRow('Product Type', policy.product);
  addRow('Sum Assured', formatCurrency(policy.sumAssured), true);
  addRow('Premium Amount', formatCurrency(policy.premium));
  addRow('Premium Mode', policy.premiumMode);
  addRow('Policy Term', `${policy.policyTerm} Years`);
  addRow('Premium Paying Term', `${policy.premiumTerm} Years`);
  addRow('Date of Commencement', formatDate(policy.commencementDate));
  addRow('Date of Maturity', formatDate(policy.maturityDate));

  if (policy.riders.length > 0) {
    y += 3;
    addRow('Riders / Add-ons', policy.riders.join(', '));
  }

  y += 3;
  doc.setFillColor(240, 243, 248);
  doc.rect(15, y - 4, w - 30, 7, 'F');
  doc.setFontSize(10);
  doc.setTextColor(26, 61, 124);
  doc.setFont('helvetica', 'bold');
  doc.text('NOMINEE DETAILS', 18, y);
  y += 10;

  addRow('Nominee Name', policy.nominee, true);
  addRow('Relationship', policy.nomineeRelation);

  y += 3;
  doc.setFillColor(240, 243, 248);
  doc.rect(15, y - 4, w - 30, 7, 'F');
  doc.setFontSize(10);
  doc.setTextColor(26, 61, 124);
  doc.setFont('helvetica', 'bold');
  doc.text('AGENT / BRANCH DETAILS', 18, y);
  y += 10;

  addRow('Agent Name', policy.agentName);
  addRow('Agent Code', policy.agentCode);
  addRow('Branch', policy.branchName);

  // Footer
  y += 15;
  doc.setDrawColor(200);
  doc.setLineWidth(0.3);
  doc.line(18, y, 80, y);
  doc.line(w - 80, y, w - 18, y);
  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(100);
  doc.text('Authorized Signatory', 18, y);
  doc.text('Policyholder Signature', w - 18, y, { align: 'right' });

  y += 10;
  doc.setFontSize(7);
  doc.setTextColor(140);
  doc.text('This is a computer-generated document. The original Policy Bond will be dispatched to the registered address.', w / 2, y, { align: 'center' });
  y += 4;
  doc.text(`Generated on: ${new Date().toLocaleString('en-IN')} | InsureVisor CRM by Aahav Labs`, w / 2, y, { align: 'center' });

  return doc;
};

const generateCertificatePDF = (policy: PolicyData) => {
  const doc = new jsPDF('l', 'mm', 'a4'); // Landscape
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Ornate border
  doc.setDrawColor(26, 61, 124);
  doc.setLineWidth(2);
  doc.rect(10, 10, w - 20, h - 20);
  doc.setLineWidth(0.5);
  doc.rect(14, 14, w - 28, h - 28);

  // Corner decorations
  const corners = [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]];
  corners.forEach(([cx, cy]) => {
    doc.setFillColor(255, 159, 28);
    doc.circle(cx, cy, 3, 'F');
  });

  let y = 35;
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text('INSUREVISOR LIFE INSURANCE', w / 2, y, { align: 'center' });

  y += 15;
  doc.setFontSize(28);
  doc.setTextColor(26, 61, 124);
  doc.setFont('helvetica', 'bold');
  doc.text('CERTIFICATE OF INSURANCE', w / 2, y, { align: 'center' });

  y += 5;
  doc.setDrawColor(255, 159, 28);
  doc.setLineWidth(1.2);
  doc.line(w / 2 - 50, y, w / 2 + 50, y);

  y += 15;
  doc.setFontSize(11);
  doc.setTextColor(60);
  doc.setFont('helvetica', 'normal');
  doc.text('This is to certify that', w / 2, y, { align: 'center' });

  y += 12;
  doc.setFontSize(20);
  doc.setTextColor(26, 61, 124);
  doc.setFont('helvetica', 'bold');
  doc.text(policy.holderName.toUpperCase(), w / 2, y, { align: 'center' });

  y += 10;
  doc.setFontSize(11);
  doc.setTextColor(60);
  doc.setFont('helvetica', 'normal');
  doc.text(`is insured under Policy No. ${policy.policyNumber}`, w / 2, y, { align: 'center' });

  y += 8;
  doc.text(`under the ${policy.planName}`, w / 2, y, { align: 'center' });

  y += 12;
  doc.setFontSize(14);
  doc.setTextColor(26, 61, 124);
  doc.setFont('helvetica', 'bold');
  doc.text(`Sum Assured: ${formatCurrency(policy.sumAssured)}`, w / 2, y, { align: 'center' });

  y += 10;
  doc.setFontSize(10);
  doc.setTextColor(80);
  doc.setFont('helvetica', 'normal');
  doc.text(`Policy Term: ${policy.policyTerm} Years  |  Effective: ${formatDate(policy.commencementDate)}  |  Maturity: ${formatDate(policy.maturityDate)}`, w / 2, y, { align: 'center' });

  y += 20;
  doc.setDrawColor(200);
  doc.setLineWidth(0.3);
  doc.line(40, y, 120, y);
  doc.line(w - 120, y, w - 40, y);
  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(100);
  doc.text('Authorized Signatory', 80, y, { align: 'center' });
  doc.text('Date & Seal', w - 80, y, { align: 'center' });

  y = h - 22;
  doc.setFontSize(7);
  doc.setTextColor(150);
  doc.text(`Certificate No: CERT-${policy.policyNumber} | Generated: ${new Date().toLocaleDateString('en-IN')} | InsureVisor CRM by Aahav Labs`, w / 2, y, { align: 'center' });

  return doc;
};

export const PolicyDocumentGenerator: React.FC = () => {
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyData | null>(null);
  const [previewType, setPreviewType] = useState<'bond' | 'certificate' | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleGenerate = (policy: PolicyData, type: 'bond' | 'certificate') => {
    const doc = type === 'bond' ? generatePolicyBondPDF(policy) : generateCertificatePDF(policy);
    const blob = doc.output('blob');
    const url = URL.createObjectURL(blob);
    setSelectedPolicy(policy);
    setPreviewType(type);
    setPreviewUrl(url);
    toast({ title: `${type === 'bond' ? 'Policy Bond' : 'Certificate'} Generated`, description: `Document for ${policy.policyNumber} is ready.` });
  };

  const handleDownload = () => {
    if (!selectedPolicy || !previewType) return;
    const doc = previewType === 'bond' ? generatePolicyBondPDF(selectedPolicy) : generateCertificatePDF(selectedPolicy);
    doc.save(`${selectedPolicy.policyNumber}-${previewType}.pdf`);
    toast({ title: 'Downloaded', description: `${previewType === 'bond' ? 'Policy Bond' : 'Certificate'} saved as PDF.` });
  };

  const handlePrint = () => {
    if (!previewUrl) return;
    const printWindow = window.open(previewUrl, '_blank');
    if (printWindow) {
      printWindow.addEventListener('load', () => printWindow.print());
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Policy Document Generator</h1>
          <p className="page-header-description">Generate printable policy bonds and insurance certificates as PDFs</p>
        </div>
      </div>

      <Tabs defaultValue="samples" className="space-y-4">
        <TabsList>
          <TabsTrigger value="samples"><FileText className="w-4 h-4 mr-1.5" /> Sample Policies</TabsTrigger>
          <TabsTrigger value="custom"><Plus className="w-4 h-4 mr-1.5" /> Custom Entry</TabsTrigger>
        </TabsList>

        <TabsContent value="samples">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {samplePolicies.map(policy => (
              <Card key={policy.policyNumber} className="card-enhanced hover-lift">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-xs">{policy.product}</Badge>
                    <Badge variant="outline" className="text-[10px]">{policy.policyNumber}</Badge>
                  </div>
                  <CardTitle className="text-base mt-2">{policy.holderName}</CardTitle>
                  <CardDescription className="text-xs">{policy.planName}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Sum Assured</span><p className="font-semibold text-success">{formatCurrency(policy.sumAssured)}</p></div>
                    <div><span className="text-muted-foreground">Premium</span><p className="font-semibold">{formatCurrency(policy.premium)}/{policy.premiumMode}</p></div>
                    <div><span className="text-muted-foreground">Term</span><p className="font-medium">{policy.policyTerm} Years</p></div>
                    <div><span className="text-muted-foreground">Nominee</span><p className="font-medium">{policy.nominee}</p></div>
                  </div>
                  {policy.riders.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {policy.riders.map(r => (
                        <Badge key={r} variant="secondary" className="text-[10px]">{r}</Badge>
                      ))}
                    </div>
                  )}
                  <Separator />
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1 text-xs h-9" onClick={() => handleGenerate(policy, 'bond')}>
                      <FileText className="w-3.5 h-3.5 mr-1" /> Policy Bond
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 text-xs h-9" onClick={() => handleGenerate(policy, 'certificate')}>
                      <Award className="w-3.5 h-3.5 mr-1" /> Certificate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="custom">
          <CustomPolicyForm onGenerate={handleGenerate} />
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={!!previewUrl} onOpenChange={(open) => { if (!open) { setPreviewUrl(null); setPreviewType(null); } }}>
        <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-3 border-b flex-shrink-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-lg">
                {previewType === 'bond' ? 'Policy Bond' : 'Certificate of Insurance'} — {selectedPolicy?.policyNumber}
              </DialogTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-1" /> Print
                </Button>
                <Button size="sm" onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-1" /> Download PDF
                </Button>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-hidden p-4">
            {previewUrl && (
              <iframe src={previewUrl} className="w-full h-full rounded-lg border" title="PDF Preview" />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
