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
import Login from "./pages/Login";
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
import { Settings } from "@/components/settings/Settings";
import NotFound from "./pages/NotFound";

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

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
    <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
      <Route index element={<Index />} />
      
      {/* Policy Admin Routes */}
      <Route path="policy-admin/lifecycle" element={<PolicyLifecycle />} />
      <Route path="policy-admin/premium" element={<PremiumManagement />} />
      <Route path="policy-admin/underwriting" element={<Underwriting />} />
      <Route path="policy-admin/documents" element={<Documents />} />
      <Route path="policy-admin/renewals" element={<PolicyRenewals />} />
      <Route path="policy-admin/new-policy" element={<NewPolicyIssuance />} />
      <Route path="policy-admin/endorsements" element={<PolicyEndorsements />} />
      <Route path="policy-admin/calculator" element={<PremiumCalculator />} />
      <Route path="policy-admin/doc-generator" element={<PolicyDocumentGenerator />} />
      <Route path="policy-admin/renewal-tracker" element={<RenewalTracker />} />
      
      {/* Claims Routes */}
      <Route path="claims/processing" element={<ClaimsProcessing />} />
      <Route path="claims/investigation" element={<Investigation />} />
      <Route path="claims/settlement" element={<Settlement />} />
      <Route path="claims/fraud" element={<FraudDetection />} />
      <Route path="claims/timeline" element={<ClaimsTimeline />} />
      
      {/* Financials Routes */}
      <Route path="financials/ledger" element={<GeneralLedger />} />
      <Route path="financials/insurance" element={<InsuranceAccounting />} />
      <Route path="financials/regulatory" element={<RegulatoryReports />} />
      
      {/* CRM Routes */}
      <Route path="crm/customers" element={<CustomerManagement />} />
      <Route path="crm/customer-360" element={<Customer360 />} />
      <Route path="crm/agents" element={<AgentPortal />} />
      <Route path="crm/commissions" element={<CommissionTracker />} />
      <Route path="crm/portal" element={<CustomerPortal />} />
      <Route path="crm/analytics" element={<CRMAnalytics />} />
      <Route path="crm/communications" element={<CommunicationCenter />} />
      <Route path="crm/templates" element={<CommunicationTemplates />} />
      <Route path="crm/tasks" element={<TaskAutomation />} />
      
      {/* Analytics Routes */}
      <Route path="analytics/executive" element={<ExecutiveDashboard />} />
      <Route path="analytics/bi" element={<BusinessIntelligence />} />
      <Route path="analytics/regulatory" element={<RegulatoryReporting />} />
      <Route path="analytics/agent-performance" element={<AgentPerformance />} />
      
      {/* Settings Route */}
      <Route path="settings" element={<Settings />} />
      
      {/* System Documentation Route */}
      <Route path="system/documentation" element={<SystemDocumentation />} />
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
          <AppRoutes />
        </UserProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
