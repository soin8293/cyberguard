
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import VulnerabilityTable from "@/components/vulnerabilities/VulnerabilityTable";
import VulnerabilityDetail from "@/components/vulnerabilities/VulnerabilityDetail";
import { useVulnerabilityNotifications } from "@/components/vulnerabilities/hooks/useVulnerabilityNotifications";
import { useTestMode } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useVulnerabilityData } from "@/features/vulnerabilities/hooks/useVulnerabilityData";

export interface Vulnerability {
  id: string;
  name: string;
  risk: "critical" | "high" | "medium" | "low";
  system: string;
  detected: string;
  description: string;
  impact: string;
  recommendation: string;
  cve?: string;
}

const Vulnerabilities = () => {
  const [selectedVulnerability, setSelectedVulnerability] = useState<Vulnerability | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { vulnerabilities, loading, error, patchVulnerability } = useVulnerabilityData();
  const { addVulnerabilityNotification } = useVulnerabilityNotifications();
  const { testMode } = useTestMode();
  const { toast } = useToast();
  
  const handleSelectVulnerability = (vulnerability: Vulnerability) => {
    setSelectedVulnerability(vulnerability);
    setIsDialogOpen(true);
  };

  const handlePatchVulnerability = (vulnerabilityId: string) => {
    const vulnerability = vulnerabilities.find(v => v.id === vulnerabilityId);
    if (vulnerability) {
      patchVulnerability(vulnerabilityId);
      
      const successNotification = {
        id: `patch-${vulnerabilityId}`,
        title: "Vulnerability patched successfully",
        description: `${vulnerability.name} has been resolved`,
        time: "Just now",
        type: "success" as const,
        isRead: false,
        priority: "medium" as const
      };
      
      document.dispatchEvent(new CustomEvent('new-vulnerability-notification', { 
        detail: successNotification 
      }));
      
      toast({
        title: "Patch Applied",
        description: `${vulnerability.name} has been successfully patched and resolved.`,
        duration: 5000,
      });
      
      setIsDialogOpen(false);
    }
  };
  
  // Listen for new threats and automatically scan for related vulnerabilities
  useEffect(() => {
    const handleNewThreat = () => {
      if (testMode) {
        const newVulnerabilityTemplates = [
          {
            name: "Unpatched System Component",
            risk: "high" as const,
            system: "Web Server",
            description: "Security analysis revealed an unpatched component vulnerable to exploitation.",
            impact: "Could allow attackers to gain unauthorized access to the system.",
            recommendation: "Apply security patches immediately and implement regular vulnerability scanning."
          },
          {
            name: "Weak Authentication Configuration", 
            risk: "medium" as const,
            system: "Authentication Server",
            description: "Current authentication settings do not meet security best practices.",
            impact: "May facilitate unauthorized access attempts.",
            recommendation: "Strengthen authentication policies and enable multi-factor authentication."
          }
        ];
        
        const template = newVulnerabilityTemplates[Math.floor(Math.random() * newVulnerabilityTemplates.length)];
        const newVulnerability: Vulnerability = {
          id: `auto-${Date.now()}`,
          name: template.name,
          risk: template.risk,
          system: template.system,
          detected: "Just now",
          description: template.description,
          impact: template.impact,
          recommendation: template.recommendation
        };
        
        addVulnerabilityNotification(newVulnerability);
        
        toast({
          title: "New Vulnerability Discovered",
          description: `Security scan revealed: ${newVulnerability.name}`,
          duration: 5000,
        });
      }
    };
    
    document.addEventListener('simulate-attack', handleNewThreat);
    return () => document.removeEventListener('simulate-attack', handleNewThreat);
  }, [testMode, addVulnerabilityNotification, toast]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading vulnerabilities...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-destructive">Error loading vulnerabilities: {error}</div>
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
            Vulnerability Management
          </motion.h1>
          <motion.p 
            className="text-muted-foreground mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            Identify, prioritize, and remediate security vulnerabilities across your environment
          </motion.p>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <VulnerabilityTable 
            vulnerabilities={vulnerabilities}
            onSelect={handleSelectVulnerability}
          />
        </motion.div>
      </div>
      
      <VulnerabilityDetail
        vulnerability={selectedVulnerability}
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onPatch={handlePatchVulnerability}
      />
    </DashboardLayout>
  );
};

export default Vulnerabilities;
