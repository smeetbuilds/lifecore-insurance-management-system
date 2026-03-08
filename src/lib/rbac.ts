/**
 * Role-Based Access Control (RBAC) System
 * Frontend-only permission management for InsureVisor CRM
 */

export type AppRole = 'Administrator' | 'Senior Underwriter' | 'Insurance Agent' | 'Claims Manager' | 'Branch Manager';

export type Permission =
  // Dashboard
  | 'dashboard:view'
  // Policy
  | 'policy:view' | 'policy:create' | 'policy:edit' | 'policy:delete'
  | 'underwriting:view' | 'underwriting:manage'
  | 'premium:view' | 'premium:manage'
  | 'renewal:view' | 'renewal:manage'
  | 'documents:view' | 'documents:manage'
  // Claims
  | 'claims:view' | 'claims:create' | 'claims:process'
  | 'investigation:view' | 'investigation:manage'
  | 'settlement:view' | 'settlement:approve'
  | 'fraud:view' | 'fraud:manage'
  // Financials
  | 'financials:view' | 'financials:manage'
  // CRM
  | 'customers:view' | 'customers:manage'
  | 'agents:view' | 'agents:manage'
  | 'commissions:view' | 'commissions:manage'
  | 'communications:view' | 'communications:manage'
  | 'crm_analytics:view'
  // Analytics
  | 'analytics:view' | 'analytics:executive'
  | 'agent_performance:view'
  // Settings & System
  | 'settings:view' | 'settings:manage'
  | 'system:admin';

/**
 * Permission matrix: maps each role to its allowed permissions
 */
export const rolePermissions: Record<AppRole, Permission[]> = {
  Administrator: [
    'dashboard:view',
    'policy:view', 'policy:create', 'policy:edit', 'policy:delete',
    'underwriting:view', 'underwriting:manage',
    'premium:view', 'premium:manage',
    'renewal:view', 'renewal:manage',
    'documents:view', 'documents:manage',
    'claims:view', 'claims:create', 'claims:process',
    'investigation:view', 'investigation:manage',
    'settlement:view', 'settlement:approve',
    'fraud:view', 'fraud:manage',
    'financials:view', 'financials:manage',
    'customers:view', 'customers:manage',
    'agents:view', 'agents:manage',
    'commissions:view', 'commissions:manage',
    'communications:view', 'communications:manage',
    'crm_analytics:view',
    'analytics:view', 'analytics:executive',
    'agent_performance:view',
    'settings:view', 'settings:manage',
    'system:admin',
  ],
  'Branch Manager': [
    'dashboard:view',
    'policy:view', 'policy:create', 'policy:edit',
    'underwriting:view',
    'premium:view', 'premium:manage',
    'renewal:view', 'renewal:manage',
    'documents:view', 'documents:manage',
    'claims:view', 'claims:create',
    'investigation:view',
    'settlement:view',
    'fraud:view',
    'financials:view',
    'customers:view', 'customers:manage',
    'agents:view', 'agents:manage',
    'commissions:view', 'commissions:manage',
    'communications:view', 'communications:manage',
    'crm_analytics:view',
    'analytics:view', 'analytics:executive',
    'agent_performance:view',
    'settings:view',
  ],
  'Senior Underwriter': [
    'dashboard:view',
    'policy:view', 'policy:create', 'policy:edit',
    'underwriting:view', 'underwriting:manage',
    'premium:view', 'premium:manage',
    'renewal:view',
    'documents:view', 'documents:manage',
    'claims:view',
    'investigation:view',
    'settlement:view',
    'customers:view',
    'analytics:view',
    'settings:view',
  ],
  'Claims Manager': [
    'dashboard:view',
    'policy:view',
    'premium:view',
    'renewal:view',
    'documents:view',
    'claims:view', 'claims:create', 'claims:process',
    'investigation:view', 'investigation:manage',
    'settlement:view', 'settlement:approve',
    'fraud:view', 'fraud:manage',
    'customers:view',
    'analytics:view',
    'settings:view',
  ],
  'Insurance Agent': [
    'dashboard:view',
    'policy:view', 'policy:create',
    'premium:view',
    'renewal:view', 'renewal:manage',
    'documents:view',
    'claims:view', 'claims:create',
    'customers:view', 'customers:manage',
    'commissions:view',
    'communications:view', 'communications:manage',
    'crm_analytics:view',
    'agent_performance:view',
    'settings:view',
  ],
};

/**
 * Route-to-permission mapping
 */
export const routePermissions: Record<string, Permission> = {
  '/': 'dashboard:view',
  '/policy-admin/lifecycle': 'policy:view',
  '/policy-admin/new-policy': 'policy:create',
  '/policy-admin/endorsements': 'policy:edit',
  '/policy-admin/premium': 'premium:view',
  '/policy-admin/calculator': 'premium:view',
  '/policy-admin/underwriting': 'underwriting:view',
  '/policy-admin/renewals': 'renewal:view',
  '/policy-admin/renewal-tracker': 'renewal:view',
  '/policy-admin/documents': 'documents:view',
  '/policy-admin/doc-generator': 'documents:view',
  '/claims/processing': 'claims:view',
  '/claims/timeline': 'claims:view',
  '/claims/investigation': 'investigation:view',
  '/claims/settlement': 'settlement:view',
  '/claims/fraud': 'fraud:view',
  '/financials/ledger': 'financials:view',
  '/financials/insurance': 'financials:view',
  '/financials/regulatory': 'financials:view',
  '/crm/customers': 'customers:view',
  '/crm/customer-360': 'customers:view',
  '/crm/agents': 'agents:view',
  '/crm/commissions': 'commissions:view',
  '/crm/portal': 'customers:view',
  '/crm/analytics': 'crm_analytics:view',
  '/crm/communications': 'communications:view',
  '/crm/templates': 'communications:view',
  '/crm/tasks': 'communications:view',
  '/analytics/executive': 'analytics:view',
  '/analytics/bi': 'analytics:view',
  '/analytics/agent-performance': 'agent_performance:view',
  '/analytics/regulatory': 'analytics:view',
  '/settings': 'settings:view',
  '/system/documentation': 'dashboard:view',
};

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: string, permission: Permission): boolean {
  const perms = rolePermissions[role as AppRole];
  if (!perms) return false;
  return perms.includes(permission);
}

/**
 * Check if a role can access a specific route
 */
export function canAccessRoute(role: string, path: string): boolean {
  const permission = routePermissions[path];
  if (!permission) return true; // Allow unknown routes (404 handling)
  return hasPermission(role, permission);
}

/**
 * Get all accessible routes for a role
 */
export function getAccessibleRoutes(role: string): string[] {
  return Object.entries(routePermissions)
    .filter(([, perm]) => hasPermission(role, perm))
    .map(([route]) => route);
}
