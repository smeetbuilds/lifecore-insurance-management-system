import React from 'react';
import { 
  FileText, 
  Layers, 
  Palette,
  Code,
  Users,
  Shield,
  DollarSign,
  BarChart3,
  Settings
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const moduleFeatures = [
  {
    name: 'Policy Administration (PAS)',
    icon: FileText,
    features: [
      'Policy Lifecycle Management - Complete policy issuance, endorsements, renewals, cancellations',
      'Premium Management - Dynamic premium calculation, billing automation, collection tracking',
      'Underwriting & Risk Assessment - Automated rules engine, medical scheduling, multi-level evaluation',
      'Document Management - Centralized repository with version control and audit trails'
    ]
  },
  {
    name: 'Claims Management (CMS)',
    icon: Shield,
    features: [
      'Claims Processing - Multi-channel registration, configurable workflows, automated settlement',
      'Fraud Detection & Analytics - Real-time anomaly scoring, pattern recognition, IBNR analysis',
      'Investigation Management - Assignment tracking, health provider integration',
      'Regulatory Compliance - Automated reporting, audit logging, retention management'
    ]
  },
  {
    name: 'Financial Management',
    icon: DollarSign,
    features: [
      'General Ledger - Real-time transaction posting, multi-currency support, period closing',
      'Insurance Accounting - Premium/unearned premium handling, claims reserving, investment allocation',
      'Regulatory Financials - Solvency reports, capital adequacy tracking, financial ratio monitoring'
    ]
  },
  {
    name: 'Customer Relationship Management',
    icon: Users,
    features: [
      'Customer 360° View - Unified profile, lifecycle analytics, segmentation',
      'Digital Customer Portal - Self-service tools, online payments, claim status tracking',
      'Agent/Intermediary Management - Onboarding, commission dashboards, certification tracking'
    ]
  },
  {
    name: 'Analytics & Reporting',
    icon: BarChart3,
    features: [
      'Executive Dashboards - Key performance indicators, strategic metrics visualization',
      'Regulatory Reporting - Automated compliance reports, actuarial reporting, solvency tracking',
      'Business Intelligence - Customer trend analysis, predictive models, drill-down capabilities'
    ]
  }
];

const designTokens = [
  { name: 'Primary Color', value: '#1A3D7C', description: 'Enterprise blue for navigation and primary actions' },
  { name: 'Secondary Color', value: '#FF9F1C', description: 'Amber for alerts, highlights, and focus states' },
  { name: 'Background', value: '#E6EAF2', description: 'Light blue-gray for cards and input backgrounds' },
  { name: 'Typography', value: 'Inter', description: 'Modern, readable font with multiple weights' },
  { name: 'Spacing Unit', value: '24px', description: 'Base spacing for cards, sections, and components' },
  { name: 'Border Radius', value: '8px', description: 'Consistent rounded corners for modern appearance' }
];

export const SystemDocumentation: React.FC = () => {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-h1 font-bold text-foreground">System Documentation</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Complete guide to the Core Life Insurance Software System architecture and features
          </p>
        </div>
        <Badge variant="outline" className="bg-background w-fit">
          Version 1.0.0
        </Badge>
      </div>

      {/* System Overview */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
            <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <span>System Architecture</span>
          </CardTitle>
          <CardDescription className="text-sm">
            Enterprise-grade life insurance software system built with modern web technologies
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div className="p-3 sm:p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <h3 className="font-semibold text-primary text-sm sm:text-base mb-2">Frontend Architecture</h3>
              <ul className="text-xs sm:text-sm space-y-1 text-muted-foreground">
                <li>• React 18 with TypeScript</li>
                <li>• Tailwind CSS + Shadcn/UI</li>
                <li>• Responsive, accessible design</li>
                <li>• Component-based architecture</li>
              </ul>
            </div>
            <div className="p-3 sm:p-4 bg-secondary/5 border border-secondary/20 rounded-lg">
              <h3 className="font-semibold text-secondary text-sm sm:text-base mb-2">Design System</h3>
              <ul className="text-xs sm:text-sm space-y-1 text-muted-foreground">
                <li>• Semantic color tokens</li>
                <li>• Inter typography system</li>
                <li>• Consistent spacing grid</li>
                <li>• Accessible contrast ratios</li>
              </ul>
            </div>
            <div className="p-3 sm:p-4 bg-success/5 border border-success/20 rounded-lg sm:col-span-2 lg:col-span-1">
              <h3 className="font-semibold text-success text-sm sm:text-base mb-2">Enterprise Features</h3>
              <ul className="text-xs sm:text-sm space-y-1 text-muted-foreground">
                <li>• Modular architecture</li>
                <li>• Role-based access control</li>
                <li>• Audit logging</li>
                <li>• Internationalization ready</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Module Features */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
            <Code className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <span>Core Modules & Features</span>
          </CardTitle>
          <CardDescription className="text-sm">
            Comprehensive feature set covering all aspects of life insurance operations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 sm:space-y-6">
            {moduleFeatures.map((module, index) => (
              <div key={index}>
                <div className="flex items-center space-x-3 mb-3 sm:mb-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <module.icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground">{module.name}</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 ml-0 sm:ml-13">
                  {module.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start space-x-2 p-2 sm:p-0 bg-muted/30 sm:bg-transparent rounded-lg sm:rounded-none">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 sm:mt-2 flex-shrink-0" />
                      <span className="text-xs sm:text-sm text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
                {index < moduleFeatures.length - 1 && <Separator className="mt-4 sm:mt-6" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Design System */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
            <Palette className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <span>Design System Tokens</span>
          </CardTitle>
          <CardDescription className="text-sm">
            Core design tokens ensuring consistent visual identity across the application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {designTokens.map((token, index) => (
              <div key={index} className="flex items-center justify-between p-3 sm:p-4 bg-background-secondary rounded-lg gap-3">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground text-sm sm:text-base">{token.name}</h4>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 line-clamp-2">{token.description}</p>
                </div>
                <div className="flex-shrink-0">
                  {token.name.includes('Color') ? (
                    <div 
                      className="w-6 h-6 sm:w-8 sm:h-8 rounded border border-border" 
                      style={{ backgroundColor: token.value }}
                    />
                  ) : (
                    <Badge variant="outline" className="bg-background text-xs whitespace-nowrap">
                      {token.value}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Implementation Guidelines */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center space-x-2 text-lg sm:text-xl">
            <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <span>Implementation Guidelines</span>
          </CardTitle>
          <CardDescription className="text-sm">
            Best practices for extending and customizing the system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="p-3 sm:p-4 bg-muted/30 rounded-lg sm:bg-transparent sm:p-0">
              <h3 className="font-semibold text-foreground text-sm sm:text-base mb-2 sm:mb-3">Component Structure</h3>
              <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-muted-foreground">
                <li>• Use PascalCase for component names</li>
                <li>• Implement proper TypeScript interfaces</li>
                <li>• Follow the established folder structure</li>
                <li>• Include proper accessibility attributes</li>
                <li>• Use semantic HTML elements</li>
              </ul>
            </div>
            <div className="p-3 sm:p-4 bg-muted/30 rounded-lg sm:bg-transparent sm:p-0">
              <h3 className="font-semibold text-foreground text-sm sm:text-base mb-2 sm:mb-3">Styling Guidelines</h3>
              <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-muted-foreground">
                <li>• Use design system tokens only</li>
                <li>• Avoid hard-coded colors or spacing</li>
                <li>• Implement responsive design patterns</li>
                <li>• Ensure 4.5:1 contrast ratio minimum</li>
                <li>• Test across different screen sizes</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};