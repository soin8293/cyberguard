
import { useEffect } from "react";
import { useTestMode } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";
import { Incident } from "./IncidentTimeline";

// Automated response playbooks based on incident type
const automatedResponses = {
  "Unauthorized Access Attempt": {
    action: "Blocking unauthorized IP and enforcing additional authentication",
    description: "Blocked IP 203.0.113.42 and required MFA for all admin accounts"
  },
  "Potential Data Exfiltration": {
    action: "Isolating compromised account",
    description: "User john.doe@company.com account suspended and data transfer blocked"
  },
  "Malware Infection": {
    action: "Quarantining infected system",
    description: "Workstation DEV-WS-104 isolated from network and malware removal initiated"
  },
  "DDoS Attack": {
    action: "Activating DDoS protection",
    description: "Traffic scrubbing activated and additional resources allocated to maintain service availability"
  }
};

interface IncidentResponseHandlerProps {
  incidentData: Incident[];
  simulatedIncidents: Incident[];
  handleUpdateIncident: (incidentId: string, status: Incident['status']) => void;
}

const IncidentResponseHandler = ({ 
  incidentData, 
  simulatedIncidents,
  handleUpdateIncident 
}: IncidentResponseHandlerProps) => {
  const { testMode } = useTestMode();
  const { toast } = useToast();
  
  useEffect(() => {
    // Automated response for incidents in test mode
    if (testMode) {
      const detectedIncidents = [...simulatedIncidents, ...incidentData].filter(incident => incident.status === "detected");
      
      if (detectedIncidents.length > 0) {
        // Process one incident at a time
        const currentIncident = detectedIncidents[0];
        
        // Get response for the specific incident type
        const response = automatedResponses[currentIncident.title as keyof typeof automatedResponses];
        
        if (response) {
          // Show automated response notification
          toast({
            title: "Automated Response Activated",
            description: `${response.action} for incident: ${currentIncident.title}`,
            duration: 5000,
          });
          
          // Update incident status after a delay to simulate processing
          setTimeout(() => {
            handleUpdateIncident(currentIncident.id, "mitigating");
            
            // Show details of what was done
            toast({
              title: "Security Playbook Executed",
              description: response.description,
              duration: 5000,
            });
            
            // Resolve the incident after another delay
            setTimeout(() => {
              handleUpdateIncident(currentIncident.id, "resolved");
              
              toast({
                title: "Incident Resolved",
                description: `${currentIncident.title} has been successfully mitigated`,
                duration: 5000,
              });
            }, 8000);
          }, 3000);
        }
      }
    }
  }, [testMode, incidentData, simulatedIncidents, toast, handleUpdateIncident]);
  
  return null; // This is a logic-only component, no UI
};

export default IncidentResponseHandler;
