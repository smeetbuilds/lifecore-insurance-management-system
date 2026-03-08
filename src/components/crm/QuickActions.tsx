/**
 * Quick Actions Component with Floating Action Button
 * Created and Designed by Aahav Labs
 * https://aahavlabs.in | https://insurevisor-crm.aahavlabs.in
 */
import React, { useState } from 'react';
import {
  Plus,
  UserPlus,
  FileText,
  Mail,
  Phone,
  Calendar,
  Bell,
  Search,
  X,
  Filter,
  Download,
  Upload,
  RefreshCw,
  Settings,
  HelpCircle,
  MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/hooks/use-toast';

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  action: () => void;
}

interface QuickActionsProps {
  onAddCustomer?: () => void;
  onAddPolicy?: () => void;
  onSendEmail?: () => void;
  onScheduleCall?: () => void;
  onScheduleMeeting?: () => void;
  onSearch?: (term: string) => void;
  onExport?: () => void;
  onImport?: () => void;
  onRefresh?: () => void;
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  onAddCustomer,
  onAddPolicy,
  onSendEmail,
  onScheduleCall,
  onScheduleMeeting,
  onSearch,
  onExport,
  onImport,
  onRefresh
}) => {
  const [fabOpen, setFabOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const quickActions: QuickAction[] = [
    {
      id: 'customer',
      label: 'Add Customer',
      icon: <UserPlus className="w-5 h-5" />,
      color: 'bg-primary text-primary-foreground',
      action: () => {
        onAddCustomer?.();
        setFabOpen(false);
        toast({ title: "Action", description: "Opening add customer form..." });
      }
    },
    {
      id: 'policy',
      label: 'New Policy',
      icon: <FileText className="w-5 h-5" />,
      color: 'bg-success text-success-foreground',
      action: () => {
        onAddPolicy?.();
        setFabOpen(false);
        toast({ title: "Action", description: "Opening new policy form..." });
      }
    },
    {
      id: 'email',
      label: 'Send Email',
      icon: <Mail className="w-5 h-5" />,
      color: 'bg-secondary text-secondary-foreground',
      action: () => {
        onSendEmail?.();
        setFabOpen(false);
        toast({ title: "Action", description: "Opening email composer..." });
      }
    },
    {
      id: 'call',
      label: 'Schedule Call',
      icon: <Phone className="w-5 h-5" />,
      color: 'bg-warning text-warning-foreground',
      action: () => {
        onScheduleCall?.();
        setFabOpen(false);
        toast({ title: "Action", description: "Opening call scheduler..." });
      }
    },
    {
      id: 'meeting',
      label: 'Schedule Meeting',
      icon: <Calendar className="w-5 h-5" />,
      color: 'bg-accent text-accent-foreground',
      action: () => {
        onScheduleMeeting?.();
        setFabOpen(false);
        toast({ title: "Action", description: "Opening meeting scheduler..." });
      }
    }
  ];

  const handleSearch = () => {
    if (searchTerm) {
      onSearch?.(searchTerm);
      toast({ title: "Searching", description: `Searching for "${searchTerm}"...` });
      setSearchOpen(false);
      setSearchTerm('');
    }
  };

  return (
    <>
      {/* Floating Action Button - Mobile Only */}
      <div className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+5rem)] right-3 sm:bottom-6 sm:right-6 z-50 lg:hidden">
        {/* FAB Menu Items */}
        <div
          className={`absolute bottom-14 sm:bottom-16 right-0 flex flex-col-reverse gap-2 sm:gap-3 transition-all duration-300 ${
            fabOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
          }`}
        >
          {quickActions.map((action, index) => (
            <div
              key={action.id}
              className="flex items-center gap-2 justify-end"
              style={{
                transitionDelay: fabOpen ? `${index * 50}ms` : '0ms'
              }}
            >
              <span className="bg-card px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium shadow-lg border whitespace-nowrap">
                {action.label}
              </span>
              <Button
                size="icon"
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full shadow-lg ${action.color}`}
                onClick={action.action}
              >
                {action.icon}
              </Button>
            </div>
          ))}
        </div>

        {/* Main FAB Button */}
        <Button
          size="icon"
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-xl transition-all duration-300 ${
            fabOpen ? 'bg-destructive hover:bg-destructive/90 rotate-45' : 'bg-primary hover:bg-primary-hover'
          }`}
          onClick={() => setFabOpen(!fabOpen)}
        >
          {fabOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Plus className="w-5 h-5 sm:w-6 sm:h-6" />}
        </Button>
      </div>

      {/* Backdrop for FAB */}
      {fabOpen && (
        <div 
          className="fixed inset-0 bg-background/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setFabOpen(false)}
        />
      )}

      {/* Desktop Quick Actions Bar */}
      <div className="hidden lg:flex fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-2 bg-card border rounded-full shadow-xl px-4 py-2">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => setSearchOpen(true)}
          >
            <Search className="w-5 h-5" />
          </Button>
          
          <div className="w-px h-6 bg-border" />
          
          {quickActions.slice(0, 3).map((action) => (
            <Button
              key={action.id}
              variant="ghost"
              size="sm"
              className="rounded-full gap-2"
              onClick={action.action}
            >
              {action.icon}
              <span className="hidden xl:inline">{action.label}</span>
            </Button>
          ))}
          
          <div className="w-px h-6 bg-border" />
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Plus className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="w-48">
              <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {quickActions.map((action) => (
                <DropdownMenuItem key={action.id} onClick={action.action}>
                  {action.icon}
                  <span className="ml-2">{action.label}</span>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onExport}>
                <Download className="w-4 h-4" />
                <span className="ml-2">Export Data</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onImport}>
                <Upload className="w-4 h-4" />
                <span className="ml-2">Import Data</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onRefresh}>
                <RefreshCw className="w-4 h-4" />
                <span className="ml-2">Refresh</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Global Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Quick Search</DialogTitle>
            <DialogDescription>
              Search across customers, policies, claims, and more
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-12 text-lg"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <Badge variant="outline" className="cursor-pointer hover:bg-accent">
                Customers
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-accent">
                Policies
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-accent">
                Claims
              </Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-accent">
                Agents
              </Badge>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSearchOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSearch}>
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Notification Bell Component
export const NotificationBell: React.FC = () => {
  const [notifications] = useState([
    { id: 1, title: 'New claim submitted', time: '2 min ago', read: false },
    { id: 2, title: 'Policy renewal due', time: '1 hour ago', read: false },
    { id: 3, title: 'Payment received', time: '3 hours ago', read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs bg-destructive">
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="flex items-center justify-between">
          Notifications
          <Badge variant="outline" className="text-xs">{unreadCount} new</Badge>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.map((notification) => (
          <DropdownMenuItem key={notification.id} className="flex flex-col items-start gap-1 py-3">
            <div className="flex items-center gap-2">
              {!notification.read && (
                <div className="w-2 h-2 rounded-full bg-primary" />
              )}
              <span className={!notification.read ? 'font-medium' : ''}>{notification.title}</span>
            </div>
            <span className="text-xs text-muted-foreground ml-4">{notification.time}</span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="justify-center text-primary">
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// Advanced Search/Filter Component
interface AdvancedSearchProps {
  onSearch: (filters: Record<string, string>) => void;
  filterOptions?: { key: string; label: string; options: { value: string; label: string }[] }[];
}

export const AdvancedSearch: React.FC<AdvancedSearchProps> = ({ 
  onSearch,
  filterOptions = []
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});

  const handleApply = () => {
    onSearch({ search: searchTerm, ...filters });
    setIsOpen(false);
  };

  const handleClear = () => {
    setSearchTerm('');
    setFilters({});
  };

  return (
    <div className="flex flex-col sm:flex-row gap-2 w-full">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
          onKeyDown={(e) => e.key === 'Enter' && handleApply()}
        />
      </div>
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="gap-2">
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {Object.keys(filters).length > 0 && (
              <Badge variant="secondary" className="ml-1">
                {Object.keys(filters).length}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 p-4">
          <div className="space-y-4">
            {filterOptions.map((filter) => (
              <div key={filter.key} className="space-y-2">
                <label className="text-sm font-medium">{filter.label}</label>
                <select
                  className="w-full h-9 px-3 rounded-md border bg-background text-sm"
                  value={filters[filter.key] || ''}
                  onChange={(e) => setFilters({ ...filters, [filter.key]: e.target.value })}
                >
                  <option value="">All</option>
                  {filter.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={handleClear}>
                Clear
              </Button>
              <Button size="sm" className="flex-1" onClick={handleApply}>
                Apply
              </Button>
            </div>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
