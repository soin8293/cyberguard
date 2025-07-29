import { BaseAPIClient } from './apiClient';
import { APIResponse } from '@/types/backend';
import { KibanaDashboard, KibanaVisualization, LogQuery, LogSearchResult } from '../kibana/kibanaService';

export class KibanaAPIEndpoints extends BaseAPIClient {
  
  // Dashboard endpoints
  async getKibanaDashboards(): Promise<APIResponse<KibanaDashboard[]>> {
    return this.request<KibanaDashboard[]>('/kibana/dashboards');
  }

  async getKibanaDashboard(dashboardId: string): Promise<APIResponse<KibanaDashboard>> {
    return this.request<KibanaDashboard>(`/kibana/dashboards/${dashboardId}`);
  }

  async createKibanaDashboard(dashboard: Partial<KibanaDashboard>): Promise<APIResponse<KibanaDashboard>> {
    return this.request<KibanaDashboard>('/kibana/dashboards', {
      method: 'POST',
      body: JSON.stringify(dashboard)
    });
  }

  // Visualization endpoints
  async getKibanaVisualizations(): Promise<APIResponse<KibanaVisualization[]>> {
    return this.request<KibanaVisualization[]>('/kibana/visualizations');
  }

  async getKibanaVisualization(vizId: string): Promise<APIResponse<KibanaVisualization>> {
    return this.request<KibanaVisualization>(`/kibana/visualizations/${vizId}`);
  }

  // Log search endpoints
  async searchSecurityLogs(query: LogQuery): Promise<APIResponse<LogSearchResult>> {
    return this.request<LogSearchResult>('/kibana/logs/search', {
      method: 'POST',
      body: JSON.stringify(query)
    });
  }

  async getSecurityMetrics(timeRange: { from: string; to: string }): Promise<APIResponse<{
    threats: LogSearchResult;
    incidents: LogSearchResult;
    vulnerabilities: LogSearchResult;
    performance: LogSearchResult;
  }>> {
    const params = new URLSearchParams({
      from: timeRange.from,
      to: timeRange.to
    });
    return this.request(`/kibana/metrics?${params}`);
  }

  // Real-time monitoring endpoints
  async getSystemHealth(): Promise<APIResponse<{
    elasticsearch: boolean;
    kibana: boolean;
    logstash: boolean;
    indices: Array<{
      name: string;
      health: 'green' | 'yellow' | 'red';
      docsCount: number;
      size: string;
    }>;
  }>> {
    return this.request('/kibana/health');
  }

  // Data ingestion endpoints
  async ingestThreatData(threatData: any): Promise<APIResponse<{ indexed: boolean }>> {
    return this.request('/kibana/ingest/threats', {
      method: 'POST',
      body: JSON.stringify(threatData)
    });
  }

  async ingestIncidentData(incidentData: any): Promise<APIResponse<{ indexed: boolean }>> {
    return this.request('/kibana/ingest/incidents', {
      method: 'POST',
      body: JSON.stringify(incidentData)
    });
  }

  async ingestVulnerabilityData(vulnData: any): Promise<APIResponse<{ indexed: boolean }>> {
    return this.request('/kibana/ingest/vulnerabilities', {
      method: 'POST',
      body: JSON.stringify(vulnData)
    });
  }

  async ingestPerformanceMetrics(metricsData: any): Promise<APIResponse<{ indexed: boolean }>> {
    return this.request('/kibana/ingest/metrics', {
      method: 'POST',
      body: JSON.stringify(metricsData)
    });
  }

  // Alert management
  async getKibanaAlerts(params?: {
    status?: 'open' | 'acknowledged' | 'closed';
    severity?: 'low' | 'medium' | 'high' | 'critical';
    limit?: number;
  }): Promise<APIResponse<Array<{
    id: string;
    name: string;
    status: string;
    severity: string;
    triggeredAt: string;
    description: string;
  }>>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request(`/kibana/alerts?${queryParams}`);
  }

  async acknowledgeKibanaAlert(alertId: string): Promise<APIResponse<{ acknowledged: boolean }>> {
    return this.request(`/kibana/alerts/${alertId}/acknowledge`, {
      method: 'POST'
    });
  }
}