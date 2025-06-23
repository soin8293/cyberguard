
import { useState, useEffect } from 'react';
import { enhancedApiClient } from '@/services/enhancedApi';
import { BackendIncident } from '@/types/backend';
import { Incident } from '@/components/incidents/IncidentTimeline';

export const useIncidentData = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const transformBackendIncident = (backendIncident: BackendIncident): Incident => ({
    id: backendIncident.id,
    title: backendIncident.title,
    description: backendIncident.description,
    timestamp: new Date(backendIncident.created_at).toLocaleDateString(),
    status: backendIncident.status as Incident['status'],
    severity: backendIncident.severity,
    response: backendIncident.response_actions.join('; '),
    priority: backendIncident.severity === "critical" ? "urgent" : backendIncident.severity as "low" | "medium" | "high",
    responseTime: "< 5 min",
    affectedSystems: backendIncident.affected_systems,
    assignee: backendIncident.assigned_to
  });

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await enhancedApiClient.getIncidents({ limit: 50 });
      
      if (response.success && Array.isArray(response.data)) {
        const transformedIncidents = response.data.map(transformBackendIncident);
        setIncidents(transformedIncidents);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch incidents');
      console.error('Error fetching incidents:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateIncidentStatus = async (incidentId: string, status: Incident['status']) => {
    try {
      // Update in backend (if not in demo mode)
      await enhancedApiClient.updateIncident?.(incidentId, { status });
      
      // Update local state
      setIncidents(prev => 
        prev.map(incident => 
          incident.id === incidentId ? { ...incident, status } : incident
        )
      );
    } catch (err) {
      console.error('Error updating incident:', err);
    }
  };

  useEffect(() => {
    fetchIncidents();
    
    // Set up real-time updates
    const unsubscribe = enhancedApiClient.subscribeToRealTimeUpdates('incidents', (data) => {
      if (data) {
        const transformedIncident = transformBackendIncident(data);
        setIncidents(prev => [transformedIncident, ...prev]);
      }
    });

    return unsubscribe;
  }, []);

  return {
    incidents,
    loading,
    error,
    updateIncidentStatus,
    refreshIncidents: fetchIncidents
  };
};
