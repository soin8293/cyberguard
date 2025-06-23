
import { APIResponse, BackendIncident, BackendVulnerability, ZeekEvent, MLThreatPrediction, ELKLogEntry, ModSecurityEvent } from '@/types/backend';

class APIClient {
  private baseUrl: string;
  private headers: Record<string, string>;

  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
    this.headers = {
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<APIResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...this.headers,
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Auth methods
  setAuthToken(token: string) {
    this.headers['Authorization'] = `Bearer ${token}`;
  }

  removeAuthToken() {
    delete this.headers['Authorization'];
  }

  // Threat detection endpoints
  async getThreats(params?: {
    limit?: number;
    offset?: number;
    severity?: string;
    type?: string;
  }): Promise<APIResponse<MLThreatPrediction[]>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request<MLThreatPrediction[]>(`/threats?${queryParams}`);
  }

  async getThreatById(id: string): Promise<APIResponse<MLThreatPrediction>> {
    return this.request<MLThreatPrediction>(`/threats/${id}`);
  }

  // Network monitoring endpoints
  async getZeekEvents(params?: {
    limit?: number;
    offset?: number;
    start_time?: string;
    end_time?: string;
  }): Promise<APIResponse<ZeekEvent[]>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request<ZeekEvent[]>(`/zeek/events?${queryParams}`);
  }

  // Incident management endpoints
  async getIncidents(params?: {
    limit?: number;
    offset?: number;
    status?: string;
    severity?: string;
  }): Promise<APIResponse<BackendIncident[]>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request<BackendIncident[]>(`/incidents?${queryParams}`);
  }

  async updateIncident(id: string, updates: Partial<BackendIncident>): Promise<APIResponse<BackendIncident>> {
    return this.request<BackendIncident>(`/incidents/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  // Vulnerability management endpoints
  async getVulnerabilities(params?: {
    limit?: number;
    offset?: number;
    severity?: string;
    patched?: boolean;
  }): Promise<APIResponse<BackendVulnerability[]>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request<BackendVulnerability[]>(`/vulnerabilities?${queryParams}`);
  }

  // Security logs endpoints
  async getSecurityLogs(params?: {
    limit?: number;
    offset?: number;
    log_level?: string;
    source?: string;
    start_time?: string;
    end_time?: string;
  }): Promise<APIResponse<ELKLogEntry[]>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request<ELKLogEntry[]>(`/logs?${queryParams}`);
  }

  // WAF events endpoints
  async getWAFEvents(params?: {
    limit?: number;
    offset?: number;
    start_time?: string;
    end_time?: string;
  }): Promise<APIResponse<ModSecurityEvent[]>> {
    const queryParams = new URLSearchParams(params as any).toString();
    return this.request<ModSecurityEvent[]>(`/waf/events?${queryParams}`);
  }

  // Dashboard metrics endpoints
  async getDashboardMetrics(): Promise<APIResponse<{
    total_threats: number;
    active_incidents: number;
    critical_vulnerabilities: number;
    blocked_attacks: number;
    threat_trends: Array<{ date: string; count: number }>;
    threat_distribution: Array<{ type: string; count: number }>;
  }>> {
    return this.request('/dashboard/metrics');
  }
}

export const apiClient = new APIClient();
export default apiClient;
