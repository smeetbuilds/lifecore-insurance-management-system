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

export const CustomerPortal: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Customer Portal</h1>
          <p className="text-muted-foreground mt-1">
            Self-service portal configuration and customer engagement tools
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
          <Settings className="w-4 h-4 mr-2" />
          Configure Portal
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Registered Users</p>
                <p className="text-2xl font-bold">6,847</p>
              </div>
              <User className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Sessions</p>
                <p className="text-2xl font-bold text-success">342</p>
              </div>
              <TrendingUp className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Support Tickets</p>
                <p className="text-2xl font-bold text-warning">28</p>
              </div>
              <MessageSquare className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Satisfaction</p>
                <p className="text-2xl font-bold">94%</p>
              </div>
              <Shield className="w-8 h-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portal Features */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Portal Features</CardTitle>
            <CardDescription>
              Self-service features available to customers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-primary/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Policy Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    View policies, download certificates, request changes
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge className="bg-success/10 text-success border-success/20">Active</Badge>
                    <span className="text-sm text-muted-foreground">2,345 uses/day</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-success/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-success" />
                    Online Payments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Pay premiums, set up auto-pay, view history
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge className="bg-success/10 text-success border-success/20">Active</Badge>
                    <span className="text-sm text-muted-foreground">1,567 uses/day</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-warning/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5 text-warning" />
                    Claims Filing
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Submit claims, upload documents, track status
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge className="bg-success/10 text-success border-success/20">Active</Badge>
                    <span className="text-sm text-muted-foreground">234 uses/day</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-secondary/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-secondary" />
                    Support Chat
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Live chat, chatbot, support ticket creation
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge className="bg-success/10 text-success border-success/20">Active</Badge>
                    <span className="text-sm text-muted-foreground">456 uses/day</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Portal Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Portal Analytics</CardTitle>
            <CardDescription>
              Usage and engagement metrics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Adoption Rate</span>
                <span className="text-muted-foreground">76%</span>
              </div>
              <Progress value={76} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Mobile Usage</span>
                <span className="text-muted-foreground">58%</span>
              </div>
              <Progress value={58} className="h-2" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Self-Service Rate</span>
                <span className="text-muted-foreground">82%</span>
              </div>
              <Progress value={82} className="h-2" />
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Popular Actions</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">View Policy</span>
                  <span className="text-sm font-medium">34%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Make Payment</span>
                  <span className="text-sm font-medium">28%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Download Docs</span>
                  <span className="text-sm font-medium">18%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">File Claim</span>
                  <span className="text-sm font-medium">12%</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Download className="w-4 h-4 mr-2" />
                  Export Data
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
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
