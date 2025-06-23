
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ThreatCard, { Threat } from "@/components/threats/ThreatCard";
import ThreatDetailCard from "@/components/threats/ThreatDetailCard";
import { motion } from "framer-motion";
import { useTestMode, SimulatedThreat } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";
import { useThreatData } from "@/features/threats/hooks/useThreatData";

const Threats = () => {
  const [selectedThreat, setSelectedThreat] = useState<Threat | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { threats, loading, error } = useThreatData();
  const { simulatedThreats, testMode, convertThreatToIncident } = useTestMode();
  const { toast } = useToast();
  
  // Combine real and simulated threats
  const allThreats = [...threats, ...simulatedThreats];
  
  // Set up automatic attack simulation in test mode
  useEffect(() => {
    if (testMode) {
      const interval = setInterval(() => {
        document.dispatchEvent(new CustomEvent('simulate-attack'));
      }, 20000);
      
      return () => clearInterval(interval);
    }
  }, [testMode]);
  
  // Listen for new critical threats and automatically create incidents
  useEffect(() => {
    const criticalThreats = allThreats.filter(
      threat => threat.severity === "critical" && threat.status === "active"
    );
    
    criticalThreats.forEach(threat => {
      if (threat.severity === "critical") {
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
  }, [allThreats, convertThreatToIncident, toast]);
  
  const handleThreatSelect = (threat: Threat | SimulatedThreat) => {
    setSelectedThreat(threat as Threat);
    setIsDialogOpen(true);
  };
  
  const handleResolveThreat = (threatId: string) => {
    // For simulated threats, they're handled by TestModeContext
    // For real threats, they would be handled by the backend
    console.log(`Resolving threat ${threatId}`);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading threats...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-destructive">Error loading threats: {error}</div>
        </div>
      </DashboardLayout>
    );
  }
  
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
