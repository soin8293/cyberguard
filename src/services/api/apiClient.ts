
import { APIResponse } from '@/types/backend';
import { CONFIG } from '@/config/environment';

export class BaseAPIClient {
  protected baseUrl: string;
  protected headers: Record<string, string>;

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

  public async request<T>(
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

      const result = await response.json();
      return result;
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
}
