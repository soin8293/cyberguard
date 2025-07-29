import { useState, useEffect } from 'react';
import { kibanaService, KibanaDashboard, LogQuery, LogSearchResult } from '@/services/kibana/kibanaService';
import { IS_DEMO_MODE } from '@/config/environment';

export interface UseKibanaDataOptions {
  autoRefresh?: boolean;
  refreshInterval?: number; // in seconds
}

export const useKibanaDashboards = (options: UseKibanaDataOptions = {}) => {
  const [dashboards, setDashboards] = useState<KibanaDashboard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboards = async () => {
    try {
      setIsLoading(true);
      const data = await kibanaService.getDashboards();
      setDashboards(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboards');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboards();
  }, []);

  useEffect(() => {
    if (options.autoRefresh && options.refreshInterval) {
      const interval = setInterval(fetchDashboards, options.refreshInterval * 1000);
      return () => clearInterval(interval);
    }
  }, [options.autoRefresh, options.refreshInterval]);

  return {
    dashboards,
    isLoading,
    error,
    refetch: fetchDashboards
  };
};

export const useKibanaLogs = (query: LogQuery, options: UseKibanaDataOptions = {}) => {
  const [data, setData] = useState<LogSearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const searchLogs = async () => {
    try {
      setIsLoading(true);
      const result = await kibanaService.searchLogs(query);
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search logs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    searchLogs();
  }, [query.index, query.query, query.timeRange.from, query.timeRange.to]);

  useEffect(() => {
    if (options.autoRefresh && options.refreshInterval) {
      const interval = setInterval(searchLogs, options.refreshInterval * 1000);
      return () => clearInterval(interval);
    }
  }, [options.autoRefresh, options.refreshInterval]);

  return {
    data,
    isLoading,
    error,
    refetch: searchLogs
  };
};

export const useKibanaMetrics = (timeRange: { from: string; to: string }, options: UseKibanaDataOptions = {}) => {
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = async () => {
    try {
      setIsLoading(true);
      const data = await kibanaService.getSecurityMetrics(timeRange);
      setMetrics(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch metrics');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [timeRange.from, timeRange.to]);

  useEffect(() => {
    if (options.autoRefresh && options.refreshInterval) {
      const interval = setInterval(fetchMetrics, options.refreshInterval * 1000);
      return () => clearInterval(interval);
    }
  }, [options.autoRefresh, options.refreshInterval]);

  return {
    metrics,
    isLoading,
    error,
    refetch: fetchMetrics
  };
};

export const useKibanaHealth = () => {
  const [health, setHealth] = useState<{
    elasticsearch: boolean;
    kibana: boolean;
    logstash: boolean;
    overall: 'healthy' | 'degraded' | 'offline';
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkHealth = async () => {
      if (IS_DEMO_MODE) {
        setHealth({
          elasticsearch: true,
          kibana: true,
          logstash: true,
          overall: 'healthy'
        });
        setIsLoading(false);
        return;
      }

      try {
        // In a real implementation, this would check actual service health
        setHealth({
          elasticsearch: true,
          kibana: true,
          logstash: true,
          overall: 'healthy'
        });
      } catch (error) {
        setHealth({
          elasticsearch: false,
          kibana: false,
          logstash: false,
          overall: 'offline'
        });
      } finally {
        setIsLoading(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  return { health, isLoading };
};