/**
 * InsureVisor CRM - Life Insurance Software System
 * Created and Designed by Aahav Labs
 * Website: https://aahavlabs.in
 * Indian Version: https://insurevisor-crm.aahavlabs.in/
 * 
 * © 2024 Aahav Labs. All rights reserved.
 */

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { UserProvider, useUser } from "@/contexts/UserContext";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import Login from "./pages/Login";
import Unauthorized from "./pages/Unauthorized";
import Index from "./pages/Index";
import { PolicyLifecycle } from "@/components/policy/PolicyLifecycle";
import { PolicyRenewals } from "@/components/policy/PolicyRenewals";
import { NewPolicyIssuance } from "@/components/policy/NewPolicyIssuance";
import { PolicyEndorsements } from "@/components/policy/PolicyEndorsements";
import { ClaimsProcessing } from "@/components/claims/ClaimsProcessing";
import { CustomerManagement } from "@/components/crm/CustomerManagement";
import { GeneralLedger } from "@/components/financials/GeneralLedger";
import { ExecutiveDashboard } from "@/components/analytics/ExecutiveDashboard";
import { SystemDocumentation } from "@/components/system/SystemDocumentation";
import { PremiumManagement } from "@/components/policy/PremiumManagement";
import { Underwriting } from "@/components/policy/Underwriting";
import { Documents } from "@/components/policy/Documents";
import { Investigation } from "@/components/claims/Investigation";
import { Settlement } from "@/components/claims/Settlement";
import { FraudDetection } from "@/components/claims/FraudDetection";
import { InsuranceAccounting } from "@/components/financials/InsuranceAccounting";
import { RegulatoryReports } from "@/components/financials/RegulatoryReports";
import { AgentPortal } from "@/components/crm/AgentPortal";
import { CustomerPortal } from "@/components/crm/CustomerPortal";
import { CRMAnalytics } from "@/components/crm/CRMAnalytics";
import { CommunicationCenter } from "@/components/crm/CommunicationCenter";
import { TaskAutomation } from "@/components/crm/TaskAutomation";
import { Customer360 } from "@/components/crm/Customer360";
import { CommissionTracker } from "@/components/crm/CommissionTracker";
import { BusinessIntelligence } from "@/components/analytics/BusinessIntelligence";
import { RegulatoryReporting } from "@/components/analytics/RegulatoryReporting";
import { PremiumCalculator } from "@/components/policy/PremiumCalculator";
import { PolicyDocumentGenerator } from "@/components/policy/PolicyDocumentGenerator";
import { RenewalTracker } from "@/components/policy/RenewalTracker";
import { ClaimsTimeline } from "@/components/claims/ClaimsTimeline";
import { CommunicationTemplates } from "@/components/crm/CommunicationTemplates";
import { AgentPerformance } from "@/components/analytics/AgentPerformance";
import { BulkCampaigns } from "@/components/crm/BulkCampaigns";
import { CampaignAnalytics } from "@/components/crm/CampaignAnalytics";
import { Settings } from "@/components/settings/Settings";
import NotFound from "./pages/NotFound";
import type { Permission } from "@/lib/rbac";

const queryClient = new QueryClient();

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useUser();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useUser();
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
};

