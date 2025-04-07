
import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Incident } from "@/components/incidents/IncidentTimeline";
import { useTestMode } from "@/contexts/TestModeContext";
import IncidentHeader from "@/components/incidents/IncidentHeader";
import IncidentContent from "@/components/incidents/IncidentContent";
import SimulationHandler from "@/components/incidents/SimulationHandler";
import IncidentResponseHandler from "@/components/incidents/IncidentResponseHandler";

const initialIncidentData: Incident[] = [
  {
    id: "1",
    title: "Unauthorized Access Attempt",
    description: "Multiple login attempts with invalid credentials from IP 203.0.113.42 targeting admin accounts.",
    timestamp: "Today, 10:45 AM",
    status: "investigating",
    severity: "high",
    response: "Automatically blocked source IP address and enforced additional authentication for admin accounts."
  },
  {
    id: "2",
    title: "Potential Data Exfiltration",
    description: "Unusual data transfer activity detected. User john.doe@company.com transferred 2.3GB of files to an external service.",
    timestamp: "Today, 9:12 AM",
    status: "detected",
    severity: "critical",
    response: "Automatically suspended user account and initiated data flow analysis to determine files accessed."
  },
  {
    id: "3",
    title: "Malware Infection",
    description: "Ransomware detected on workstation DEV-WS-104. Initial analysis indicates it's a variant of the Locky ransomware family.",
    timestamp: "Yesterday, 7:30 PM",
    status: "mitigating",
    severity: "critical",
    response: "Isolated affected system from network, locked down shared drives, and initiated endpoint scanning across all systems."
  },
  {
    id: "4",
    title: "DDoS Attack",
    description: "Distributed Denial of Service attack targeting web application servers. Traffic surged to 15Gbps causing intermittent availability issues.",
    timestamp: "Yesterday, 3:15 PM",
    status: "resolved",
    severity: "medium",
    response: "Activated traffic scrubbing service, scaled up application instances, and implemented additional rate limiting."
  }
];

const Incidents = () => {
  const [incidentData, setIncidentData] = useState<Incident[]>(initialIncidentData);
  const { testMode, simulatedIncidents, simulateAttack, updateSimulatedIncident } = useTestMode();
  
  // Combine real incidents with simulated ones
  const allIncidents = [...simulatedIncidents, ...incidentData];
  
  const handleUpdateIncident = (incidentId: string, status: Incident['status']) => {
    // Check if this is a simulated incident
    const isSimulated = simulatedIncidents.some(incident => incident.id === incidentId);
    
    if (isSimulated) {
      // Update simulated incident status through context
      updateSimulatedIncident(incidentId, status);
    } else {
      // Update local incident data
      setIncidentData(prevIncidents => 
        prevIncidents.map(incident => 
          incident.id === incidentId 
            ? { ...incident, status } 
            : incident
        )
      );
    }
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <IncidentHeader />
        
        <IncidentContent 
          allIncidents={allIncidents} 
          handleUpdateIncident={handleUpdateIncident} 
        />
        
        {/* Simulation handlers - no UI components */}
        <SimulationHandler 
          testMode={testMode}
          simulateAttack={simulateAttack}
        />
        
        <IncidentResponseHandler 
          incidentData={incidentData}
          simulatedIncidents={simulatedIncidents}
          handleUpdateIncident={handleUpdateIncident}
        />
      </div>
    </DashboardLayout>
  );
};

export default Incidents;
