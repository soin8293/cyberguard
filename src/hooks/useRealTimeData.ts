
import { useState, useEffect, useCallback } from 'react';
import { webSocketService } from '@/services/websocket';
import { apiClient } from '@/services/api';
import { WebSocketMessage } from '@/types/backend';
import { transformToNotification } from '@/utils/dataTransformers';

interface UseRealTimeDataOptions {
  enableWebSocket?: boolean;
  pollInterval?: number;
  maxRetries?: number;
}

export const useRealTimeData = <T>(
  apiEndpoint: () => Promise<any>,
  transformer: (data: any) => T[],
  options: UseRealTimeDataOptions = {}
) => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const {
    enableWebSocket = true,
    pollInterval = 30000, // 30 seconds
    maxRetries = 3
  } = options;

  // Fetch data from API
  const fetchData = useCallback(async (retryCount = 0) => {
    try {
      setError(null);
      const response = await apiEndpoint();
      
      if (response.success) {
        const transformedData = transformer(response.data);
        setData(transformedData);
        setLastUpdated(new Date());
      } else {
        throw new Error(response.message || 'API request failed');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      
      if (retryCount < maxRetries) {
        console.warn(`Retrying API call (${retryCount + 1}/${maxRetries}):`, errorMessage);
        setTimeout(() => fetchData(retryCount + 1), 1000 * (retryCount + 1));
      } else {
        setError(errorMessage);
        console.error('API call failed after max retries:', errorMessage);
      }
    } finally {
      setLoading(false);
    }
  }, [apiEndpoint, transformer, maxRetries]);

  // Handle WebSocket messages
  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    try {
      // Transform the message payload and add to existing data
      const newItem = transformer([message.payload])[0];
      if (newItem) {
        setData(prevData => [newItem, ...prevData]);
        setLastUpdated(new Date());
      }
    } catch (err) {
      console.error('Failed to process WebSocket message:', err);
    }
  }, [transformer]);

  // Setup WebSocket connection
  useEffect(() => {
    if (enableWebSocket) {
      const unsubscribe = webSocketService.subscribe('*', handleWebSocketMessage);
      return unsubscribe;
    }
  }, [enableWebSocket, handleWebSocketMessage]);

  // Setup polling
  useEffect(() => {
    fetchData();
    
    const interval = setInterval(fetchData, pollInterval);
    return () => clearInterval(interval);
  }, [fetchData, pollInterval]);

  // Manual refresh function
  const refresh = useCallback(() => {
    setLoading(true);
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh
  };
};

// Specialized hooks for different data types
export const useRealTimeThreats = () => {
  return useRealTimeData(
    () => apiClient.getThreats({ limit: 100 }),
    (data) => data.map((item: any) => ({
      id: item.id,
      name: item.threat_type,
      severity: item.severity_level,
      // Add other transformations as needed
    }))
  );
};

export const useRealTimeIncidents = () => {
  return useRealTimeData(
    () => apiClient.getIncidents({ limit: 50 }),
    (data) => data.map((item: any) => ({
      id: item.id,
      title: item.title,
      severity: item.severity,
      status: item.status,
      // Add other transformations as needed
    }))
  );
};

export const useRealTimeNotifications = () => {
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribe = webSocketService.subscribe('*', (message: WebSocketMessage) => {
      const notification = transformToNotification(message.payload, message.type as any);
      setNotifications(prev => [notification, ...prev.slice(0, 49)]); // Keep last 50
    });

    return unsubscribe;
  }, []);

  return notifications;
};
