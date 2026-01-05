import React from 'react';
import { Bell, Search, User, LogOut, Settings, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { SidebarTrigger } from '@/components/ui/sidebar';

export const DashboardHeader: React.FC = () => {
  return (
    <header className="sticky top-0 z-40 h-14 sm:h-16 bg-header/95 backdrop-blur-sm border-b border-header-border px-3 sm:px-4 md:px-6 lg:px-8 flex items-center justify-between shadow-sm">
      {/* Mobile Menu + Search Section */}
      <div className="flex items-center gap-2 flex-1 max-w-xs sm:max-w-md lg:max-w-lg">
        {/* Mobile Sidebar Trigger */}
        <SidebarTrigger className="md:hidden h-9 w-9 flex items-center justify-center" />
        
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search..."
            className="pl-10 bg-background/50 border-border focus:bg-background transition-colors form-input text-sm h-9 sm:h-10"
          />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-1 sm:gap-2 lg:gap-3">
        {/* Notifications */}
        <div className="relative">
          <Button 
            variant="ghost" 
            size="sm" 
            className="relative h-9 w-9 sm:h-10 sm:w-10 p-0 hover:bg-muted/50 focus-enhanced"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 p-0 flex items-center justify-center text-[10px] sm:text-xs animate-pulse"
            >
              3
            </Badge>
          </Button>
        </div>

        {/* Quick Stats - Hidden on mobile */}
        <div className="hidden xl:flex items-center gap-4 px-4 py-2 bg-card/50 backdrop-blur-sm rounded-xl border shadow-sm">
          <div className="text-center">
            <div className="text-sm font-bold text-foreground">247</div>
            <div className="text-xs text-muted-foreground">Claims</div>
          </div>
          <div className="w-px h-8 bg-border"></div>
          <div className="text-center">
            <div className="text-sm font-bold text-success">$2.3M</div>
            <div className="text-xs text-muted-foreground">Premium</div>
          </div>
        </div>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="flex items-center gap-1 sm:gap-2 px-1 sm:px-2 h-9 sm:h-10 hover:bg-muted/50 focus-enhanced"
            >
              <Avatar className="w-7 h-7 sm:w-8 sm:h-8 border-2 border-primary/20">
                <AvatarImage src="/api/placeholder/32/32" alt="User" />
                <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs sm:text-sm font-medium">
                  JD
                </AvatarFallback>
              </Avatar>
              <div className="hidden lg:block text-left">
                <div className="text-sm font-medium text-foreground">John Doe</div>
                <div className="text-xs text-muted-foreground">Senior Underwriter</div>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            align="end" 
            className="w-56 shadow-elevated animate-scale-in"
          >
            <DropdownMenuLabel className="font-medium">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="focus-enhanced">
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="focus-enhanced">
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus-enhanced">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};