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
          <main className="flex-1 w-full mx-auto px-2 sm:px-3 md:px-6 lg:px-8 py-3 sm:py-4 md:py-6 lg:py-8 space-y-responsive animate-fade-in" style={{ maxWidth: '1400px' }}>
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