
import { firebaseService } from '@/services/firebase';
import { FEATURES } from '@/config/features';

export class FirebaseHandler {
  async saveToFirebase(endpoint: string, data: any): Promise<void> {
    if (!FEATURES.DATA_PERSISTENCE) return;
    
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

  async getFromFirebase<T>(endpoint: string): Promise<T | null> {
    if (!FEATURES.DATA_PERSISTENCE) return null;
    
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
}

export const firebaseHandler = new FirebaseHandler();
