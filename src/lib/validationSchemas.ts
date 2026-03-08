import { z } from 'zod';

// Customer Schema
export const customerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().min(1, "Phone is required").max(20, "Phone must be less than 20 characters"),
  location: z.string().trim().min(1, "Location is required").max(100, "Location must be less than 100 characters"),
  segment: z.string().min(1, "Segment is required"),
  status: z.string().min(1, "Status is required"),
  totalPolicies: z.number().min(0, "Total policies must be 0 or greater"),
  totalPremium: z.number().min(0, "Total premium must be 0 or greater"),
  lifetimeValue: z.number().min(0, "Lifetime value must be 0 or greater"),
});

export type CustomerFormData = z.infer<typeof customerSchema>;

// Agent Schema
export const agentSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().min(1, "Phone is required").max(20, "Phone must be less than 20 characters"),
  region: z.string().trim().min(1, "Region is required").max(100, "Region must be less than 100 characters"),
  tier: z.string().min(1, "Tier is required"),
  status: z.string().min(1, "Status is required"),
  totalPolicies: z.number().min(0, "Total policies must be 0 or greater"),
  totalPremium: z.number().min(0, "Total premium must be 0 or greater"),
  commissionEarned: z.number().min(0, "Commission must be 0 or greater"),
  targetProgress: z.number().min(0, "Target progress must be 0 or greater").max(200, "Target progress cannot exceed 200%"),
});

export type AgentFormData = z.infer<typeof agentSchema>;

// Claim Schema
export const claimSchema = z.object({
  claimNumber: z.string().trim().min(1, "Claim number is required").max(50, "Claim number must be less than 50 characters"),
  policyNumber: z.string().trim().min(1, "Policy number is required").max(50, "Policy number must be less than 50 characters"),
  claimantName: z.string().trim().min(1, "Claimant name is required").max(100, "Claimant name must be less than 100 characters"),
  claimType: z.string().trim().min(1, "Claim type is required").max(50, "Claim type must be less than 50 characters"),
  status: z.string().min(1, "Status is required"),
  claimAmount: z.number().min(0.01, "Claim amount must be greater than 0"),
  dateSubmitted: z.string().min(1, "Date submitted is required"),
  estimatedSettlement: z.number().min(0, "Estimated settlement must be 0 or greater"),
  assignedTo: z.string().trim().min(1, "Assigned investigator is required").max(100, "Assigned to must be less than 100 characters"),
  priority: z.string().min(1, "Priority is required"),
});

export type ClaimFormData = z.infer<typeof claimSchema>;

// Premium Schema
export const premiumSchema = z.object({
  policyNumber: z.string().trim().min(1, "Policy number is required").max(50, "Policy number must be less than 50 characters"),
  customerName: z.string().trim().min(1, "Customer name is required").max(100, "Customer name must be less than 100 characters"),
  premiumAmount: z.number().min(0.01, "Premium amount must be greater than 0"),
  dueDate: z.string().min(1, "Due date is required"),
  status: z.string().min(1, "Status is required"),
  paymentMethod: z.string().trim().min(1, "Payment method is required"),
  lastPayment: z.string().min(1, "Last payment date is required"),
});

export type PremiumFormData = z.infer<typeof premiumSchema>;

