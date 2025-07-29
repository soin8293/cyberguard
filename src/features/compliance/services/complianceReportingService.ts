import { enhancedApiClient } from '@/services/enhancedApi';
import { IS_DEMO_MODE } from '@/config/environment';

export interface ComplianceReport {
  id: string;
  type: 'security_assessment' | 'incident_summary' | 'vulnerability_report' | 'compliance_audit';
  title: string;
  generatedAt: Date;
  period: {
    start: Date;
    end: Date;
  };
  summary: ComplianceSummary;
  details: ComplianceDetail[];
  recommendations: string[];
  status: 'draft' | 'final' | 'submitted';
}

export interface ComplianceSummary {
  totalIncidents: number;
  resolvedIncidents: number;
  averageResolutionTime: string;
  criticalVulnerabilities: number;
  patchedVulnerabilities: number;
  complianceScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface ComplianceDetail {
  category: string;
  metric: string;
  value: string | number;
  target?: string | number;
  status: 'compliant' | 'non_compliant' | 'partial';
  notes?: string;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  framework: 'ISO27001' | 'SOC2' | 'NIST' | 'GDPR' | 'HIPAA' | 'Custom';
  sections: string[];
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual';
}

const DEFAULT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'iso27001-monthly',
    name: 'ISO 27001 Monthly Report',
    description: 'Monthly security assessment report for ISO 27001 compliance',
    framework: 'ISO27001',
    sections: ['incident_management', 'vulnerability_management', 'access_control', 'risk_assessment'],
    frequency: 'monthly'
  },
  {
    id: 'soc2-quarterly',
    name: 'SOC 2 Quarterly Report',
    description: 'Quarterly report for SOC 2 Type II compliance',
    framework: 'SOC2',
    sections: ['security', 'availability', 'processing_integrity', 'confidentiality'],
    frequency: 'quarterly'
  },
  {
    id: 'nist-weekly',
    name: 'NIST Framework Weekly Summary',
    description: 'Weekly security posture summary based on NIST Cybersecurity Framework',
    framework: 'NIST',
    sections: ['identify', 'protect', 'detect', 'respond', 'recover'],
    frequency: 'weekly'
  }
];

class ComplianceReportingService {
  private templates: ReportTemplate[] = DEFAULT_TEMPLATES;

  async generateReport(templateId: string, period: { start: Date; end: Date }): Promise<ComplianceReport> {
    const template = this.templates.find(t => t.id === templateId);
    
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    console.log(`Generating ${template.name} for period ${period.start.toISOString()} to ${period.end.toISOString()}`);

    if (IS_DEMO_MODE) {
      return this.generateDemoReport(template, period);
    }

    try {
      const response = await enhancedApiClient.request(`/compliance/reports/generate`, {
        method: 'POST',
        body: JSON.stringify({
          templateId,
          period,
          framework: template.framework
        })
      });

      return response.data || this.generateDemoReport(template, period);
    } catch (error) {
      console.error('Error generating compliance report:', error);
      return this.generateDemoReport(template, period);
    }
  }

  private generateDemoReport(template: ReportTemplate, period: { start: Date; end: Date }): ComplianceReport {
    const summary: ComplianceSummary = {
      totalIncidents: 12,
      resolvedIncidents: 10,
      averageResolutionTime: '4.2 hours',
      criticalVulnerabilities: 3,
      patchedVulnerabilities: 15,
      complianceScore: 87,
      riskLevel: 'medium'
    };

    const details: ComplianceDetail[] = [
      {
        category: 'Incident Management',
        metric: 'Incident Response Time',
        value: '< 1 hour',
        target: '< 2 hours',
        status: 'compliant',
        notes: 'All incidents responded to within target timeframe'
      },
      {
        category: 'Vulnerability Management',
        metric: 'Critical Patches Applied',
        value: 85,
        target: 95,
        status: 'partial',
        notes: '3 critical vulnerabilities pending patch deployment'
      },
      {
        category: 'Access Control',
        metric: 'Multi-Factor Authentication',
        value: '98%',
        target: '100%',
        status: 'compliant',
        notes: 'MFA enabled for 98% of privileged accounts'
      },
      {
        category: 'Risk Assessment',
        metric: 'Risk Assessment Frequency',
        value: 'Monthly',
        target: 'Monthly',
        status: 'compliant',
        notes: 'Regular risk assessments conducted as scheduled'
      }
    ];

    return {
      id: `report_${Date.now()}`,
      type: 'security_assessment',
      title: template.name,
      generatedAt: new Date(),
      period,
      summary,
      details,
      recommendations: [
        'Accelerate patching of remaining critical vulnerabilities',
        'Implement automated compliance monitoring',
        'Enhance incident documentation procedures',
        'Consider additional security awareness training'
      ],
      status: 'draft'
    };
  }

  async exportReport(reportId: string, format: 'pdf' | 'csv' | 'json'): Promise<Blob | string> {
    if (IS_DEMO_MODE) {
      const demoData = `Demo ${format.toUpperCase()} export for report ${reportId}`;
      return format === 'json' ? JSON.stringify({ data: demoData }) : new Blob([demoData]);
    }

    try {
      const response = await fetch(`${enhancedApiClient['baseUrl']}/compliance/reports/${reportId}/export?format=${format}`);
      
      if (format === 'json') {
        return await response.text();
      } else {
        return await response.blob();
      }
    } catch (error) {
      console.error('Error exporting report:', error);
      const fallbackData = `Error: Could not export report ${reportId}`;
      return format === 'json' ? JSON.stringify({ error: fallbackData }) : new Blob([fallbackData]);
    }
  }

  async scheduleReport(templateId: string, schedule: { frequency: string; time: string; recipients: string[] }): Promise<void> {
    console.log(`Scheduling report ${templateId} with frequency ${schedule.frequency}`);
    
    if (!IS_DEMO_MODE) {
      await enhancedApiClient.request('/compliance/reports/schedule', {
        method: 'POST',
        body: JSON.stringify({ templateId, schedule })
      });
    }
  }

  getTemplates(): ReportTemplate[] {
    return this.templates;
  }

  addTemplate(template: ReportTemplate): void {
    this.templates.push(template);
  }

  updateTemplate(id: string, updates: Partial<ReportTemplate>): void {
    const index = this.templates.findIndex(t => t.id === id);
    if (index !== -1) {
      this.templates[index] = { ...this.templates[index], ...updates };
    }
  }

  async getComplianceMetrics(framework: string, timeframe: string): Promise<any> {
    if (IS_DEMO_MODE) {
      return {
        framework,
        timeframe,
        metrics: {
          overall_score: 87,
          incident_response: 92,
          vulnerability_management: 78,
          access_control: 95,
          data_protection: 89
        },
        trends: {
          improving: ['access_control', 'data_protection'],
          declining: ['vulnerability_management'],
          stable: ['incident_response']
        }
      };
    }

    try {
      const response = await enhancedApiClient.request(`/compliance/metrics?framework=${framework}&timeframe=${timeframe}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching compliance metrics:', error);
      return null;
    }
  }
}

export const complianceReportingService = new ComplianceReportingService();
