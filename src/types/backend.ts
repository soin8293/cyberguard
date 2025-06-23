
// Backend API response types
export interface ZeekEvent {
  timestamp: string;
  source_ip: string;
  dest_ip: string;
  anomaly_score: number;
  event_type: string;
  protocol: string;
  port: number;
  description: string;
}

export interface MLThreatPrediction {
  id: string;
  threat_type: string;
  confidence_score: number;
  severity_level: 'low' | 'medium' | 'high' | 'critical';
  affected_systems: string[];
  predicted_at: string;
  features: Record<string, any>;
}

export interface ELKLogEntry {
  timestamp: string;
  log_level: string;
  source: string;
  event_type: string;
  message: string;
  metadata: Record<string, any>;
}

export interface ModSecurityEvent {
  rule_id: string;
  attack_type: string;
  blocked_ip: string;
  target_url: string;
  timestamp: string;
  severity: number;
  details: string;
}

export interface BackendIncident {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'investigating' | 'resolved' | 'closed' | 'detected' | 'mitigating';
  affected_systems: string[];
  created_at: string;
  updated_at: string;
  assigned_to?: string;
  response_actions: string[];
  automation_result?: any;
}

export interface BackendVulnerability {
  id: string;
  cve_id?: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  cvss_score?: number;
  affected_systems: string[];
  discovered_at: string;
  patched: boolean;
  patch_available: boolean;
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface WebSocketMessage {
  type: 'threat' | 'incident' | 'vulnerability' | 'notification';
  payload: any;
  timestamp: string;
}
