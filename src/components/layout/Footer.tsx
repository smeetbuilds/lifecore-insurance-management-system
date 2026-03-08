/**
 * InsureVisor CRM - Life Insurance Software System
 * Created and Designed by Aahav Labs
 * Website: https://aahavlabs.in
 * Indian Version: https://insurevisor-crm.aahavlabs.in/
 * 
 * © 2024 Aahav Labs. All rights reserved.
 */

import React from 'react';
import { ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-border/40 bg-card/50 backdrop-blur-sm py-3 sm:py-4 px-3 sm:px-4 md:px-6 safe-bottom">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <span>Created and Designed by</span>
          <a 
            href="https://aahavlabs.in" 
            target="_blank" 
            rel="noopener noreferrer"
            className="font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            Aahav Labs
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <a 
            href="https://insurevisor-crm.aahavlabs.in/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
          >
            Indian Version
            <ExternalLink className="w-3 h-3" />
          </a>
          <span>© {new Date().getFullYear()} Aahav Labs</span>
        </div>
      </div>
    </footer>
  );
};
