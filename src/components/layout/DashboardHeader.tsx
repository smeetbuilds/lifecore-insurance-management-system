import React from 'react';
import { User, LogOut, Settings, Check } from 'lucide-react';
import { useCurrency, currencies } from '@/contexts/CurrencyContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useUser } from '@/contexts/UserContext';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';
import { CommandPalette } from '@/components/layout/CommandPalette';

export const DashboardHeader: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const { currency, setCurrency, formatCurrency } = useCurrency();

  return (
    <header className="sticky top-0 z-40 h-12 sm:h-14 md:h-16 bg-header/95 backdrop-blur-sm border-b border-header-border px-2 sm:px-3 md:px-6 lg:px-8 flex items-center justify-between shadow-sm">
      {/* Left: Sidebar Toggle + Command Palette */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-[200px] sm:max-w-md lg:max-w-lg">
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarTrigger className="h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0" />
          </TooltipTrigger>
          <TooltipContent side="bottom">Toggle Sidebar</TooltipContent>
        </Tooltip>
        
        <CommandPalette />
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-0.5 sm:gap-1.5 lg:gap-3">
        {/* Currency Switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 h-7 text-xs font-medium bg-muted/50 border border-border rounded-md hover:bg-muted" title="Switch currency">
              <span>{currency.symbol}</span>
              <span className="text-muted-foreground">{currency.code}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className="text-xs">Currency</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {currencies.map((c) => (
              <DropdownMenuItem key={c.code} className="cursor-pointer flex items-center justify-between" onClick={() => setCurrency(c.code)}>
                <span className="flex items-center gap-2">
                  <span className="w-5 text-center font-medium">{c.symbol}</span>
                  <span>{c.code}</span>
                  <span className="text-muted-foreground text-xs">– {c.name}</span>
                </span>
                {currency.code === c.code && <Check className="h-3.5 w-3.5 text-primary" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {/* Notifications */}
        <NotificationCenter />

        {/* Quick Stats - Hidden on mobile */}
        <div className="hidden xl:flex items-center gap-4 px-4 py-2 bg-card/50 backdrop-blur-sm rounded-xl border shadow-sm">
          <div className="text-center">
            <div className="text-sm font-bold text-foreground">247</div>
            <div className="text-xs text-muted-foreground">Claims</div>
          </div>
          <div className="w-px h-8 bg-border"></div>
          <div className="text-center">
            <div className="text-sm font-bold text-success">{formatCurrency(2300000, true)}</div>
            <div className="text-xs text-muted-foreground">Premium</div>
          </div>
        </div>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="flex items-center gap-1 sm:gap-2 px-1 sm:px-2 h-8 sm:h-9 md:h-10 hover:bg-muted/50 focus-enhanced"
            >
              <Avatar className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 border-2 border-primary/20">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-gradient-primary text-primary-foreground text-[10px] sm:text-xs md:text-sm font-medium">
                  {user.initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden lg:block text-left">
                <div className="text-sm font-medium text-foreground">{user.name}</div>
                <div className="text-xs text-muted-foreground">{user.role}</div>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            align="end" 
            className="w-56 shadow-elevated animate-scale-in"
          >
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="focus-enhanced cursor-pointer" onClick={() => navigate('/settings')}>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="focus-enhanced cursor-pointer" onClick={() => navigate('/settings')}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus-enhanced cursor-pointer" onClick={() => { logout(); navigate('/login'); }}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
