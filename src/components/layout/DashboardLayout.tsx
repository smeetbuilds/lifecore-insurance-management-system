/**
 * InsureVisor CRM - Life Insurance Software System
 * Created and Designed by Aahav Labs
 * Website: https://aahavlabs.in
 * Indian Version: https://insurevisor-crm.aahavlabs.in/
 * 
 * © 2024 Aahav Labs. All rights reserved.
 */

import React from 'react';
import { Outlet } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { DashboardHeader } from './DashboardHeader';
import { Footer } from './Footer';
import { QuickActions } from '@/components/crm/QuickActions';

export const DashboardLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-subtle">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <DashboardHeader />
          <main className="flex-1 container-responsive py-responsive space-y-responsive animate-fade-in">
            <div className="max-w-none">
              <Outlet />
            </div>
          </main>
          <Footer />
        </div>
        <QuickActions />
      </div>
    </SidebarProvider>
  );
};