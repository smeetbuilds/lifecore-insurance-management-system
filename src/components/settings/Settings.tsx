import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  User,
  Bell,
  Shield,
  Palette,
  Globe,
  Database,
  Key,
  Mail,
  Smartphone,
  Building,
  Users,
  ChevronLeft
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ProfileSettings } from './ProfileSettings';
import { SecuritySettings } from './SecuritySettings';
import { NotificationSettings } from './NotificationSettings';
import { AppearanceSettings } from './AppearanceSettings';
import { OrganizationSettings } from './OrganizationSettings';

const settingsCategories = [
  { id: 'profile', icon: User, title: 'Profile Settings', description: 'Manage your personal information', color: 'text-primary' },
  { id: 'notifications', icon: Bell, title: 'Notifications', description: 'Configure email and push notifications', color: 'text-warning' },
  { id: 'security', icon: Shield, title: 'Security', description: 'Password, 2FA, and security preferences', color: 'text-success' },
  { id: 'appearance', icon: Palette, title: 'Appearance', description: 'Theme, colors, and display settings', color: 'text-secondary' },
  { id: 'integrations', icon: Database, title: 'Integrations', description: 'Third-party services and APIs', color: 'text-primary' },
  { id: 'organization', icon: Building, title: 'Organization', description: 'Company settings and branding', color: 'text-warning' },
];

export const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const renderSection = () => {
    switch (activeSection) {
      case 'profile':
        return <ProfileSettings onClose={() => setActiveSection(null)} />;
      case 'security':
        return <SecuritySettings onClose={() => setActiveSection(null)} />;
      case 'notifications':
        return <NotificationSettings onClose={() => setActiveSection(null)} />;
      case 'appearance':
        return <AppearanceSettings onClose={() => setActiveSection(null)} />;
      case 'organization':
        return <OrganizationSettings onClose={() => setActiveSection(null)} />;
      default:
        return null;
    }
  };

  if (activeSection) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setActiveSection(null)}
            className="gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Settings
          </Button>
        </div>
        {renderSection()}
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">Settings</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Manage your account settings and application preferences
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Settings Categories */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-lg sm:text-xl">System Configuration</CardTitle>
            <CardDescription className="text-sm">
              Configure system-wide settings and preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            {settingsCategories.map((category, index) => (
              <div key={category.id} className="space-y-3 sm:space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                      <category.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${category.color}`} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-medium text-sm sm:text-base">{category.title}</h4>
                      <p className="text-xs sm:text-sm text-muted-foreground truncate">{category.description}</p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full sm:w-auto"
                    onClick={() => setActiveSection(category.id)}
                  >
                    Configure
                  </Button>
                </div>
                {index < settingsCategories.length - 1 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Settings */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-lg sm:text-xl">Quick Settings</CardTitle>
            <CardDescription className="text-sm">
              Common settings toggles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            {/* Toggle Settings */}
            <div className="space-y-4">
              {[
                { label: 'Email Notifications', description: 'Receive email alerts', defaultChecked: true },
                { label: 'Push Notifications', description: 'Browser notifications', defaultChecked: true },
                { label: 'Two-Factor Auth', description: 'Enhanced security', defaultChecked: true },
                { label: 'Dark Mode', description: 'Use dark theme', defaultChecked: false },
                { label: 'Compact View', description: 'Reduce spacing', defaultChecked: false },
              ].map((setting) => (
                <div key={setting.label} className="flex items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <Label className="text-sm">{setting.label}</Label>
                    <p className="text-xs text-muted-foreground">{setting.description}</p>
                  </div>
                  <Switch defaultChecked={setting.defaultChecked} />
                </div>
              ))}
            </div>

            <Separator />

            {/* Account Status */}
            <div className="pt-1 sm:pt-2">
              <h4 className="font-medium text-sm sm:text-base mb-3">Account Status</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Plan</span>
                  <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">
                    Enterprise
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Users</span>
                  <span className="text-xs sm:text-sm font-medium">24 / 50</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Storage</span>
                  <span className="text-xs sm:text-sm font-medium">45.6 GB / 100 GB</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Quick Links */}
            <div className="pt-1 sm:pt-2">
              <h4 className="font-medium text-sm sm:text-base mb-3">Quick Links</h4>
              <div className="grid grid-cols-1 gap-2">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Key className="w-4 h-4 mr-2 flex-shrink-0" />
                  API Keys
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Users className="w-4 h-4 mr-2 flex-shrink-0" />
                  Team Members
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Globe className="w-4 h-4 mr-2 flex-shrink-0" />
                  Webhooks
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};