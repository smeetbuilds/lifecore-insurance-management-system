import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCurrency } from '@/contexts/CurrencyContext';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Trophy, TrendingUp, TrendingDown, Users, Target, Award, Star, BarChart3, Filter, RefreshCw, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, LineChart, Line, Legend } from 'recharts';

interface AgentKPI {
  id: string;
  name: string;
  code: string;
  branch: string;
  rank: number;
  tier: 'platinum' | 'gold' | 'silver' | 'bronze';
  // Production
  policiesSold: number;
  targetPolicies: number;
  premiumCollected: number;
  targetPremium: number;
  // Quality
  persistencyRate: number;
  claimRatio: number;
  customerSatisfaction: number;
  renewalRate: number;
  // Activity
  leadsGenerated: number;
  meetingsHeld: number;
  proposalsSubmitted: number;
  conversionRate: number;
  // Trend
  monthlyTrend: { month: string; premium: number; policies: number }[];
}

const agents: AgentKPI[] = [
  {
    id: '1', name: 'Sarah Johnson', code: 'AG-2024-001', branch: 'Mumbai HQ', rank: 1, tier: 'platinum',
    policiesSold: 48, targetPolicies: 40, premiumCollected: 2850000, targetPremium: 2500000,
    persistencyRate: 92, claimRatio: 4.2, customerSatisfaction: 4.7, renewalRate: 88,
    leadsGenerated: 120, meetingsHeld: 85, proposalsSubmitted: 62, conversionRate: 77,
    monthlyTrend: [
      { month: 'Jul', premium: 380000, policies: 5 }, { month: 'Aug', premium: 420000, policies: 6 },
      { month: 'Sep', premium: 350000, policies: 4 }, { month: 'Oct', premium: 510000, policies: 8 },
      { month: 'Nov', premium: 480000, policies: 12 }, { month: 'Dec', premium: 710000, policies: 13 },
    ],
  },
  {
    id: '2', name: 'Mike Chen', code: 'AG-2024-015', branch: 'Delhi NCR', rank: 2, tier: 'gold',
    policiesSold: 35, targetPolicies: 40, premiumCollected: 2100000, targetPremium: 2500000,
    persistencyRate: 85, claimRatio: 6.1, customerSatisfaction: 4.3, renewalRate: 82,
    leadsGenerated: 95, meetingsHeld: 70, proposalsSubmitted: 48, conversionRate: 73,
    monthlyTrend: [
      { month: 'Jul', premium: 300000, policies: 4 }, { month: 'Aug', premium: 280000, policies: 4 },
      { month: 'Sep', premium: 320000, policies: 5 }, { month: 'Oct', premium: 400000, policies: 7 },
      { month: 'Nov', premium: 350000, policies: 6 }, { month: 'Dec', premium: 450000, policies: 9 },
    ],
  },
  {
    id: '3', name: 'Lisa Rodriguez', code: 'AG-2024-022', branch: 'Ahmedabad', rank: 3, tier: 'gold',
    policiesSold: 32, targetPolicies: 35, premiumCollected: 1950000, targetPremium: 2000000,
    persistencyRate: 89, claimRatio: 3.8, customerSatisfaction: 4.5, renewalRate: 90,
    leadsGenerated: 80, meetingsHeld: 65, proposalsSubmitted: 42, conversionRate: 76,
    monthlyTrend: [
      { month: 'Jul', premium: 250000, policies: 4 }, { month: 'Aug', premium: 310000, policies: 5 },
      { month: 'Sep', premium: 280000, policies: 4 }, { month: 'Oct', premium: 350000, policies: 6 },
      { month: 'Nov', premium: 380000, policies: 6 }, { month: 'Dec', premium: 380000, policies: 7 },
    ],
  },
  {
    id: '4', name: 'Ravi Patel', code: 'AG-2024-031', branch: 'Bangalore', rank: 4, tier: 'silver',
    policiesSold: 22, targetPolicies: 30, premiumCollected: 1200000, targetPremium: 1800000,
    persistencyRate: 78, claimRatio: 7.5, customerSatisfaction: 4.0, renewalRate: 75,
    leadsGenerated: 60, meetingsHeld: 45, proposalsSubmitted: 30, conversionRate: 65,
    monthlyTrend: [
      { month: 'Jul', premium: 180000, policies: 3 }, { month: 'Aug', premium: 200000, policies: 3 },
      { month: 'Sep', premium: 150000, policies: 2 }, { month: 'Oct', premium: 220000, policies: 4 },
      { month: 'Nov', premium: 230000, policies: 5 }, { month: 'Dec', premium: 220000, policies: 5 },
    ],
  },
  {
    id: '5', name: 'Neha Kapoor', code: 'AG-2024-040', branch: 'Pune', rank: 5, tier: 'bronze',
    policiesSold: 15, targetPolicies: 25, premiumCollected: 750000, targetPremium: 1500000,
    persistencyRate: 72, claimRatio: 9.2, customerSatisfaction: 3.8, renewalRate: 68,
    leadsGenerated: 40, meetingsHeld: 30, proposalsSubmitted: 20, conversionRate: 55,
    monthlyTrend: [
      { month: 'Jul', premium: 100000, policies: 2 }, { month: 'Aug', premium: 120000, policies: 2 },
      { month: 'Sep', premium: 110000, policies: 2 }, { month: 'Oct', premium: 130000, policies: 3 },
      { month: 'Nov', premium: 140000, policies: 3 }, { month: 'Dec', premium: 150000, policies: 3 },
    ],
  },
];

