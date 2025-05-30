
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ThreatCard, { Threat } from "@/components/threats/ThreatCard";
import ThreatDetailCard from "@/components/threats/ThreatDetailCard";
import { motion } from "framer-motion";
import { useTestMode, SimulatedThreat } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";

const threatData: Threat[] = [
  {
    id: "1",
    name: "Suspicious Login Attempt",
    type: "Authentication",
    severity: "high",
    timestamp: "Today, 10:45 AM",
    description: "Multiple failed login attempts detected from an unusual location (IP: 203.0.113.42). Account has been temporarily locked.",
    status: "active"
  },
  {
    id: "2",
    name: "Potential Phishing Email",
    type: "Social Engineering",
    severity: "medium",
    timestamp: "Today, 9:12 AM",
    description: "Email with suspicious attachment detected in multiple user inboxes. The email claims to be from IT support requesting password verification.",
    status: "investigating"
  },
  {
    id: "3",
    name: "Malware Detection",
    type: "Endpoint Threat",
    severity: "critical",
    timestamp: "Yesterday, 7:30 PM",
    description: "Ransomware signature detected on workstation DEV-WS-104. The system has been isolated from the network automatically.",
    status: "investigating"
  },
  {
    id: "4",
    name: "Unusual Data Transfer",
    type: "Data Exfiltration",
    severity: "medium",
    timestamp: "Yesterday, 3:15 PM",
    description: "Large volume of data transferred to external IP address from user john.doe@example.com. Transfer volume: 2.3 GB",
    status: "active"
  },
  {
    id: "5",
    name: "Potential DDoS Attack",
    type: "Network Threat",
    severity: "high",
    timestamp: "Aug 23, 2023, 11:30 AM",
    description: "Unusual spike in traffic detected at the network perimeter. Traffic patterns consistent with a DDoS attack.",
    status: "resolved"
  },
  {
    id: "6",
    name: "Suspicious Process Activity",
    type: "Endpoint Threat",
    severity: "low",
    timestamp: "Aug 21, 2023, 2:45 PM",
    description: "Unusual process activity detected on server SRV-DB-001. Process attempting to modify system files.",
    status: "false-positive"
  }
];

const Threats = () => {
  const [selectedThreat, setSelectedThreat] = useState<Threat | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [localThreats, setLocalThreats] = useState<Threat[]>(threatData);
  const { simulatedThreats, testMode, simulateAttack, convertThreatToIncident } = useTestMode();
  const { toast } = useToast();
  
  // Combine real threats with simulated ones
  const allThreats = [...simulatedThreats, ...localThreats];
  
  // Set up automatic attack simulation in test mode
  useEffect(() => {
    if (testMode) {
      // This will trigger a simulated attack every 20 seconds in test mode
      const interval = setInterval(() => {
        document.dispatchEvent(new CustomEvent('simulate-attack'));
      }, 20000);
      
      return () => clearInterval(interval);
    }
  }, [testMode]);
  
  // Listen for new critical threats and automatically create incidents
  useEffect(() => {
    const criticalThreats = [...simulatedThreats, ...localThreats].filter(
      threat => threat.severity === "critical" && threat.status === "active"
    );
    
    // For each new critical threat, create an incident
    criticalThreats.forEach(threat => {
      if (threat.severity === "critical") {
        // Convert threat to incident for critical threats
        setTimeout(() => {
          convertThreatToIncident(threat);
          toast({
            title: "Incident Created",
            description: `Critical threat "${threat.name}" has triggered an incident response.`,
            duration: 5000,
          });
        }, 2000);
      }
    });
  }, [simulatedThreats, localThreats, convertThreatToIncident, toast]);
  
  // Listen for the simulate-attack event
  useEffect(() => {
    const handleSimulateAttack = () => {
      // This event is listened for in App.tsx
    };
    
    document.addEventListener('simulate-attack', handleSimulateAttack);
    return () => document.removeEventListener('simulate-attack', handleSimulateAttack);
  }, []);
  
  const handleThreatSelect = (threat: Threat | SimulatedThreat) => {
    setSelectedThreat(threat as Threat);
    setIsDialogOpen(true);
  };
  
  const handleResolveThreat = (threatId: string) => {
    // Remove from local threats
    setLocalThreats(prev => prev.filter(threat => threat.id !== threatId));
    
    // The simulated threats are handled by the TestModeContext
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
            Threat Detection
          </motion.h1>
          <motion.p 
            className="text-muted-foreground mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            Monitor and respond to security threats across your environment
          </motion.p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allThreats.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full text-center py-8"
            >
              <p className="text-muted-foreground">No active threats detected</p>
            </motion.div>
          ) : (
            allThreats.map((threat, index) => (
              <motion.div
                key={threat.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: 0.1 + (index * 0.05) }}
              >
                <ThreatCard threat={threat} onClick={handleThreatSelect} />
              </motion.div>
            ))
          )}
        </div>
      </div>
      
      <ThreatDetailCard
        threat={selectedThreat}
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onResolveThreat={handleResolveThreat}
      />
    </DashboardLayout>
  );
};

export default Threats;
