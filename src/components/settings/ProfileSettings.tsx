import React, { useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, Save, X, User, Mail, Phone, Globe, Clock, MapPin, Calendar, Shield, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ProfileSettingsProps {
  onClose?: () => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({ onClose }) => {
  const { user, updateUser } = useUser();
  
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar || '',
    phone: '+1 (555) 234-5678',
    timezone: 'America/New_York',
    language: 'en',
    bio: 'Insurance professional with 10+ years of experience in policy administration and claims management.',
    department: 'Operations',
    location: 'New York, NY',
    dateJoined: 'January 15, 2023',
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(user.avatar || '');

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarPreview(result);
        setFormData(prev => ({ ...prev, avatar: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!formData.name.trim()) { toast.error('Name is required'); return; }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('Please enter a valid email address'); return;
    }
    updateUser({ name: formData.name.trim(), email: formData.email.trim(), avatar: formData.avatar || undefined });
    setIsEditing(false);
    toast.success('Profile updated successfully');
  };

  const handleCancel = () => {
    setFormData(prev => ({ ...prev, name: user.name, email: user.email, avatar: user.avatar || '' }));
    setAvatarPreview(user.avatar || '');
    setIsEditing(false);
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2"><User className="w-5 h-5" />Profile Settings</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage your personal information and preferences</p>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Profile Card */}
        <Card className="card-enhanced">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative group mb-3">
                <Avatar className="w-24 h-24 border-4 border-primary/20">
                  <AvatarImage src={avatarPreview} alt={user.name} />
                  <AvatarFallback className="text-2xl bg-primary/10 text-primary">{user.initials}</AvatarFallback>
                </Avatar>
                {isEditing && (
                  <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-6 h-6 text-white" />
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  </label>
                )}
              </div>
              <h3 className="font-bold text-lg">{user.name}</h3>
              <Badge className="bg-primary/10 text-primary border-primary/20 text-xs mt-1">{user.role}</Badge>
              <p className="text-xs text-muted-foreground mt-2">{formData.department}</p>

              <Separator className="my-4" />

              <div className="w-full space-y-2.5 text-left">
                {[
                  { icon: Mail, label: user.email },
                  { icon: Phone, label: formData.phone },
                  { icon: MapPin, label: formData.location },
                  { icon: Clock, label: formData.timezone.replace('_', ' ') },
                  { icon: Calendar, label: `Joined ${formData.dateJoined}` },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs">
                    <item.icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="text-muted-foreground truncate">{item.label}</span>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              {!isEditing ? (
                <Button onClick={() => setIsEditing(true)} className="w-full">Edit Profile</Button>
              ) : (
                <div className="flex gap-2 w-full">
                  <Button onClick={handleSave} className="flex-1"><Save className="w-4 h-4 mr-1" />Save</Button>
                  <Button variant="outline" onClick={handleCancel} className="flex-1">Cancel</Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Details Form */}
        <Card className="lg:col-span-2 card-enhanced">
          <CardHeader className="pb-3">
            <CardTitle className="text-base sm:text-lg">Personal Information</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              {isEditing ? 'Edit your personal details below' : 'Your account information'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm">Full Name</Label>
                <Input id="name" value={formData.name} onChange={e => handleInputChange('name', e.target.value)} disabled={!isEditing} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm">Email Address</Label>
                <Input id="email" type="email" value={formData.email} onChange={e => handleInputChange('email', e.target.value)} disabled={!isEditing} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm">Phone Number</Label>
                <Input id="phone" value={formData.phone} onChange={e => handleInputChange('phone', e.target.value)} disabled={!isEditing} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location" className="text-sm">Location</Label>
                <Input id="location" value={formData.location} onChange={e => handleInputChange('location', e.target.value)} disabled={!isEditing} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department" className="text-sm">Department</Label>
                <Input id="department" value={formData.department} onChange={e => handleInputChange('department', e.target.value)} disabled={!isEditing} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role" className="text-sm">Role</Label>
                <Input id="role" value={formData.role} disabled className="bg-muted" />
                <p className="text-[10px] text-muted-foreground">Contact admin to change</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio" className="text-sm">Bio</Label>
              <Textarea id="bio" value={formData.bio} onChange={e => handleInputChange('bio', e.target.value)} disabled={!isEditing} rows={3} />
            </div>

            <Separator />

            <h4 className="text-sm font-semibold">Regional Preferences</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm">Timezone</Label>
                <Select value={formData.timezone} onValueChange={v => handleInputChange('timezone', v)} disabled={!isEditing}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/New_York">Eastern (ET)</SelectItem>
                    <SelectItem value="America/Chicago">Central (CT)</SelectItem>
                    <SelectItem value="America/Denver">Mountain (MT)</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific (PT)</SelectItem>
                    <SelectItem value="Europe/London">London (GMT)</SelectItem>
                    <SelectItem value="Asia/Kolkata">India (IST)</SelectItem>
                    <SelectItem value="Asia/Tokyo">Tokyo (JST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Language</Label>
                <Select value={formData.language} onValueChange={v => handleInputChange('language', v)} disabled={!isEditing}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                    <SelectItem value="ja">Japanese</SelectItem>
                    <SelectItem value="hi">Hindi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Account Stats */}
            <h4 className="text-sm font-semibold flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />Account Activity</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Policies Managed', value: '1,247', color: 'text-primary' },
                { label: 'Claims Processed', value: '342', color: 'text-success' },
                { label: 'Tasks Completed', value: '856', color: 'text-warning' },
                { label: 'Reports Generated', value: '124', color: 'text-secondary' },
              ].map(stat => (
                <div key={stat.label} className="p-3 rounded-lg bg-muted/30 text-center">
                  <p className={cn('text-lg font-bold', stat.color)}>{stat.value}</p>
                  <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
