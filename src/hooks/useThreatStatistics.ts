
import { useMemo } from "react";
import { useTestMode } from "@/contexts/TestModeContext";
import { Threat } from "@/components/threats/ThreatCard";

// Define threat data from the original Threats page
const staticThreats: Threat[] = [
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

export const useThreatStatistics = () => {
  const { simulatedThreats, simulatedIncidents } = useTestMode();
  
  // Combine all threats (static + simulated)
  const allThreats = useMemo(() => {
    return [...staticThreats, ...simulatedThreats];
  }, [simulatedThreats]);
  
  // Calculate threat distribution by type
  const threatDistribution = useMemo(() => {
    const typeCount: Record<string, number> = {};
    
    // Count active threats only
    allThreats
      .filter(threat => threat.status === "active" || threat.status === "investigating")
      .forEach(threat => {
        typeCount[threat.type] = (typeCount[threat.type] || 0) + 1;
      });
    
    // Convert to chart format with colors
    const chartData = Object.entries(typeCount).map(([type, count]) => {
      let color = "#64748B"; // default gray
      
      switch (type) {
        case "Endpoint Threat":
        case "Malware":
          color = "#FF3B30";
          break;
        case "Social Engineering":
        case "Phishing":
          color = "#FF9500";
          break;
        case "Network Threat":
        case "DDoS":
          color = "#0A84FF";
          break;
        case "Authentication":
        case "Unauthorized Access":
          color = "#5856D6";
          break;
        case "Data Exfiltration":
          color = "#AF52DE";
          break;
        default:
          color = "#64748B";
      }
      
      return {
        name: type,
        value: count,
        color
      };
    });
    
    // If no active threats, show placeholder data
    if (chartData.length === 0) {
      return [
        { name: "No Active Threats", value: 1, color: "#10B981" }
      ];
    }
    
    return chartData;
  }, [allThreats]);
  
  // Calculate threat counts by severity
  const threatCounts = useMemo(() => {
    const activeThreats = allThreats.filter(threat => 
      threat.status === "active" || threat.status === "investigating"
    );
    
    return {
      total: activeThreats.length,
      critical: activeThreats.filter(t => t.severity === "critical").length,
      high: activeThreats.filter(t => t.severity === "high").length,
      medium: activeThreats.filter(t => t.severity === "medium").length,
      low: activeThreats.filter(t => t.severity === "low").length,
    };
  }, [allThreats]);
  
  // Calculate incident counts
  const incidentCounts = useMemo(() => {
    const activeIncidents = simulatedIncidents.filter(incident => 
      incident.status !== "resolved"
    );
    
    return {
      total: activeIncidents.length,
      critical: activeIncidents.filter(i => i.severity === "critical").length,
      high: activeIncidents.filter(i => i.severity === "high").length,
    };
  }, [simulatedIncidents]);
  
  return {
    threatDistribution,
    threatCounts,
    incidentCounts,
    allThreats,
    activeThreats: allThreats.filter(t => t.status === "active" || t.status === "investigating")
  };
};