/** Role-based guard: checks permission before rendering */
const RoleGuard: React.FC<{ permission: Permission; children: React.ReactNode }> = ({ permission, children }) => {
  const { can } = useUser();
  if (!can(permission)) return <Unauthorized />;
  return <>{children}</>;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
    <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
      <Route index element={<Index />} />
      
      {/* Policy Admin Routes */}
      <Route path="policy-admin/lifecycle" element={<RoleGuard permission="policy:view"><PolicyLifecycle /></RoleGuard>} />
      <Route path="policy-admin/premium" element={<RoleGuard permission="premium:view"><PremiumManagement /></RoleGuard>} />
      <Route path="policy-admin/underwriting" element={<RoleGuard permission="underwriting:view"><Underwriting /></RoleGuard>} />
      <Route path="policy-admin/documents" element={<RoleGuard permission="documents:view"><Documents /></RoleGuard>} />
      <Route path="policy-admin/renewals" element={<RoleGuard permission="renewal:view"><PolicyRenewals /></RoleGuard>} />
      <Route path="policy-admin/new-policy" element={<RoleGuard permission="policy:create"><NewPolicyIssuance /></RoleGuard>} />
      <Route path="policy-admin/endorsements" element={<RoleGuard permission="policy:edit"><PolicyEndorsements /></RoleGuard>} />
      <Route path="policy-admin/calculator" element={<RoleGuard permission="premium:view"><PremiumCalculator /></RoleGuard>} />
      <Route path="policy-admin/doc-generator" element={<RoleGuard permission="documents:view"><PolicyDocumentGenerator /></RoleGuard>} />
      <Route path="policy-admin/renewal-tracker" element={<RoleGuard permission="renewal:view"><RenewalTracker /></RoleGuard>} />
      
      {/* Claims Routes */}
      <Route path="claims/processing" element={<RoleGuard permission="claims:view"><ClaimsProcessing /></RoleGuard>} />
      <Route path="claims/investigation" element={<RoleGuard permission="investigation:view"><Investigation /></RoleGuard>} />
      <Route path="claims/settlement" element={<RoleGuard permission="settlement:view"><Settlement /></RoleGuard>} />
      <Route path="claims/fraud" element={<RoleGuard permission="fraud:view"><FraudDetection /></RoleGuard>} />
      <Route path="claims/timeline" element={<RoleGuard permission="claims:view"><ClaimsTimeline /></RoleGuard>} />
      
      {/* Financials Routes */}
      <Route path="financials/ledger" element={<RoleGuard permission="financials:view"><GeneralLedger /></RoleGuard>} />
      <Route path="financials/insurance" element={<RoleGuard permission="financials:view"><InsuranceAccounting /></RoleGuard>} />
      <Route path="financials/regulatory" element={<RoleGuard permission="financials:view"><RegulatoryReports /></RoleGuard>} />
      
      {/* CRM Routes */}
      <Route path="crm/customers" element={<RoleGuard permission="customers:view"><CustomerManagement /></RoleGuard>} />
      <Route path="crm/customer-360" element={<RoleGuard permission="customers:view"><Customer360 /></RoleGuard>} />
      <Route path="crm/agents" element={<RoleGuard permission="agents:view"><AgentPortal /></RoleGuard>} />
      <Route path="crm/commissions" element={<RoleGuard permission="commissions:view"><CommissionTracker /></RoleGuard>} />
      <Route path="crm/portal" element={<RoleGuard permission="customers:view"><CustomerPortal /></RoleGuard>} />
      <Route path="crm/analytics" element={<RoleGuard permission="crm_analytics:view"><CRMAnalytics /></RoleGuard>} />
      <Route path="crm/communications" element={<RoleGuard permission="communications:view"><CommunicationCenter /></RoleGuard>} />
      <Route path="crm/templates" element={<RoleGuard permission="communications:view"><CommunicationTemplates /></RoleGuard>} />
      <Route path="crm/tasks" element={<RoleGuard permission="communications:view"><TaskAutomation /></RoleGuard>} />
      <Route path="crm/campaigns" element={<RoleGuard permission="communications:view"><BulkCampaigns /></RoleGuard>} />
      <Route path="crm/campaign-analytics" element={<RoleGuard permission="communications:view"><CampaignAnalytics /></RoleGuard>} />
      
      {/* Analytics Routes */}
      <Route path="analytics/executive" element={<RoleGuard permission="analytics:view"><ExecutiveDashboard /></RoleGuard>} />
      <Route path="analytics/bi" element={<RoleGuard permission="analytics:view"><BusinessIntelligence /></RoleGuard>} />
      <Route path="analytics/regulatory" element={<RoleGuard permission="analytics:view"><RegulatoryReporting /></RoleGuard>} />
      <Route path="analytics/agent-performance" element={<RoleGuard permission="agent_performance:view"><AgentPerformance /></RoleGuard>} />
      
      {/* Settings Route */}
      <Route path="settings" element={<RoleGuard permission="settings:view"><Settings /></RoleGuard>} />
      
      {/* System Documentation Route */}
      <Route path="system/documentation" element={<SystemDocumentation />} />

      {/* Unauthorized */}
      <Route path="unauthorized" element={<Unauthorized />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <UserProvider>
          <CurrencyProvider>
            <AppRoutes />
          </CurrencyProvider>
        </UserProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
