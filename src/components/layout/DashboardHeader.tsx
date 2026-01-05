import React from 'react';
import { Bell, Search, User, LogOut, Settings } from 'lucide-react';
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

export const DashboardHeader: React.FC = () => {
  return (
    <header className="sticky top-0 z-40 h-16 bg-header/95 backdrop-blur-sm border-b border-header-border px-responsive flex items-center justify-between shadow-sm">
      {/* Search Section */}
      <div className="flex items-center flex-1 max-w-lg">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search policies, claims, customers..."
            className="pl-10 bg-background/50 border-border focus:bg-background transition-colors form-input"
          />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-responsive-sm">
        {/* Notifications */}
        <div className="relative">
          <Button 
            variant="ghost" 
            size="sm" 
            className="relative btn-mobile hover:bg-muted/50 focus-enhanced"
          >
            <Bell className="w-4 h-4" />
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs animate-pulse"
            >
              3
            </Badge>
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="hidden lg:flex items-center gap-4 px-4 py-2 bg-card/50 backdrop-blur-sm rounded-xl border shadow-sm">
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
              className="flex items-center gap-2 px-2 btn-mobile hover:bg-muted/50 focus-enhanced"
            >
              <Avatar className="w-8 h-8 border-2 border-primary/20">
                <AvatarImage src="/api/placeholder/32/32" alt="User" />
                <AvatarFallback className="bg-gradient-primary text-primary-foreground text-sm font-medium">
                  JD
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-left">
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