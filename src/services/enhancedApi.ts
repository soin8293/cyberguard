
import { APIResponse, BackendIncident, BackendVulnerability, MLThreatPrediction } from '@/types/backend';
import { IS_DEMO_MODE } from '@/config/environment';
import { FEATURES } from '@/config/features';
import { firebaseService } from './firebase';
import { APIEndpoints } from './api/endpoints';
import { demoHandler } from './api/demoHandler';
import { firebaseHandler } from './api/firebaseHandler';

class EnhancedAPIClient extends APIEndpoints {
  constructor() {
    super();
  }

  public async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<APIResponse<T>> {
    // In demo mode, return mock data
    if (IS_DEMO_MODE) {
      return demoHandler.handleDemoRequest<T>(endpoint);
    }

    try {
      const result = await super.request<T>(endpoint, options);
      
      // Save to Firebase if available
      await firebaseHandler.saveToFirebase(endpoint, result);

      return result;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      
      // Fallback to Firebase data if available
      const cachedData = await firebaseHandler.getFromFirebase<T>(endpoint);
      if (cachedData) {
        return {
          success: true,
          data: cachedData,
          message: 'Data retrieved from cache',
          timestamp: new Date().toISOString()
        };
      }
      
      throw error;
    }
  }

  async updateIncident(incidentId: string, updates: Partial<BackendIncident>): Promise<APIResponse<BackendIncident>> {
    if (IS_DEMO_MODE) {
      return demoHandler.handleDemoUpdate(incidentId, updates);
    }

    return super.updateIncident(incidentId, updates);
  }

  // Real-time data subscription
  subscribeToRealTimeUpdates(type: string, callback: (data: any) => void): () => void {
    if (IS_DEMO_MODE) {
      return demoHandler.subscribeToRealTimeUpdates(type, callback);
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
