import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  MoreHorizontal,
  Eye,
  Edit,
  Phone,
  Mail,
  TrendingUp,
  DollarSign,
  Award,
  Target,
  Plus,
  Trash2,
  Download
} from 'lucide-react';
import { exportToCSV, exportToPDF, agentColumns } from '@/lib/exportUtils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { 
  ViewModal, 
  FormModal, 
  DeleteModal,
  AgentDetailView,
  FormField 
} from '@/components/common/EntityModals';
import { useEntityModals } from '@/hooks/useEntityModals';
import { useFormValidation } from '@/hooks/useFormValidation';
import { agentSchema, type AgentFormData } from '@/lib/validationSchemas';
import { toast } from '@/hooks/use-toast';

interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  region: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalPolicies: number;
  totalPremium: number;
  commissionEarned: number;
  targetProgress: number;
  status: 'active' | 'inactive' | 'probation';
}

const initialAgents: Agent[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@agency.com',
    phone: '+1 (555) 123-4567',
    region: 'Northeast',
    tier: 'platinum',
    totalPolicies: 156,
    totalPremium: 2847500,
    commissionEarned: 284750,
    targetProgress: 125,
    status: 'active'
  },
  {
    id: '2',
    name: 'Mike Chen',
    email: 'mike.chen@agency.com',
    phone: '+1 (555) 987-6543',
    region: 'West',
    tier: 'gold',
    totalPolicies: 98,
    totalPremium: 1567800,
    commissionEarned: 156780,
    targetProgress: 92,
    status: 'active'
  },
  {
    id: '3',
    name: 'Lisa Rodriguez',
    email: 'lisa.rodriguez@agency.com',
    phone: '+1 (555) 456-7890',
    region: 'Southeast',
    tier: 'silver',
    totalPolicies: 67,
    totalPremium: 987600,
    commissionEarned: 98760,
    targetProgress: 78,
    status: 'active'
  }
];

const emptyAgent: Omit<Agent, 'id'> = {
  name: '',
  email: '',
  phone: '',
  region: '',
  tier: 'bronze',
  totalPolicies: 0,
  totalPremium: 0,
  commissionEarned: 0,
  targetProgress: 0,
  status: 'active'
};

