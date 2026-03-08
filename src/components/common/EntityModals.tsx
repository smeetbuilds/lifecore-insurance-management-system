import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  DollarSign,
  FileText,
  Shield,
  Award,
  RefreshCw,
  Search,
  Flag,
  AlertTriangle,
  Folder,
  Clock
} from 'lucide-react';

// Generic View Modal
interface ViewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export const ViewModal: React.FC<ViewModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] p-4 sm:p-6">
      <DialogHeader className="space-y-1 sm:space-y-2">
        <DialogTitle className="text-lg sm:text-xl">{title}</DialogTitle>
        {description && <DialogDescription className="text-sm">{description}</DialogDescription>}
      </DialogHeader>
      <ScrollArea className="max-h-[60vh] pr-2 sm:pr-4">
        {children}
      </ScrollArea>
      <DialogFooter className="mt-4">
        <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
          Close
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

// Generic Form Modal for Add/Edit
interface FormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  onSubmit: () => void;
  submitLabel?: string;
  isEditing?: boolean;
  children: React.ReactNode;
  isSubmitting?: boolean;
}

export const FormModal: React.FC<FormModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  onSubmit,
  submitLabel,
  isEditing = false,
  children,
  isSubmitting = false
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] p-4 sm:p-6">
      <DialogHeader className="space-y-1 sm:space-y-2">
        <DialogTitle className="text-lg sm:text-xl">{title}</DialogTitle>
        {description && <DialogDescription className="text-sm">{description}</DialogDescription>}
      </DialogHeader>
      <ScrollArea className="max-h-[55vh] sm:max-h-[60vh] pr-2 sm:pr-4">
        <div className="space-y-3 sm:space-y-4">
          {children}
        </div>
      </ScrollArea>
      <DialogFooter className="flex-col-reverse sm:flex-row gap-2 mt-4">
        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button onClick={onSubmit} className="bg-primary hover:bg-primary-hover w-full sm:w-auto" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : (submitLabel || (isEditing ? 'Save Changes' : 'Add'))}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

// Delete Confirmation Modal
interface DeleteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  itemName?: string;
}

