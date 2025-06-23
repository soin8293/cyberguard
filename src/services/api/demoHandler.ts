
import { APIResponse, BackendIncident, BackendVulnerability, MLThreatPrediction } from '@/types/backend';
import { getDemoData, simulateRealTimeUpdate } from '@/services/demoData';

export class DemoHandler {
  private demoModeCallbacks: Map<string, Function[]> = new Map();

  async handleDemoRequest<T>(endpoint: string): Promise<APIResponse<T>> {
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

  handleDemoUpdate(incidentId: string, updates: Partial<BackendIncident>): APIResponse<BackendIncident> {
    console.log(`Demo Mode: Updating incident ${incidentId}`, updates);
    return {
      success: true,
      data: { id: incidentId, ...updates } as BackendIncident,
      message: 'Incident updated in demo mode',
      timestamp: new Date().toISOString()
    };
  }

  subscribeToRealTimeUpdates(type: string, callback: (data: any) => void): () => void {
    return simulateRealTimeUpdate(type, callback);
  }
}

export const demoHandler = new DemoHandler();
