import React, { useState } from 'react';
import { 
  BarChart3, 
  PieChart,
  TrendingUp,
  LineChart,
  Download,
  Filter,
  Calendar,
  RefreshCw,
  Layers,
  Database
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

export const BusinessIntelligence: React.FC = () => {
  const [dateRange, setDateRange] = useState('last-30-days');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Business Intelligence</h1>
          <p className="text-muted-foreground mt-1">
            Advanced analytics, data visualization, and predictive insights
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-7-days">Last 7 Days</SelectItem>
              <SelectItem value="last-30-days">Last 30 Days</SelectItem>
              <SelectItem value="last-quarter">Last Quarter</SelectItem>
              <SelectItem value="ytd">Year to Date</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button className="bg-primary hover:bg-primary-hover text-primary-foreground">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">$47.2M</p>
                <p className="text-xs text-success">+12.5% vs LY</p>
              </div>
              <TrendingUp className="w-8 h-8 text-success" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Loss Ratio</p>
                <p className="text-2xl font-bold">65.6%</p>
                <p className="text-xs text-success">-2.3% vs LY</p>
              </div>
              <PieChart className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Customer LTV</p>
                <p className="text-2xl font-bold">$125K</p>
                <p className="text-xs text-success">+8.7% vs LY</p>
              </div>
              <LineChart className="w-8 h-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Data Sources</p>
                <p className="text-2xl font-bold">12</p>
                <p className="text-xs text-muted-foreground">All synced</p>
              </div>
              <Database className="w-8 h-8 text-warning" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Analytics Dashboards */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Analytics Dashboards</CardTitle>
            <CardDescription>
              Pre-built and custom analytics dashboards
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-primary/20 cursor-pointer hover:border-primary/40 transition-colors">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                    Sales Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Premium trends, product mix, channel performance
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">12 widgets</Badge>
                    <span className="text-xs text-muted-foreground">Updated 5m ago</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-success/20 cursor-pointer hover:border-success/40 transition-colors">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-success" />
                    Claims Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Claims trends, settlement analysis, fraud patterns
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">8 widgets</Badge>
                    <span className="text-xs text-muted-foreground">Updated 10m ago</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-warning/20 cursor-pointer hover:border-warning/40 transition-colors">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <LineChart className="w-5 h-5 text-warning" />
                    Financial Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Revenue, profitability, reserve analysis
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">10 widgets</Badge>
                    <span className="text-xs text-muted-foreground">Updated 15m ago</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-secondary/20 cursor-pointer hover:border-secondary/40 transition-colors">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-secondary" />
                    Predictive Models
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Churn prediction, risk scoring, demand forecasting
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">5 models</Badge>
                    <span className="text-xs text-muted-foreground">Updated 1h ago</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Data Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Data Insights</CardTitle>
            <CardDescription>
              AI-generated insights and recommendations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-success/5 border border-success/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <TrendingUp className="w-5 h-5 text-success mt-0.5" />
                <div>
                  <h4 className="font-medium text-success">Growth Opportunity</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Term life products showing 23% growth in 25-35 age segment.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-warning/5 border border-warning/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <PieChart className="w-5 h-5 text-warning mt-0.5" />
                <div>
                  <h4 className="font-medium text-warning">Attention Needed</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Claims ratio increased 3.2% in auto segment. Review recommended.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Model Accuracy</h4>
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Churn Prediction</span>
                    <span className="font-medium">94%</span>
                  </div>
                  <Progress value={94} className="h-2" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Risk Scoring</span>
                    <span className="font-medium">89%</span>
                  </div>
                  <Progress value={89} className="h-2" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>Fraud Detection</span>
                    <span className="font-medium">92%</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Layers className="w-4 h-4 mr-2" />
                  Create Dashboard
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Filter className="w-4 h-4 mr-2" />
                  Build Report
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Export
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
