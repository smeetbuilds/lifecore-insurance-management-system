import React, { useState, useEffect, useRef } from 'react';
import { Search, User, LogOut, Settings, X, Check } from 'lucide-react';
import { useCurrency, currencies } from '@/contexts/CurrencyContext';
import { useNavigate } from 'react-router-dom';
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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useGlobalSearch } from '@/hooks/useGlobalSearch';
import { useUser } from '@/contexts/UserContext';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';
import { icons } from 'lucide-react';

const DynamicIcon = ({ name, className }: { name: string; className?: string }) => {
  const IconComponent = icons[name as keyof typeof icons];
  return IconComponent ? <IconComponent className={className} /> : null;
};

export const DashboardHeader: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const { currency, setCurrency, formatCurrency } = useCurrency();
  const { 
    query, 
    setQuery, 
    isOpen, 
    setIsOpen, 
    groupedResults, 
    handleSelect,
    categoryLabels 
  } = useGlobalSearch();
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close search dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [setIsOpen]);

  // Keyboard shortcut to open search (Cmd/Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      if (event.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setIsOpen]);

  const hasResults = Object.keys(groupedResults).length > 0;

  return (
    <header className="sticky top-0 z-40 h-12 sm:h-14 md:h-16 bg-header/95 backdrop-blur-sm border-b border-header-border px-2 sm:px-3 md:px-6 lg:px-8 flex items-center justify-between shadow-sm">
      {/* Mobile Menu + Search Section */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 max-w-[200px] sm:max-w-md lg:max-w-lg">
        {/* Sidebar Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <SidebarTrigger className="h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0" />
          </TooltipTrigger>
          <TooltipContent side="bottom">Toggle Sidebar</TooltipContent>
        </Tooltip>
        
        {/* Global Search */}
        <div className="relative w-full" ref={searchRef}>
          <Search className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-3.5 h-3.5 sm:w-4 sm:h-4 z-10" />
          <Input
            ref={inputRef}
            placeholder="Search... (⌘K)"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            className="pl-8 sm:pl-10 pr-7 sm:pr-8 bg-background/50 border-border focus:bg-background transition-colors form-input text-xs sm:text-sm h-8 sm:h-9 md:h-10"
          />
          {query && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
              onClick={() => {
                setQuery('');
                setIsOpen(false);
              }}
            >
              <X className="w-3 h-3" />
            </Button>
          )}
          
          {/* Search Results Dropdown */}
          {isOpen && query && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg overflow-hidden z-50">
              <Command className="bg-transparent">
                <CommandList>
                  {!hasResults && (
                    <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">
                      No results found for "{query}"
                    </CommandEmpty>
                  )}
                  {Object.entries(groupedResults).map(([category, items]) => (
                    <CommandGroup key={category} heading={categoryLabels[category]} className="px-2">
                      {items.map((item) => (
                        <CommandItem
                          key={item.id}
                          onSelect={() => handleSelect(item)}
                          className="flex items-center gap-3 px-3 py-2 cursor-pointer rounded-md"
                        >
                          <DynamicIcon name={item.icon} className="w-4 h-4 text-muted-foreground" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{item.title}</div>
                            <div className="text-xs text-muted-foreground truncate">{item.description}</div>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ))}
                </CommandList>
              </Command>
            </div>
          )}
        </div>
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
