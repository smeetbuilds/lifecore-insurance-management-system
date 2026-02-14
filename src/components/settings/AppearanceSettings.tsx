import React, { useState } from 'react';
import { ChevronLeft, Sun, Moon, Monitor, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { toast } from 'sonner';

interface AppearanceSettingsProps {
  onClose: () => void;
}

const colorSchemes = [
  { id: 'default', name: 'Enterprise Blue', primary: '213 68% 29%', secondary: '34 100% 55%' },
  { id: 'teal', name: 'Ocean Teal', primary: '174 62% 35%', secondary: '34 100% 55%' },
  { id: 'indigo', name: 'Deep Indigo', primary: '245 58% 42%', secondary: '24 95% 58%' },
  { id: 'emerald', name: 'Forest Emerald', primary: '152 60% 32%', secondary: '42 95% 55%' },
  { id: 'slate', name: 'Modern Slate', primary: '220 14% 36%', secondary: '200 80% 50%' },
  { id: 'rose', name: 'Warm Rose', primary: '350 60% 42%', secondary: '34 100% 55%' },
];

export const AppearanceSettings: React.FC<AppearanceSettingsProps> = ({ onClose }) => {
  const [theme, setTheme] = useState<string>('light');
  const [colorScheme, setColorScheme] = useState<string>('default');
  const [fontSize, setFontSize] = useState<number[]>([16]);
  const [compactMode, setCompactMode] = useState(false);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const applyColorScheme = (schemeId: string) => {
    setColorScheme(schemeId);
    const scheme = colorSchemes.find(s => s.id === schemeId);
    if (scheme) {
      document.documentElement.style.setProperty('--primary', scheme.primary);
      toast.success(`Color scheme changed to ${scheme.name}`);
    }
  };

  const applyTheme = (newTheme: string) => {
    setTheme(newTheme);
    const root = document.documentElement;
    if (newTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    toast.success(`Theme set to ${newTheme}`);
  };

  const handleSave = () => {
    toast.success('Appearance settings saved successfully');
  };

  const handleReset = () => {
    setTheme('light');
    setColorScheme('default');
    setFontSize([16]);
    setCompactMode(false);
    setAnimationsEnabled(true);
    setReducedMotion(false);
    setSidebarCollapsed(false);
    document.documentElement.classList.remove('dark');
    document.documentElement.style.removeProperty('--primary');
    toast.success('Appearance settings reset to defaults');
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-foreground">Appearance Settings</h2>
          <p className="text-sm text-muted-foreground">Customize the look and feel of your workspace</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReset}>Reset to Default</Button>
          <Button size="sm" onClick={handleSave}>Save Changes</Button>
        </div>
      </div>

      {/* Theme Selection */}
      <Card>
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-base sm:text-lg">Theme</CardTitle>
          <CardDescription className="text-sm">Choose your preferred theme mode</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'light', icon: Sun, label: 'Light', desc: 'Clean and bright' },
              { id: 'dark', icon: Moon, label: 'Dark', desc: 'Easy on the eyes' },
              { id: 'system', icon: Monitor, label: 'System', desc: 'Match OS setting' },
            ].map((option) => (
              <button
                key={option.id}
                onClick={() => applyTheme(option.id)}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                  theme === option.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/30'
                }`}
              >
                {theme === option.id && (
                  <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </div>
                )}
                <option.icon className="w-6 h-6 text-foreground" />
                <span className="font-medium text-sm text-foreground">{option.label}</span>
                <span className="text-xs text-muted-foreground">{option.desc}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Color Scheme */}
      <Card>
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-base sm:text-lg">Color Scheme</CardTitle>
          <CardDescription className="text-sm">Select a color palette for your interface</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {colorSchemes.map((scheme) => (
              <button
                key={scheme.id}
                onClick={() => applyColorScheme(scheme.id)}
                className={`relative flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                  colorScheme === scheme.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/30'
                }`}
              >
                {colorScheme === scheme.id && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-primary-foreground" />
                  </div>
                )}
                <div className="flex gap-1.5">
                  <div
                    className="w-6 h-6 rounded-full border border-border"
                    style={{ backgroundColor: `hsl(${scheme.primary})` }}
                  />
                  <div
                    className="w-6 h-6 rounded-full border border-border"
                    style={{ backgroundColor: `hsl(${scheme.secondary})` }}
                  />
                </div>
                <span className="text-xs sm:text-sm font-medium text-foreground">{scheme.name}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Display Options */}
      <Card>
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-base sm:text-lg">Display Options</CardTitle>
          <CardDescription className="text-sm">Fine-tune your viewing experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Font Size</Label>
              <span className="text-sm text-muted-foreground">{fontSize[0]}px</span>
            </div>
            <Slider
              value={fontSize}
              onValueChange={setFontSize}
              min={12}
              max={20}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Small</span>
              <span>Default</span>
              <span>Large</span>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            {[
              { label: 'Compact Mode', desc: 'Reduce padding and spacing throughout the interface', checked: compactMode, onChange: setCompactMode },
              { label: 'Enable Animations', desc: 'Show smooth transitions and animations', checked: animationsEnabled, onChange: setAnimationsEnabled },
              { label: 'Reduced Motion', desc: 'Minimize motion for accessibility', checked: reducedMotion, onChange: setReducedMotion },
              { label: 'Collapse Sidebar', desc: 'Start with sidebar collapsed by default', checked: sidebarCollapsed, onChange: setSidebarCollapsed },
            ].map((setting) => (
              <div key={setting.label} className="flex items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <Label className="text-sm">{setting.label}</Label>
                  <p className="text-xs text-muted-foreground">{setting.desc}</p>
                </div>
                <Switch checked={setting.checked} onCheckedChange={setting.onChange} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