// formatCurrency moved to component body via useCurrency hook
const tierColors: Record<string, string> = {
  platinum: 'bg-violet-100 text-violet-700 border-violet-200',
  gold: 'bg-amber-100 text-amber-700 border-amber-200',
  silver: 'bg-slate-100 text-slate-600 border-slate-200',
  bronze: 'bg-orange-100 text-orange-700 border-orange-200',
};

export const AgentPerformance: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState(agents[0]);
  const navigate = useNavigate();
  const [period, setPeriod] = useState('quarter');
  const { formatCurrency } = useCurrency();

  const radarData = [
    { metric: 'Production', value: Math.round((selectedAgent.policiesSold / selectedAgent.targetPolicies) * 100), fullMark: 120 },
    { metric: 'Persistency', value: selectedAgent.persistencyRate, fullMark: 100 },
    { metric: 'Satisfaction', value: selectedAgent.customerSatisfaction * 20, fullMark: 100 },
    { metric: 'Renewal', value: selectedAgent.renewalRate, fullMark: 100 },
    { metric: 'Conversion', value: selectedAgent.conversionRate, fullMark: 100 },
    { metric: 'Claims Quality', value: 100 - selectedAgent.claimRatio * 5, fullMark: 100 },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-h1 text-foreground">Agent Performance Scorecard</h1>
          <p className="page-header-description">Track agent KPIs, rankings, production metrics, and quality scores</p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="quarter">This Quarter</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="leaderboard" className="space-y-4">
        <TabsList>
          <TabsTrigger value="leaderboard"><Trophy className="w-4 h-4 mr-1.5" /> Leaderboard</TabsTrigger>
          <TabsTrigger value="scorecard"><BarChart3 className="w-4 h-4 mr-1.5" /> Scorecard</TabsTrigger>
        </TabsList>

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard" className="space-y-4">
          {/* Top 3 Podium */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {agents.slice(0, 3).map((agent, i) => (
              <Card key={agent.id} className={`card-enhanced hover-lift cursor-pointer ${selectedAgent.id === agent.id ? 'ring-2 ring-primary' : ''}`} onClick={() => setSelectedAgent(agent)}>
                <CardContent className="p-5 text-center space-y-3">
                  <div className="flex items-center justify-center gap-2">
                    {i === 0 && <Trophy className="w-5 h-5 text-amber-500" />}
                    <span className="text-2xl font-bold text-foreground">#{agent.rank}</span>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-xl font-bold text-primary">
                    {agent.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{agent.name}</p>
                    <p className="text-xs text-muted-foreground">{agent.branch} • {agent.code}</p>
                  </div>
                  <Badge className={tierColors[agent.tier]}>{agent.tier.toUpperCase()}</Badge>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-muted-foreground">Policies</span><p className="font-bold text-foreground">{agent.policiesSold}/{agent.targetPolicies}</p></div>
                    <div><span className="text-muted-foreground">Premium</span><p className="font-bold text-primary">{formatCurrency(agent.premiumCollected)}</p></div>
                    <div><span className="text-muted-foreground">Persistency</span><p className="font-bold">{agent.persistencyRate}%</p></div>
                    <div><span className="text-muted-foreground">CSAT</span><p className="font-bold">{agent.customerSatisfaction}/5</p></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Full Rankings Table */}
          <Card className="card-enhanced">
            <CardHeader><CardTitle className="text-sm">Full Rankings</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Agent</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Policies</TableHead>
                    <TableHead>Premium</TableHead>
                    <TableHead>Target %</TableHead>
                    <TableHead>Persistency</TableHead>
                    <TableHead>CSAT</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {agents.map(a => (
                    <TableRow key={a.id} className={`cursor-pointer ${selectedAgent.id === a.id ? 'bg-primary/5' : ''}`} onClick={() => setSelectedAgent(a)}>
                      <TableCell className="font-bold">#{a.rank}</TableCell>
                      <TableCell>
                        <p className="font-medium text-sm">{a.name}</p>
                        <p className="text-xs text-muted-foreground">{a.branch}</p>
                      </TableCell>
                      <TableCell><Badge className={tierColors[a.tier]} variant="outline">{a.tier}</Badge></TableCell>
                      <TableCell>{a.policiesSold}/{a.targetPolicies}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(a.premiumCollected)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={(a.premiumCollected / a.targetPremium) * 100} className="h-2 w-16" />
                          <span className="text-xs">{Math.round((a.premiumCollected / a.targetPremium) * 100)}%</span>
                        </div>
                      </TableCell>
                      <TableCell>{a.persistencyRate}%</TableCell>
                      <TableCell className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />{a.customerSatisfaction}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scorecard Tab */}
        <TabsContent value="scorecard" className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm text-muted-foreground">Viewing:</span>
            {agents.map(a => (
              <Button key={a.id} size="sm" variant={selectedAgent.id === a.id ? 'default' : 'outline'} className="text-xs" onClick={() => setSelectedAgent(a)}>
                {a.name}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Radar Chart */}
            <Card className="card-enhanced">
              <CardHeader><CardTitle className="text-sm">Performance Radar — {selectedAgent.name}</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <Radar dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Policies Sold', value: `${selectedAgent.policiesSold}/${selectedAgent.targetPolicies}`, pct: (selectedAgent.policiesSold / selectedAgent.targetPolicies) * 100, icon: Target },
                { label: 'Premium Collected', value: formatCurrency(selectedAgent.premiumCollected), pct: (selectedAgent.premiumCollected / selectedAgent.targetPremium) * 100, icon: TrendingUp },
                { label: 'Persistency Rate', value: `${selectedAgent.persistencyRate}%`, pct: selectedAgent.persistencyRate, icon: RefreshCw },
                { label: 'Claim Ratio', value: `${selectedAgent.claimRatio}%`, pct: 100 - selectedAgent.claimRatio * 5, icon: selectedAgent.claimRatio < 5 ? TrendingUp : TrendingDown },
                { label: 'Conversion Rate', value: `${selectedAgent.conversionRate}%`, pct: selectedAgent.conversionRate, icon: Users },
                { label: 'Renewal Rate', value: `${selectedAgent.renewalRate}%`, pct: selectedAgent.renewalRate, icon: RefreshCw },
              ].map(kpi => (
                <Card key={kpi.label} className="card-enhanced">
                  <CardContent className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <kpi.icon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{Math.round(kpi.pct)}%</span>
                    </div>
                    <p className="text-lg font-bold text-foreground">{kpi.value}</p>
                    <p className="text-[11px] text-muted-foreground">{kpi.label}</p>
                    <Progress value={Math.min(kpi.pct, 100)} className="h-1.5" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Trend Chart */}
          <Card className="card-enhanced">
            <CardHeader><CardTitle className="text-sm">Monthly Trend — {selectedAgent.name}</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={selectedAgent.monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                  <Legend />
                  <Bar dataKey="premium" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Premium" />
                  <Bar dataKey="policies" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} name="Policies" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Activity Metrics */}
          <Card className="card-enhanced">
            <CardHeader><CardTitle className="text-sm">Activity Metrics</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Leads Generated', value: selectedAgent.leadsGenerated },
                  { label: 'Meetings Held', value: selectedAgent.meetingsHeld },
                  { label: 'Proposals Submitted', value: selectedAgent.proposalsSubmitted },
                  { label: 'Conversion Rate', value: `${selectedAgent.conversionRate}%` },
                ].map(m => (
                  <div key={m.label} className="text-center p-3 rounded-lg bg-muted/50">
                    <p className="text-2xl font-bold text-foreground">{m.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{m.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Cross-module Navigation */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2"><ExternalLink className="w-4 h-4" />Quick Navigation</CardTitle>
          <CardDescription className="text-xs">Jump to related modules</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2 flex-wrap">
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/crm/agents')}><ExternalLink className="w-3 h-3 mr-1" />Agent Portal</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/crm/commissions')}><ExternalLink className="w-3 h-3 mr-1" />Commission Tracker</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/crm/customers')}><ExternalLink className="w-3 h-3 mr-1" />Customer Management</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/policy-admin/lifecycle')}><ExternalLink className="w-3 h-3 mr-1" />Policy Lifecycle</Button>
          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate('/analytics/executive')}><ExternalLink className="w-3 h-3 mr-1" />Executive Dashboard</Button>
        </CardContent>
      </Card>
    </div>
  );
};