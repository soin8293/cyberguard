
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import VulnerabilityTable from "@/components/vulnerabilities/VulnerabilityTable";
import VulnerabilityDetail from "@/components/vulnerabilities/VulnerabilityDetail";
import { useVulnerabilityNotifications } from "@/components/vulnerabilities/hooks/useVulnerabilityNotifications";
import { useTestMode } from "@/contexts/TestModeContext";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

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

const vulnerabilityData: Vulnerability[] = [
  {
    id: "1",
    name: "Log4j Remote Code Execution",
    risk: "critical",
    system: "Application Server",
    detected: "Aug 24, 2023",
    description: "Critical vulnerability in the Log4j library allows remote code execution through specially crafted log messages.",
    impact: "An attacker could execute arbitrary code on the affected systems with the privileges of the application using the vulnerable Log4j version.",
    recommendation: "Update Log4j to version 2.15.0 or later on all affected systems. Implement egress filtering and network monitoring for suspicious activity.",
    cve: "CVE-2021-44228"
  },
  {
    id: "2",
    name: "Outdated TLS Version",
    risk: "high",
    system: "Web Servers",
    detected: "Aug 22, 2023",
    description: "Web servers are configured to support TLS 1.0 and TLS 1.1, which are deprecated and contain known security vulnerabilities.",
    impact: "These outdated protocols are vulnerable to various attacks including BEAST and POODLE, potentially leading to man-in-the-middle attacks.",
    recommendation: "Disable TLS 1.0 and TLS 1.1 on all web servers. Configure servers to only use TLS 1.2 or higher. Update any legacy clients if necessary.",
    cve: "CVE-2011-3389"
  },
  {
    id: "3",
    name: "Missing Security Headers",
    risk: "medium",
    system: "Customer Portal",
    detected: "Aug 20, 2023",
    description: "The customer portal website is missing important security headers including Content-Security-Policy, X-Frame-Options, and X-XSS-Protection.",
    impact: "The absence of these headers increases the risk of cross-site scripting (XSS), clickjacking, and other client-side attacks.",
    recommendation: "Configure the web server to include appropriate security headers. Implement a proper Content Security Policy to restrict resource loading."
  },
  {
    id: "4",
    name: "Default Credentials",
    risk: "high",
    system: "Network Monitoring Tool",
    detected: "Aug 18, 2023",
    description: "The network monitoring system is using default administrator credentials that are publicly known.",
    impact: "An attacker could gain administrative access to the monitoring system, allowing them to modify configurations, access sensitive data, or pivot to other systems.",
    recommendation: "Change all default credentials immediately. Implement a strong password policy and enable multi-factor authentication where available."
  },
  {
    id: "5",
    name: "Unpatched Operating System",
    risk: "high",
    system: "File Server",
    detected: "Aug 15, 2023",
    description: "The file server is running an operating system version with multiple known vulnerabilities that have not been patched.",
    impact: "Multiple vulnerabilities could allow attackers to escalate privileges, access sensitive data, or completely compromise the system.",
    recommendation: "Apply all available security patches immediately. Implement a regular patching schedule and vulnerability assessment process."
  },
  {
    id: "6",
    name: "Weak SSH Ciphers",
    risk: "medium",
    system: "Linux Servers",
    detected: "Aug 12, 2023",
    description: "SSH services are configured to allow weak cryptographic ciphers and MAC algorithms.",
    impact: "The use of weak cryptographic algorithms could allow attackers to decrypt SSH traffic or perform man-in-the-middle attacks.",
    recommendation: "Update SSH configuration to only allow strong ciphers and MAC algorithms. Disable CBC mode ciphers and MD5-based MACs."
  },
  {
    id: "7",
    name: "Insecure CORS Configuration",
    risk: "low",
    system: "API Gateway",
    detected: "Aug 10, 2023",
    description: "The API gateway has an insecure Cross-Origin Resource Sharing (CORS) configuration that allows requests from any origin.",
    impact: "This configuration could allow malicious websites to make authenticated requests to the API on behalf of users who visit those sites.",
    recommendation: "Configure CORS to only allow requests from trusted origins. Implement proper validation of Origin headers and use appropriate credentials settings."
  }
];

const Vulnerabilities = () => {
  const [selectedVulnerability, setSelectedVulnerability] = useState<Vulnerability | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [localVulnerabilities, setLocalVulnerabilities] = useState<Vulnerability[]>(vulnerabilityData);
  const { addVulnerabilityNotification } = useVulnerabilityNotifications();
  const { testMode, simulateAttack } = useTestMode();
  const { toast } = useToast();
  
  const handleSelectVulnerability = (vulnerability: Vulnerability) => {
    setSelectedVulnerability(vulnerability);
    setIsDialogOpen(true);
  };

  const handlePatchVulnerability = (vulnerabilityId: string) => {
    const vulnerability = localVulnerabilities.find(v => v.id === vulnerabilityId);
    if (vulnerability) {
      // Remove vulnerability from list
      setLocalVulnerabilities(prev => prev.filter(v => v.id !== vulnerabilityId));
      
      // Create success notification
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
        // Simulate discovering a new vulnerability when threats are detected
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
        
        setLocalVulnerabilities(prev => [newVulnerability, ...prev]);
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
            vulnerabilities={localVulnerabilities}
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
