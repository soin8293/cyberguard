
import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import IncidentTimeline, { Incident } from "@/components/incidents/IncidentTimeline";
import IncidentDetailPanel from "@/components/incidents/IncidentDetailPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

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
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const handleSelectIncident = (incident: Incident) => {
    // Find the most up-to-date version of the incident
    const updatedIncident = incidentData.find(i => i.id === incident.id) || incident;
    setSelectedIncident(updatedIncident);
    setIsDialogOpen(true);
  };
  
  const handleUpdateIncident = (incidentId: string, status: Incident['status']) => {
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
            <IncidentTimeline incidents={incidentData} onSelectIncident={handleSelectIncident} />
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
