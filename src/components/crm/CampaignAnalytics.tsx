import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, TrendingDown, Send, Mail, MessageSquare, Users, Target, Eye, MousePointer, ArrowUpRight, Download, RefreshCw, Calendar } from 'lucide-react';
import { exportToCSV, exportToPDF } from '@/lib/exportUtils';
import { useCurrency } from '@/contexts/CurrencyContext';

// --- Mock Data ---
const deliveryTrendData = [
  { month: 'Oct', sent: 890, delivered: 865, opened: 412, clicked: 187 },
  { month: 'Nov', sent: 1120, delivered: 1085, opened: 534, clicked: 245 },
  { month: 'Dec', sent: 1450, delivered: 1398, opened: 702, clicked: 321 },
  { month: 'Jan', sent: 980, delivered: 952, opened: 489, clicked: 198 },
  { month: 'Feb', sent: 1340, delivered: 1301, opened: 658, clicked: 312 },
  { month: 'Mar', sent: 1580, delivered: 1535, opened: 798, clicked: 389 },
];

const channelBreakdown = [
  { name: 'Email', value: 62, color: 'hsl(var(--primary))' },
  { name: 'SMS', value: 28, color: 'hsl(var(--accent))' },
  { name: 'Both', value: 10, color: 'hsl(var(--muted-foreground))' },
];

const campaignTypeData = [
  { type: 'Renewal', campaigns: 24, sent: 3420, deliveryRate: 97.2, openRate: 52.1, clickRate: 18.4 },
  { type: 'Birthday', campaigns: 12, sent: 1890, deliveryRate: 98.5, openRate: 68.3, clickRate: 8.2 },
  { type: 'Lapse', campaigns: 8, sent: 670, deliveryRate: 94.1, openRate: 61.2, clickRate: 34.7 },
  { type: 'Festive', campaigns: 6, sent: 4250, deliveryRate: 96.8, openRate: 45.6, clickRate: 12.1 },
  { type: 'Custom', campaigns: 5, sent: 890, deliveryRate: 95.3, openRate: 38.9, clickRate: 15.3 },
];

const agentPerformanceData = [
  { agent: 'Amit Sharma', campaignsSent: 18, totalRecipients: 2450, deliveryRate: 97.8, openRate: 54.2, clickRate: 22.1, conversions: 34, revenue: 485000 },
  { agent: 'Sneha Patel', campaignsSent: 14, totalRecipients: 1890, deliveryRate: 96.5, openRate: 48.7, clickRate: 19.5, conversions: 28, revenue: 392000 },
  { agent: 'Kavita Iyer', campaignsSent: 12, totalRecipients: 1620, deliveryRate: 98.1, openRate: 56.3, clickRate: 24.8, conversions: 31, revenue: 418000 },
  { agent: 'Deepak Verma', campaignsSent: 11, totalRecipients: 1340, deliveryRate: 95.2, openRate: 42.1, clickRate: 16.3, conversions: 19, revenue: 267000 },
  { agent: 'Ravi Menon', campaignsSent: 8, totalRecipients: 980, deliveryRate: 97.4, openRate: 51.8, clickRate: 21.4, conversions: 22, revenue: 312000 },
];

const agentRadarData = [
  { metric: 'Delivery', 'Amit Sharma': 97.8, 'Sneha Patel': 96.5, 'Kavita Iyer': 98.1 },
  { metric: 'Open Rate', 'Amit Sharma': 54.2, 'Sneha Patel': 48.7, 'Kavita Iyer': 56.3 },
  { metric: 'Click Rate', 'Amit Sharma': 22.1, 'Sneha Patel': 19.5, 'Kavita Iyer': 24.8 },
  { metric: 'Conversions', 'Amit Sharma': 68, 'Sneha Patel': 56, 'Kavita Iyer': 62 },
  { metric: 'Revenue', 'Amit Sharma': 80, 'Sneha Patel': 65, 'Kavita Iyer': 70 },
];

const weeklyEngagement = [
  { day: 'Mon', email: 342, sms: 128 },
  { day: 'Tue', email: 456, sms: 167 },
  { day: 'Wed', email: 389, sms: 145 },
  { day: 'Thu', email: 512, sms: 198 },
  { day: 'Fri', email: 298, sms: 112 },
  { day: 'Sat', email: 178, sms: 89 },
  { day: 'Sun', email: 124, sms: 67 },
];

