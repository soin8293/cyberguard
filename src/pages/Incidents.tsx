
import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Incident } from "@/components/incidents/IncidentTimeline";
import { useTestMode } from "@/contexts/TestModeContext";
import IncidentHeader from "@/components/incidents/IncidentHeader";
import IncidentContent from "@/components/incidents/IncidentContent";
import SimulationHandler from "@/components/incidents/SimulationHandler";
import IncidentResponseHandler from "@/components/incidents/IncidentResponseHandler";
import { useIncidentData } from "@/features/incidents/hooks/useIncidentData";

const Incidents = () => {
  const { incidents, loading, error, updateIncidentStatus } = useIncidentData();
  const { testMode, simulatedIncidents, simulateAttack, updateSimulatedIncident } = useTestMode();
  
  // Combine real incidents with simulated ones
  const allIncidents = [...simulatedIncidents, ...incidents];
  
  const handleUpdateIncident = (incidentId: string, status: Incident['status']) => {
    // Check if this is a simulated incident
    const isSimulated = simulatedIncidents.some(incident => incident.id === incidentId);
    
    if (isSimulated) {
      updateSimulatedIncident(incidentId, status);
    } else {
      updateIncidentStatus(incidentId, status);
    }
  };

  const handleAssignIncident = (incidentId: string, assignee: string) => {
    console.log(`Assigned incident ${incidentId} to ${assignee}`);
  };

  const handleEscalateIncident = (incidentId: string) => {
    console.log(`Escalated incident ${incidentId}`);
  };

  const handleAddComment = (incidentId: string, comment: string) => {
    console.log(`Added comment to incident ${incidentId}: ${comment}`);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading incidents...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-destructive">Error loading incidents: {error}</div>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <IncidentHeader />
        
        <IncidentContent 
          allIncidents={allIncidents} 
          handleUpdateIncident={handleUpdateIncident}
          handleAssignIncident={handleAssignIncident}
          handleEscalateIncident={handleEscalateIncident}
          handleAddComment={handleAddComment}
        />
        
        <SimulationHandler 
          testMode={testMode}
          simulateAttack={simulateAttack}
        />
        
        <IncidentResponseHandler 
          incidentData={incidents}
          simulatedIncidents={simulatedIncidents}
          handleUpdateIncident={handleUpdateIncident}
        />
      </div>
    </DashboardLayout>
  );
};

export default Incidents;
