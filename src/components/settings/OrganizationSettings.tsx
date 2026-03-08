import React, { useState } from 'react';
import { Building, Upload, Users, Plus, Trash2, Mail, Shield, DollarSign, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useCurrency, currencies } from '@/contexts/CurrencyContext';
import { useUser } from '@/contexts/UserContext';

interface AppearanceSettingsProps {
  onClose: () => void;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'invited' | 'inactive';
}

const initialMembers: TeamMember[] = [
  { id: '1', name: 'John Doe', email: 'john.doe@insurevisor.com', role: 'Admin', status: 'active' },
  { id: '2', name: 'Jane Smith', email: 'jane.smith@insurevisor.com', role: 'Manager', status: 'active' },
  { id: '3', name: 'Mike Johnson', email: 'mike.j@insurevisor.com', role: 'Agent', status: 'active' },
  { id: '4', name: 'Sarah Wilson', email: 'sarah.w@insurevisor.com', role: 'Viewer', status: 'invited' },
];

export const OrganizationSettings: React.FC<AppearanceSettingsProps> = ({ onClose }) => {
  const { currency, setCurrency } = useCurrency();
  const { user } = useUser();
  const isAdmin = user.role === 'Administrator';
  const [companyName, setCompanyName] = useState('InsureVisor Inc.');
  const [companyEmail, setCompanyEmail] = useState('contact@insurevisor.com');
  const [companyPhone, setCompanyPhone] = useState('+1 (555) 123-4567');
  const [companyAddress, setCompanyAddress] = useState('123 Insurance Blvd, Suite 400\nNew York, NY 10001');
  const [companyWebsite, setCompanyWebsite] = useState('https://insurevisor.com');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [members, setMembers] = useState<TeamMember[]>(initialMembers);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Agent');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Logo must be under 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleInvite = () => {
    if (!inviteEmail.trim()) {
      toast.error('Please enter an email address');
      return;
    }
    if (members.some(m => m.email === inviteEmail)) {
      toast.error('This email is already on the team');
      return;
    }
    setMembers(prev => [...prev, {
      id: Date.now().toString(),
      name: inviteEmail.split('@')[0],
      email: inviteEmail,
      role: inviteRole,
      status: 'invited',
    }]);
    setInviteEmail('');
    toast.success(`Invitation sent to ${inviteEmail}`);
  };

  const handleRemoveMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
    toast.success('Team member removed');
  };

  const handleSaveBranding = () => {
    toast.success('Company branding saved successfully');
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-success/10 text-success border-success/20';
      case 'invited': return 'bg-warning/10 text-warning border-warning/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-foreground">Organization Settings</h2>
          <p className="text-sm text-muted-foreground">Manage company branding and team members</p>
        </div>
      </div>

      {/* Company Branding */}
      <Card>
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Building className="w-4 h-4 text-primary" />
            Company Branding
          </CardTitle>
          <CardDescription className="text-sm">Update your company identity and branding assets</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Logo Upload */}
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-20 h-20 rounded-lg border-2 border-dashed border-border bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
              {logoPreview ? (
                <img src={logoPreview} alt="Company logo" className="w-full h-full object-contain" />
              ) : (
                <Building className="w-8 h-8 text-muted-foreground" />
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Company Logo</Label>
              <p className="text-xs text-muted-foreground">PNG, JPG or SVG. Max 2MB. Recommended 256×256px.</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild>
                  <label className="cursor-pointer">
                    <Upload className="w-4 h-4 mr-1" />
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                  </label>
                </Button>
                {logoPreview && (
                  <Button variant="ghost" size="sm" onClick={() => setLogoPreview(null)}>Remove</Button>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Company Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="companyName" className="text-sm">Company Name</Label>
              <Input id="companyName" value={companyName} onChange={e => setCompanyName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="companyEmail" className="text-sm">Contact Email</Label>
              <Input id="companyEmail" type="email" value={companyEmail} onChange={e => setCompanyEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="companyPhone" className="text-sm">Phone Number</Label>
              <Input id="companyPhone" value={companyPhone} onChange={e => setCompanyPhone(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="companyWebsite" className="text-sm">Website</Label>
              <Input id="companyWebsite" value={companyWebsite} onChange={e => setCompanyWebsite(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="companyAddress" className="text-sm">Address</Label>
            <Textarea id="companyAddress" value={companyAddress} onChange={e => setCompanyAddress(e.target.value)} rows={2} />
          </div>

          <div className="flex justify-end">
            <Button size="sm" onClick={handleSaveBranding}>Save Branding</Button>
          </div>
        </CardContent>
      </Card>

      {/* Currency Settings - Admin Only */}
      {isAdmin && (
        <Card>
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-success" />
              Currency Settings
            </CardTitle>
            <CardDescription className="text-sm">
              Set the default currency for all financial displays across the system
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
              <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">
                <Shield className="w-3 h-3 mr-1" /> Super Admin
              </Badge>
              <span className="text-xs text-muted-foreground">Only administrators can change the system currency</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {currencies.map((c) => (
                <button
                  key={c.code}
                  onClick={() => {
                    setCurrency(c.code);
                    toast.success(`Currency changed to ${c.name} (${c.symbol})`);
                  }}
                  className={`relative flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all hover:scale-[1.02] ${
                    currency.code === c.code
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border hover:border-muted-foreground/30'
                  }`}
                >
                  {currency.code === c.code && (
                    <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-primary-foreground" />
                    </div>
                  )}
                  <span className="text-lg font-bold text-foreground">{c.symbol}</span>
                  <span className="text-xs font-medium text-foreground">{c.code}</span>
                  <span className="text-[10px] text-muted-foreground text-center leading-tight">{c.name}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
              <div>
                <p className="text-sm font-medium">Current Currency</p>
                <p className="text-xs text-muted-foreground">Applied system-wide to all financial data</p>
              </div>
              <Badge variant="outline" className="text-sm font-bold gap-1">
                {currency.symbol} {currency.code}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Team Management */}
      <Card>
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            Team Members
          </CardTitle>
          <CardDescription className="text-sm">
            Manage team access and roles ({members.length} members)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Invite */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1">
              <Input
                placeholder="Enter email address"
                value={inviteEmail}
                onChange={e => setInviteEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleInvite()}
              />
            </div>
            <Select value={inviteRole} onValueChange={setInviteRole}>
              <SelectTrigger className="w-full sm:w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Manager">Manager</SelectItem>
                <SelectItem value="Agent">Agent</SelectItem>
                <SelectItem value="Viewer">Viewer</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm" onClick={handleInvite} className="gap-1">
              <Plus className="w-4 h-4" /> Invite
            </Button>
          </div>

          <Separator />

          {/* Members List */}
          <div className="space-y-3">
            {members.map(member => (
              <div key={member.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border border-border bg-muted/30">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-semibold text-primary">
                      {member.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{member.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-12 sm:ml-0">
                  <Badge variant="outline" className={`text-xs ${statusColor(member.status)}`}>
                    {member.status}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    <Shield className="w-3 h-3 mr-1" />
                    {member.role}
                  </Badge>
                  {member.id !== '1' && (
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive" onClick={() => handleRemoveMember(member.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