// Renewal Schema
export const renewalSchema = z.object({
  policyNumber: z.string().trim().min(1, "Policy number is required").max(50, "Policy number must be less than 50 characters"),
  customerName: z.string().trim().min(1, "Customer name is required").max(100, "Customer name must be less than 100 characters"),
  productType: z.string().trim().min(1, "Product type is required"),
  currentPremium: z.number().min(0, "Current premium must be 0 or greater"),
  renewalPremium: z.number().min(0, "Renewal premium must be 0 or greater"),
  renewalDate: z.string().min(1, "Renewal date is required"),
  status: z.string().min(1, "Status is required"),
  riskProfile: z.string().min(1, "Risk profile is required"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  autoRenewal: z.boolean(),
  daysUntilRenewal: z.number(),
});

export type RenewalFormData = z.infer<typeof renewalSchema>;

// Document Schema
export const documentSchema = z.object({
  name: z.string().trim().min(1, "Document name is required").max(200, "Name must be less than 200 characters"),
  type: z.string().min(1, "Document type is required"),
  category: z.string().min(1, "Category is required"),
  policyNumber: z.string().trim().min(1, "Policy number is required").max(50, "Policy number must be less than 50 characters"),
  uploadedBy: z.string().trim().min(1, "Uploader name is required").max(100, "Name must be less than 100 characters"),
  uploadedDate: z.string().min(1, "Upload date is required"),
  size: z.string().min(1, "File size is required"),
  status: z.string().min(1, "Status is required"),
});

export type DocumentFormData = z.infer<typeof documentSchema>;

// Investigation Schema
export const investigationSchema = z.object({
  caseNumber: z.string().trim().min(1, "Case number is required").max(50, "Case number must be less than 50 characters"),
  claimNumber: z.string().trim().min(1, "Claim number is required").max(50, "Claim number must be less than 50 characters"),
  claimantName: z.string().trim().min(1, "Claimant name is required").max(100, "Claimant name must be less than 100 characters"),
  investigator: z.string().trim().min(1, "Investigator is required").max(100, "Investigator name must be less than 100 characters"),
  status: z.string().min(1, "Status is required"),
  priority: z.string().min(1, "Priority is required"),
  assignedDate: z.string().min(1, "Assigned date is required"),
  dueDate: z.string().min(1, "Due date is required"),
  claimAmount: z.number().min(0, "Claim amount must be 0 or greater"),
});

export type InvestigationFormData = z.infer<typeof investigationSchema>;

// Fraud Case Schema
export const fraudCaseSchema = z.object({
  claimNumber: z.string().trim().min(1, "Claim number is required").max(50, "Claim number must be less than 50 characters"),
  claimantName: z.string().trim().min(1, "Claimant name is required").max(100, "Claimant name must be less than 100 characters"),
  riskScore: z.number().min(0, "Risk score must be 0 or greater").max(100, "Risk score cannot exceed 100"),
  fraudType: z.string().trim().min(1, "Fraud type is required").max(100, "Fraud type must be less than 100 characters"),
  status: z.string().min(1, "Status is required"),
  detectedDate: z.string().min(1, "Detection date is required"),
  claimAmount: z.number().min(0, "Claim amount must be 0 or greater"),
  indicators: z.array(z.string()).optional(),
});

export type FraudCaseFormData = z.infer<typeof fraudCaseSchema>;

// Settlement Schema
export const settlementSchema = z.object({
  claimNumber: z.string().trim().min(1, "Claim number is required").max(50),
  claimantName: z.string().trim().min(1, "Claimant name is required").max(100),
  approvedAmount: z.number().min(0.01, "Approved amount must be greater than 0"),
  settlementAmount: z.number().min(0.01, "Settlement amount must be greater than 0"),
  status: z.string().min(1, "Status is required"),
  paymentMethod: z.string().trim().min(1, "Payment method is required"),
  approvedDate: z.string().min(1, "Approved date is required"),
});

export type SettlementFormData = z.infer<typeof settlementSchema>;

// Underwriting Application Schema
export const underwritingSchema = z.object({
  applicationNumber: z.string().trim().min(1, "Application number is required").max(50),
  applicantName: z.string().trim().min(1, "Applicant name is required").max(100),
  productType: z.string().trim().min(1, "Product type is required"),
  sumAssured: z.number().min(1, "Sum assured must be greater than 0"),
  status: z.string().min(1, "Status is required"),
  riskScore: z.number().min(0).max(100, "Risk score must be between 0-100"),
  submittedDate: z.string().min(1, "Submitted date is required"),
  underwriter: z.string().trim().min(1, "Underwriter is required").max(100),
});

export type UnderwritingFormData = z.infer<typeof underwritingSchema>;

// Generic validation function
export function validateFormData<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: Record<string, string> } {
  const result = schema.safeParse(data);
  
  if (result.success) {
    return { success: true, data: result.data };
  }
  
  const errors: Record<string, string> = {};
  result.error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (path && !errors[path]) {
      errors[path] = err.message;
    }
  });
  
  return { success: false, errors };
}
