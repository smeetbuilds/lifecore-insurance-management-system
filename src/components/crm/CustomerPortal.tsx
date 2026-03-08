import React from 'react';
import { 
  User, 
  FileText, 
  CreditCard,
  Bell,
  Shield,
  MessageSquare,
  Download,
  Settings,
  HelpCircle,
  TrendingUp
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';

export const CustomerPortal: React.FC = () => {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Customer Portal</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Self-service portal configuration and customer engagement tools
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto"
          onClick={() => toast({ title: "Portal Configuration", description: "Opening portal settings panel. Configure branding, features, and access controls." })}
        >
          <Settings className="w-4 h-4 mr-2" />
          Configure Portal
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Registered Users</p>
                <p className="stat-card-value">6,847</p>
              </div>
              <User className="stat-card-icon text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Active Sessions</p>
                <p className="stat-card-value text-success">342</p>
              </div>
              <TrendingUp className="stat-card-icon text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Support Tickets</p>
                <p className="stat-card-value text-warning">28</p>
              </div>
              <MessageSquare className="stat-card-icon text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Satisfaction</p>
                <p className="stat-card-value">94%</p>
              </div>
              <Shield className="stat-card-icon text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Portal Features */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Portal Features</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Self-service features available to customers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <Card className="border-primary/20">
                <CardHeader className="pb-2 sm:pb-3 p-3 sm:p-6">
                  <CardTitle className="text-sm sm:text-lg flex items-center gap-2">
                    <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                    Policy Management
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-6 pt-0 sm:pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">
                    View policies, download certificates, request changes
                  </p>
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <Badge className="bg-success/10 text-success border-success/20 text-xs">Active</Badge>
                    <span className="text-xs sm:text-sm text-muted-foreground">2,345 uses/day</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-success/20">
                <CardHeader className="pb-2 sm:pb-3 p-3 sm:p-6">
                  <CardTitle className="text-sm sm:text-lg flex items-center gap-2">
                    <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
                    Online Payments
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-6 pt-0 sm:pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">
                    Pay premiums, set up auto-pay, view history
                  </p>
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <Badge className="bg-success/10 text-success border-success/20 text-xs">Active</Badge>
                    <span className="text-xs sm:text-sm text-muted-foreground">1,567 uses/day</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-warning/20">
                <CardHeader className="pb-2 sm:pb-3 p-3 sm:p-6">
                  <CardTitle className="text-sm sm:text-lg flex items-center gap-2">
                    <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-warning" />
                    Claims Filing
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-6 pt-0 sm:pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">
                    Submit claims, upload documents, track status
                  </p>
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <Badge className="bg-success/10 text-success border-success/20 text-xs">Active</Badge>
                    <span className="text-xs sm:text-sm text-muted-foreground">234 uses/day</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-secondary/20">
                <CardHeader className="pb-2 sm:pb-3 p-3 sm:p-6">
                  <CardTitle className="text-sm sm:text-lg flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
                    Support Chat
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-6 pt-0 sm:pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">
                    Live chat, chatbot, support ticket creation
                  </p>
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <Badge className="bg-success/10 text-success border-success/20 text-xs">Active</Badge>
                    <span className="text-xs sm:text-sm text-muted-foreground">456 uses/day</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Portal Analytics */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Portal Analytics</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Usage and engagement metrics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Adoption Rate</span>
                <span className="text-muted-foreground">76%</span>
              </div>
              <Progress value={76} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Mobile Usage</span>
                <span className="text-muted-foreground">58%</span>
              </div>
              <Progress value={58} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Self-Service Rate</span>
                <span className="text-muted-foreground">82%</span>
              </div>
              <Progress value={82} className="h-2" />
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Popular Actions</h4>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">View Policy</span>
                  <span className="text-xs sm:text-sm font-medium">34%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Make Payment</span>
                  <span className="text-xs sm:text-sm font-medium">28%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">Download Docs</span>
                  <span className="text-xs sm:text-sm font-medium">18%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm">File Claim</span>
                  <span className="text-xs sm:text-sm font-medium">12%</span>
                </div>
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Quick Actions</h4>
              <div className="grid grid-cols-1 gap-2">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export Data
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <HelpCircle className="w-4 h-4 mr-2" />
                  Help Center
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
