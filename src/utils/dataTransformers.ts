
import { 
  ZeekEvent, 
  MLThreatPrediction, 
  BackendIncident, 
  BackendVulnerability,
  ModSecurityEvent,
  ELKLogEntry 
} from '@/types/backend';
import { Notification } from '@/components/notifications/types';

// Transform ML threat prediction to UI threat format
export const transformThreatData = (prediction: MLThreatPrediction) => ({
  id: prediction.id,
  name: prediction.threat_type,
  type: prediction.threat_type,
  severity: prediction.severity_level,
  status: 'active' as const,
  description: `AI-detected ${prediction.threat_type} with ${Math.round(prediction.confidence_score * 100)}% confidence`,
  timestamp: prediction.predicted_at,
  source: prediction.affected_systems.join(', '),
  details: {
    confidence: prediction.confidence_score,
    affectedSystems: prediction.affected_systems,
    features: prediction.features
  }
});

// Transform Zeek event to UI threat format
export const transformZeekEvent = (event: ZeekEvent) => ({
  id: `zeek-${event.timestamp}-${event.source_ip}`,
  name: `Network Anomaly: ${event.event_type}`,
  type: 'Network Threat',
  severity: event.anomaly_score > 0.8 ? 'high' as const : 
           event.anomaly_score > 0.6 ? 'medium' as const : 'low' as const,
  status: 'active' as const,
  description: `${event.description} from ${event.source_ip}:${event.port}`,
  timestamp: event.timestamp,
  source: event.source_ip,
  details: {
    anomalyScore: event.anomaly_score,
    protocol: event.protocol,
    destIp: event.dest_ip,
    port: event.port
  }
});

// Transform backend incident to UI incident format
export const transformIncidentData = (incident: BackendIncident) => ({
  id: incident.id,
  title: incident.title,
  description: incident.description,
  severity: incident.severity,
  status: incident.status,
  timestamp: incident.created_at,
  updatedAt: incident.updated_at,
  assignedTo: incident.assigned_to,
  affectedSystems: incident.affected_systems,
  responseActions: incident.response_actions,
  type: 'Security Incident' as const,
  priority: incident.severity === 'critical' ? 'high' as const :
           incident.severity === 'high' ? 'high' as const :
           incident.severity === 'medium' ? 'medium' as const : 'low' as const
});

// Transform backend vulnerability to UI vulnerability format
export const transformVulnerabilityData = (vuln: BackendVulnerability) => ({
  id: vuln.id,
  name: vuln.title,
  description: vuln.description,
  risk: vuln.severity,
  cvss: vuln.cvss_score || 0,
  cve: vuln.cve_id || 'N/A',
  system: vuln.affected_systems.join(', '),
  status: vuln.patched ? 'patched' as const : 
          vuln.patch_available ? 'patch_available' as const : 'open' as const,
  discovered: vuln.discovered_at,
  affectedSystems: vuln.affected_systems
});

// Transform various events to notifications
export const transformToNotification = (
  event: MLThreatPrediction | ZeekEvent | ModSecurityEvent | BackendIncident,
  type: 'threat' | 'incident' | 'system'
): Notification => {
  const baseNotification = {
    time: 'Just now',
    isRead: false,
  };

  if ('threat_type' in event) {
    // ML Threat Prediction
    return {
      ...baseNotification,
      id: `threat-${event.id}`,
      title: `${event.severity_level.toUpperCase()} threat detected`,
      description: `${event.threat_type} with ${Math.round(event.confidence_score * 100)}% confidence`,
      type: 'threat' as const,
      priority: event.severity_level === 'critical' ? 'high' as const : 
               event.severity_level === 'high' ? 'high' as const : 'medium' as const
    };
  }

  if ('anomaly_score' in event) {
    // Zeek Event
    return {
      ...baseNotification,
      id: `zeek-${event.timestamp}`,
      title: 'Network anomaly detected',
      description: `${event.event_type} from ${event.source_ip}`,
      type: 'threat' as const,
      priority: event.anomaly_score > 0.8 ? 'high' as const : 'medium' as const
    };
  }

  if ('rule_id' in event) {
    // ModSecurity Event
    return {
      ...baseNotification,
      id: `waf-${event.rule_id}-${event.timestamp}`,
      title: 'Attack blocked by WAF',
      description: `${event.attack_type} from ${event.blocked_ip}`,
      type: 'success' as const,
      priority: event.severity > 7 ? 'high' as const : 'medium' as const
    };
  }

  if ('response_actions' in event) {
    // Backend Incident
    return {
      ...baseNotification,
      id: `incident-${event.id}`,
      title: `${event.severity.toUpperCase()} incident created`,
      description: event.title,
      type: 'threat' as const,
      priority: event.severity === 'critical' ? 'high' as const :
               event.severity === 'high' ? 'high' as const : 'medium' as const
    };
  }

  // Fallback
  return {
    ...baseNotification,
    id: `unknown-${Date.now()}`,
    title: 'Security event',
    description: 'Unknown security event detected',
    type: 'system' as const,
    priority: 'medium' as const
  };
};

// Aggregate dashboard metrics
export const transformDashboardMetrics = (metrics: any) => ({
  totalThreats: metrics.total_threats || 0,
  activeIncidents: metrics.active_incidents || 0,
  criticalVulnerabilities: metrics.critical_vulnerabilities || 0,
  blockedAttacks: metrics.blocked_attacks || 0,
  threatTrends: metrics.threat_trends || [],
  threatDistribution: metrics.threat_distribution?.map((item: any) => ({
    name: item.type,
    value: item.count,
    color: getThreatColor(item.type)
  })) || []
});

// Helper function to get consistent colors for threat types
const getThreatColor = (type: string): string => {
  const colorMap: Record<string, string> = {
    'malware': '#ef4444',
    'phishing': '#f97316',
    'network_anomaly': '#eab308',
    'brute_force': '#8b5cf6',
    'sql_injection': '#06b6d4',
    'xss': '#10b981',
    'default': '#6b7280'
  };
  
  return colorMap[type.toLowerCase()] || colorMap.default;
};
