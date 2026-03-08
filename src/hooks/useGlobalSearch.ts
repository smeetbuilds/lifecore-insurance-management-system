import { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Fuzzy match: returns a score (lower = better match), or -1 for no match.
// Supports typos by allowing skipped characters with a penalty.
function fuzzyScore(query: string, target: string): number {
  const q = query.toLowerCase();
  const t = target.toLowerCase();

  // Exact substring match gets best score
  if (t.includes(q)) return 0;

  let qi = 0;
  let score = 0;
  let lastMatchIdx = -1;

  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      // Bonus for consecutive matches
      score += (lastMatchIdx === ti - 1) ? 0 : 1;
      lastMatchIdx = ti;
      qi++;
    }
  }

  // All query chars must be found in order
  if (qi === q.length) {
    return score;
  }

  // Allow 1-char typo for queries >= 3 chars: try removing each query char
  if (q.length >= 3) {
    for (let skip = 0; skip < q.length; skip++) {
      const reduced = q.slice(0, skip) + q.slice(skip + 1);
      if (t.includes(reduced)) return 2; // slight penalty for typo
      // Also try subsequence match on reduced query
      let rqi = 0;
      for (let ti = 0; ti < t.length && rqi < reduced.length; ti++) {
        if (t[ti] === reduced[rqi]) rqi++;
      }
      if (rqi === reduced.length) return 3;
    }
  }

  return -1; // no match
}

// Returns indices of matched characters in target for highlighting
export function fuzzyMatchIndices(query: string, target: string): number[] {
  const q = query.toLowerCase();
  const t = target.toLowerCase();

  // Exact substring: highlight the contiguous range
  const subIdx = t.indexOf(q);
  if (subIdx !== -1) {
    return Array.from({ length: q.length }, (_, i) => subIdx + i);
  }

  // Subsequence match
  const indices: number[] = [];
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      indices.push(ti);
      qi++;
    }
  }
  if (qi === q.length) return indices;

  // Typo-tolerant: try removing each query char
  if (q.length >= 3) {
    for (let skip = 0; skip < q.length; skip++) {
      const reduced = q.slice(0, skip) + q.slice(skip + 1);
      const rSubIdx = t.indexOf(reduced);
      if (rSubIdx !== -1) {
        return Array.from({ length: reduced.length }, (_, i) => rSubIdx + i);
      }
      const rIndices: number[] = [];
      let rqi = 0;
      for (let ti = 0; ti < t.length && rqi < reduced.length; ti++) {
        if (t[ti] === reduced[rqi]) {
          rIndices.push(ti);
          rqi++;
        }
      }
      if (rqi === reduced.length) return rIndices;
    }
  }

  return [];
}

export interface SearchResult {
  id: string;
  title: string;
  description: string;
  category: 'page' | 'customer' | 'policy' | 'claim' | 'action';
  path?: string;
  icon: string;
}

export type SearchCategory = 'all' | 'page' | 'customer' | 'policy' | 'claim' | 'action';

const RECENT_SEARCHES_KEY = 'insurevisor_recent_searches';
const MAX_RECENT = 5;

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
  
  // Sample data entries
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
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<SearchResult[]>(() => {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });
  const navigate = useNavigate();

  const results = useMemo(() => {
    if (!query.trim()) return [];
    
    const q = query.trim();
    const scored = searchableItems
      .map(item => {
        const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
        if (!matchesCategory) return null;
        const titleScore = fuzzyScore(q, item.title);
        const descScore = fuzzyScore(q, item.description);
        const bestScore = titleScore === -1 && descScore === -1
          ? -1
          : Math.min(
              titleScore === -1 ? Infinity : titleScore,
              descScore === -1 ? Infinity : descScore + 0.5 // prefer title matches
            );
        if (bestScore === -1) return null;
        return { item, score: bestScore };
      })
      .filter(Boolean) as { item: SearchResult; score: number }[];

    scored.sort((a, b) => a.score - b.score);
    return scored.map(s => s.item).slice(0, 10);
  }, [query, activeCategory]);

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

  // Flat list for keyboard navigation
  const flatResults = useMemo(() => {
    const flat: SearchResult[] = [];
    Object.values(groupedResults).forEach(items => flat.push(...items));
    return flat;
  }, [groupedResults]);

  // Reset active index when results change
  useEffect(() => {
    setActiveIndex(0);
  }, [flatResults.length, query, activeCategory]);

  const addToRecent = useCallback((item: SearchResult) => {
    setRecentSearches(prev => {
      const filtered = prev.filter(r => r.id !== item.id);
      const updated = [item, ...filtered].slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  }, []);

  const handleSelect = useCallback((result: SearchResult) => {
    addToRecent(result);
    if (result.path) {
      navigate(result.path);
    }
    setQuery('');
    setIsOpen(false);
    setActiveCategory('all');
  }, [navigate, addToRecent]);

  const handleKeyNavigation = useCallback((e: React.KeyboardEvent) => {
    const list = query.trim() ? flatResults : recentSearches;
    if (!list.length) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % list.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(prev => (prev - 1 + list.length) % list.length);
        break;
      case 'Enter':
        e.preventDefault();
        if (list[activeIndex]) {
          handleSelect(list[activeIndex]);
        }
        break;
    }
  }, [flatResults, recentSearches, activeIndex, handleSelect, query]);

  const categoryLabels: Record<string, string> = {
    page: 'Pages',
    customer: 'Customers',
    policy: 'Policies',
    claim: 'Claims',
    action: 'Quick Actions',
  };

  const categories: { value: SearchCategory; label: string; count: number }[] = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.trim();
    const allItems = searchableItems.filter(item =>
      fuzzyScore(q, item.title) !== -1 || fuzzyScore(q, item.description) !== -1
    );
    const counts: Record<string, number> = {};
    allItems.forEach(item => { counts[item.category] = (counts[item.category] || 0) + 1; });
    
    return [
      { value: 'all' as SearchCategory, label: 'All', count: allItems.length },
      ...Object.entries(counts).map(([cat, count]) => ({
        value: cat as SearchCategory,
        label: categoryLabels[cat] || cat,
        count,
      })),
    ];
  }, [query]);

  return {
    query,
    setQuery,
    isOpen,
    setIsOpen,
    results,
    groupedResults,
    flatResults,
    handleSelect,
    categoryLabels,
    activeCategory,
    setActiveCategory,
    activeIndex,
    setActiveIndex,
    handleKeyNavigation,
    recentSearches,
    clearRecentSearches,
    categories,
  };
};
