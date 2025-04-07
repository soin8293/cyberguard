
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import IncidentTimeline, { Incident } from "@/components/incidents/IncidentTimeline";
import IncidentDetailPanel from "@/components/incidents/IncidentDetailPanel";
import { motion } from "framer-motion";
import { useTestMode, SimulatedIncident } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";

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

const Incidents = () => {
  const [incidentData, setIncidentData] = useState<Incident[]>(initialIncidentData);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { testMode, simulatedIncidents, simulateAttack } = useTestMode();
  const { toast } = useToast();
  
  // Combine real incidents with simulated ones
  const allIncidents = [...simulatedIncidents, ...incidentData];
  
  useEffect(() => {
    // Listen for simulation events
    const handleSimulateAttack = () => {
      simulateAttack();
    };
    
    document.addEventListener('simulate-attack', handleSimulateAttack);
    return () => document.removeEventListener('simulate-attack', handleSimulateAttack);
  }, [simulateAttack]);
  
  // Set up automatic attack simulation in test mode
  useEffect(() => {
    if (testMode) {
      // Initial simulation when test mode is turned on
      setTimeout(() => {
        document.dispatchEvent(new CustomEvent('simulate-attack'));
      }, 3000);
      
      const interval = setInterval(() => {
        document.dispatchEvent(new CustomEvent('simulate-attack'));
      }, 20000); // Simulate a new attack every 20 seconds
      
      return () => clearInterval(interval);
    }
  }, [testMode]);
  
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
  }, [testMode, incidentData, simulatedIncidents, toast]);
  
  const handleSelectIncident = (incident: Incident | SimulatedIncident) => {
    // Find the most up-to-date version of the incident
    const updatedIncident = allIncidents.find(i => i.id === incident.id) || incident;
    setSelectedIncident(updatedIncident as Incident);
    setIsDialogOpen(true);
  };
  
  const handleUpdateIncident = (incidentId: string, status: Incident['status']) => {
    // Update local incident data
    setIncidentData(prevIncidents => 
      prevIncidents.map(incident => 
        incident.id === incidentId 
          ? { ...incident, status } 
          : incident
      )
    );
    
    // Update the selected incident if it's currently displayed
    if (selectedIncident && selectedIncident.id === incidentId) {
      setSelectedIncident(prev => prev ? { ...prev, status } : null);
    }
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col">
          <motion.h1 
            className="text-3xl font-bold mb-2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            Incident Response
          </motion.h1>
          <motion.p 
            className="text-muted-foreground mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            Track and manage security incidents throughout their lifecycle
          </motion.p>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <div className="grid grid-cols-1 gap-6">
            <IncidentTimeline incidents={allIncidents} onSelectIncident={handleSelectIncident} />
          </div>
        </motion.div>
      </div>
      
      <IncidentDetailPanel
        incident={selectedIncident}
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onUpdateIncident={handleUpdateIncident}
      />
    </DashboardLayout>
  );
};

export default Incidents;
