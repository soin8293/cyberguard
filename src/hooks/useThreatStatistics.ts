
import { useMemo } from "react";
import { useThreatData } from "@/features/threats/hooks/useThreatData";
import { useIncidentData } from "@/features/incidents/hooks/useIncidentData";
import { useTestMode } from "@/contexts/TestModeContext";

export const useThreatStatistics = () => {
  const { threats } = useThreatData();
  const { incidents } = useIncidentData();
  const { simulatedThreats, simulatedIncidents } = useTestMode();
  
  // Combine real and simulated data
  const allThreats = useMemo(() => [...threats, ...simulatedThreats], [threats, simulatedThreats]);
  const allIncidents = useMemo(() => [...incidents, ...simulatedIncidents], [incidents, simulatedIncidents]);
  
  const threatCounts = useMemo(() => {
    const counts = allThreats.reduce((acc, threat) => {
      acc[threat.severity as keyof typeof acc]++;
      acc.total++;
      return acc;
    }, { critical: 0, high: 0, medium: 0, low: 0, total: 0 });
    
    return counts;
  }, [allThreats]);
  
  const incidentCounts = useMemo(() => {
    const counts = allIncidents.reduce((acc, incident) => {
      acc[incident.severity as keyof typeof acc]++;
      acc.total++;
      return acc;
    }, { critical: 0, high: 0, medium: 0, low: 0, total: 0 });
    
    return counts;
  }, [allIncidents]);
  
  const threatDistribution = useMemo(() => {
    const colors = {
      critical: "#FF3B30",
      high: "#FF9500", 
      medium: "#FFCC00",
      low: "#34C759"
    };
    
    return Object.entries(threatCounts)
      .filter(([key]) => key !== 'total' && threatCounts[key as keyof typeof threatCounts] > 0)
      .map(([severity, count]) => ({
        name: severity.charAt(0).toUpperCase() + severity.slice(1),
        value: count,
        color: colors[severity as keyof typeof colors]
      }));
  }, [threatCounts]);
  
  return {
    threatCounts,
    incidentCounts,
    threatDistribution,
    allThreats,
    allIncidents
  };
};
