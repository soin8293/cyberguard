import { APIResponse, BackendIncident, BackendVulnerability, ZeekEvent, MLThreatPrediction, ELKLogEntry, ModSecurityEvent } from '@/types/backend';
import { CONFIG, IS_DEMO_MODE } from '@/config/environment';
import { FEATURES } from '@/config/features';
import { firebaseService } from './firebase';
import { getDemoData, simulateRealTimeUpdate } from './demoData';

class EnhancedAPIClient {
  private baseUrl: string;
  private headers: Record<string, string>;
  private demoModeCallbacks: Map<string, Function[]> = new Map();

  constructor() {
    this.baseUrl = CONFIG.API_BASE_URL;
    this.headers = {
      'Content-Type': 'application/json',
    };

    // Add API keys to headers if available
    if (CONFIG.SECURITY_APIS.ZEEK_API_KEY !== 'zeek-api-key-placeholder') {
      this.headers['X-Zeek-API-Key'] = CONFIG.SECURITY_APIS.ZEEK_API_KEY;
    }
    if (CONFIG.SECURITY_APIS.ML_MODEL_API_KEY !== 'ml-model-api-key-placeholder') {
      this.headers['X-ML-API-Key'] = CONFIG.SECURITY_APIS.ML_MODEL_API_KEY;
    }
    if (CONFIG.SECURITY_APIS.ELK_API_KEY !== 'elk-api-key-placeholder') {
      this.headers['X-ELK-API-Key'] = CONFIG.SECURITY_APIS.ELK_API_KEY;
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<APIResponse<T>> {
    // In demo mode, return mock data
    if (IS_DEMO_MODE) {
      return this.handleDemoRequest<T>(endpoint);
    }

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

      const result = await response.json();
      
      // Save to Firebase if available
      if (FEATURES.DATA_PERSISTENCE) {
        await this.saveToFirebase(endpoint, result);
      }

      return result;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      
      // Fallback to Firebase data if available
      if (FEATURES.DATA_PERSISTENCE) {
        const cachedData = await this.getFromFirebase<T>(endpoint);
        if (cachedData) {
          return {
            success: true,
            data: cachedData,
            message: 'Data retrieved from cache',
            timestamp: new Date().toISOString()
          };
        }
      }
      
      throw error;
    }
  }

  private async handleDemoRequest<T>(endpoint: string): Promise<APIResponse<T>> {
    console.log(`Demo Mode: Handling request for ${endpoint}`);
    
    let demoData: any;
    
    if (endpoint.includes('/threats')) {
      demoData = getDemoData('threats');
    } else if (endpoint.includes('/incidents')) {
      demoData = getDemoData('incidents');
    } else if (endpoint.includes('/vulnerabilities')) {
      demoData = getDemoData('vulnerabilities');
    } else if (endpoint.includes('/zeek')) {
      demoData = getDemoData('zeek_events');
    } else {
      demoData = [];
    }

    return {
      success: true,
      data: demoData as T,
      message: 'Demo data retrieved',
      timestamp: new Date().toISOString()
    };
  }

  private async saveToFirebase(endpoint: string, data: any): Promise<void> {
    try {
      if (endpoint.includes('/threats')) {
        await firebaseService.saveThreatData(data);
      } else if (endpoint.includes('/incidents')) {
        await firebaseService.saveIncidentData(data);
      }
    } catch (error) {
      console.warn('Failed to save to Firebase:', error);
    }
  }

  private async getFromFirebase<T>(endpoint: string): Promise<T | null> {
    try {
      if (endpoint.includes('/threats')) {
        return await firebaseService.getThreats() as T;
      } else if (endpoint.includes('/incidents')) {
        return await firebaseService.getIncidents() as T;
      }
    } catch (error) {
      console.warn('Failed to get from Firebase:', error);
    }
    return null;
  }

  // Auth methods
  setAuthToken(token: string) {
    this.headers['Authorization'] = `Bearer ${token}`;
  }

  removeAuthToken() {
    delete this.headers['Authorization'];
  }

  // Enhanced methods with Firebase integration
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
    if (IS_DEMO_MODE) {
      console.log(`Demo Mode: Updating incident ${incidentId}`, updates);
      return {
        success: true,
        data: { id: incidentId, ...updates } as BackendIncident,
        message: 'Incident updated in demo mode',
        timestamp: new Date().toISOString()
      };
    }

    return this.request<BackendIncident>(`/incidents/${incidentId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  }

  // Real-time data subscription for demo mode
  subscribeToRealTimeUpdates(type: string, callback: (data: any) => void): () => void {
    if (IS_DEMO_MODE) {
      return simulateRealTimeUpdate(type, callback);
    }
    
    // TODO: Implement real WebSocket subscription
    return () => {};
  }

  // System status check
  async getSystemStatus(): Promise<{
    apiConnected: boolean;
    firebaseConnected: boolean;
    demoMode: boolean;
    features: typeof FEATURES;
  }> {
    return {
      apiConnected: !IS_DEMO_MODE,
      firebaseConnected: firebaseService.isConnected(),
      demoMode: IS_DEMO_MODE,
      features: FEATURES
    };
  }
}

export const enhancedApiClient = new EnhancedAPIClient();
export default enhancedApiClient;