export const DeleteModal: React.FC<DeleteModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  itemName
}) => (
  <AlertDialog open={open} onOpenChange={onOpenChange}>
    <AlertDialogContent className="w-[95vw] max-w-md p-4 sm:p-6">
      <AlertDialogHeader className="space-y-1 sm:space-y-2">
        <AlertDialogTitle className="text-lg sm:text-xl">{title}</AlertDialogTitle>
        <AlertDialogDescription className="text-sm">
          {description}
          {itemName && (
            <span className="block mt-2 font-medium text-foreground">
              "{itemName}"
            </span>
          )}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter className="flex-col-reverse sm:flex-row gap-2 mt-4">
        <AlertDialogCancel className="w-full sm:w-auto mt-0">Cancel</AlertDialogCancel>
        <AlertDialogAction
          onClick={onConfirm}
          className="bg-destructive hover:bg-destructive/90 w-full sm:w-auto"
        >
          Delete
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

// Customer Detail View
interface CustomerViewProps {
  customer: {
    name: string;
    email: string;
    phone: string;
    location: string;
    segment: string;
    totalPolicies: number;
    totalPremium: number;
    lifetimeValue: number;
    status: string;
    dateOfBirth?: string;
    lastContact?: string;
  } | null;
}

export const CustomerDetailView: React.FC<CustomerViewProps> = ({ customer }) => {
  if (!customer) return null;
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <User className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{customer.name}</h3>
          <Badge className="mt-1 capitalize">{customer.segment}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <Mail className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="font-medium">{customer.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Phone className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Phone</p>
            <p className="font-medium">{customer.phone}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <MapPin className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Location</p>
            <p className="font-medium">{customer.location}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Last Contact</p>
            <p className="font-medium">{customer.lastContact || 'N/A'}</p>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Policy Summary</h4>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-2xl font-bold text-primary">{customer.totalPolicies}</p>
            <p className="text-xs text-muted-foreground">Policies</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-2xl font-bold text-success">${customer.totalPremium.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Total Premium</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-2xl font-bold">${customer.lifetimeValue.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Lifetime Value</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Agent Detail View
interface AgentViewProps {
  agent: {
    name: string;
    email: string;
    phone: string;
    region: string;
    tier: string;
    totalPolicies: number;
    totalPremium: number;
    commissionEarned: number;
    targetProgress: number;
    status: string;
  } | null;
}

export const AgentDetailView: React.FC<AgentViewProps> = ({ agent }) => {
  if (!agent) return null;
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Award className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{agent.name}</h3>
          <Badge className="mt-1 capitalize">{agent.tier}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <Mail className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="font-medium">{agent.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Phone className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Phone</p>
            <p className="font-medium">{agent.phone}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <MapPin className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Region</p>
            <p className="font-medium">{agent.region}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Shield className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Status</p>
            <Badge className="capitalize">{agent.status}</Badge>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Performance Summary</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold text-primary">{agent.totalPolicies}</p>
            <p className="text-xs text-muted-foreground">Policies</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold text-success">${(agent.totalPremium / 1000000).toFixed(2)}M</p>
            <p className="text-xs text-muted-foreground">Premium</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold text-warning">${(agent.commissionEarned / 1000).toFixed(0)}K</p>
            <p className="text-xs text-muted-foreground">Commission</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold">{agent.targetProgress}%</p>
            <p className="text-xs text-muted-foreground">Target</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Claim Detail View
interface ClaimViewProps {
  claim: {
    claimNumber: string;
    policyNumber: string;
    claimantName: string;
    claimType: string;
    status: string;
    claimAmount: number;
    dateSubmitted: string;
    estimatedSettlement: number;
    assignedTo: string;
    priority: string;
  } | null;
}

export const ClaimDetailView: React.FC<ClaimViewProps> = ({ claim }) => {
  if (!claim) return null;
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <FileText className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{claim.claimNumber}</h3>
          <Badge className="mt-1 capitalize">{claim.status.replace('_', ' ')}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Claimant</p>
            <p className="font-medium">{claim.claimantName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Policy Number</p>
            <p className="font-medium">{claim.policyNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Shield className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Claim Type</p>
            <p className="font-medium">{claim.claimType}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Date Submitted</p>
            <p className="font-medium">{new Date(claim.dateSubmitted).toLocaleDateString()}</p>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Claim Details</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold text-primary">${claim.claimAmount.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Claim Amount</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold text-success">${claim.estimatedSettlement.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Est. Settlement</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-sm font-bold">{claim.assignedTo}</p>
            <p className="text-xs text-muted-foreground">Assigned To</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <Badge className="capitalize">{claim.priority}</Badge>
            <p className="text-xs text-muted-foreground mt-1">Priority</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Premium Detail View
interface PremiumViewProps {
  premium: {
    policyNumber: string;
    customerName: string;
    premiumAmount: number;
    dueDate: string;
    status: string;
    paymentMethod: string;
    lastPayment: string;
  } | null;
}

export const PremiumDetailView: React.FC<PremiumViewProps> = ({ premium }) => {
  if (!premium) return null;
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <DollarSign className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{premium.policyNumber}</h3>
          <Badge className="mt-1 capitalize">{premium.status.replace('_', ' ')}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Customer</p>
            <p className="font-medium">{premium.customerName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DollarSign className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Premium Amount</p>
            <p className="font-medium">${premium.premiumAmount.toLocaleString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Due Date</p>
            <p className="font-medium">{new Date(premium.dueDate).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Last Payment</p>
            <p className="font-medium">{new Date(premium.lastPayment).toLocaleDateString()}</p>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Payment Method</h4>
        <p className="text-muted-foreground">{premium.paymentMethod}</p>
      </div>
    </div>
  );
};

// Form Fields Components
interface FormFieldProps {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  id,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = false,
  error,
  disabled = false
}) => (
  <div className="space-y-2">
    <Label htmlFor={id} className={error ? 'text-destructive' : ''}>
      {label}
      {required && <span className="text-destructive ml-1">*</span>}
    </Label>
    <Input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      className={error ? 'border-destructive focus-visible:ring-destructive' : ''}
    />
    {error && (
      <p className="text-sm font-medium text-destructive">{error}</p>
    )}
  </div>
);

interface FormTextareaProps {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({
  label,
  id,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  disabled = false
}) => (
  <div className="space-y-2">
    <Label htmlFor={id} className={error ? 'text-destructive' : ''}>
      {label}
      {required && <span className="text-destructive ml-1">*</span>}
    </Label>
    <Textarea
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      className={error ? 'border-destructive focus-visible:ring-destructive' : ''}
    />
    {error && (
      <p className="text-sm font-medium text-destructive">{error}</p>
    )}
  </div>
);

// Form Select Component with validation
interface FormSelectProps {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
}

export const FormSelect: React.FC<FormSelectProps> = ({
  label,
  id,
  value,
  onChange,
  options,
  placeholder = "Select...",
  required = false,
  error,
  disabled = false
}) => {
  // Import Select components dynamically to avoid circular deps
  const SelectWrapper = React.lazy(() => import('@/components/ui/select').then(m => ({ 
    default: ({ children }: { children: React.ReactNode }) => <>{children}</> 
  })));
  
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className={error ? 'text-destructive' : ''}>
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </Label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
          error ? 'border-destructive focus-visible:ring-destructive' : 'border-input'
        }`}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && (
        <p className="text-sm font-medium text-destructive">{error}</p>
      )}
    </div>
  );
};

// Renewal Detail View
interface RenewalViewProps {
  renewal: {
    policyNumber: string;
    customerName: string;
    productType: string;
    currentPremium: number;
    renewalPremium: number;
    renewalDate: string;
    status: string;
    autoRenewal: boolean;
    daysUntilRenewal: number;
    riskProfile: string;
    paymentMethod: string;
  } | null;
}

export const RenewalDetailView: React.FC<RenewalViewProps> = ({ renewal }) => {
  if (!renewal) return null;
  
  const premiumChange = ((renewal.renewalPremium - renewal.currentPremium) / renewal.currentPremium) * 100;
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <RefreshCw className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{renewal.policyNumber}</h3>
          <Badge className="mt-1 capitalize">{renewal.status}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Customer</p>
            <p className="font-medium">{renewal.customerName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Product Type</p>
            <p className="font-medium">{renewal.productType}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Renewal Date</p>
            <p className="font-medium">{new Date(renewal.renewalDate).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Days Until Renewal</p>
            <p className="font-medium">{renewal.daysUntilRenewal < 0 ? `${Math.abs(renewal.daysUntilRenewal)} days overdue` : `${renewal.daysUntilRenewal} days`}</p>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Premium Details</h4>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold">${renewal.currentPremium.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Current</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold text-primary">${renewal.renewalPremium.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Renewal</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className={`text-xl font-bold ${premiumChange > 0 ? 'text-destructive' : 'text-success'}`}>
              {premiumChange > 0 ? '+' : ''}{premiumChange.toFixed(1)}%
            </p>
            <p className="text-xs text-muted-foreground">Change</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Document Detail View
interface DocumentViewProps {
  document: {
    name: string;
    type: string;
    category: string;
    policyNumber: string;
    uploadedBy: string;
    uploadedDate: string;
    size: string;
    status: string;
  } | null;
}

export const DocumentDetailView: React.FC<DocumentViewProps> = ({ document }) => {
  if (!document) return null;
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Folder className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{document.name}</h3>
          <Badge className="mt-1 capitalize">{document.status}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Category</p>
            <p className="font-medium">{document.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Policy Number</p>
            <p className="font-medium">{document.policyNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Uploaded By</p>
            <p className="font-medium">{document.uploadedBy}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Upload Date</p>
            <p className="font-medium">{new Date(document.uploadedDate).toLocaleDateString()}</p>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">File Information</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-lg font-bold capitalize">{document.type}</p>
            <p className="text-xs text-muted-foreground">File Type</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-lg font-bold">{document.size}</p>
            <p className="text-xs text-muted-foreground">File Size</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Investigation Detail View
interface InvestigationViewProps {
  investigation: {
    caseNumber: string;
    claimNumber: string;
    claimantName: string;
    investigator: string;
    status: string;
    priority: string;
    assignedDate: string;
    dueDate: string;
    claimAmount: number;
  } | null;
}

export const InvestigationDetailView: React.FC<InvestigationViewProps> = ({ investigation }) => {
  if (!investigation) return null;
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Search className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{investigation.caseNumber}</h3>
          <Badge className="mt-1 capitalize">{investigation.status.replace('_', ' ')}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Claimant</p>
            <p className="font-medium">{investigation.claimantName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Claim Number</p>
            <p className="font-medium">{investigation.claimNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Investigator</p>
            <p className="font-medium">{investigation.investigator}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Priority</p>
            <Badge className="capitalize">{investigation.priority}</Badge>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Case Details</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-lg font-bold text-primary">${investigation.claimAmount.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Claim Amount</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-sm font-bold">{new Date(investigation.assignedDate).toLocaleDateString()}</p>
            <p className="text-xs text-muted-foreground">Assigned</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-sm font-bold">{new Date(investigation.dueDate).toLocaleDateString()}</p>
            <p className="text-xs text-muted-foreground">Due Date</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Settlement Detail View
interface SettlementViewProps {
  settlement: {
    claimNumber: string;
    claimantName: string;
    approvedAmount: number;
    settlementAmount: number;
    status: string;
    paymentMethod: string;
    approvedDate: string;
    paymentDate: string | null;
  } | null;
}

export const SettlementDetailView: React.FC<SettlementViewProps> = ({ settlement }) => {
  if (!settlement) return null;
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
          <DollarSign className="w-8 h-8 text-success" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{settlement.claimNumber}</h3>
          <Badge className="mt-1 capitalize">{settlement.status.replace('_', ' ')}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Claimant</p>
            <p className="font-medium">{settlement.claimantName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Approved Date</p>
            <p className="font-medium">{new Date(settlement.approvedDate).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DollarSign className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Payment Method</p>
            <p className="font-medium">{settlement.paymentMethod}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Payment Date</p>
            <p className="font-medium">{settlement.paymentDate ? new Date(settlement.paymentDate).toLocaleDateString() : 'Pending'}</p>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Financial Summary</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold text-primary">${settlement.approvedAmount.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Approved Amount</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold text-success">${settlement.settlementAmount.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Settlement Amount</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Underwriting Application Detail View
interface UnderwritingViewProps {
  application: {
    applicationNumber: string;
    applicantName: string;
    productType: string;
    sumAssured: number;
    status: string;
    riskScore: number;
    submittedDate: string;
    underwriter: string;
  } | null;
}

export const UnderwritingDetailView: React.FC<UnderwritingViewProps> = ({ application }) => {
  if (!application) return null;

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Shield className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{application.applicationNumber}</h3>
          <Badge className="mt-1 capitalize">{application.status.replace('_', ' ')}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Applicant</p>
            <p className="font-medium">{application.applicantName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Product Type</p>
            <p className="font-medium">{application.productType}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Submitted Date</p>
            <p className="font-medium">{new Date(application.submittedDate).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Underwriter</p>
            <p className="font-medium">{application.underwriter}</p>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Assessment Details</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className="text-xl font-bold text-primary">${application.sumAssured.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Sum Assured</p>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <p className={`text-xl font-bold ${getRiskColor(application.riskScore)}`}>{application.riskScore}</p>
            <p className="text-xs text-muted-foreground">Risk Score</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Fraud Case Detail View
interface FraudCaseViewProps {
  fraudCase: {
    claimNumber: string;
    claimantName: string;
    riskScore: number;
    fraudType: string;
    status: string;
    detectedDate: string;
    claimAmount: number;
    indicators: string[];
  } | null;
}

export const FraudCaseDetailView: React.FC<FraudCaseViewProps> = ({ fraudCase }) => {
  if (!fraudCase) return null;
  
  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-destructive';
    if (score >= 60) return 'text-warning';
    return 'text-success';
  };
  
  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
          <Flag className="w-8 h-8 text-destructive" />
        </div>
        <div>
          <h3 className="text-xl font-semibold">{fraudCase.claimNumber}</h3>
          <Badge className="mt-1 capitalize">{fraudCase.status}</Badge>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <User className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Claimant</p>
            <p className="font-medium">{fraudCase.claimantName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Fraud Type</p>
            <p className="font-medium">{fraudCase.fraudType}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Detected Date</p>
            <p className="font-medium">{new Date(fraudCase.detectedDate).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DollarSign className="w-4 h-4 text-muted-foreground" />
          <div>
            <p className="text-sm text-muted-foreground">Claim Amount</p>
            <p className="font-medium">${fraudCase.claimAmount.toLocaleString()}</p>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Risk Assessment</h4>
        <div className="flex items-center justify-center p-6 bg-muted/50 rounded-lg">
          <div className="text-center">
            <p className={`text-4xl font-bold ${getRiskColor(fraudCase.riskScore)}`}>
              {fraudCase.riskScore}%
            </p>
            <p className="text-sm text-muted-foreground mt-1">Risk Score</p>
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h4 className="font-medium mb-3">Fraud Indicators</h4>
        <div className="flex flex-wrap gap-2">
          {fraudCase.indicators.map((indicator, idx) => (
            <Badge key={idx} variant="outline">{indicator}</Badge>
          ))}
        </div>
      </div>
    </div>
  );
};
