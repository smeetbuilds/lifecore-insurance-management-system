import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

export interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: 'page' | 'customer' | 'policy' | 'claim' | 'action';
  path?: string;
  icon: string;
}

// Searchable pages and features
const searchableItems: SearchResult[] = [
  // Pages
  { id: 'dashboard', title: 'Dashboard', description: 'Main dashboard overview', category: 'page', path: '/', icon: 'LayoutDashboard' },
  { id: 'policy-lifecycle', title: 'Policy Lifecycle', description: 'Manage policy lifecycle stages', category: 'page', path: '/policy-admin/lifecycle', icon: 'FileText' },
  { id: 'premium-management', title: 'Premium Management', description: 'Handle premium calculations and payments', category: 'page', path: '/policy-admin/premium', icon: 'DollarSign' },
  { id: 'underwriting', title: 'Underwriting', description: 'Risk assessment and policy approval', category: 'page', path: '/policy-admin/underwriting', icon: 'ClipboardCheck' },
  { id: 'documents', title: 'Documents', description: 'Policy documents and templates', category: 'page', path: '/policy-admin/documents', icon: 'FolderOpen' },
  { id: 'renewals', title: 'Policy Renewals', description: 'Manage policy renewals', category: 'page', path: '/policy-admin/renewals', icon: 'RefreshCw' },
  { id: 'claims-processing', title: 'Claims Processing', description: 'Process and manage claims', category: 'page', path: '/claims/processing', icon: 'FileCheck' },
  { id: 'investigation', title: 'Claims Investigation', description: 'Investigate claims details', category: 'page', path: '/claims/investigation', icon: 'Search' },
  { id: 'settlement', title: 'Claims Settlement', description: 'Settle and close claims', category: 'page', path: '/claims/settlement', icon: 'CheckCircle' },
  { id: 'fraud-detection', title: 'Fraud Detection', description: 'Detect and prevent fraud', category: 'page', path: '/claims/fraud', icon: 'ShieldAlert' },
  { id: 'general-ledger', title: 'General Ledger', description: 'Financial transactions and records', category: 'page', path: '/financials/ledger', icon: 'BookOpen' },
  { id: 'insurance-accounting', title: 'Insurance Accounting', description: 'Insurance-specific accounting', category: 'page', path: '/financials/insurance', icon: 'Calculator' },
  { id: 'regulatory-reports', title: 'Regulatory Reports', description: 'Compliance and regulatory reporting', category: 'page', path: '/financials/regulatory', icon: 'FileSpreadsheet' },
  { id: 'customers', title: 'Customer Management', description: 'Manage customer profiles', category: 'page', path: '/crm/customers', icon: 'Users' },
  { id: 'agents', title: 'Agent Portal', description: 'Agent management and performance', category: 'page', path: '/crm/agents', icon: 'UserCheck' },
  { id: 'customer-portal', title: 'Customer Portal', description: 'Customer self-service portal', category: 'page', path: '/crm/portal', icon: 'UserCircle' },
  { id: 'executive-dashboard', title: 'Executive Dashboard', description: 'High-level analytics and KPIs', category: 'page', path: '/analytics/executive', icon: 'BarChart3' },
  { id: 'business-intelligence', title: 'Business Intelligence', description: 'Advanced analytics and insights', category: 'page', path: '/analytics/bi', icon: 'TrendingUp' },
  { id: 'regulatory-reporting', title: 'Regulatory Reporting', description: 'Compliance analytics', category: 'page', path: '/analytics/regulatory', icon: 'FileBarChart' },
  { id: 'settings', title: 'Settings', description: 'System and user settings', category: 'page', path: '/settings', icon: 'Settings' },
  { id: 'documentation', title: 'System Documentation', description: 'Help and documentation', category: 'page', path: '/system/documentation', icon: 'HelpCircle' },
  { id: 'premium-calculator', title: 'Premium Calculator', description: 'Calculate insurance premiums with underwriting factors', category: 'page', path: '/policy-admin/calculator', icon: 'Calculator' },
  { id: 'customer-360', title: 'Customer 360° View', description: 'Complete customer profile with policies, claims, and payments', category: 'page', path: '/crm/customer-360', icon: 'UserCircle' },
  { id: 'commissions', title: 'Commission Tracker', description: 'Agent commissions, payouts and incentives', category: 'page', path: '/crm/commissions', icon: 'IndianRupee' },
  { id: 'doc-generator', title: 'Policy Document Generator', description: 'Generate printable policy bonds and certificates as PDFs', category: 'page', path: '/policy-admin/doc-generator', icon: 'Printer' },
  { id: 'renewal-tracker', title: 'Renewal Tracker', description: 'Track renewals, send reminders, manage lapsation', category: 'page', path: '/policy-admin/renewal-tracker', icon: 'RefreshCw' },
  { id: 'claims-timeline', title: 'Claims Timeline', description: 'Track claim progress with visual timeline and SLA', category: 'page', path: '/claims/timeline', icon: 'Clock' },
  { id: 'comm-templates', title: 'Communication Templates', description: 'Email, SMS, WhatsApp templates for insurance communications', category: 'page', path: '/crm/templates', icon: 'Mail' },
  { id: 'agent-performance', title: 'Agent Performance', description: 'Agent KPIs, rankings, scorecards and production metrics', category: 'page', path: '/analytics/agent-performance', icon: 'Trophy' },
  
  // Quick Actions
  { id: 'add-customer', title: 'Add New Customer', description: 'Create a new customer profile', category: 'action', path: '/crm/customers', icon: 'UserPlus' },
  { id: 'new-policy', title: 'Create New Policy', description: 'Issue a new insurance policy', category: 'action', path: '/policy-admin/lifecycle', icon: 'FilePlus' },
  { id: 'file-claim', title: 'File a Claim', description: 'Submit a new claim', category: 'action', path: '/claims/processing', icon: 'FileWarning' },
  { id: 'generate-report', title: 'Generate Report', description: 'Create custom reports', category: 'action', path: '/analytics/executive', icon: 'FileOutput' },
  
  // Sample data entries (in real app, these would come from backend)
  { id: 'cust-1', title: 'Sarah Johnson', description: 'Customer - Policy #POL-2024-001', category: 'customer', path: '/crm/customers', icon: 'User' },
  { id: 'cust-2', title: 'Michael Chen', description: 'Customer - Policy #POL-2024-002', category: 'customer', path: '/crm/customers', icon: 'User' },
  { id: 'cust-3', title: 'Emily Rodriguez', description: 'Customer - Premium Account', category: 'customer', path: '/crm/customers', icon: 'User' },
  { id: 'pol-1', title: 'POL-2024-001', description: 'Term Life - Sarah Johnson - $500,000', category: 'policy', path: '/policy-admin/lifecycle', icon: 'FileText' },
  { id: 'pol-2', title: 'POL-2024-002', description: 'Whole Life - Michael Chen - $250,000', category: 'policy', path: '/policy-admin/lifecycle', icon: 'FileText' },
  { id: 'claim-1', title: 'CLM-2024-001', description: 'Medical Claim - Pending Review', category: 'claim', path: '/claims/processing', icon: 'AlertCircle' },
  { id: 'claim-2', title: 'CLM-2024-002', description: 'Accident Claim - Under Investigation', category: 'claim', path: '/claims/investigation', icon: 'AlertCircle' },
];

export const useGlobalSearch = () => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const results = useMemo(() => {
    if (!query.trim()) return [];
    
    const lowerQuery = query.toLowerCase();
    return searchableItems
      .filter(item => 
        item.title.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery)
      )
      .slice(0, 8); // Limit to 8 results
  }, [query]);

  const groupedResults = useMemo(() => {
    const groups: Record<string, SearchResult[]> = {};
    results.forEach(result => {
      if (!groups[result.category]) {
        groups[result.category] = [];
      }
      groups[result.category].push(result);
    });
    return groups;
  }, [results]);

  const handleSelect = useCallback((result: SearchResult) => {
    if (result.path) {
      navigate(result.path);
    }
    setQuery('');
    setIsOpen(false);
  }, [navigate]);

  const categoryLabels: Record<string, string> = {
    page: 'Pages',
    customer: 'Customers',
    policy: 'Policies',
    claim: 'Claims',
    action: 'Quick Actions',
  };

  return {
    query,
    setQuery,
    isOpen,
    setIsOpen,
    results,
    groupedResults,
    handleSelect,
    categoryLabels,
  };
};