export const AgentPortal: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [formData, setFormData] = useState<Omit<Agent, 'id'>>(emptyAgent);

  const {
    items: agents,
    modalType,
    selectedItem,
    openViewModal,
    openAddModal,
    openEditModal,
    openDeleteModal,
    closeModal,
    handleAdd,
    handleEdit,
    handleDelete
  } = useEntityModals<Agent>('Agent', initialAgents);

  const { errors, validateField, validateForm, clearErrors } = useFormValidation<AgentFormData>(agentSchema);

  // Clear errors when modal closes
  useEffect(() => {
    if (!modalType) {
      clearErrors();
    }
  }, [modalType, clearErrors]);

  const getTierBadge = (tier: string) => {
    const variants = {
      platinum: 'bg-primary/10 text-primary border-primary/20',
      gold: 'bg-warning/10 text-warning border-warning/20',
      silver: 'bg-muted text-muted-foreground border-border',
      bronze: 'bg-secondary/10 text-secondary border-secondary/20'
    };
    return variants[tier as keyof typeof variants] || variants.bronze;
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'bg-success/10 text-success border-success/20',
      inactive: 'bg-muted text-muted-foreground border-border',
      probation: 'bg-destructive/10 text-destructive border-destructive/20'
    };
    return variants[status as keyof typeof variants] || variants.active;
  };

  const filteredAgents = agents.filter(agent => {
    const matchesSearch = agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         agent.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTier = tierFilter === 'all' || agent.tier === tierFilter;
    return matchesSearch && matchesTier;
  });

  const handleOpenAdd = () => {
    setFormData(emptyAgent);
    clearErrors();
    openAddModal();
  };

  const handleOpenEdit = (agent: Agent) => {
    setFormData({
      name: agent.name,
      email: agent.email,
      phone: agent.phone,
      region: agent.region,
      tier: agent.tier,
      totalPolicies: agent.totalPolicies,
      totalPremium: agent.totalPremium,
      commissionEarned: agent.commissionEarned,
      targetProgress: agent.targetProgress,
      status: agent.status
    });
    clearErrors();
    openEditModal(agent);
  };

  const handleFieldChange = (field: keyof AgentFormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Real-time validation
    validateField(field, value);
  };

  const handleSubmit = () => {
    const validationData: AgentFormData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      region: formData.region,
      tier: formData.tier,
      status: formData.status,
      totalPolicies: formData.totalPolicies,
      totalPremium: formData.totalPremium,
      commissionEarned: formData.commissionEarned,
      targetProgress: formData.targetProgress,
    };

    if (!validateForm(validationData)) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form before submitting.",
        variant: "destructive",
      });
      return;
    }

    if (modalType === 'add') {
      handleAdd({ ...formData, id: '' } as Agent);
    } else if (modalType === 'edit' && selectedItem) {
      handleEdit({ ...selectedItem, ...formData });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">Agent Portal</h1>
          <p className="text-muted-foreground mt-1 text-xs sm:text-sm lg:text-base">
            Manage agent relationships, performance, and commissions
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Export Agents</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => exportToCSV(filteredAgents as unknown as Record<string, unknown>[], agentColumns, 'agents')}>
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPDF(filteredAgents as unknown as Record<string, unknown>[], agentColumns, 'Agent Report', 'agents')}>
                Export as PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button 
            onClick={handleOpenAdd}
            className="bg-primary hover:bg-primary-hover text-primary-foreground flex-1 sm:flex-none"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Agent
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Total Agents</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">{agents.length}</p>
              </div>
              <Users className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Top Performers</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-warning">
                  {agents.filter(a => a.targetProgress >= 100).length}
                </p>
              </div>
              <Award className="w-6 h-6 sm:w-8 sm:h-8 text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Total Commission</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-success">$1.2M</p>
              </div>
              <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Avg. Target</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold">89%</p>
              </div>
              <Target className="w-6 h-6 sm:w-8 sm:h-8 text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Agents Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Agent Directory</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              View and manage agent information and performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search agents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={tierFilter} onValueChange={setTierFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tiers</SelectItem>
                  <SelectItem value="platinum">Platinum</SelectItem>
                  <SelectItem value="gold">Gold</SelectItem>
                  <SelectItem value="silver">Silver</SelectItem>
                  <SelectItem value="bronze">Bronze</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {filteredAgents.map((agent) => (
                <Card key={agent.id} className="p-3 sm:p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2 sm:space-x-3">
                      <Avatar className="w-8 h-8 sm:w-10 sm:h-10">
                        <AvatarFallback className="bg-primary/10 text-primary text-xs sm:text-sm">
                          {agent.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{agent.name}</p>
                        <p className="text-xs text-muted-foreground">{agent.region}</p>
                      </div>
                    </div>
                    <Badge className={`${getTierBadge(agent.tier)} text-xs`}>
                      {agent.tier}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    <div>
                      <span className="text-muted-foreground">Policies:</span>
                      <p className="font-medium">{agent.totalPolicies}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Premium:</span>
                      <p className="font-medium">${(agent.totalPremium / 1000000).toFixed(2)}M</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Commission:</span>
                      <p className="font-medium">${(agent.commissionEarned / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Target:</span>
                      <div className="flex items-center gap-1">
                        <Progress value={Math.min(agent.targetProgress, 100)} className="h-2 flex-1" />
                        <span className={`font-medium ${agent.targetProgress >= 100 ? 'text-success' : ''}`}>
                          {agent.targetProgress}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <MoreHorizontal className="w-4 h-4 mr-1" />
                          Actions
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openViewModal(agent)}>
                          <Eye className="mr-2 h-4 w-4" />View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenEdit(agent)}>
                          <Edit className="mr-2 h-4 w-4" />Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => openDeleteModal(agent)}
                          className="text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </Card>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Agent</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Policies</TableHead>
                    <TableHead>Premium</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAgents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {agent.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{agent.name}</p>
                            <p className="text-xs text-muted-foreground">{agent.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{agent.region}</TableCell>
                      <TableCell>
                        <Badge className={getTierBadge(agent.tier)}>
                          {agent.tier.charAt(0).toUpperCase() + agent.tier.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>{agent.totalPolicies}</TableCell>
                      <TableCell>${(agent.totalPremium / 1000000).toFixed(2)}M</TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Progress value={Math.min(agent.targetProgress, 100)} className="h-2 w-16" />
                          <span className={`text-sm font-medium ${agent.targetProgress >= 100 ? 'text-success' : 'text-muted-foreground'}`}>
                            {agent.targetProgress}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => openViewModal(agent)}>
                              <Eye className="mr-2 h-4 w-4" />View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEdit(agent)}>
                              <Edit className="mr-2 h-4 w-4" />Edit Agent
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem><Phone className="mr-2 h-4 w-4" />Call Agent</DropdownMenuItem>
                            <DropdownMenuItem><Mail className="mr-2 h-4 w-4" />Send Email</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => openDeleteModal(agent)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />Delete Agent
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Agent Metrics */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Performance Metrics</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Agent network performance overview
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Target Achievement</span>
                <span className="text-muted-foreground">89%</span>
              </div>
              <Progress value={89} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Retention Rate</span>
                <span className="text-muted-foreground">94%</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>
            
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="font-medium">Training Completion</span>
                <span className="text-muted-foreground">78%</span>
              </div>
              <Progress value={78} className="h-2" />
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Top Performers</h4>
              <div className="space-y-2 sm:space-y-3">
                {agents
                  .sort((a, b) => b.targetProgress - a.targetProgress)
                  .slice(0, 3)
                  .map((agent, index) => (
                    <div key={agent.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Award className={`w-4 h-4 ${index === 0 ? 'text-warning' : 'text-muted-foreground'}`} />
                        <span className="text-xs sm:text-sm">{agent.name}</span>
                      </div>
                      <span className={`text-xs sm:text-sm font-medium ${agent.targetProgress >= 100 ? 'text-success' : ''}`}>
                        {agent.targetProgress}%
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Quick Actions</h4>
              <div className="grid grid-cols-1 gap-2">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Performance Report
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Commission Summary
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Award className="w-4 h-4 mr-2" />
                  Leaderboard
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Modal */}
      <ViewModal
        open={modalType === 'view'}
        onOpenChange={closeModal}
        title="Agent Details"
        description="Complete agent profile and performance information"
      >
        <AgentDetailView agent={selectedItem} />
      </ViewModal>

      {/* Add/Edit Modal */}
      <FormModal
        open={modalType === 'add' || modalType === 'edit'}
        onOpenChange={closeModal}
        title={modalType === 'add' ? 'Add New Agent' : 'Edit Agent'}
        description={modalType === 'add' ? 'Enter agent information to create a new record' : 'Update agent information'}
        onSubmit={handleSubmit}
        isEditing={modalType === 'edit'}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <FormField
            label="Full Name"
            id="name"
            value={formData.name}
            onChange={(value) => handleFieldChange('name', value)}
            placeholder="Enter full name"
            required
            error={errors.name}
          />
          <FormField
            label="Email"
            id="email"
            type="email"
            value={formData.email}
            onChange={(value) => handleFieldChange('email', value)}
            placeholder="Enter email address"
            required
            error={errors.email}
          />
          <FormField
            label="Phone"
            id="phone"
            value={formData.phone}
            onChange={(value) => handleFieldChange('phone', value)}
            placeholder="+1 (555) 000-0000"
            required
            error={errors.phone}
          />
          <FormField
            label="Region"
            id="region"
            value={formData.region}
            onChange={(value) => handleFieldChange('region', value)}
            placeholder="e.g., Northeast"
            required
            error={errors.region}
          />
          <div className="space-y-2">
            <Label htmlFor="tier" className={errors.tier ? 'text-destructive' : ''}>
              Tier <span className="text-destructive">*</span>
            </Label>
            <Select 
              value={formData.tier} 
              onValueChange={(value: 'bronze' | 'silver' | 'gold' | 'platinum') => {
                setFormData(prev => ({ ...prev, tier: value }));
                validateField('tier', value);
              }}
            >
              <SelectTrigger className={errors.tier ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bronze">Bronze</SelectItem>
                <SelectItem value="silver">Silver</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
                <SelectItem value="platinum">Platinum</SelectItem>
              </SelectContent>
            </Select>
            {errors.tier && <p className="text-sm font-medium text-destructive">{errors.tier}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="status" className={errors.status ? 'text-destructive' : ''}>
              Status <span className="text-destructive">*</span>
            </Label>
            <Select 
              value={formData.status} 
              onValueChange={(value: 'active' | 'inactive' | 'probation') => {
                setFormData(prev => ({ ...prev, status: value }));
                validateField('status', value);
              }}
            >
              <SelectTrigger className={errors.status ? 'border-destructive' : ''}>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="probation">Probation</SelectItem>
              </SelectContent>
            </Select>
            {errors.status && <p className="text-sm font-medium text-destructive">{errors.status}</p>}
          </div>
        </div>
      </FormModal>

      {/* Delete Modal */}
      <DeleteModal
        open={modalType === 'delete'}
        onOpenChange={closeModal}
        title="Delete Agent"
        description="Are you sure you want to delete this agent? This action cannot be undone."
        onConfirm={handleDelete}
        itemName={selectedItem?.name}
      />
    </div>
  );
};
