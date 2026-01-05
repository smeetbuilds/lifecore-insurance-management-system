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
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 font-bold text-foreground">System Documentation</h1>
          <p className="text-muted-foreground mt-1">
            Complete guide to the Core Life Insurance Software System architecture and features
          </p>
        </div>
        <Badge variant="outline" className="bg-background">
          Version 1.0.0
        </Badge>
      </div>

      {/* System Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-primary" />
            <span>System Architecture</span>
          </CardTitle>
          <CardDescription>
            Enterprise-grade life insurance software system built with modern web technologies
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <h3 className="font-semibold text-primary mb-2">Frontend Architecture</h3>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• React 18 with TypeScript</li>
                <li>• Tailwind CSS + Shadcn/UI</li>
                <li>• Responsive, accessible design</li>
                <li>• Component-based architecture</li>
              </ul>
            </div>
            <div className="p-4 bg-secondary/5 border border-secondary/20 rounded-lg">
              <h3 className="font-semibold text-secondary mb-2">Design System</h3>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Semantic color tokens</li>
                <li>• Inter typography system</li>
                <li>• Consistent spacing grid</li>
                <li>• Accessible contrast ratios</li>
              </ul>
            </div>
            <div className="p-4 bg-success/5 border border-success/20 rounded-lg">
              <h3 className="font-semibold text-success mb-2">Enterprise Features</h3>
              <ul className="text-sm space-y-1 text-muted-foreground">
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
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Code className="w-5 h-5 text-primary" />
            <span>Core Modules & Features</span>
          </CardTitle>
          <CardDescription>
            Comprehensive feature set covering all aspects of life insurance operations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {moduleFeatures.map((module, index) => (
              <div key={index}>
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <module.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{module.name}</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-13">
                  {module.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
                {index < moduleFeatures.length - 1 && <Separator className="mt-6" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Design System */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Palette className="w-5 h-5 text-primary" />
            <span>Design System Tokens</span>
          </CardTitle>
          <CardDescription>
            Core design tokens ensuring consistent visual identity across the application
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {designTokens.map((token, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-background-secondary rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-foreground">{token.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{token.description}</p>
                </div>
                <div className="ml-4">
                  {token.name.includes('Color') ? (
                    <div 
                      className="w-8 h-8 rounded border border-border" 
                      style={{ backgroundColor: token.value }}
                    />
                  ) : (
                    <Badge variant="outline" className="bg-background">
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
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-primary" />
            <span>Implementation Guidelines</span>
          </CardTitle>
          <CardDescription>
            Best practices for extending and customizing the system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-foreground mb-3">Component Structure</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Use PascalCase for component names</li>
                <li>• Implement proper TypeScript interfaces</li>
                <li>• Follow the established folder structure</li>
                <li>• Include proper accessibility attributes</li>
                <li>• Use semantic HTML elements</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-3">Styling Guidelines</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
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