// formatCurrency moved to component body via useCurrency hook

const kpis = [
  { title: 'Total Campaigns', value: '55', change: 12.4, icon: Send, positive: true },
  { title: 'Messages Sent', value: '11,120', change: 8.7, icon: Mail, positive: true },
  { title: 'Avg Delivery Rate', value: '96.8%', change: 1.2, icon: Target, positive: true },
  { title: 'Avg Open Rate', value: '52.1%', change: -2.3, icon: Eye, positive: false },
  { title: 'Avg Click Rate', value: '19.7%', change: 3.1, icon: MousePointer, positive: true },
  { title: 'Conversions', value: '134', change: 15.6, icon: ArrowUpRight, positive: true },
];

const exportColumns = [
  { key: 'agent', label: 'Agent' },
  { key: 'campaignsSent', label: 'Campaigns Sent' },
  { key: 'totalRecipients', label: 'Recipients' },
  { key: 'deliveryRate', label: 'Delivery Rate %' },
  { key: 'openRate', label: 'Open Rate %' },
  { key: 'clickRate', label: 'Click Rate %' },
  { key: 'conversions', label: 'Conversions' },
  { key: 'revenue', label: 'Revenue' },
];

export const CampaignAnalytics: React.FC = () => {
  const [period, setPeriod] = useState('6m');
  const { formatCurrency } = useCurrency();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Campaign Analytics</h1>
          <p className="text-muted-foreground">Delivery trends, engagement rates & agent performance</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[140px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1m">Last Month</SelectItem>
              <SelectItem value="3m">Last 3 Months</SelectItem>
              <SelectItem value="6m">Last 6 Months</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => exportToCSV(agentPerformanceData, exportColumns, 'campaign-analytics')}>
            <Download className="w-4 h-4 mr-1" /> Export
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.title} className="card-enhanced">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <kpi.icon className="w-4 h-4 text-muted-foreground" />
                <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0', kpi.positive ? 'text-success border-success/30' : 'text-destructive border-destructive/30')}>
                  {kpi.positive ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                  {kpi.positive ? '+' : ''}{kpi.change}%
                </Badge>
              </div>
              <p className="text-xl font-bold text-foreground">{kpi.value}</p>
              <p className="text-xs text-muted-foreground truncate">{kpi.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="delivery" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="delivery">Delivery Trends</TabsTrigger>
          <TabsTrigger value="engagement">Open & Click Rates</TabsTrigger>
          <TabsTrigger value="agents">Agent Performance</TabsTrigger>
        </TabsList>

        {/* Delivery Trends */}
        <TabsContent value="delivery" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Monthly Delivery Trend</CardTitle>
                <CardDescription>Messages sent vs delivered over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={deliveryTrendData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Legend />
                      <Area type="monotone" dataKey="sent" name="Sent" fill="hsl(var(--primary) / 0.15)" stroke="hsl(var(--primary))" strokeWidth={2} />
                      <Area type="monotone" dataKey="delivered" name="Delivered" fill="hsl(var(--accent) / 0.15)" stroke="hsl(var(--accent-foreground))" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Channel Split</CardTitle>
                <CardDescription>Distribution by channel</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={channelBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                        {channelBreakdown.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-2">
                  {channelBreakdown.map((item) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: item.color }} />
                        <span className="text-muted-foreground">{item.name}</span>
                      </div>
                      <span className="font-medium text-foreground">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Campaign Type Breakdown */}
          <Card className="card-enhanced">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Performance by Campaign Type</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-3 text-muted-foreground font-medium">Type</th>
                      <th className="text-right py-2 px-3 text-muted-foreground font-medium">Campaigns</th>
                      <th className="text-right py-2 px-3 text-muted-foreground font-medium">Sent</th>
                      <th className="text-right py-2 px-3 text-muted-foreground font-medium">Delivery %</th>
                      <th className="text-right py-2 px-3 text-muted-foreground font-medium">Open %</th>
                      <th className="text-right py-2 px-3 text-muted-foreground font-medium">Click %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaignTypeData.map((row) => (
                      <tr key={row.type} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="py-2.5 px-3 font-medium text-foreground">{row.type}</td>
                        <td className="py-2.5 px-3 text-right text-muted-foreground">{row.campaigns}</td>
                        <td className="py-2.5 px-3 text-right text-muted-foreground">{row.sent.toLocaleString()}</td>
                        <td className="py-2.5 px-3 text-right">
                          <Badge variant="outline" className="text-success border-success/30">{row.deliveryRate}%</Badge>
                        </td>
                        <td className="py-2.5 px-3 text-right text-foreground">{row.openRate}%</td>
                        <td className="py-2.5 px-3 text-right text-foreground">{row.clickRate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Engagement / Open & Click Rates */}
        <TabsContent value="engagement" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Open & Click Rate Trend</CardTitle>
                <CardDescription>Monthly engagement rates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={deliveryTrendData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Legend />
                      <Line type="monotone" dataKey="opened" name="Opened" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} />
                      <Line type="monotone" dataKey="clicked" name="Clicked" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Best Day to Send</CardTitle>
                <CardDescription>Engagement by day of week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyEngagement}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                      <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                      <Legend />
                      <Bar dataKey="email" name="Email Opens" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="sms" name="SMS Reads" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Funnel */}
          <Card className="card-enhanced">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Campaign Funnel (Last 6 Months)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { label: 'Sent', value: 7360, pct: 100 },
                  { label: 'Delivered', value: 7136, pct: 97 },
                  { label: 'Opened', value: 3593, pct: 48.8 },
                  { label: 'Clicked', value: 1652, pct: 22.4 },
                  { label: 'Converted', value: 134, pct: 1.8 },
                ].map((step) => (
                  <div key={step.label} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-foreground font-medium">{step.label}</span>
                      <span className="text-muted-foreground">{step.value.toLocaleString()} ({step.pct}%)</span>
                    </div>
                    <Progress value={step.pct} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Agent Performance */}
        <TabsContent value="agents" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2 card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Agent Campaign Scorecard</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 px-3 text-muted-foreground font-medium">Agent</th>
                        <th className="text-right py-2 px-3 text-muted-foreground font-medium">Campaigns</th>
                        <th className="text-right py-2 px-3 text-muted-foreground font-medium">Recipients</th>
                        <th className="text-right py-2 px-3 text-muted-foreground font-medium">Delivery</th>
                        <th className="text-right py-2 px-3 text-muted-foreground font-medium">Open</th>
                        <th className="text-right py-2 px-3 text-muted-foreground font-medium">Click</th>
                        <th className="text-right py-2 px-3 text-muted-foreground font-medium">Conv.</th>
                        <th className="text-right py-2 px-3 text-muted-foreground font-medium">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agentPerformanceData.map((agent, i) => (
                        <tr key={agent.agent} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <div className={cn('w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-primary-foreground', i === 0 ? 'bg-primary' : 'bg-muted-foreground/50')}>
                                {i + 1}
                              </div>
                              <span className="font-medium text-foreground">{agent.agent}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right text-muted-foreground">{agent.campaignsSent}</td>
                          <td className="py-2.5 px-3 text-right text-muted-foreground">{agent.totalRecipients.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right text-success">{agent.deliveryRate}%</td>
                          <td className="py-2.5 px-3 text-right text-foreground">{agent.openRate}%</td>
                          <td className="py-2.5 px-3 text-right text-foreground">{agent.clickRate}%</td>
                          <td className="py-2.5 px-3 text-right font-medium text-foreground">{agent.conversions}</td>
                          <td className="py-2.5 px-3 text-right font-medium text-foreground">{formatCurrency(agent.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card className="card-enhanced">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Top 3 Comparison</CardTitle>
                <CardDescription>Radar view of top agents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={agentRadarData}>
                      <PolarGrid className="stroke-border/30" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                      <PolarRadiusAxis tick={false} axisLine={false} />
                      <Radar name="Amit Sharma" dataKey="Amit Sharma" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} />
                      <Radar name="Sneha Patel" dataKey="Sneha Patel" stroke="hsl(var(--destructive))" fill="hsl(var(--destructive))" fillOpacity={0.1} strokeWidth={2} />
                      <Radar name="Kavita Iyer" dataKey="Kavita Iyer" stroke="hsl(var(--muted-foreground))" fill="hsl(var(--muted-foreground))" fillOpacity={0.1} strokeWidth={2} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Per-agent bar chart */}
          <Card className="card-enhanced">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Conversions & Revenue by Agent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agentPerformanceData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" />
                    <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <YAxis dataKey="agent" type="category" width={110} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--background))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                    <Legend />
                    <Bar dataKey="conversions" name="Conversions" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
