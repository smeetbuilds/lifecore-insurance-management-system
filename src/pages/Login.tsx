import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Shield, Lock, Mail, User, ArrowRight, Building2, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useUser } from '@/contexts/UserContext';
import { toast } from 'sonner';

const demoAccounts = [
  { email: 'admin@insurevisor.com', password: 'admin123', role: 'Administrator', name: 'Rajesh Kumar' },
  { email: 'underwriter@insurevisor.com', password: 'uw123', role: 'Senior Underwriter', name: 'Priya Sharma' },
  { email: 'agent@insurevisor.com', password: 'agent123', role: 'Insurance Agent', name: 'Amit Patel' },
  { email: 'claims@insurevisor.com', password: 'claims123', role: 'Claims Manager', name: 'Sneha Reddy' },
];

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useUser();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [tab, setTab] = useState('login');

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Signup form
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupRole, setSignupRole] = useState('');
  const [signupBranch, setSignupBranch] = useState('');

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState('');
  const [showForgot, setShowForgot] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    setIsLoading(true);

    // Simulate API call
    await new Promise(r => setTimeout(r, 1200));

    const demo = demoAccounts.find(a => a.email === email && a.password === password);
    if (demo) {
      login({ name: demo.name, email: demo.email, role: demo.role });
      toast.success(`Welcome back, ${demo.name}!`, { description: `Logged in as ${demo.role}` });
      navigate('/');
    } else if (email.includes('@') && password.length >= 4) {
      // Accept any valid-looking credentials for demo
      const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      login({ name, email, role: 'Insurance Agent' });
      toast.success(`Welcome, ${name}!`);
      navigate('/');
    } else {
      toast.error('Invalid credentials', { description: 'Check your email and password' });
    }
    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName || !signupEmail || !signupPassword || !signupRole) {
      toast.error('Please fill in all required fields');
      return;
    }
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1500));

    login({ name: signupName, email: signupEmail, role: signupRole });
    toast.success('Account created successfully!', { description: 'Welcome to InsureVisor CRM' });
    navigate('/');
    setIsLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error('Please enter your email address');
      return;
    }
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    toast.success('Reset link sent!', { description: `Password reset instructions sent to ${forgotEmail}` });
    setShowForgot(false);
    setIsLoading(false);
  };

  const handleDemoLogin = async (account: typeof demoAccounts[0]) => {
    setIsLoading(true);
    setEmail(account.email);
    setPassword(account.password);
    await new Promise(r => setTimeout(r, 800));
    login({ name: account.name, email: account.email, role: account.role });
    toast.success(`Welcome, ${account.name}!`, { description: `Demo: ${account.role}` });
    navigate('/');
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[40%] relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-primary-foreground">
        <div className="absolute inset-0">
          <div className="absolute top-20 -left-20 w-80 h-80 bg-primary-foreground/5 rounded-full" />
          <div className="absolute bottom-10 right-10 w-60 h-60 bg-primary-foreground/5 rounded-full" />
          <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-secondary/10 rounded-full" />
        </div>
        <div className="relative z-10 flex flex-col justify-between p-8 xl:p-12 w-full">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-primary-foreground/15 flex items-center justify-center backdrop-blur-sm">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">InsureVisor</h1>
                <p className="text-xs text-primary-foreground/60">CRM Platform</p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-3xl xl:text-4xl font-bold leading-tight">
                Life Insurance<br />Management,<br />
                <span className="text-secondary">Simplified.</span>
              </h2>
              <p className="text-primary-foreground/70 mt-4 text-sm xl:text-base max-w-md leading-relaxed">
                End-to-end policy lifecycle management, claims processing, underwriting, and CRM — all in one powerful platform.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { value: '12,847', label: 'Active Policies' },
                { value: '$2.3M', label: 'Monthly Premium' },
                { value: '8,924', label: 'Customers' },
                { value: '99.9%', label: 'Uptime' },
              ].map((stat) => (
                <div key={stat.label} className="p-3 rounded-xl bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/10">
                  <div className="text-lg xl:text-xl font-bold">{stat.value}</div>
                  <div className="text-xs text-primary-foreground/60">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs text-primary-foreground/40 space-y-1">
            <p>Created and Designed by <a href="https://aahavlabs.in" target="_blank" rel="noopener noreferrer" className="text-primary-foreground/60 hover:text-primary-foreground underline">Aahav Labs</a></p>
            <p>© {new Date().getFullYear()} All rights reserved.</p>
          </div>
        </div>
      </div>

      {/* Right Panel - Auth Forms */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-background">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-6">
            <div className="inline-flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="text-left">
                <h1 className="text-lg font-bold text-foreground">InsureVisor</h1>
                <p className="text-[10px] text-muted-foreground -mt-0.5">CRM Platform</p>
              </div>
            </div>
          </div>

          {showForgot ? (
            /* Forgot Password Form */
            <Card className="border shadow-lg">
              <CardContent className="p-6 space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-foreground">Reset Password</h2>
                  <p className="text-sm text-muted-foreground mt-1">Enter your email to receive a password reset link</p>
                </div>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="forgot-email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="forgot-email" type="email" placeholder="you@company.com" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Sending...' : 'Send Reset Link'}
                  </Button>
                  <Button type="button" variant="ghost" className="w-full text-sm" onClick={() => setShowForgot(false)}>
                    Back to Login
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            /* Login / Signup Tabs */
            <Tabs value={tab} onValueChange={setTab}>
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="login">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Create Account</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-4">
                <Card className="border shadow-lg">
                  <CardContent className="p-6 space-y-5">
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Welcome back</h2>
                      <p className="text-sm text-muted-foreground mt-1">Sign in to your InsureVisor account</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input id="email" type="email" placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} className="pl-10" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="password">Password</Label>
                          <button type="button" className="text-xs text-primary hover:underline" onClick={() => setShowForgot(true)}>
                            Forgot password?
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="pl-10 pr-10" />
                          <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Checkbox id="remember" checked={rememberMe} onCheckedChange={(v) => setRememberMe(!!v)} />
                        <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">Remember me for 30 days</Label>
                      </div>

                      <Button type="submit" className="w-full h-11" disabled={isLoading}>
                        {isLoading ? (
                          <div className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Signing in...</div>
                        ) : (
                          <div className="flex items-center gap-2">Sign In <ArrowRight className="w-4 h-4" /></div>
                        )}
                      </Button>
                    </form>

                    {/* Demo Accounts */}
                    <div className="pt-3 border-t">
                      <p className="text-xs text-muted-foreground text-center mb-3">Quick Demo Access</p>
                      <div className="grid grid-cols-2 gap-2">
                        {demoAccounts.map((account) => (
                          <button
                            key={account.email}
                            onClick={() => handleDemoLogin(account)}
                            disabled={isLoading}
                            className="flex items-center gap-2 p-2.5 rounded-lg border bg-muted/30 hover:bg-muted/60 transition-all text-left group disabled:opacity-50"
                          >
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0 group-hover:scale-110 transition-transform">
                              {account.name.split(' ').map(n => n[0]).join('')}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-medium truncate">{account.name}</p>
                              <p className="text-[10px] text-muted-foreground truncate">{account.role}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="signup" className="mt-4">
                <Card className="border shadow-lg">
                  <CardContent className="p-6 space-y-5">
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Create Account</h2>
                      <p className="text-sm text-muted-foreground mt-1">Set up your InsureVisor CRM profile</p>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="signup-name">Full Name *</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input id="signup-name" placeholder="John Doe" value={signupName} onChange={e => setSignupName(e.target.value)} className="pl-10" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="signup-email">Work Email *</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input id="signup-email" type="email" placeholder="you@company.com" value={signupEmail} onChange={e => setSignupEmail(e.target.value)} className="pl-10" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="signup-password">Password *</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input id="signup-password" type={showPassword ? 'text' : 'password'} placeholder="Min 8 characters" value={signupPassword} onChange={e => setSignupPassword(e.target.value)} className="pl-10 pr-10" />
                          <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Role *</Label>
                          <Select value={signupRole} onValueChange={setSignupRole}>
                            <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Insurance Agent">Insurance Agent</SelectItem>
                              <SelectItem value="Senior Underwriter">Sr. Underwriter</SelectItem>
                              <SelectItem value="Claims Manager">Claims Manager</SelectItem>
                              <SelectItem value="Branch Manager">Branch Manager</SelectItem>
                              <SelectItem value="Administrator">Administrator</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Branch</Label>
                          <Select value={signupBranch} onValueChange={setSignupBranch}>
                            <SelectTrigger><SelectValue placeholder="Select branch" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Mumbai HQ">Mumbai HQ</SelectItem>
                              <SelectItem value="Delhi NCR">Delhi NCR</SelectItem>
                              <SelectItem value="Bangalore">Bangalore</SelectItem>
                              <SelectItem value="Chennai">Chennai</SelectItem>
                              <SelectItem value="Kolkata">Kolkata</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <Button type="submit" className="w-full h-11" disabled={isLoading}>
                        {isLoading ? (
                          <div className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Creating account...</div>
                        ) : (
                          <div className="flex items-center gap-2">Create Account <ArrowRight className="w-4 h-4" /></div>
                        )}
                      </Button>

                      <p className="text-[11px] text-muted-foreground text-center">
                        By creating an account, you agree to our Terms of Service and Privacy Policy.
                      </p>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
