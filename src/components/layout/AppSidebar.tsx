/**
 * InsureVisor CRM - Life Insurance Software System
 * Created and Designed by Aahav Labs
 * Website: https://aahavlabs.in
 * Indian Version: https://insurevisor-crm.aahavlabs.in/
 * 
 * © 2024 Aahav Labs. All rights reserved.
 */

import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FileText, Users, Shield, BarChart3, Settings, Home, Calculator, ChevronDown, ExternalLink, Lock } from 'lucide-react';
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useUser } from '@/contexts/UserContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface NavSubItem {
  title: string;
  url: string;
}

interface NavItem {
  title: string;
  url: string;
  icon: React.ElementType;
  group: string;
  subItems?: NavSubItem[];
}

const navigationItems: NavItem[] = [{
  title: 'Dashboard',
  url: '/',
  icon: Home,
  group: 'Overview'
}, {
  title: 'Policy Admin',
  url: '/policy-admin',
  icon: FileText,
  group: 'Core Modules',
  subItems: [
    { title: 'Policy Lifecycle', url: '/policy-admin/lifecycle' },
    { title: 'New Policy', url: '/policy-admin/new-policy' },
    { title: 'Endorsements', url: '/policy-admin/endorsements' },
    { title: 'Premium Management', url: '/policy-admin/premium' },
    { title: 'Premium Calculator', url: '/policy-admin/calculator' },
    { title: 'Underwriting', url: '/policy-admin/underwriting' },
    { title: 'Renewals', url: '/policy-admin/renewals' },
    { title: 'Renewal Tracker', url: '/policy-admin/renewal-tracker' },
    { title: 'Documents', url: '/policy-admin/documents' },
    { title: 'Doc Generator', url: '/policy-admin/doc-generator' }
  ]
}, {
  title: 'Claims',
  url: '/claims',
  icon: Shield,
  group: 'Core Modules',
  subItems: [
    { title: 'Claims Processing', url: '/claims/processing' },
    { title: 'Claims Timeline', url: '/claims/timeline' },
    { title: 'Investigation', url: '/claims/investigation' },
    { title: 'Settlement', url: '/claims/settlement' },
    { title: 'Fraud Detection', url: '/claims/fraud' }
  ]
}, {
  title: 'Financials',
  url: '/financials',
  icon: Calculator,
  group: 'Core Modules',
  subItems: [
    { title: 'General Ledger', url: '/financials/ledger' },
    { title: 'Insurance Accounting', url: '/financials/insurance' },
    { title: 'Regulatory Reports', url: '/financials/regulatory' }
  ]
}, {
  title: 'CRM',
  url: '/crm',
  icon: Users,
  group: 'Core Modules',
  subItems: [
    { title: 'Customer Management', url: '/crm/customers' },
    { title: 'Customer 360°', url: '/crm/customer-360' },
    { title: 'Agent Portal', url: '/crm/agents' },
    { title: 'Commission Tracker', url: '/crm/commissions' },
    { title: 'Customer Portal', url: '/crm/portal' },
    { title: 'CRM Analytics', url: '/crm/analytics' },
    { title: 'Communications', url: '/crm/communications' },
    { title: 'Templates', url: '/crm/templates' },
    { title: 'Tasks & Automation', url: '/crm/tasks' },
    { title: 'Bulk Campaigns', url: '/crm/campaigns' },
    { title: 'Campaign Analytics', url: '/crm/campaign-analytics' }
  ]
}, {
  title: 'Analytics',
  url: '/analytics',
  icon: BarChart3,
  group: 'Intelligence',
  subItems: [
    { title: 'Executive Dashboard', url: '/analytics/executive' },
    { title: 'Business Intelligence', url: '/analytics/bi' },
    { title: 'Agent Performance', url: '/analytics/agent-performance' },
    { title: 'Regulatory Reporting', url: '/analytics/regulatory' }
  ]
}, {
  title: 'Settings',
  url: '/settings',
  icon: Settings,
  group: 'Administration'
}];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const collapsed = state === 'collapsed';
  const { canAccess, user } = useUser();
  
  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };
  
  const isParentActive = (item: NavItem) => {
    if (isActive(item.url)) return true;
    if (item.subItems) {
      return item.subItems.some(subItem => isActive(subItem.url));
    }
    return false;
  };

  // Filter nav items by role permissions
  const filterNavItems = (items: NavItem[]): NavItem[] => {
    return items
      .map(item => {
        if (item.subItems) {
          const accessibleSubs = item.subItems.filter(sub => canAccess(sub.url));
          if (accessibleSubs.length === 0) return null;
          return { ...item, subItems: accessibleSubs };
        }
        return canAccess(item.url) ? item : null;
      })
      .filter(Boolean) as NavItem[];
  };

  const filteredItems = filterNavItems(navigationItems);
  
  const getNavClassName = (path: string, isSubItem = false) => {
    const baseClasses = `flex items-center w-full transition-all duration-200 ${isSubItem ? 'px-3 py-1.5 text-xs' : 'px-3 py-2 text-sm'} rounded-lg`;
    return isActive(path) 
      ? `${baseClasses} bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm` 
      : `${baseClasses} text-sidebar-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground`;
  };
  
  const groupedItems = filteredItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {} as Record<string, NavItem[]>);
  
  return (
    <Sidebar className={cn(
      'bg-gradient-primary border-r border-sidebar-border shadow-elevated transition-all duration-300',
      collapsed ? 'w-14' : 'w-64'
    )}>
      <div className="flex items-center justify-between p-3 sm:p-4 border-b border-sidebar-border/20">
        <div className={cn('flex items-center space-x-2 sm:space-x-3 animate-fade-in', collapsed && 'justify-center w-full')}>
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-secondary rounded-lg sm:rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <FileText className="w-4 h-4 sm:w-6 sm:h-6 text-secondary-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="text-lg sm:text-xl font-bold text-sidebar-foreground">InsureVisor</span>
              <p className="text-[10px] sm:text-xs text-sidebar-foreground/70">CRM System</p>
            </div>
          )}
        </div>
        <SidebarTrigger className="hidden md:flex text-sidebar-foreground hover:bg-sidebar-accent/20 btn-mobile focus-enhanced" />
      </div>

      {/* Role Badge */}
      {!collapsed && (
        <div className="px-4 py-2 border-b border-sidebar-border/20">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sidebar-accent/30">
            <Lock className="w-3 h-3 text-sidebar-foreground/60" />
            <span className="text-[11px] font-medium text-sidebar-foreground/80 truncate">{user.role}</span>
          </div>
        </div>
      )}

      <SidebarContent className="p-3 scrollbar-enhanced">
        {Object.entries(groupedItems).map(([group, items]) => (
          <SidebarGroup key={group} className="mb-4">
            {!collapsed && (
              <SidebarGroupLabel className="text-[10px] font-semibold text-sidebar-foreground/50 uppercase tracking-widest mb-2 px-3">
                {group}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="space-y-0.5">
                {items.map(item => (
                  <div key={item.title}>
                    {item.subItems ? (
                      <CollapsibleNavItem 
                        item={item} 
                        collapsed={collapsed} 
                        isParentActive={isParentActive(item)}
                        isActive={isActive}
                        getNavClassName={getNavClassName}
                      />
                    ) : (
                      <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                          <NavLink 
                            to={item.url} 
                            className={cn(getNavClassName(item.url), 'btn-mobile focus-enhanced')} 
                            title={collapsed ? item.title : undefined}
                          >
                            <item.icon className={cn('flex-shrink-0 transition-transform', collapsed ? 'w-5 h-5' : 'w-4 h-4 mr-3')} />
                            {!collapsed && <span className="font-medium">{item.title}</span>}
                            {!collapsed && isActive(item.url) && (
                              <div className="w-1.5 h-1.5 bg-secondary rounded-full ml-auto" />
                            )}
                          </NavLink>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )}
                  </div>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      
      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border/20 mt-auto">
        {!collapsed ? (
          <div className="text-center space-y-1">
            <div className="text-xs text-sidebar-foreground/50">v2.1.0 • Global Edition</div>
            <a 
              href="https://aahavlabs.in" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors inline-flex items-center gap-1"
            >
              by Aahav Labs
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        ) : (
          <a 
            href="https://aahavlabs.in" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex justify-center"
            title="Aahav Labs"
          >
            <span className="text-xs font-bold text-sidebar-foreground/60 hover:text-sidebar-foreground">AL</span>
          </a>
        )}
      </div>
    </Sidebar>
  );
}

// Collapsible navigation item component
interface CollapsibleNavItemProps {
  item: NavItem;
  collapsed: boolean;
  isParentActive: boolean;
  isActive: (path: string) => boolean;
  getNavClassName: (path: string, isSubItem?: boolean) => string;
}

function CollapsibleNavItem({ item, collapsed, isParentActive, isActive, getNavClassName }: CollapsibleNavItemProps) {
  const [open, setOpen] = useState(isParentActive);
  
  if (collapsed) {
    return (
      <SidebarMenuItem>
        <div 
          className={cn(
            'flex items-center justify-center w-full px-3 py-2 rounded-lg btn-mobile focus-enhanced transition-all',
            isParentActive ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent/70'
          )} 
          title={item.title}
        >
          <item.icon className="w-5 h-5" />
        </div>
      </SidebarMenuItem>
    );
  }

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <button 
            className={cn(
              'flex items-center w-full px-3 py-2 text-sm rounded-lg btn-mobile focus-enhanced transition-all',
              isParentActive 
                ? 'bg-sidebar-accent/50 text-sidebar-accent-foreground font-medium' 
                : 'text-sidebar-foreground hover:bg-sidebar-accent/70'
            )}
          >
            <item.icon className="w-4 h-4 mr-3 flex-shrink-0" />
            <span className="font-medium flex-1 text-left">{item.title}</span>
            <ChevronDown className={cn(
              'w-3.5 h-3.5 transition-transform duration-200 text-sidebar-foreground/50',
              open && 'rotate-180'
            )} />
          </button>
        </CollapsibleTrigger>
      </SidebarMenuItem>
      <CollapsibleContent className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
        <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-sidebar-border/20 pl-2">
          {item.subItems?.map(subItem => (
            <SidebarMenuItem key={subItem.title}>
              <SidebarMenuButton asChild>
                <NavLink 
                  to={subItem.url} 
                  className={cn(getNavClassName(subItem.url, true), 'btn-mobile focus-enhanced')}
                >
                  <div className={cn(
                    'w-1.5 h-1.5 rounded-full mr-3 flex-shrink-0 transition-colors',
                    isActive(subItem.url) ? 'bg-secondary' : 'bg-sidebar-foreground/30'
                  )} />
                  <span className="text-xs">{subItem.title}</span>
                  {isActive(subItem.url) && (
                    <div className="w-1 h-1 bg-secondary rounded-full ml-auto" />
                  )}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
