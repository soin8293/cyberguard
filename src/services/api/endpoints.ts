
import { APIResponse, BackendIncident, BackendVulnerability, MLThreatPrediction } from '@/types/backend';
import { BaseAPIClient } from './apiClient';

export class APIEndpoints extends BaseAPIClient {
  async getThreats(params?: {
    limit?: number;
    offset?: number;
    severity?: string;
    type?: string;
  }): Promise<APIResponse<MLThreatPrediction[]>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request<MLThreatPrediction[]>(`/threats?${queryParams}`);
  }

  async getIncidents(params?: {
    limit?: number;
    offset?: number;
    status?: string;
    severity?: string;
  }): Promise<APIResponse<BackendIncident[]>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request<BackendIncident[]>(`/incidents?${queryParams}`);
  }

  async getVulnerabilities(params?: {
    limit?: number;
    offset?: number;
    severity?: string;
    patched?: boolean;
  }): Promise<APIResponse<BackendVulnerability[]>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request<BackendVulnerability[]>(`/vulnerabilities?${queryParams}`);
  }

  async updateIncident(incidentId: string, updates: Partial<BackendIncident>): Promise<APIResponse<BackendIncident>> {
    return this.request<BackendIncident>(`/incidents/${incidentId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }
}
