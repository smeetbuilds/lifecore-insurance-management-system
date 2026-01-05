import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Index from "./pages/Index";
import { PolicyLifecycle } from "@/components/policy/PolicyLifecycle";
import { ClaimsProcessing } from "@/components/claims/ClaimsProcessing";
import { CustomerManagement } from "@/components/crm/CustomerManagement";
import { GeneralLedger } from "@/components/financials/GeneralLedger";
import { ExecutiveDashboard } from "@/components/analytics/ExecutiveDashboard";
import { SystemDocumentation } from "@/components/system/SystemDocumentation";
import Pending from "./pages/Pending";
import NotFound from "./pages/NotFound";

// Create placeholder components for missing routes
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="text-center space-y-4">
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      <p className="text-muted-foreground">This page is under development</p>
    </div>
  </div>
);

const PremiumManagement = () => <PlaceholderPage title="Premium Management" />;
const Underwriting = () => <PlaceholderPage title="Underwriting" />;
const Documents = () => <PlaceholderPage title="Documents" />;
const Investigation = () => <PlaceholderPage title="Investigation" />;
const Settlement = () => <PlaceholderPage title="Settlement" />;
const FraudDetection = () => <PlaceholderPage title="Fraud Detection" />;
const InsuranceAccounting = () => <PlaceholderPage title="Insurance Accounting" />;
const RegulatoryReports = () => <PlaceholderPage title="Regulatory Reports" />;
const AgentPortal = () => <PlaceholderPage title="Agent Portal" />;
const CustomerPortal = () => <PlaceholderPage title="Customer Portal" />;
const BusinessIntelligence = () => <PlaceholderPage title="Business Intelligence" />;
const RegulatoryReporting = () => <PlaceholderPage title="Regulatory Reporting" />;
const Settings = () => <PlaceholderPage title="Settings" />;

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Index />} />
            <Route path="pending" element={<Pending />} />
            
            {/* Policy Admin Routes */}
            <Route path="policy-admin/lifecycle" element={<PolicyLifecycle />} />
            <Route path="policy-admin/premium" element={<PremiumManagement />} />
            <Route path="policy-admin/underwriting" element={<Underwriting />} />
            <Route path="policy-admin/documents" element={<Documents />} />
            
            {/* Claims Routes */}
            <Route path="claims/processing" element={<ClaimsProcessing />} />
            <Route path="claims/investigation" element={<Investigation />} />
            <Route path="claims/settlement" element={<Settlement />} />
            <Route path="claims/fraud" element={<FraudDetection />} />
            
            {/* Financials Routes */}
            <Route path="financials/ledger" element={<GeneralLedger />} />
            <Route path="financials/insurance" element={<InsuranceAccounting />} />
            <Route path="financials/regulatory" element={<RegulatoryReports />} />
            
            {/* CRM Routes */}
            <Route path="crm/customers" element={<CustomerManagement />} />
            <Route path="crm/agents" element={<AgentPortal />} />
            <Route path="crm/portal" element={<CustomerPortal />} />
            
            {/* Analytics Routes */}
            <Route path="analytics/executive" element={<ExecutiveDashboard />} />
            <Route path="analytics/bi" element={<BusinessIntelligence />} />
            <Route path="analytics/regulatory" element={<RegulatoryReporting />} />
            
            {/* Settings Route */}
            <Route path="settings" element={<Settings />} />
            
            {/* System Documentation Route */}
            <Route path="system/documentation" element={<SystemDocumentation />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
