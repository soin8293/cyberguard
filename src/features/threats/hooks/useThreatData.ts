
import { useState, useEffect } from 'react';
import { enhancedApiClient } from '@/services/enhancedApi';
import { MLThreatPrediction } from '@/types/backend';
import { Threat } from '@/components/threats/ThreatCard';

export const useThreatData = () => {
  const [threats, setThreats] = useState<Threat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const transformBackendThreat = (backendThreat: MLThreatPrediction): Threat => ({
    id: backendThreat.id,
    name: backendThreat.threat_type,
    type: backendThreat.threat_type,
    severity: backendThreat.severity_level,
    timestamp: new Date(backendThreat.predicted_at).toLocaleDateString(),
    description: `ML-detected threat with ${Math.round(backendThreat.confidence_score * 100)}% confidence`,
    status: "active"
  });

  const fetchThreats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await enhancedApiClient.getThreats({ limit: 50 });
      
      if (response.success && Array.isArray(response.data)) {
        const transformedThreats = response.data.map(transformBackendThreat);
        setThreats(transformedThreats);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch threats');
      console.error('Error fetching threats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreats();
    
    // Set up real-time updates
    const unsubscribe = enhancedApiClient.subscribeToRealTimeUpdates('threats', (data) => {
      if (data) {
        const transformedThreat = transformBackendThreat(data);
        setThreats(prev => [transformedThreat, ...prev]);
      }
    });

    return unsubscribe;
  }, []);

  const refreshThreats = () => {
    fetchThreats();
  };

  return {
    threats,
    loading,
    error,
    refreshThreats
  };
};
