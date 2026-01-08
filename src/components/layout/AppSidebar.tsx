/**
 * InsureVisor CRM - Life Insurance Software System
 * Created and Designed by Aahav Labs
 * Website: https://aahavlabs.in
 * Indian Version: https://insurevisor-crm.aahavlabs.in/
 * 
 * © 2024 Aahav Labs. All rights reserved.
 */

import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FileText, Users, Shield, DollarSign, BarChart3, Settings, Home, ClipboardList, Calculator, UserCheck, TrendingUp, ExternalLink } from 'lucide-react';
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarTrigger, useSidebar } from '@/components/ui/sidebar';

const navigationItems = [{
  title: 'Dashboard',
  url: '/',
  icon: Home,
  group: 'Overview'
}, {
  title: 'Policy Admin',
  url: '/policy-admin',
  icon: FileText,
  group: 'Core Modules',
  subItems: [{
    title: 'Policy Lifecycle',
    url: '/policy-admin/lifecycle'
  }, {
    title: 'Premium Management',
    url: '/policy-admin/premium'
  }, {
    title: 'Underwriting',
    url: '/policy-admin/underwriting'
  }, {
    title: 'Documents',
    url: '/policy-admin/documents'
  }]
}, {
  title: 'Claims',
  url: '/claims',
  icon: Shield,
  group: 'Core Modules',
  subItems: [{
    title: 'Claims Processing',
    url: '/claims/processing'
  }, {
    title: 'Investigation',
    url: '/claims/investigation'
  }, {
    title: 'Settlement',
    url: '/claims/settlement'
  }, {
    title: 'Fraud Detection',
    url: '/claims/fraud'
  }]
}, {
  title: 'Financials',
  url: '/financials',
  icon: Calculator,
  group: 'Core Modules',
  subItems: [{
    title: 'General Ledger',
    url: '/financials/ledger'
  }, {
    title: 'Insurance Accounting',
    url: '/financials/insurance'
  }, {
    title: 'Regulatory Reports',
    url: '/financials/regulatory'
  }]
}, {
  title: 'CRM',
  url: '/crm',
  icon: Users,
  group: 'Core Modules',
  subItems: [{
    title: 'Customer Management',
    url: '/crm/customers'
  }, {
    title: 'Agent Portal',
    url: '/crm/agents'
  }, {
    title: 'Customer Portal',
    url: '/crm/portal'
  }]
}, {
  title: 'Analytics',
  url: '/analytics',
  icon: BarChart3,
  group: 'Intelligence',
  subItems: [{
    title: 'Executive Dashboard',
    url: '/analytics/executive'
  }, {
    title: 'Business Intelligence',
    url: '/analytics/bi'
  }, {
    title: 'Regulatory Reporting',
    url: '/analytics/regulatory'
  }]
}, {
  title: 'Settings',
  url: '/settings',
  icon: Settings,
  group: 'Administration'
}];

export function AppSidebar() {
  const {
    state
  } = useSidebar();
  const location = useLocation();
  const collapsed = state === 'collapsed';
  
  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };
  
  const isParentActive = (item: any) => {
    if (isActive(item.url)) return true;
    if (item.subItems) {
      return item.subItems.some((subItem: any) => isActive(subItem.url));
    }
    return false;
  };
  
  const getNavClassName = (path: string, isSubItem = false) => {
    const baseClasses = `flex items-center w-full transition-colors ${isSubItem ? 'px-6 py-1.5 text-xs' : 'px-3 py-2 text-sm'} rounded-md`;
    return isActive(path) ? `${baseClasses} bg-sidebar-accent text-sidebar-accent-foreground font-medium` : `${baseClasses} text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`;
  };
  
  const groupedItems = navigationItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = [];
    acc[item.group].push(item);
    return acc;
  }, {} as Record<string, typeof navigationItems>);
  
  return (
    <Sidebar className={`bg-gradient-primary border-r border-sidebar-border shadow-elevated ${collapsed ? 'w-14' : 'w-64'} transition-all duration-300`}>
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border/20">
        <div className={`flex items-center space-x-3 animate-fade-in ${collapsed ? 'justify-center w-full' : ''}`}>
          <div className="w-10 h-10 bg-gradient-secondary rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <FileText className="w-6 h-6 text-secondary-foreground" />
          </div>
          {!collapsed && (
            <div>
              <span className="text-xl font-bold text-sidebar-foreground">InsureVisor</span>
              <p className="text-xs text-sidebar-foreground/70">CRM System</p>
            </div>
          )}
        </div>
        {/* Desktop collapse trigger - hidden on mobile since header has it */}
        <SidebarTrigger className="hidden md:flex text-sidebar-foreground hover:bg-sidebar-accent/20 btn-mobile focus-enhanced" />
      </div>

      <SidebarContent className="p-4 scrollbar-enhanced">
        {Object.entries(groupedItems).map(([group, items]) => (
          <SidebarGroup key={group} className="mb-6">
            {!collapsed && (
              <SidebarGroupLabel className="text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider mb-3 px-2">
                {group}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {items.map(item => (
                  <div key={item.title}>
                    <SidebarMenuItem>
                      {item.subItems ? (
                        // Parent item with submenus - don't navigate, just show as header
                        <div className={`${getNavClassName(item.url)} btn-mobile focus-enhanced ${isParentActive(item) ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : ''} cursor-default`}>
                          <item.icon className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4 mr-3'} transition-transform group-hover:scale-110`} />
                          {!collapsed && <span className="font-medium transition-colors">{item.title}</span>}
                          {!collapsed && isParentActive(item) && <div className="w-2 h-2 bg-secondary rounded-full ml-auto animate-pulse" />}
                        </div>
                      ) : (
                        // Regular navigation item
                        <SidebarMenuButton asChild>
                          <NavLink to={item.url} className={`${getNavClassName(item.url)} btn-mobile focus-enhanced`} title={collapsed ? item.title : undefined}>
                            <item.icon className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4 mr-3'} transition-transform group-hover:scale-110`} />
                            {!collapsed && <span className="font-medium transition-colors">{item.title}</span>}
                            {!collapsed && isActive(item.url) && <div className="w-2 h-2 bg-secondary rounded-full ml-auto animate-pulse" />}
                          </NavLink>
                        </SidebarMenuButton>
                      )}
                    </SidebarMenuItem>
                    {/* Render subItems if they exist and sidebar is not collapsed */}
                    {!collapsed && item.subItems && (
                      <div className="ml-4 mt-1 space-y-1">
                        {item.subItems.map(subItem => (
                          <SidebarMenuItem key={subItem.title}>
                            <SidebarMenuButton asChild>
                              <NavLink to={subItem.url} className={`${getNavClassName(subItem.url, true)} btn-mobile focus-enhanced`}>
                                <div className="w-2 h-2 bg-sidebar-foreground/30 rounded-full mr-3" />
                                <span className="text-xs font-normal">{subItem.title}</span>
                                {isActive(subItem.url) && <div className="w-1.5 h-1.5 bg-secondary rounded-full ml-auto animate-pulse" />}
                              </NavLink>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      
      {/* Footer with Aahav Labs branding */}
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
