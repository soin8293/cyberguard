
import { createContext, useContext, useState, ReactNode } from "react";
import { useToast } from "@/hooks/use-toast";

// Define types for simulated threats and incidents
export interface SimulatedThreat {
  id: string;
  name: string;
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  timestamp: string;
  description: string;
  status: "active" | "investigating" | "resolved" | "false-positive";
}

export interface SimulatedIncident {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: "detected" | "investigating" | "mitigating" | "resolved";
  severity: "low" | "medium" | "high" | "critical";
  response: string;
}

interface TestModeContextType {
  testMode: boolean;
  setTestMode: (value: boolean) => void;
  simulateAttack: () => void;
  simulatedThreats: SimulatedThreat[];
  simulatedIncidents: SimulatedIncident[];
  convertThreatToIncident: (threat: SimulatedThreat) => void;
  updateSimulatedIncident: (incidentId: string, status: SimulatedIncident['status']) => void;
}

const TestModeContext = createContext<TestModeContextType | undefined>(undefined);

// Sample simulated threats for test mode
const threatTemplates = [
  {
    name: "Suspicious Login Attempt",
    type: "Authentication",
    severity: "high" as const,
    description: "Multiple failed login attempts detected from an unusual location (IP: 203.0.113.42). Account has been temporarily locked.",
  },
  {
    name: "Potential Phishing Email",
    type: "Social Engineering",
    severity: "medium" as const,
    description: "Email with suspicious attachment detected in multiple user inboxes. The email claims to be from IT support requesting password verification.",
  },
  {
    name: "Malware Detection",
    type: "Endpoint Threat",
    severity: "critical" as const,
    description: "Ransomware signature detected on workstation DEV-WS-104. The system has been isolated from the network automatically.",
  },
  {
    name: "Unusual Data Transfer",
    type: "Data Exfiltration",
    severity: "high" as const,
    description: "Large volume of data transferred to external IP address from marketing@company.com. Transfer volume: 3.7 GB",
  }
];

// Sample simulated incidents for test mode
const incidentTemplates = [
  {
    title: "Unauthorized Access Attempt",
    description: "Multiple login attempts with invalid credentials from IP 203.0.113.42 targeting admin accounts.",
    severity: "high" as const,
    response: "Automatically blocked source IP address and enforced additional authentication for admin accounts.",
  },
  {
    title: "Potential Data Exfiltration",
    description: "Unusual data transfer activity detected. User marketing@company.com transferred 3.7GB of files to an external service.",
    severity: "critical" as const,
    response: "Automatically suspended user account and initiated data flow analysis to determine files accessed.",
  },
  {
    title: "Malware Infection",
    description: "Ransomware detected on workstation DEV-WS-104. Initial analysis indicates it's a variant of the Locky ransomware family.",
    severity: "critical" as const,
    response: "Isolated affected system from network, locked down shared drives, and initiated endpoint scanning across all systems.",
  }
];

// Map threat types to response actions
const threatResponseMap: Record<string, string> = {
  "Authentication": "Blocked suspicious IP address and enforced additional authentication for affected accounts",
  "Social Engineering": "Isolated affected emails and deployed additional phishing protection measures",
  "Endpoint Threat": "Quarantined affected system and deployed emergency security patches",
  "Data Exfiltration": "Blocked suspicious data transfers and isolated affected user accounts",
  "Network Threat": "Activated DDoS protection and implemented additional traffic filtering rules"
};

export function TestModeProvider({ children }: { children: ReactNode }) {
  const [testMode, setTestMode] = useState(false);
  const [simulatedThreats, setSimulatedThreats] = useState<SimulatedThreat[]>([]);
  const [simulatedIncidents, setSimulatedIncidents] = useState<SimulatedIncident[]>([]);
  const { toast } = useToast();

  const simulateAttack = () => {
    if (!testMode) return;
    
    // Generate a random threat from templates
    const randomThreatTemplate = threatTemplates[Math.floor(Math.random() * threatTemplates.length)];
    
    const newThreat: SimulatedThreat = {
      id: `sim-${Date.now()}`,
      name: randomThreatTemplate.name,
      type: randomThreatTemplate.type,
      severity: randomThreatTemplate.severity,
      timestamp: "Just now",
      description: randomThreatTemplate.description,
      status: "active"
    };
    
    // Generate a matching incident
    const matchingIncidentTemplate = incidentTemplates.find(i => 
      i.title.includes(randomThreatTemplate.name.split(" ")[0]) || 
      randomThreatTemplate.name.includes(i.title.split(" ")[0])
    ) || incidentTemplates[0];
    
    const newIncident: SimulatedIncident = {
      id: `sim-inc-${Date.now()}`,
      title: matchingIncidentTemplate.title,
      description: matchingIncidentTemplate.description,
      timestamp: "Just now",
      status: "detected",
      severity: matchingIncidentTemplate.severity,
      response: matchingIncidentTemplate.response
    };
    
    // Add the new threat and incident to the state
    setSimulatedThreats(prev => [newThreat, ...prev]);
    setSimulatedIncidents(prev => [newIncident, ...prev]);
    
    // Show a notification
    toast({
      title: "New Security Threat Detected",
      description: `${newThreat.name} detected. Security incident created.`,
      duration: 3000,
    });
  };

  const convertThreatToIncident = (threat: SimulatedThreat) => {
    // Remove the threat from the list
    setSimulatedThreats(prev => prev.filter(t => t.id !== threat.id));
    
    // Create a resolved incident from the threat
    const responseAction = threatResponseMap[threat.type] || 
      "Applied security measures to mitigate the threat";
    
    const newIncident: SimulatedIncident = {
      id: `resolved-${threat.id}`,
      title: threat.name,
      description: threat.description,
      timestamp: new Date().toLocaleTimeString(),
      status: "resolved", // Already resolved
      severity: threat.severity,
      response: responseAction
    };
    
    // Add to the incidents list
    setSimulatedIncidents(prev => [newIncident, ...prev]);
  };

  const updateSimulatedIncident = (incidentId: string, status: SimulatedIncident['status']) => {
    // Update the status of a simulated incident
    setSimulatedIncidents(prev => 
      prev.map(incident => 
        incident.id === incidentId 
          ? { ...incident, status } 
          : incident
      )
    );
    
    // Show a notification for status change
    const incident = simulatedIncidents.find(i => i.id === incidentId);
    if (incident) {
      toast({
        title: `Incident Status Updated`,
        description: `${incident.title} is now ${status}`,
        duration: 3000,
      });
    }
  };

  return (
    <TestModeContext.Provider value={{ 
      testMode, 
      setTestMode, 
      simulateAttack,
      simulatedThreats,
      simulatedIncidents,
      convertThreatToIncident,
      updateSimulatedIncident
    }}>
      {children}
    </TestModeContext.Provider>
  );
}

export function useTestMode() {
  const context = useContext(TestModeContext);
  if (context === undefined) {
    throw new Error("useTestMode must be used within a TestModeProvider");
  }
  return context;
}
