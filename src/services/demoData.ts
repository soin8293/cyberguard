
import { MLThreatPrediction, BackendIncident, BackendVulnerability, ZeekEvent } from '@/types/backend';

// Demo threat data
export const DEMO_THREATS: MLThreatPrediction[] = [
  {
    id: 'demo-threat-1',
    threat_type: 'Suspicious Login Attempt',
    confidence_score: 0.87,
    severity_level: 'high',
    affected_systems: ['Authentication Server', 'User Database'],
    predicted_at: new Date().toISOString(),
    features: {
      source_ip: '203.0.113.42',
      failed_attempts: 15,
      location: 'Unknown'
    }
  },
  {
    id: 'demo-threat-2',
    threat_type: 'Malware Detection',
    confidence_score: 0.95,
    severity_level: 'critical',
    affected_systems: ['Workstation DEV-WS-104'],
    predicted_at: new Date(Date.now() - 300000).toISOString(),
    features: {
      malware_family: 'Locky Ransomware',
      file_hash: 'a1b2c3d4e5f6...',
      detection_engine: 'Windows Defender'
    }
  },
  {
    id: 'demo-threat-3',
    threat_type: 'Data Exfiltration',
    confidence_score: 0.72,
    severity_level: 'medium',
    affected_systems: ['File Server', 'Network Gateway'],
    predicted_at: new Date(Date.now() - 600000).toISOString(),
    features: {
      data_volume: '2.3GB',
      destination: 'external-service.com',
      user: 'marketing@company.com'
    }
  }
];

// Demo incident data
export const DEMO_INCIDENTS: BackendIncident[] = [
  {
    id: 'demo-incident-1',
    title: 'Unauthorized Access Attempt',
    description: 'Multiple login attempts with invalid credentials from IP 203.0.113.42 targeting admin accounts.',
    severity: 'high',
    status: 'investigating',
    affected_systems: ['Authentication Server', 'Admin Panel'],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    assigned_to: 'Security Team',
    response_actions: [
      'Blocked source IP address',
      'Enforced additional authentication for admin accounts',
      'Initiated security audit'
    ]
  },
  {
    id: 'demo-incident-2',
    title: 'Malware Infection Detected',
    description: 'Ransomware detected on workstation DEV-WS-104. System has been isolated.',
    severity: 'critical',
    status: 'open',
    affected_systems: ['DEV-WS-104', 'Shared Network Drives'],
    created_at: new Date(Date.now() - 1800000).toISOString(),
    updated_at: new Date(Date.now() - 900000).toISOString(),
    response_actions: [
      'Isolated affected system from network',
      'Initiated endpoint scanning',
      'Backup integrity verification in progress'
    ]
  }
];

// Demo vulnerability data
export const DEMO_VULNERABILITIES: BackendVulnerability[] = [
  {
    id: 'demo-vuln-1',
    cve_id: 'CVE-2024-1234',
    title: 'Remote Code Execution in Web Server',
    description: 'A critical vulnerability in the Apache HTTP Server allows remote code execution.',
    severity: 'critical',
    cvss_score: 9.8,
    affected_systems: ['Web Server 1', 'Web Server 2'],
    discovered_at: new Date(Date.now() - 86400000).toISOString(),
    patched: false,
    patch_available: true
  },
  {
    id: 'demo-vuln-2',
    cve_id: 'CVE-2024-5678',
    title: 'SQL Injection in User Management',
    description: 'SQL injection vulnerability in user management module allows data extraction.',
    severity: 'high',
    cvss_score: 8.2,
    affected_systems: ['User Management API', 'Database Server'],
    discovered_at: new Date(Date.now() - 172800000).toISOString(),
    patched: true,
    patch_available: true
  }
];

// Demo Zeek events
export const DEMO_ZEEK_EVENTS: ZeekEvent[] = [
  {
    timestamp: new Date().toISOString(),
    source_ip: '192.168.1.100',
    dest_ip: '203.0.113.42',
    anomaly_score: 0.85,
    event_type: 'suspicious_connection',
    protocol: 'TCP',
    port: 443,
    description: 'Unusual outbound connection pattern detected'
  },
  {
    timestamp: new Date(Date.now() - 300000).toISOString(),
    source_ip: '192.168.1.50',
    dest_ip: '8.8.8.8',
    anomaly_score: 0.65,
    event_type: 'dns_tunneling',
    protocol: 'UDP',
    port: 53,
    description: 'Potential DNS tunneling activity'
  }
];

// Function to get demo data based on type
export function getDemoData(type: 'threats' | 'incidents' | 'vulnerabilities' | 'zeek_events') {
  switch (type) {
    case 'threats':
      return DEMO_THREATS;
    case 'incidents':
      return DEMO_INCIDENTS;
    case 'vulnerabilities':
      return DEMO_VULNERABILITIES;
    case 'zeek_events':
      return DEMO_ZEEK_EVENTS;
    default:
      return [];
  }
}

// Function to simulate real-time data updates
export function simulateRealTimeUpdate(type: string, callback: (data: any) => void) {
  const interval = setInterval(() => {
    const mockData = getDemoData(type as any);
    if (mockData.length > 0) {
      const randomItem = mockData[Math.floor(Math.random() * mockData.length)];
      const updatedItem = {
        ...randomItem,
        id: `demo-${type}-${Date.now()}`,
        timestamp: new Date().toISOString(),
        predicted_at: new Date().toISOString(),
        created_at: new Date().toISOString()
      };
      callback(updatedItem);
    }
  }, 10000); // Update every 10 seconds

  return () => clearInterval(interval);
}
